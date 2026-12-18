BEGIN;

-- ======================================================
-- 1. RESEARCH PROGRAMMES (6-track 2027-2031 agenda)
-- ======================================================
CREATE TABLE IF NOT EXISTS public.research_programmes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT,
    slug TEXT NOT NULL UNIQUE,
    short_title TEXT,
    title TEXT NOT NULL,
    tag TEXT,
    pillar TEXT,
    summary TEXT NOT NULL,
    description TEXT,
    topics TEXT[] NOT NULL DEFAULT '{}',
    questions TEXT[] NOT NULL DEFAULT '{}',
    cover_image_url TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    published_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ======================================================
-- 2. RESEARCH ITEMS (studies, briefs, projects)
-- ======================================================
CREATE TABLE IF NOT EXISTS public.research_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    programme_id UUID REFERENCES public.research_programmes(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    summary TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ======================================================
-- 3. PUBLICATIONS (repository & outputs)
-- ======================================================
CREATE TABLE IF NOT EXISTS public.publications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    programme_id UUID REFERENCES public.research_programmes(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    summary TEXT NOT NULL,
    abstract TEXT,
    excerpt TEXT,
    authors TEXT,
    reference_code TEXT,
    year INTEGER,
    publication_type TEXT NOT NULL,
    pub_type TEXT,
    category TEXT,
    format TEXT,
    file_url TEXT,
    external_url TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ======================================================
-- 4. NEWS ARTICLES (newsroom & dispatches)
-- ======================================================
CREATE TABLE IF NOT EXISTS public.news_articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL DEFAULT 'Institutional News',
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    cover_image_url TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ======================================================
-- 5. OBSERVATORY DATASETS (evidence library records)
-- ======================================================
CREATE TABLE IF NOT EXISTS public.observatory_datasets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    programme_id UUID REFERENCES public.research_programmes(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    theme_slug TEXT,
    theme TEXT,
    resource_type TEXT NOT NULL DEFAULT 'Dataset',
    format TEXT,
    coverage TEXT,
    summary TEXT NOT NULL,
    description TEXT,
    file_url TEXT,
    external_url TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ======================================================
-- 6. INDEXES FOR PUBLIC & FILTERED QUERIES
-- ======================================================
CREATE INDEX IF NOT EXISTS research_programmes_public_idx
    ON public.research_programmes (status, sort_order, published_at DESC);

CREATE INDEX IF NOT EXISTS research_items_public_idx
    ON public.research_items (status, is_featured DESC, published_at DESC);

CREATE INDEX IF NOT EXISTS publications_public_idx
    ON public.publications (status, is_featured DESC, published_at DESC);

CREATE INDEX IF NOT EXISTS news_articles_public_idx
    ON public.news_articles (status, is_featured DESC, published_at DESC);

CREATE INDEX IF NOT EXISTS observatory_datasets_public_idx
    ON public.observatory_datasets (status, theme_slug, published_at DESC);

-- ======================================================
-- 7. UPDATED_AT TRIGGERS
-- ======================================================
DROP TRIGGER IF EXISTS research_programmes_updated_at ON public.research_programmes;
CREATE TRIGGER research_programmes_updated_at
BEFORE UPDATE ON public.research_programmes
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS research_items_updated_at ON public.research_items;
CREATE TRIGGER research_items_updated_at
BEFORE UPDATE ON public.research_items
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS publications_updated_at ON public.publications;
CREATE TRIGGER publications_updated_at
BEFORE UPDATE ON public.publications
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS news_articles_updated_at ON public.news_articles;
CREATE TRIGGER news_articles_updated_at
BEFORE UPDATE ON public.news_articles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS observatory_datasets_updated_at ON public.observatory_datasets;
CREATE TRIGGER observatory_datasets_updated_at
BEFORE UPDATE ON public.observatory_datasets
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ======================================================
-- 8. ROW LEVEL SECURITY
-- ======================================================
ALTER TABLE public.research_programmes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.observatory_datasets ENABLE ROW LEVEL SECURITY;

-- Public read access for published rows only
CREATE POLICY "Public can read published programmes"
ON public.research_programmes FOR SELECT TO anon, authenticated
USING (status = 'published');

CREATE POLICY "Public can read published research"
ON public.research_items FOR SELECT TO anon, authenticated
USING (status = 'published');

CREATE POLICY "Public can read published publications"
ON public.publications FOR SELECT TO anon, authenticated
USING (status = 'published');

CREATE POLICY "Public can read published news"
ON public.news_articles FOR SELECT TO anon, authenticated
USING (status = 'published');

CREATE POLICY "Public can read published datasets"
ON public.observatory_datasets FOR SELECT TO anon, authenticated
USING (status = 'published');

-- Staff full management via has_role()
CREATE POLICY "Editors and admins manage programmes"
ON public.research_programmes FOR ALL TO authenticated
USING (
    (SELECT public.has_role('super_admin'))
    OR (SELECT public.has_role('admin'))
    OR (SELECT public.has_role('editor'))
)
WITH CHECK (
    (SELECT public.has_role('super_admin'))
    OR (SELECT public.has_role('admin'))
    OR (SELECT public.has_role('editor'))
);

CREATE POLICY "Editors and admins manage research"
ON public.research_items FOR ALL TO authenticated
USING (
    (SELECT public.has_role('super_admin'))
    OR (SELECT public.has_role('admin'))
    OR (SELECT public.has_role('editor'))
)
WITH CHECK (
    (SELECT public.has_role('super_admin'))
    OR (SELECT public.has_role('admin'))
    OR (SELECT public.has_role('editor'))
);

CREATE POLICY "Editors and admins manage publications"
ON public.publications FOR ALL TO authenticated
USING (
    (SELECT public.has_role('super_admin'))
    OR (SELECT public.has_role('admin'))
    OR (SELECT public.has_role('editor'))
)
WITH CHECK (
    (SELECT public.has_role('super_admin'))
    OR (SELECT public.has_role('admin'))
    OR (SELECT public.has_role('editor'))
);

CREATE POLICY "Editors and admins manage news"
ON public.news_articles FOR ALL TO authenticated
USING (
    (SELECT public.has_role('super_admin'))
    OR (SELECT public.has_role('admin'))
    OR (SELECT public.has_role('editor'))
)
WITH CHECK (
    (SELECT public.has_role('super_admin'))
    OR (SELECT public.has_role('admin'))
    OR (SELECT public.has_role('editor'))
);

CREATE POLICY "Editors and admins manage datasets"
ON public.observatory_datasets FOR ALL TO authenticated
USING (
    (SELECT public.has_role('super_admin'))
    OR (SELECT public.has_role('admin'))
    OR (SELECT public.has_role('editor'))
)
WITH CHECK (
    (SELECT public.has_role('super_admin'))
    OR (SELECT public.has_role('admin'))
    OR (SELECT public.has_role('editor'))
);

COMMIT;