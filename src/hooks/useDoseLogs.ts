import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../contexts/AuthContext'
import { Medication } from './useMedications'

export interface DoseLog {
  id: string
  user_id: string
  medication_id: string
  scheduled_for: string
  status: 'pending' | 'taken' | 'missed'
  taken_at: string | null
  source: 'auto' | 'manual'
  created_at: string
}

export function useDoseLogs() {
  const { user } = useAuth()
  const [doseLogs, setDoseLogs] = useState<DoseLog[]>([])
  const [loading, setLoading] = useState(true)

  const fetchDoseLogs = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data, error } = await supabase
      .from('dose_logs')
      .select('*')
      .order('scheduled_for', { ascending: true })
    if (!error && data) setDoseLogs(data as DoseLog[])
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchDoseLogs()
  }, [fetchDoseLogs])

  // Ensure today's scheduled doses exist for every medication (auto-generation, client-side fallback).
  const ensureTodayScheduled = async (medications: Medication[]) => {
    if (!user || medications.length === 0) return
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

    const rowsToInsert: Partial<DoseLog>[] = []
    for (const med of medications) {
      const timesPerDay = med.times_per_day || 1
      for (let i = 0; i < timesPerDay; i++) {
        const hour = Math.round((24 / (timesPerDay + 1)) * (i + 1))
        const key = `${med.id}_${hour}`
        if (existingSet.has(key)) continue
        const scheduled = new Date()
        scheduled.setHours(hour, 0, 0, 0)
        rowsToInsert.push({
          user_id: user.id,
          medication_id: med.id,
          scheduled_for: scheduled.toISOString(),
          status: 'pending',
          source: 'auto',
        })
      }
    }

    if (rowsToInsert.length > 0) {
      await supabase.from('dose_logs').insert(rowsToInsert)
      await fetchDoseLogs()
    }
  }

  const markDose = async (id: string, status: 'taken' | 'missed') => {
    const { data, error } = await supabase
      .from('dose_logs')
      .update({ status, taken_at: status === 'taken' ? new Date().toISOString() : null })
      .eq('id', id)
      .select()
      .single()
    if (!error && data) {
      setDoseLogs((prev) => prev.map((d) => (d.id === id ? (data as DoseLog) : d)))
    }
    return { error: error?.message ?? null }
  }

  const logManualDose = async (medicationId: string, status: 'taken' | 'missed') => {
    if (!user) return { error: 'Not authenticated' }
    const { data, error } = await supabase
      .from('dose_logs')
      .insert([
        {
          user_id: user.id,
          medication_id: medicationId,
          scheduled_for: new Date().toISOString(),
          status,
          taken_at: status === 'taken' ? new Date().toISOString() : null,
          source: 'manual',
        },
      ])
      .select()
      .single()
    if (!error && data) setDoseLogs((prev) => [...prev, data as DoseLog])
    return { error: error?.message ?? null }
  }

  return { doseLogs, loading, refetch: fetchDoseLogs, ensureTodayScheduled, markDose, logManualDose }
}
