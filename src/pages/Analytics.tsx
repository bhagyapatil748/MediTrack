import { useMemo } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from 'recharts'
import { format, subDays } from 'date-fns'
import Navbar from '../components/Navbar'
import ChatWidget from '../components/ChatWidget'
import { useMedications } from '../hooks/useMedications'
import { useDoseLogs } from '../hooks/useDoseLogs'

const PIE_COLORS = ['#1B4B43', '#E8A33D', '#94A3A3']

export default function Analytics() {
  const { medications } = useMedications()
  const { doseLogs } = useDoseLogs()

  const adherenceData = useMemo(() => {
    const taken = doseLogs.filter((d) => d.status === 'taken').length
    const missed = doseLogs.filter((d) => d.status === 'missed').length
    const pending = doseLogs.filter((d) => d.status === 'pending').length
    return [
      { name: 'Taken', value: taken },
      { name: 'Missed', value: missed },
      { name: 'Pending', value: pending },
    ].filter((d) => d.value > 0)
  }, [doseLogs])

  const last7Days = useMemo(() => {
    const days = Array.from({ length: 7 }).map((_, i) => subDays(new Date(), 6 - i))
    return days.map((day) => {
      const dayLogs = doseLogs.filter(
        (d) => new Date(d.scheduled_for).toDateString() === day.toDateString()
      )
      return {
        day: format(day, 'EEE'),
        taken: dayLogs.filter((d) => d.status === 'taken').length,
        missed: dayLogs.filter((d) => d.status === 'missed').length,
      }
    })
  }, [doseLogs])

  const stockByMedicine = useMemo(
    () =>
      medications.map((m) => ({
        name: m.name,
        remaining: m.quantity_remaining,
        threshold: m.refill_threshold,
      })),
    [medications]
  )

  const adherenceRate = useMemo(() => {
    const total = doseLogs.filter((d) => d.status !== 'pending').length
    const taken = doseLogs.filter((d) => d.status === 'taken').length
    return total === 0 ? 0 : Math.round((taken / total) * 100)
  }, [doseLogs])

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="font-display text-3xl text-pine mb-1">Analytics</h1>
        <p className="text-ink/60 text-sm mb-8">Adherence, stock, and trends across your medications.</p>

        <div className="grid sm:grid-cols-3 gap-4 mb-10">
          <div className="bg-white rounded-xl border border-pine/10 p-5">
            <p className="text-xs text-ink/50 uppercase tracking-wide mb-1">Adherence rate</p>
            <p className="font-display text-3xl text-pine">{adherenceRate}%</p>
          </div>
          <div className="bg-white rounded-xl border border-pine/10 p-5">
            <p className="text-xs text-ink/50 uppercase tracking-wide mb-1">Medications tracked</p>
            <p className="font-display text-3xl text-pine">{medications.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-pine/10 p-5">
            <p className="text-xs text-ink/50 uppercase tracking-wide mb-1">Doses logged</p>
            <p className="font-display text-3xl text-pine">{doseLogs.length}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl border border-pine/10 p-5">
            <h3 className="font-display text-lg text-ink mb-4">Taken vs. missed</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={adherenceData} dataKey="value" nameKey="name" outerRadius={90} label>
                  {adherenceData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl border border-pine/10 p-5">
            <h3 className="font-display text-lg text-ink mb-4">Last 7 days</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={last7Days}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8F3EE" />
                <XAxis dataKey="day" fontSize={12} />
                <YAxis fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="taken" stroke="#1B4B43" strokeWidth={2} />
                <Line type="monotone" dataKey="missed" stroke="#E8A33D" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-pine/10 p-5">
          <h3 className="font-display text-lg text-ink mb-4">Stock levels vs. refill threshold</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stockByMedicine}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8F3EE" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis fontSize={12} allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="remaining" fill="#1B4B43" radius={[4, 4, 0, 0]} />
              <Bar dataKey="threshold" fill="#E8A33D" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </main>
      <ChatWidget />
    </div>
  )
}
