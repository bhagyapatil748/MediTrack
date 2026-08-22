import { useState, FormEvent, ChangeEvent } from 'react'
import { X, Camera, Loader2 } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { Medication, MedicationInput } from '../hooks/useMedications'

interface Props {
  initial?: Medication | null
  onClose: () => void
  onSubmit: (input: MedicationInput) => Promise<{ error: string | null }>
}

export default function MedicationForm({ initial, onClose, onSubmit }: Props) {
  const [name, setName] = useState(initial?.name ?? '')
  const [dosage, setDosage] = useState(initial?.dosage ?? '')
  const [frequency, setFrequency] = useState(initial?.frequency ?? 'once_daily')
  const [timesPerDay, setTimesPerDay] = useState(initial?.times_per_day ?? 1)
  const [quantity, setQuantity] = useState(initial?.quantity_remaining ?? 30)
  const [threshold, setThreshold] = useState(initial?.refill_threshold ?? 5)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [scanNote, setScanNote] = useState<string | null>(null)

  const handleImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setScanning(true)
    setScanNote(null)
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve((reader.result as string).split(',')[1])
        reader.onerror = reject
        reader.readAsDataURL(file)
      })

      const { data, error } = await supabase.functions.invoke('scan-prescription', {
        body: { image: base64, mediaType: file.type },
      })

      if (error) throw error

      if (data?.name) setName(data.name)
      if (data?.dosage) setDosage(data.dosage)
      setScanNote('Scanned successfully \u2014 review the fields below before saving.')
    } catch (err: any) {
      setScanNote('Could not read the image. You can still fill the form manually.')
    } finally {
      setScanning(false)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    const { error } = await onSubmit({
      name,
      dosage,
      frequency,
      times_per_day: Number(timesPerDay),
      quantity_remaining: Number(quantity),
      refill_threshold: Number(threshold),
    })
    setSaving(false)
    if (error) setError(error)
    else onClose()
  }

  return (
    <div className="fixed inset-0 bg-ink/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="focus-ring absolute top-4 right-4 p-1 rounded-full hover:bg-mint"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
        <h2 className="font-display text-xl text-pine mb-4">
          {initial ? 'Edit medication' : 'Add medication'}
        </h2>

        {!initial && (
          <label className="focus-ring flex items-center justify-center gap-2 border-2 border-dashed border-pine/25 rounded-xl py-4 mb-4 cursor-pointer text-sm text-pine hover:bg-mint transition-colors">
            {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
            {scanning ? 'Reading image\u2026' : 'Scan a prescription or strip photo'}
            <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
          </label>
        )}
        {scanNote && <p className="text-xs text-ink/60 mb-4">{scanNote}</p>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-ink/70 mb-1">Medicine name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="focus-ring w-full rounded-lg border border-pine/20 px-3 py-2 text-sm"
              placeholder="e.g. Atorvastatin"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink/70 mb-1">Dosage</label>
              <input
                required
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                className="focus-ring w-full rounded-lg border border-pine/20 px-3 py-2 text-sm"
                placeholder="e.g. 20mg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/70 mb-1">Times per day</label>
              <input
                type="number"
                min={1}
                max={6}
                required
                value={timesPerDay}
                onChange={(e) => setTimesPerDay(Number(e.target.value))}
                className="focus-ring w-full rounded-lg border border-pine/20 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink/70 mb-1">Frequency label</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="focus-ring w-full rounded-lg border border-pine/20 px-3 py-2 text-sm"
            >
              <option value="once_daily">Once daily</option>
              <option value="twice_daily">Twice daily</option>
              <option value="thrice_daily">Thrice daily</option>
              <option value="as_needed">As needed</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink/70 mb-1">Quantity remaining</label>
              <input
                type="number"
                min={0}
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="focus-ring w-full rounded-lg border border-pine/20 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/70 mb-1">Refill threshold</label>
              <input
                type="number"
                min={0}
                required
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="focus-ring w-full rounded-lg border border-pine/20 px-3 py-2 text-sm"
              />
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={saving}
            className="focus-ring w-full py-2.5 rounded-full bg-pine text-cream font-medium hover:bg-pine-light transition-colors disabled:opacity-60 mt-2"
          >
            {saving ? 'Saving\u2026' : initial ? 'Save changes' : 'Add medication'}
          </button>
        </form>
      </div>
    </div>
  )
}
