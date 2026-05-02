'use client'
import { useEffect, useState } from 'react'
import { format, eachDayOfInterval } from 'date-fns'
import { getCategoryById } from '@/lib/categories'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { Trash2 } from 'lucide-react'

const MONTH = 5
const YEAR = 2026
const MONTH_START = new Date(2026, 4, 1)
const MONTH_END = new Date(2026, 4, 31)

type Expense = { id: string; amount: number; category: string; description: string; date: string }

export default function AnalyticsPage() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)

  const fetchExpenses = async () => {
    const res = await fetch(`/api/expenses?month=${MONTH}&year=${YEAR}`)
    const data = await res.json()
    setExpenses(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  useEffect(() => { fetchExpenses() }, [])

  const deleteExpense = async (id: string) => {
    await fetch(`/api/expenses/${id}`, { method: 'DELETE' })
    setExpenses((prev) => prev.filter((e) => e.id !== id))
  }

  // Category totals
  const catTotals: Record<string, number> = {}
  expenses.forEach((e) => {
    catTotals[e.category] = (catTotals[e.category] ?? 0) + e.amount
  })
  const categoryData = Object.entries(catTotals)
    .map(([cat, amt]) => ({
      name: getCategoryById(cat).label,
      amount: amt,
      icon: getCategoryById(cat).icon,
      color: getCategoryById(cat).color,
    }))
    .sort((a, b) => b.amount - a.amount)

  // Daily cumulative line
  const allDays = eachDayOfInterval({ start: MONTH_START, end: MONTH_END })
  let cumulative = 0
  const lineData = allDays.map((day) => {
    const dayStr = format(day, 'yyyy-MM-dd')
    const dayTotal = expenses
      .filter((e) => {
        const d = new Date(e.date)
        return (
          d.getFullYear() === day.getFullYear() &&
          d.getMonth() === day.getMonth() &&
          d.getDate() === day.getDate()
        )
      })
      .reduce((s, e) => s + e.amount, 0)
    cumulative += dayTotal
    return { date: format(day, 'd'), daily: dayTotal, cumulative }
  })

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading…</div>
    </div>
  )

  return (
    <div className="max-w-5xl animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--text)' }}>Analytics</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>Deep dive into your May 2026 spending patterns</p>
      </div>

      {/* Cumulative spend */}
      <div className="card mb-6">
        <h3 className="font-display text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>Cumulative Spending — May</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={lineData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} interval={2} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
            <Tooltip
              contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
              formatter={(v: any, name: string) => [`₹${v}`, name === 'cumulative' ? 'Total so far' : 'Daily']}
            />
            <Line type="monotone" dataKey="cumulative" stroke="var(--accent)" strokeWidth={2.5} dot={false} />
            <Line type="monotone" dataKey="daily" stroke="#8b5cf6" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Category bar */}
      <div className="card mb-6">
        <h3 className="font-display text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>Spending by Category</h3>
        {categoryData.length === 0 ? (
          <p className="text-sm text-center py-8" style={{ color: 'var(--text-muted)' }}>No data yet</p>
        ) : (
          <div className="space-y-3">
            {categoryData.map((d) => {
              const max = categoryData[0].amount
              return (
                <div key={d.name}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span style={{ color: 'var(--text)' }}>{d.icon} {d.name}</span>
                    <span className="font-mono-custom font-medium" style={{ color: 'var(--text)' }}>₹{d.amount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${(d.amount / max) * 100}%`, background: d.color }} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* All transactions */}
      <div className="card">
        <h3 className="font-display text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>All Transactions</h3>
        {expenses.length === 0 ? (
          <p className="text-sm text-center py-8" style={{ color: 'var(--text-muted)' }}>No expenses added yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Date', 'Category', 'Note', 'Amount', 'Action'].map((h) => (
                    <th key={h} className="text-left py-2 px-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                      {h === 'Action' ? '' : h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {expenses.map((e) => {
                  const cat = getCategoryById(e.category)
                  return (
                    <tr key={e.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td className="py-2.5 px-3 font-mono-custom text-xs" style={{ color: 'var(--text-muted)' }}>
                        {format(new Date(e.date), 'dd MMM')}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="flex items-center gap-1.5">
                          <span>{cat.icon}</span>
                          <span style={{ color: 'var(--text)' }}>{cat.label}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3" style={{ color: 'var(--text-muted)' }}>{e.description || '—'}</td>
                      <td className="py-2.5 px-3 font-mono-custom font-medium" style={{ color: 'var(--red)' }}>
                        −₹{e.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3">
                        <button
                          onClick={() => deleteExpense(e.id)}
                          className="p-1.5 rounded hover:bg-red-50 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} style={{ color: 'var(--red)' }} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
