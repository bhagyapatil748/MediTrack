import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../contexts/AuthContext'

export interface Medication {
  id: string
  user_id: string
  name: string
  dosage: string
  frequency: string
  times_per_day: number
  quantity_remaining: number
  refill_threshold: number
  created_at: string
}

export type MedicationInput = Omit<Medication, 'id' | 'user_id' | 'created_at'>

export function useMedications() {
  const { user } = useAuth()
  const [medications, setMedications] = useState<Medication[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchMedications = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data, error } = await supabase
      .from('medications')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setMedications(data as Medication[])
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchMedications()
  }, [fetchMedications])

  const addMedication = async (input: MedicationInput) => {
    if (!user) return { error: 'Not authenticated' }
    const { data, error } = await supabase
      .from('medications')
      .insert([{ ...input, user_id: user.id }])
      .select()
      .single()
    if (!error && data) setMedications((prev) => [data as Medication, ...prev])
    return { error: error?.message ?? null }
  }

  const updateMedication = async (id: string, input: Partial<MedicationInput>) => {
    const { data, error } = await supabase
      .from('medications')
      .update(input)
      .eq('id', id)
      .select()
      .single()
    if (!error && data) {
      setMedications((prev) => prev.map((m) => (m.id === id ? (data as Medication) : m)))
    }
    return { error: error?.message ?? null }
  }

  const deleteMedication = async (id: string) => {
    const { error } = await supabase.from('medications').delete().eq('id', id)
    if (!error) setMedications((prev) => prev.filter((m) => m.id !== id))
    return { error: error?.message ?? null }
  }

  return {
    medications,
    loading,
    error,
    refetch: fetchMedications,
    addMedication,
    updateMedication,
    deleteMedication,
  }
}
