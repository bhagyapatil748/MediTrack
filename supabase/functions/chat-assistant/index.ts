// Supabase Edge Function: chat-assistant
// Answers natural-language questions about the logged-in user's medications
// and dose logs using Groq's text model.

import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

const GROQ_API_KEY = Deno.env.get('GROQ_API_KEY')
const GROQ_TEXT_MODEL = 'llama-3.3-70b-versatile'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Make sure the Groq secret exists
    if (!GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY is not configured')
    }

    // Make sure the request is authenticated
    const authHeader = req.headers.get('Authorization')

    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      {
        global: {
          headers: {
            Authorization: authHeader,
          },
        },
      }
    )

    // Read request body
    const body = await req.json()

    const question =
      typeof body?.question === 'string'
        ? body.question.trim()
        : ''

    // Prevent malformed Groq messages
    if (!question) {
      return new Response(
        JSON.stringify({
          error: 'Question is required and must be a non-empty string.',
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Get user's medications
    const { data: medications, error: medicationsError } =
      await supabase
        .from('medications')
        .select('*')

    if (medicationsError) {
      throw new Error(
        `Failed to load medications: ${medicationsError.message}`
      )
    }

    // Get recent dose logs
    const { data: doseLogs, error: doseLogsError } =
      await supabase
        .from('dose_logs')
        .select('*')
        .order('scheduled_for', { ascending: false })
        .limit(50)

    if (doseLogsError) {
      throw new Error(
        `Failed to load dose logs: ${doseLogsError.message}`
      )
    }

    const context = {
      medications: medications ?? [],
      recent_dose_logs: doseLogs ?? [],
      today: new Date().toISOString(),
    }

    const messages = [
      {
        role: 'system',
        content:
          'You are the MediTrack assistant. Answer questions about the user’s medications, ' +
          'stock levels, refill needs, and dosage schedule using ONLY the JSON data provided below. ' +
          'Be concise and direct — a couple of sentences. Never invent medications not in the data. ' +
          'You are not a doctor: do not give medical advice, only report the user’s own tracked data.\n\n' +
          `DATA:\n${JSON.stringify(context)}`,
      },
      {
        role: 'user',
        content: question,
      },
    ]

    const groqRes = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: GROQ_TEXT_MODEL,
          messages,
          temperature: 0.3,
          max_tokens: 300,
        }),
      }
    )

    if (!groqRes.ok) {
      const text = await groqRes.text()
      throw new Error(`Groq API error: ${text}`)
    }

    const data = await groqRes.json()

    const answer =
      data.choices?.[0]?.message?.content ??
      'I could not generate an answer.'

    return new Response(
      JSON.stringify({ answer }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    )
  } catch (err) {
    console.error('chat-assistant error:', err)

    return new Response(
      JSON.stringify({
        error: String(err),
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    )
  }
})