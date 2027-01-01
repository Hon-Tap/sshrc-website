
import nodemailer from 'nodemailer'

const INBOX = 'info@sshrc-ss.org'
const SMTP_HOST = 'mail.spacemail.com'
const SMTP_PORT = 465

const ENQUIRY_TYPES = [
  'General enquiry',
  'Research collaboration',
  'Publications and data',
  'Institutional partnerships',
  'Capacity building and fellowships',
  'Humanitarian research',
  'Media and communications',
  'Other',
]

const MAX_LENGTHS = {
  fullName: 100,
  email: 254,
  organisation: 150,
  enquiryType: 80,
  message: 5000,
}

function clean(value, maxLength) {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLength)
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

function jsonResponse(res, status, payload) {
  return res.status(status).json(payload)
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  // Accept POST requests only.
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')

    return jsonResponse(res, 405, {
      success: false,
      error: 'Method not allowed.',
    })
  }

  // SMTP credentials must remain server-side.
  const SMTP_USER = process.env.SMTP_USER
  const SMTP_PASS = process.env.SMTP_PASS

  if (!SMTP_USER || !SMTP_PASS) {
    console.error('SSHRC contact API: SMTP credentials are missing.')

    return jsonResponse(res, 500, {
      success: false,
      error:
        'The email service is temporarily unavailable. Please email info@sshrc-ss.org directly.',
    })
  }

  // Validate the request body.
  const body =
    typeof req.body === 'object' && req.body !== null
      ? req.body
      : {}

  // Honeypot protection against basic automated submissions.
  if (
    typeof body.website === 'string' &&
    body.website.trim() !== ''
  ) {
    return jsonResponse(res, 200, { success: true })
  }

  // Sanitize and limit submitted values.
  const fullName = clean(body.fullName, MAX_LENGTHS.fullName)
  const email = clean(body.email, MAX_LENGTHS.email)
  const organisation = clean(
    body.organisation,
    MAX_LENGTHS.organisation
  )
  const enquiryType = clean(
    body.enquiryType,
    MAX_LENGTHS.enquiryType
  )
  const message = clean(body.message, MAX_LENGTHS.message)

  // Validate the submitted information.
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (
    fullName.length < 2 ||
    !emailPattern.test(email) ||
    /[\r\n]/.test(email) ||
    !ENQUIRY_TYPES.includes(enquiryType) ||
    message.length < 10
  ) {
    return jsonResponse(res, 400, {
      success: false,
      error:
        'Please check your name, email address, enquiry category and message.',
    })
  }

  try {
    // Configure the SSHRC institutional mailbox.
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: true,

      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },

      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000,

      disableFileAccess: true,
      disableUrlAccess: true,
    })

    // Prepare HTML-safe email content.
    const safeName = escapeHtml(fullName)
    const safeEmail = escapeHtml(email)
    const safeOrganisation = escapeHtml(
      organisation || 'Not provided'
    )
    const safeType = escapeHtml(enquiryType)
    const safeMessage = escapeHtml(message).replace(
      /\r?\n/g,
      '<br>'
    )

    // Deliver the enquiry to the SSHRC institutional inbox.
    const info = await transporter.sendMail({
      from: {
        name: 'SSHRC Website',
        address: SMTP_USER,
      },

      to: INBOX,

      replyTo: {
        name: fullName,
        address: email,
      },

      subject: `SSHRC Website Enquiry: ${enquiryType}`,

      text: [
        'NEW ENQUIRY — SOUTH SUDAN HUMANITARIAN RESEARCH CENTRE',
        '',
        `Full name: ${fullName}`,
        `Email address: ${email}`,
        `Organisation: ${organisation || 'Not provided'}`,
        `Enquiry category: ${enquiryType}`,
        '',
        'MESSAGE:',
        message,
        '',
        'Submitted through:',
        'https://www.sshrc-ss.org/contact',
      ].join('\n'),

      html: `
        <!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>SSHRC Website Enquiry</title>
          </head>

          <body style="margin:0;padding:24px;background:#F3F6F7;font-family:Arial,sans-serif;color:#123B52;">

            <div style="max-width:680px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;">

              <div style="background:#092C42;padding:26px;color:#ffffff;">

                <p style="margin:0;font-size:12px;letter-spacing:2px;font-weight:bold;color:#E8C36B;">
                  SSHRC · INSTITUTIONAL CORRESPONDENCE
                </p>

                <h2 style="margin:12px 0 0;font-size:23px;">
                  New Website Enquiry
                </h2>

              </div>

              <div style="padding:28px;">

                <p><strong>Full name:</strong> ${safeName}</p>

                <p><strong>Email address:</strong> ${safeEmail}</p>

                <p><strong>Organisation:</strong> ${safeOrganisation}</p>

                <p><strong>Enquiry category:</strong> ${safeType}</p>

                <hr style="border:0;border-top:1px solid #e2e8f0;margin:24px 0;">

                <h3 style="font-size:17px;color:#07558B;">
                  Message
                </h3>

                <p style="font-size:14px;line-height:1.8;white-space:normal;">
                  ${safeMessage}
                </p>

                <hr style="border:0;border-top:1px solid #e2e8f0;margin:24px 0;">

                <p style="font-size:12px;color:#64748b;line-height:1.6;">
                  This enquiry was submitted through the official
                  SSHRC website contact form.
                </p>

                <p style="font-size:12px;color:#64748b;">
                  <a href="https://www.sshrc-ss.org/contact" style="color:#07558B;">
                    www.sshrc-ss.org/contact
                  </a>
                </p>

              </div>

              <div style="padding:16px 28px;background:#F3F6F7;font-size:11px;color:#64748b;">
                South Sudan Humanitarian Research Centre (SSHRC)
              </div>

            </div>

          </body>
        </html>
      `,
    })

    console.info('SSHRC enquiry email accepted by SMTP:', {
      messageId: info.messageId,
      accepted: info.accepted,
    })

    return jsonResponse(res, 200, {
      success: true,
      message: 'Your enquiry has been sent successfully.',
    })

  } catch (error) {
    // Keep private SMTP details out of the response.
    console.error('SSHRC email delivery failed:', {
      message: error.message,
      code: error.code,
      responseCode: error.responseCode,
    })

    return jsonResponse(res, 502, {
      success: false,
      error:
        'We could not deliver your enquiry at this time. Please try again or email info@sshrc-ss.org directly.',
    })
  }
}
