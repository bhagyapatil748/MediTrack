import { useState } from 'react'
import { Plus } from 'lucide-react'
import Navbar from '../components/Navbar'
import ChatWidget from '../components/ChatWidget'
import MedicationCard from '../components/MedicationCard'
import MedicationForm from '../components/MedicationForm'
import { useMedications, Medication } from '../hooks/useMedications'

export default function Medications() {
  const { medications, loading, addMedication, updateMedication, deleteMedication } = useMedications()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Medication | null>(null)

  const openAdd = () => {
    setEditing(null)
    setShowForm(true)
  }

  const openEdit = (m: Medication) => {
    setEditing(m)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Delete this medication? This cannot be undone.')) {
      await deleteMedication(id)
    }
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl text-pine">Medications</h1>
            <p className="text-ink/60 text-sm mt-1">Everything you\u2019re currently taking.</p>
          </div>
          <button
            onClick={openAdd}
            className="focus-ring flex items-center gap-2 px-4 py-2 rounded-full bg-amber text-ink text-sm font-medium hover:bg-amber-dark"
          >
            <Plus className="w-4 h-4" /> Add medication
          </button>
        </div>

        {loading ? (
          <p className="text-ink/60 text-sm">Loading\u2026</p>
        ) : medications.length === 0 ? (
          <div className="bg-white border border-dashed border-pine/20 rounded-xl p-10 text-center">
            <p className="text-ink/60 mb-4">No medications yet. Add your first one to get started.</p>
            <button
              onClick={openAdd}
              className="focus-ring px-5 py-2 rounded-full bg-pine text-cream text-sm font-medium hover:bg-pine-light"
            >
              Add medication
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {medications.map((m) => (
              <MedicationCard key={m.id} medication={m} onEdit={openEdit} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </main>

      {showForm && (
        <MedicationForm
          initial={editing}
          onClose={() => setShowForm(false)}
          onSubmit={(input) => (editing ? updateMedication(editing.id, input) : addMedication(input))}
        />
      )}
      <ChatWidget />
    </div>
  )
}
