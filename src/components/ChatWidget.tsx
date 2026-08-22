import { useState, FormEvent, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Loader2 } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Ask me things like "what\u2019s low on stock?" or "what\u2019s my schedule today?"' },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  const handleSend = async (e: FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return
    const question = input.trim()
    setMessages((prev) => [...prev, { role: 'user', content: question }])
    setInput('')
    setLoading(true)
    try {
      const { data, error } = await supabase.functions.invoke('chat-assistant', {
        body: { question },
      })
      if (error) throw error
      setMessages((prev) => [...prev, { role: 'assistant', content: data?.answer ?? 'No answer returned.' }])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Something went wrong reaching the assistant. Please try again.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Open assistant"
        className="focus-ring fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-amber text-ink shadow-lg flex items-center justify-center hover:bg-amber-dark transition-colors"
      >
        {open ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-6 z-40 w-80 max-w-[calc(100vw-3rem)] bg-white rounded-2xl border border-pine/15 shadow-xl flex flex-col h-96">
          <div className="px-4 py-3 border-b border-pine/10 font-display text-pine font-semibold">
            MediTrack Assistant
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-sm">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] px-3 py-2 rounded-xl ${
                  m.role === 'user' ? 'bg-pine text-cream ml-auto' : 'bg-mint text-ink'
                }`}
              >
                {m.content}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-ink/50 text-xs">
                <Loader2 className="w-3 h-3 animate-spin" /> Thinking\u2026
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <form onSubmit={handleSend} className="p-3 border-t border-pine/10 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your medicines\u2026"
              className="focus-ring flex-1 rounded-full border border-pine/20 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="focus-ring w-9 h-9 rounded-full bg-pine text-cream flex items-center justify-center hover:bg-pine-light disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  )
}
