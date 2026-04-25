/**
 * SMS service — integration-ready.
 * Set SMS_PROVIDER env to switch between providers.
 */

export interface SmsOptions {
  to: string
  message: string
}

interface SmsResult {
  success: boolean
  messageId?: string
  error?: string
}

async function sendViaConsole(opts: SmsOptions): Promise<SmsResult> {
  console.log('\n📱 [SMS SERVICE - CONSOLE]')
  console.log('To:', opts.to)
  console.log('Message:', opts.message)
  return { success: true, messageId: `console-sms-${Date.now()}` }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function sendViaTwilio(opts: SmsOptions): Promise<SmsResult> {
  // TODO: npm install twilio
  // const twilio = require('twilio')
  // const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  // const msg = await client.messages.create({ body: opts.message, from: process.env.TWILIO_FROM_NUMBER, to: opts.to })
  // return { success: true, messageId: msg.sid }
  throw new Error('Twilio not configured')
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function sendViaUniofnic(opts: SmsOptions): Promise<SmsResult> {
  // TODO: Use Unifonic HTTP API
  // const response = await fetch('https://el.cloud.unifonic.com/rest/SMS/messages', { method: 'POST', ... })
  throw new Error('Unifonic not configured')
}

export async function sendSms(opts: SmsOptions): Promise<SmsResult> {
  const provider = process.env.SMS_PROVIDER ?? 'console'

  try {
    switch (provider) {
      case 'twilio':
        return await sendViaTwilio(opts)
      case 'unifonic':
        return await sendViaUniofnic(opts)
      default:
        return await sendViaConsole(opts)
    }
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown SMS error'
    console.error('[SMS ERROR]', error)
    return { success: false, error }
  }
}

export function buildRentReminderMessage(params: {
  tenantName: string
  unitNumber: string
  propertyName: string
  amount: number
  dueDate: string
}): string {
  return (
    `Dear ${params.tenantName}, this is a reminder that your rent of SAR ${params.amount.toLocaleString()} ` +
    `for unit ${params.unitNumber} at ${params.propertyName} is due on ${params.dueDate}. ` +
    `Please make your payment through the Ejar platform. Thank you.`
  )
}
