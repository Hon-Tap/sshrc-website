
-- =========================================================
-- SSHRC DATABASE
-- Migration 001: Identity and Access Management
-- PostgreSQL / Supabase
--
-- Establishes:
--   1. Administrator profiles
--   2. System roles
--   3. User-role assignments
--   4. Automatic profile creation and email synchronisation
--   5. Role verification
--   6. Super Admin protection
--   7. Row Level Security (RLS)
-- =========================================================

BEGIN;

-- =========================================================
-- 1. PROFILES
-- Extends Supabase Auth users.
-- =========================================================

CREATE TABLE public.profiles (
    id UUID PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,

    full_name TEXT NOT NULL,
    display_name TEXT,
    email TEXT UNIQUE,
    avatar_url TEXT,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================
-- 2. SYSTEM ROLES
-- =========================================================

CREATE TABLE public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name TEXT NOT NULL UNIQUE,
    description TEXT,

    is_system_role BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT roles_name_check
        CHECK (
            name IN ('super_admin', 'admin', 'editor')
        )
);

INSERT INTO public.roles (name, description)
VALUES
    (
        'super_admin',
        'Full system administration, including administrator and role management.'
    ),
    (
        'admin',
        'Manages institutional content and website operations.'
    ),
    (
        'editor',
        'Creates, edits, publishes and archives institutional content.'
    );

-- =========================================================
-- 3. USER ROLE ASSIGNMENTS
-- =========================================================

CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    profile_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    role_id UUID NOT NULL
        REFERENCES public.roles(id) ON DELETE RESTRICT,

    assigned_by UUID
        REFERENCES public.profiles(id) ON DELETE SET NULL,

    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT user_roles_unique_assignment
        UNIQUE (profile_id, role_id)
);

-- =========================================================
-- 4. INDEXES
-- =========================================================

CREATE INDEX idx_user_roles_profile_id
    ON public.user_roles(profile_id);

CREATE INDEX idx_user_roles_role_id
    ON public.user_roles(role_id);

CREATE INDEX idx_profiles_is_active
    ON public.profiles(is_active);

-- =========================================================
-- 5. AUTOMATIC UPDATED_AT FUNCTION
-- =========================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- =========================================================
-- 6. AUTOMATIC PROFILE CREATION
-- Runs whenever a Supabase Auth user is created.
-- =========================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.profiles (
        id,
        full_name,
        display_name,
        email
    )
    VALUES (
        NEW.id,
        COALESCE(
            NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''),
            'SSHRC Administrator'
        ),
        NULLIF(
            NEW.raw_user_meta_data ->> 'display_name',
            ''
        ),
        NEW.email
    );

    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- =========================================================
-- 7. AUTH EMAIL SYNCHRONISATION
-- =========================================================

CREATE OR REPLACE FUNCTION public.sync_profile_email()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    UPDATE public.profiles
    SET email = NEW.email
    WHERE id = NEW.id;

    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_email_updated
AFTER UPDATE OF email ON auth.users
FOR EACH ROW
WHEN (OLD.email IS DISTINCT FROM NEW.email)
EXECUTE FUNCTION public.sync_profile_email();

-- =========================================================
-- 8. CURRENT USER ROLE VERIFICATION
--
-- Uses auth.uid() internally.
-- Does not accept another user's UUID.
-- =========================================================

CREATE OR REPLACE FUNCTION public.has_role(
    _role_name TEXT
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles AS ur
        INNER JOIN public.roles AS r
            ON r.id = ur.role_id
        INNER JOIN public.profiles AS p
            ON p.id = ur.profile_id
        WHERE ur.profile_id = (SELECT auth.uid())
          AND r.name = _role_name
          AND p.is_active = TRUE
    );
$$;

-- =========================================================
-- 9. PROTECT THE LAST ACTIVE SUPER ADMIN
--
-- Prevents removal, reassignment, deactivation or deletion
-- of the final active Super Admin.
--
-- Advisory lock serialises these protection checks.
-- =========================================================

