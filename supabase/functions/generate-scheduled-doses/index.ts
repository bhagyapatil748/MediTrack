// Supabase Edge Function: generate-scheduled-doses
// OPTIONAL: the frontend already generates today's schedule client-side on login
// (see src/hooks/useDoseLogs.ts -> ensureTodayScheduled). This function does the
// same thing server-side for ALL users, so you can wire it to a daily cron
// (Supabase Dashboard -> Edge Functions -> your function -> Cron) if you want
// schedules to exist even before a user opens the app.
//
// Secrets required:
//   SUPABASE_SERVICE_ROLE_KEY

import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const { data: medications } = await supabase.from('medications').select('*')

    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)
    const todayEnd = new Date()
    todayEnd.setHours(23, 59, 59, 999)

    const { data: existing } = await supabase
      .from('dose_logs')
      .select('medication_id, scheduled_for')
      .gte('scheduled_for', todayStart.toISOString())
      .lte('scheduled_for', todayEnd.toISOString())

    const existingSet = new Set(
      (existing ?? []).map((d) => `${d.medication_id}_${new Date(d.scheduled_for).getHours()}`)
    )

    const rows: Record<string, unknown>[] = []
    for (const med of medications ?? []) {
      const timesPerDay = med.times_per_day || 1
      for (let i = 0; i < timesPerDay; i++) {
        const hour = Math.round((24 / (timesPerDay + 1)) * (i + 1))
        const key = `${med.id}_${hour}`
        if (existingSet.has(key)) continue
        const scheduled = new Date()
        scheduled.setHours(hour, 0, 0, 0)
        rows.push({
          user_id: med.user_id,
          medication_id: med.id,
          scheduled_for: scheduled.toISOString(),
          status: 'pending',
          source: 'auto',
        })
      }
    }

    if (rows.length > 0) {
      await supabase.from('dose_logs').insert(rows)
    }

    return new Response(JSON.stringify({ generated: rows.length }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
