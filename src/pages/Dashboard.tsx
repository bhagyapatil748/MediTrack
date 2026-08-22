import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { CheckCircle2, XCircle, Circle, Mail, Loader2 } from 'lucide-react'
import Navbar from '../components/Navbar'
import ChatWidget from '../components/ChatWidget'
import { useMedications } from '../hooks/useMedications'
import { useDoseLogs } from '../hooks/useDoseLogs'
import { supabase } from '../lib/supabaseClient'

export default function Dashboard() {
  const { medications, loading: medsLoading, updateMedication } = useMedications()
  const { doseLogs, ensureTodayScheduled, markDose } = useDoseLogs()
  const [initialized, setInitialized] = useState(false)
  const [sendingEmail, setSendingEmail] = useState(false)
  const [emailNote, setEmailNote] = useState<string | null>(null)

  useEffect(() => {
    if (!medsLoading && medications.length > 0 && !initialized) {
      ensureTodayScheduled(medications)
      setInitialized(true)
    }
  }, [medsLoading, medications, initialized])

  const todayDoses = doseLogs.filter((d) => {
    const day = new Date(d.scheduled_for)
    const now = new Date()
    return day.toDateString() === now.toDateString()
  })

  const lowStock = medications.filter((m) => m.quantity_remaining <= m.refill_threshold)

  const medName = (id: string) => medications.find((m) => m.id === id)?.name ?? 'Unknown'

  const handleMarkTaken = async (doseId: string, medicationId: string) => {
    await markDose(doseId, 'taken')
    const med = medications.find((m) => m.id === medicationId)
    if (!med) return
    const newQuantity = Math.max(0, med.quantity_remaining - 1)
    await updateMedication(medicationId, { quantity_remaining: newQuantity })
    if (newQuantity <= med.refill_threshold) {
      try {
        await supabase.functions.invoke('send-refill-alert', { body: { medicationId } })
      } catch {
        // Non-fatal: stock updated even if the alert email fails to send.
      }
    }
  }

  const handleSummaryEmail = async () => {
    setSendingEmail(true)
    setEmailNote(null)
    try {
      const { error } = await supabase.functions.invoke('send-summary-email', { body: {} })
      if (error) throw error
      setEmailNote('Summary email sent \u2014 check your inbox.')
    } catch {
      setEmailNote('Could not send the email right now.')
    } finally {
      setSendingEmail(false)
    }
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
          <div>
            <h1 className="font-display text-3xl text-pine">Today \u2014 {format(new Date(), 'EEEE, MMM d')}</h1>
            <p className="text-ink/60 text-sm mt-1">Your dose schedule and stock at a glance.</p>
          </div>
          <button
            onClick={handleSummaryEmail}
            disabled={sendingEmail}
            className="focus-ring flex items-center gap-2 px-4 py-2 rounded-full bg-pine text-cream text-sm font-medium hover:bg-pine-light disabled:opacity-60"
          >
            {sendingEmail ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
            Email me a summary
          </button>
        </div>
        {emailNote && <p className="text-sm text-pine mb-6 -mt-4">{emailNote}</p>}

        {lowStock.length > 0 && (
          <div className="bg-amber/10 border border-amber/30 rounded-xl p-4 mb-8 text-sm text-amber-dark">
            <strong>{lowStock.length}</strong> medication{lowStock.length > 1 ? 's' : ''} running low:{' '}
            {lowStock.map((m) => m.name).join(', ')}.
          </div>
        )}

        <h2 className="font-display text-xl text-ink mb-4">Dose checklist</h2>
        {todayDoses.length === 0 ? (
          <p className="text-ink/60 text-sm">
            No doses scheduled yet today. Add a medication to generate a schedule.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {todayDoses.map((dose) => (
              <div
                key={dose.id}
                className="flex items-center justify-between bg-white rounded-xl border border-pine/10 px-4 py-3"
              >
                <div>
                  <p className="font-medium text-ink text-sm">{medName(dose.medication_id)}</p>
                  <p className="text-xs text-ink/50 font-mono">
                    {format(new Date(dose.scheduled_for), 'h:mm a')} \u00b7 {dose.status}
                  </p>
                </div>
                {dose.status === 'pending' ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleMarkTaken(dose.id, dose.medication_id)}
                      aria-label="Mark taken"
                      className="focus-ring p-2 rounded-full hover:bg-mint text-pine"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => markDose(dose.id, 'missed')}
                      aria-label="Mark missed"
                      className="focus-ring p-2 rounded-full hover:bg-red-50 text-red-500"
                    >
                      <XCircle className="w-5 h-5" />
                    </button>
                  </div>
                ) : dose.status === 'taken' ? (
                  <CheckCircle2 className="w-5 h-5 text-pine" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-400" />
                )}
              </div>
            ))}
          </div>
        )}
      </main>
      <ChatWidget />
    </div>
  )
}
