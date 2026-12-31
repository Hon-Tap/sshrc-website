import nodemailer from 'nodemailer'

const INBOX = 'info@sshrc-ss.org'
const MAX_LENGTHS = {
  fullName: 100,
  email: 254,
  organisation: 150,
  enquiryType: 80,
  message: 5000,
}

function clean(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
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

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ success: false, error: 'Method not allowed.' })
  }

  const {
    SMTP_USER,
    SMTP_PASS,
  } = process.env

  if (!SMTP_USER || !SMTP_PASS) {
    console.error('Contact API is missing SMTP_USER or SMTP_PASS.')
    return res.status(500).json({
      success: false,
      error: 'The email service is not configured yet. Please try again later or email info@sshrc-ss.org directly.',
    })
  }

  const body = typeof req.body === 'object' && req.body !== null ? req.body : {}

  // Quietly accept honeypot submissions without sending mail.
  if (typeof body.website === 'string' && body.website.trim()) {
    return res.status(200).json({ success: true })
  }

  const fullName = clean(body.fullName, MAX_LENGTHS.fullName)
  const email = clean(body.email, MAX_LENGTHS.email)
  const organisation = clean(body.organisation, MAX_LENGTHS.organisation)
  const enquiryType = clean(body.enquiryType, MAX_LENGTHS.enquiryType)
  const message = clean(body.message, MAX_LENGTHS.message)

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (
    fullName.length < 2 ||
    !emailPattern.test(email) ||
    !enquiryType ||
    message.length < 10
  ) {
    return res.status(400).json({
      success: false,
      error: 'Please check your name, email address, enquiry category and message.',
    })
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'mail.spacemail.com',
      port: 465,
      secure: true,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000,
    })

    const safeName = escapeHtml(fullName)
    const safeEmail = escapeHtml(email)
    const safeOrganisation = escapeHtml(organisation || 'Not provided')
    const safeType = escapeHtml(enquiryType)
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br>')

    await transporter.sendMail({
      from: {
        name: 'SSHRC Website',
        address: INBOX,
      },
      to: INBOX,
      replyTo: {
        name: fullName,
        address: email,
      },
      subject: `Website enquiry: ${enquiryType}`,
      text: [
        'A new enquiry has been submitted through the SSHRC website.',
        '',
        `Name: ${fullName}`,
        `Email: ${email}`,
        `Organisation: ${organisation || 'Not provided'}`,
        `Enquiry type: ${enquiryType}`,
        '',
        'Message:',
        message,
        '',
        'Submitted through https://www.sshrc-ss.org/contact',
      ].join('\n'),
      html: `
        <div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#123B52;line-height:1.6">
          <div style="background:#092C42;padding:22px 26px;color:#fff">
            <div style="font-size:12px;letter-spacing:2px;color:#E8C36B;font-weight:bold">SSHRC · WEBSITE ENQUIRY</div>
            <h2 style="margin:8px 0 0;font-size:22px">New contact form submission</h2>
          </div>
          <div style="padding:24px;border:1px solid #e2e8f0">
            <p><strong>Name:</strong> ${safeName}</p>
            <p><strong>Email:</strong> ${safeEmail}</p>
            <p><strong>Organisation:</strong> ${safeOrganisation}</p>
            <p><strong>Enquiry type:</strong> ${safeType}</p>
            <hr style="border:0;border-top:1px solid #e2e8f0;margin:22px 0">
            <h3 style="font-size:16px">Message</h3>
            <p>${safeMessage}</p>
            <hr style="border:0;border-top:1px solid #e2e8f0;margin:22px 0">
            <p style="font-size:12px;color:#64748b">Submitted through the SSHRC website contact page.</p>
          </div>
        </div>
      `,
    })

    return res.status(200).json({ success: true })
  } catch (error) {
    console.error('SSHRC contact email delivery failed:', error)
    return res.status(502).json({
      success: false,
      error: 'We could not deliver your message at this time. Please try again or email info@sshrc-ss.org directly.',
    })
  }
}
