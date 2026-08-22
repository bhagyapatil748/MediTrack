// Supabase Edge Function: send-summary-email
// Sends an on-demand email summarizing today's dose schedule and current stock
// levels for the logged-in user, via Resend.
//
// Secrets required:
//   RESEND_API_KEY
//   RESEND_FROM_EMAIL

import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')!
const RESEND_FROM_EMAIL = Deno.env.get('RESEND_FROM_EMAIL')!

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')!
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: userData } = await supabase.auth.getUser()
    const user = userData.user
    if (!user) throw new Error('Not authenticated')

    const { data: medications } = await supabase.from('medications').select('*')

    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)
    const todayEnd = new Date()
    todayEnd.setHours(23, 59, 59, 999)

    const { data: doseLogs } = await supabase
      .from('dose_logs')
      .select('*')
      .gte('scheduled_for', todayStart.toISOString())
      .lte('scheduled_for', todayEnd.toISOString())

    const medName = (id: string) => medications?.find((m) => m.id === id)?.name ?? 'Unknown'

    const scheduleRows = (doseLogs ?? [])
      .map(
        (d) =>
          `<tr><td style="padding:4px 8px;">${medName(d.medication_id)}</td><td style="padding:4px 8px;">${new Date(
            d.scheduled_for
          ).toLocaleTimeString()}</td><td style="padding:4px 8px;">${d.status}</td></tr>`
      )
      .join('')

    const stockRows = (medications ?? [])
      .map(
        (m) =>
          `<tr><td style="padding:4px 8px;">${m.name}</td><td style="padding:4px 8px;">${m.quantity_remaining}</td><td style="padding:4px 8px;">${m.refill_threshold}</td></tr>`
      )
      .join('')

    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: RESEND_FROM_EMAIL,
        to: user.email,
        subject: `Your MediTrack summary \u2014 ${new Date().toLocaleDateString()}`,
        html: `
          <div style="font-family: sans-serif; max-width: 520px;">
            <h2 style="color:#1B4B43;">Today's schedule</h2>
            <table style="border-collapse:collapse; width:100%;">
              <tr style="font-weight:bold; border-bottom:1px solid #ddd;">
                <td style="padding:4px 8px;">Medicine</td><td style="padding:4px 8px;">Time</td><td style="padding:4px 8px;">Status</td>
              </tr>
              ${scheduleRows || '<tr><td colspan="3" style="padding:8px;">No doses scheduled today.</td></tr>'}
            </table>
            <h2 style="color:#1B4B43; margin-top:24px;">Stock levels</h2>
            <table style="border-collapse:collapse; width:100%;">
              <tr style="font-weight:bold; border-bottom:1px solid #ddd;">
                <td style="padding:4px 8px;">Medicine</td><td style="padding:4px 8px;">Remaining</td><td style="padding:4px 8px;">Threshold</td>
              </tr>
              ${stockRows || '<tr><td colspan="3" style="padding:8px;">No medications added yet.</td></tr>'}
            </table>
          </div>
        `,
      }),
    })

    if (!emailRes.ok) {
      const text = await emailRes.text()
      throw new Error(`Resend API error: ${text}`)
    }

    return new Response(JSON.stringify({ sent: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