CREATE OR REPLACE FUNCTION public.protect_last_super_admin()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    remaining_count INTEGER;
    protected_role_id UUID;
BEGIN
    PERFORM pg_catalog.pg_advisory_xact_lock(
        72190420261214::BIGINT
    );

    SELECT id
    INTO protected_role_id
    FROM public.roles
    WHERE name = 'super_admin';

    IF protected_role_id IS NULL THEN
        IF TG_OP = 'DELETE' THEN
            RETURN OLD;
        END IF;

        RETURN NEW;
    END IF;

    -- -----------------------------------------------------
    -- Protect user role removal or reassignment.
    -- -----------------------------------------------------

    IF TG_TABLE_NAME = 'user_roles' THEN

        IF TG_OP = 'DELETE'
           AND OLD.role_id = protected_role_id THEN

            SELECT COUNT(*)
            INTO remaining_count
            FROM public.user_roles AS ur
            INNER JOIN public.profiles AS p
                ON p.id = ur.profile_id
            WHERE ur.role_id = protected_role_id
              AND p.is_active = TRUE
              AND ur.profile_id <> OLD.profile_id;

            IF remaining_count = 0 THEN
                RAISE EXCEPTION
                    'Cannot remove the last active Super Admin.';
            END IF;

        ELSIF TG_OP = 'UPDATE'
              AND OLD.role_id = protected_role_id
              AND (
                  NEW.role_id <> protected_role_id
                  OR NEW.profile_id <> OLD.profile_id
              ) THEN

            SELECT COUNT(*)
            INTO remaining_count
            FROM public.user_roles AS ur
            INNER JOIN public.profiles AS p
                ON p.id = ur.profile_id
            WHERE ur.role_id = protected_role_id
              AND p.is_active = TRUE
              AND ur.profile_id <> OLD.profile_id;

            IF remaining_count = 0 THEN
                RAISE EXCEPTION
                    'Cannot remove the last active Super Admin.';
            END IF;

        END IF;

        IF TG_OP = 'DELETE' THEN
            RETURN OLD;
        END IF;

        RETURN NEW;
    END IF;

    -- -----------------------------------------------------
    -- Protect Super Admin deactivation.
    -- -----------------------------------------------------

    IF TG_TABLE_NAME = 'profiles'
       AND TG_OP = 'UPDATE'
       AND OLD.is_active = TRUE
       AND NEW.is_active = FALSE THEN

        SELECT COUNT(*)
        INTO remaining_count
        FROM public.user_roles AS ur
        INNER JOIN public.roles AS r
            ON r.id = ur.role_id
        INNER JOIN public.profiles AS p
            ON p.id = ur.profile_id
        WHERE r.name = 'super_admin'
          AND p.is_active = TRUE
          AND p.id <> OLD.id;

        IF EXISTS (
            SELECT 1
            FROM public.user_roles AS ur
            WHERE ur.profile_id = OLD.id
              AND ur.role_id = protected_role_id
        ) AND remaining_count = 0 THEN

            RAISE EXCEPTION
                'Cannot deactivate the last active Super Admin.';
        END IF;
    END IF;

    -- -----------------------------------------------------
    -- Protect Super Admin deletion.
    -- -----------------------------------------------------

    IF TG_TABLE_NAME = 'profiles'
       AND TG_OP = 'DELETE'
       AND OLD.is_active = TRUE THEN

        SELECT COUNT(*)
        INTO remaining_count
        FROM public.user_roles AS ur
        INNER JOIN public.roles AS r
            ON r.id = ur.role_id
        INNER JOIN public.profiles AS p
            ON p.id = ur.profile_id
        WHERE r.name = 'super_admin'
          AND p.is_active = TRUE
          AND p.id <> OLD.id;

        IF EXISTS (
            SELECT 1
            FROM public.user_roles AS ur
            WHERE ur.profile_id = OLD.id
              AND ur.role_id = protected_role_id
        ) AND remaining_count = 0 THEN

            RAISE EXCEPTION
                'Cannot delete the last active Super Admin.';
        END IF;

        RETURN OLD;
    END IF;

    RETURN NEW;
