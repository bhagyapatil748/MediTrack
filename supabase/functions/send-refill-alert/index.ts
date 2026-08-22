// Supabase Edge Function: send-refill-alert
// Called by the client right after a medication's quantity drops to/below its
// refill threshold. Sends an email via Resend, and logs it to avoid spamming
// the user (skips if an alert was already sent for this medication in the last 24h).
//
// Secrets required:
//   RESEND_API_KEY
//   RESEND_FROM_EMAIL   (e.g. "MediTrack <onboarding@resend.dev>")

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

    const { medicationId } = await req.json()

    const { data: userData } = await supabase.auth.getUser()
    const user = userData.user
    if (!user) throw new Error('Not authenticated')

    const { data: medication } = await supabase
      .from('medications')
      .select('*')
      .eq('id', medicationId)
      .single()

    if (!medication) throw new Error('Medication not found')

    // Skip if we already alerted for this medication in the last 24 hours
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const { data: recentAlerts } = await supabase
      .from('refill_alerts_log')
      .select('id')
      .eq('medication_id', medicationId)
      .gte('sent_at', since)

    if (recentAlerts && recentAlerts.length > 0) {
      return new Response(JSON.stringify({ skipped: true, reason: 'Already alerted recently' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: RESEND_FROM_EMAIL,
        to: user.email,
        subject: `Refill reminder: ${medication.name}`,
        html: `
          <div style="font-family: sans-serif; max-width: 480px;">
            <h2 style="color:#1B4B43;">MediTrack refill reminder</h2>
            <p><strong>${medication.name}</strong> (${medication.dosage}) is running low.</p>
            <p>Remaining: <strong>${medication.quantity_remaining}</strong> \u2014 your refill threshold is ${medication.refill_threshold}.</p>
            <p>Consider refilling this prescription soon.</p>
          </div>
        `,
      }),
    })

    if (!emailRes.ok) {
      const text = await emailRes.text()
      throw new Error(`Resend API error: ${text}`)
    }

    await supabase.from('refill_alerts_log').insert([
      { user_id: user.id, medication_id: medicationId },
    ])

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
