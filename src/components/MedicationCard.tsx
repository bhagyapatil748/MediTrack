import { Pencil, Trash2, AlertTriangle } from 'lucide-react'
import { Medication } from '../hooks/useMedications'

interface Props {
  medication: Medication
  onEdit: (m: Medication) => void
  onDelete: (id: string) => void
}

export default function MedicationCard({ medication, onEdit, onDelete }: Props) {
  const low = medication.quantity_remaining <= medication.refill_threshold

  return (
    <div className="bg-white rounded-xl border border-pine/10 p-5 font-mono text-sm relative">
      <div className="flex justify-between items-start border-b border-pine/15 pb-3 mb-3">
        <div>
          <p className="font-display font-semibold text-base text-pine">{medication.name}</p>
          <p className="text-ink/60">
            {medication.dosage} \u00b7 {medication.frequency} \u00b7 {medication.times_per_day}x/day
          </p>
        </div>
        {low && (
          <span className="flex items-center gap-1 text-xs bg-amber/20 text-amber-dark px-2 py-1 rounded-full">
            <AlertTriangle className="w-3 h-3" />
            Refill soon
          </span>
        )}
      </div>
      <div className="flex justify-between text-ink/70">
        <span>Remaining</span>
        <span className="text-pine font-semibold">{medication.quantity_remaining}</span>
      </div>
      <div className="flex justify-between text-ink/70">
        <span>Threshold</span>
        <span>{medication.refill_threshold}</span>
      </div>
      <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-pine/15">
        <button
          onClick={() => onEdit(medication)}
          className="focus-ring flex items-center gap-1 px-3 py-1.5 rounded-full text-xs hover:bg-mint text-pine"
        >
          <Pencil className="w-3 h-3" /> Edit
        </button>
        <button
          onClick={() => onDelete(medication.id)}
          className="focus-ring flex items-center gap-1 px-3 py-1.5 rounded-full text-xs hover:bg-red-50 text-red-600"
        >
          <Trash2 className="w-3 h-3" /> Delete
        </button>
      </div>
    </div>
  )
}