END;
$$;

-- Protect role removal and reassignment.
CREATE TRIGGER protect_super_admin_role_removal
BEFORE DELETE OR UPDATE ON public.user_roles
FOR EACH ROW
EXECUTE FUNCTION public.protect_last_super_admin();

-- Protect profile deactivation and deletion.
CREATE TRIGGER protect_super_admin_profile_changes
BEFORE DELETE OR UPDATE OF is_active ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.protect_last_super_admin();

-- =========================================================
-- 10. ENABLE ROW LEVEL SECURITY
-- =========================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- =========================================================
-- 11. DATABASE TABLE PERMISSIONS
-- =========================================================

REVOKE ALL ON TABLE public.profiles
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON TABLE public.roles
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON TABLE public.user_roles
FROM PUBLIC, anon, authenticated;

-- Profiles:
-- Authenticated users can read profiles permitted by RLS.
GRANT SELECT ON TABLE public.profiles TO authenticated;

-- Only permitted profile fields can be updated.
GRANT UPDATE (
    full_name,
    display_name,
    avatar_url,
    is_active
)
ON TABLE public.profiles TO authenticated;

-- Roles are readable but not writable through the API.
GRANT SELECT ON TABLE public.roles TO authenticated;

-- Role assignment operations are controlled by RLS.
GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.user_roles TO authenticated;

-- =========================================================
-- 12. PROFILES RLS POLICIES
-- =========================================================

CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (
    id = (SELECT auth.uid())
);

CREATE POLICY "Super admins can view all profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (
    (SELECT public.has_role('super_admin'))
);

CREATE POLICY "Super admins can update profiles"
ON public.profiles
FOR UPDATE
TO authenticated
USING (
    (SELECT public.has_role('super_admin'))
)
WITH CHECK (
    (SELECT public.has_role('super_admin'))
);

-- =========================================================
-- 13. ROLES RLS POLICIES
-- =========================================================

CREATE POLICY "Authenticated users can view roles"
ON public.roles
FOR SELECT
TO authenticated
USING (TRUE);

-- No INSERT, UPDATE or DELETE policies are created.
-- System roles are managed through controlled database
-- migrations rather than ordinary application requests.

-- =========================================================
-- 14. USER ROLE ASSIGNMENT RLS POLICIES
-- =========================================================

CREATE POLICY "Users can view their own role assignments"
ON public.user_roles
FOR SELECT
TO authenticated
USING (
    profile_id = (SELECT auth.uid())
);

CREATE POLICY "Super admins can view all role assignments"
ON public.user_roles
FOR SELECT
TO authenticated
USING (
    (SELECT public.has_role('super_admin'))
);

CREATE POLICY "Super admins can insert role assignments"
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (
    (SELECT public.has_role('super_admin'))
    AND assigned_by = (SELECT auth.uid())
);

CREATE POLICY "Super admins can update role assignments"
ON public.user_roles
FOR UPDATE
TO authenticated
USING (
    (SELECT public.has_role('super_admin'))
)
WITH CHECK (
    (SELECT public.has_role('super_admin'))
    AND assigned_by = (SELECT auth.uid())
);

CREATE POLICY "Super admins can delete role assignments"
ON public.user_roles
FOR DELETE
TO authenticated
USING (
    (SELECT public.has_role('super_admin'))
);

-- =========================================================
-- 15. FUNCTION EXECUTION PERMISSIONS
-- =========================================================

REVOKE ALL ON FUNCTION public.has_role(TEXT)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.has_role(TEXT)
TO authenticated;

REVOKE ALL ON FUNCTION public.set_updated_at()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.handle_new_user()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.sync_profile_email()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.protect_last_super_admin()
FROM PUBLIC, anon, authenticated;

COMMIT;

-- =========================================================
-- END OF MIGRATION 001
-- =========================================================
