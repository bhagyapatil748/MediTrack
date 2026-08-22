// Supabase Edge Function: scan-prescription
// Uses Groq Vision (multimodal LLM) to read a prescription slip / medicine strip photo
// and extract the medicine name + dosage as JSON.
//
// Secrets required (set via `supabase secrets set`):
//   GROQ_API_KEY

import { corsHeaders } from '../_shared/cors.ts'

const GROQ_API_KEY = Deno.env.get('GROQ_API_KEY')!
const GROQ_VISION_MODEL = 'llama-3.2-11b-vision-preview'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { image, mediaType } = await req.json()

    if (!image) {
      return new Response(JSON.stringify({ error: 'No image provided' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: GROQ_VISION_MODEL,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text:
                  'This is a photo of a prescription slip or a medicine strip/box. ' +
                  'Extract the medicine name and dosage strength. ' +
                  'Respond with ONLY a JSON object in this exact shape, no markdown, no extra text: ' +
                  '{"name": "<medicine name>", "dosage": "<dosage e.g. 500mg>"}. ' +
                  'If you cannot confidently read a field, use an empty string for it.',
              },
              {
                type: 'image_url',
                image_url: { url: `data:${mediaType || 'image/jpeg'};base64,${image}` },
              },
            ],
          },
        ],
        temperature: 0.1,
        max_tokens: 200,
      }),
    })

    if (!groqRes.ok) {
      const text = await groqRes.text()
      throw new Error(`Groq API error: ${text}`)
    }

    const data = await groqRes.json()
    const raw = data.choices?.[0]?.message?.content ?? '{}'
    const cleaned = raw.replace(/```json|```/g, '').trim()

    let parsed = { name: '', dosage: '' }
    try {
      parsed = JSON.parse(cleaned)
    } catch {
      // fall back to empty fields if the model didn't return clean JSON
    }

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
