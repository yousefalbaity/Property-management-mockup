/**
 * Email service — integration-ready.
 * Set EMAIL_PROVIDER env to switch between providers.
 */

export interface EmailOptions {
  to: string | string[]
  subject: string
  body: string
  html?: string
  attachments?: EmailAttachment[]
}

export interface EmailAttachment {
  filename: string
  content: Buffer | string
  contentType: string
}

interface EmailResult {
  success: boolean
  messageId?: string
  error?: string
}

async function sendViaConsole(opts: EmailOptions): Promise<EmailResult> {
  console.log('\n📧 [EMAIL SERVICE - CONSOLE]')
  console.log('To:', Array.isArray(opts.to) ? opts.to.join(', ') : opts.to)
  console.log('Subject:', opts.subject)
  console.log('Body:', opts.body)
  if (opts.attachments?.length) {
    console.log('Attachments:', opts.attachments.map((a) => a.filename).join(', '))
  }
  return { success: true, messageId: `console-${Date.now()}` }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function sendViaSendGrid(opts: EmailOptions): Promise<EmailResult> {
  // TODO: npm install @sendgrid/mail
  // const sgMail = require('@sendgrid/mail')
  // sgMail.setApiKey(process.env.SENDGRID_API_KEY)
  // const msg = { to: opts.to, from: process.env.EMAIL_FROM, subject: opts.subject, text: opts.body, html: opts.html }
  // const [response] = await sgMail.send(msg)
  // return { success: true, messageId: response.headers['x-message-id'] }
  throw new Error('SendGrid not configured — set SENDGRID_API_KEY and uncomment the code in email.ts')
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function sendViaResend(opts: EmailOptions): Promise<EmailResult> {
  // TODO: npm install resend
  // const { Resend } = require('resend')
  // const resend = new Resend(process.env.RESEND_API_KEY)
  // const { data, error } = await resend.emails.send({ from: process.env.EMAIL_FROM, to: opts.to, subject: opts.subject, html: opts.html || opts.body })
  // if (error) return { success: false, error: error.message }
  // return { success: true, messageId: data?.id }
  throw new Error('Resend not configured — set RESEND_API_KEY and uncomment the code in email.ts')
}

export async function sendEmail(opts: EmailOptions): Promise<EmailResult> {
  const provider = process.env.EMAIL_PROVIDER ?? 'console'

  try {
    switch (provider) {
      case 'sendgrid':
        return await sendViaSendGrid(opts)
      case 'resend':
        return await sendViaResend(opts)
      default:
        return await sendViaConsole(opts)
    }
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown email error'
    console.error('[EMAIL ERROR]', error)
    return { success: false, error }
  }
}

export async function sendStakeholderReport(
  email: string,
  name: string,
  pdfBuffer: Buffer,
  period: string
): Promise<EmailResult> {
  return sendEmail({
    to: email,
    subject: `Your property performance report is ready — ${period}`,
    body: `Dear ${name},\n\nYour property performance report for ${period} is attached for your review.\n\nBest regards,\nAlbaity Family Property Management`,
    html: `<p>Dear ${name},</p><p>Your property performance report for <strong>${period}</strong> is attached for your review.</p><p>Best regards,<br/>Albaity Family Property Management</p>`,
    attachments: [
      {
        filename: `AlbaityReport_${period.replace(/\s/g, '_')}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf',
      },
    ],
  })
}
