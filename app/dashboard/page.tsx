'use client'
import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { TrendingUp, TrendingDown, Wallet, AlertCircle } from 'lucide-react'
import { getCategoryById } from '@/lib/categories'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'

const MONTH = 5
const YEAR = 2026
const TODAY = new Date(2026, 4, 1)

type Expense = {
  id: string
  amount: number
  category: string
  description: string
  date: string
}

function getSuggestions(expenses: Expense[], income: number) {
  const totals: Record<string, number> = {}
  expenses.forEach((e) => {
    totals[e.category] = (totals[e.category] ?? 0) + e.amount
  })

  const suggestions: string[] = []
  const total = Object.values(totals).reduce((a, b) => a + b, 0)

  if (totals['snacks'] > 1000) suggestions.push('🧃 Snack spending is ₹' + totals['snacks'].toFixed(0) + '. Try cutting it by 30% — pack homemade snacks!')
  if (totals['food'] > 5000) suggestions.push('🍱 Food expenses are high (₹' + totals['food'].toFixed(0) + '). Try meal prepping 3 days a week.')
  if (totals['streaming'] > 500 && totals['food_subscription'] > 0) suggestions.push('📦 You\'re paying for multiple subscriptions. Consider bundling or cancelling one.')
  if (totals['petrol'] > 3000) suggestions.push('⛽ Fuel costs are significant. Carpooling or switching to public transport 2 days/week can help.')
  if (income > 0 && total > income * 0.8) suggestions.push('⚠️ You\'ve spent over 80% of income. Review non-essential categories immediately.')
  if (suggestions.length === 0) suggestions.push('✅ Great discipline! Keep maintaining this spending pattern.')

  return suggestions
}

export default function DashboardPage() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [income, setIncome] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const [expRes, incRes] = await Promise.all([
        fetch(`/api/expenses?month=${MONTH}&year=${YEAR}`),
        fetch(`/api/income?month=${MONTH}&year=${YEAR}`),
      ])
      const expData = await expRes.json()
      const incData = await incRes.json()
      setExpenses(Array.isArray(expData) ? expData : [])
      setIncome(incData?.amount ?? 0)
      setLoading(false)
    }
    load()
  }, [])

  const total = expenses.reduce((s, e) => s + e.amount, 0)
  const savings = income - total
  const savingsPct = income > 0 ? (savings / income) * 100 : 0

  // Category breakdown for pie chart
  const catTotals: Record<string, number> = {}
  expenses.forEach((e) => {
    catTotals[e.category] = (catTotals[e.category] ?? 0) + e.amount
  })
  const pieData = Object.entries(catTotals).map(([cat, amt]) => ({
    name: getCategoryById(cat).label,
    value: amt,
    color: getCategoryById(cat).color,
  }))

  // Daily spending bar chart (last 7 days)
  const dailyMap: Record<string, number> = {}
  expenses.forEach((e) => {
    const day = format(new Date(e.date), 'dd MMM')
    dailyMap[day] = (dailyMap[day] ?? 0) + e.amount
  })
  const barData = Object.entries(dailyMap)
    .slice(-7)
    .map(([date, amount]) => ({ date, amount }))

  const suggestions = getSuggestions(expenses, income)
  const recentExpenses = [...expenses].slice(0, 5)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading…</div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--text)' }}>
          May 2026 Overview
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
          {format(TODAY, 'EEEE, MMMM d, yyyy')} · Tracking your spending journey
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Spent', value: `₹${total.toLocaleString('en-IN')}`, icon: TrendingDown, color: 'var(--red)', bg: '#fce7e7' },
          { label: 'Monthly Income', value: income > 0 ? `₹${income.toLocaleString('en-IN')}` : '—', icon: Wallet, color: 'var(--accent)', bg: 'var(--accent-light)' },
          { label: 'Savings', value: income > 0 ? `₹${savings.toLocaleString('en-IN')}` : '—', icon: TrendingUp, color: 'var(--green)', bg: '#ecf4ec' },
          { label: 'Savings Rate', value: income > 0 ? `${savingsPct.toFixed(1)}%` : '—', icon: TrendingUp, color: '#7c3aed', bg: '#f5f3ff' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card card-hover">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>{label}</p>
                <p className="font-display text-2xl font-bold" style={{ color }}>{value}</p>
              </div>
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: bg }}>
                <Icon size={17} style={{ color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Savings progress */}
      {income > 0 && (
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Budget used</span>
            <span className="text-sm font-mono-custom" style={{ color: 'var(--text)' }}>
              ₹{total.toLocaleString('en-IN')} / ₹{income.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${Math.min((total / income) * 100, 100)}%`,
                background: total / income > 0.8 ? 'var(--red)' : total / income > 0.6 ? 'var(--accent)' : 'var(--green)',
              }}
            />
          </div>
          <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>
            {((total / income) * 100).toFixed(1)}% of monthly income spent
          </p>
        </div>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Bar chart */}
        <div className="card">
          <h3 className="font-display text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>Daily Spending</h3>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                  formatter={(v: any) => [`₹${v}`, 'Spent']}
                />
                <Bar dataKey="amount" fill="var(--accent)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-sm" style={{ color: 'var(--text-muted)' }}>
              No expenses yet
            </div>
          )}
        </div>

        {/* Pie chart */}
        <div className="card">
          <h3 className="font-display text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>By Category</h3>
          {pieData.length > 0 ? (
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={2}>
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                    formatter={(v: any) => [`₹${v}`, '']}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {pieData.slice(0, 5).map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                      <span style={{ color: 'var(--text-muted)' }}>{d.name}</span>
                    </div>
                    <span className="font-mono-custom font-medium" style={{ color: 'var(--text)' }}>
                      ₹{d.value.toFixed(0)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-48 text-sm" style={{ color: 'var(--text-muted)' }}>
              No data yet
            </div>
          )}
        </div>
      </div>

      {/* Suggestions + Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Suggestions */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle size={16} style={{ color: 'var(--accent)' }} />
            <h3 className="font-display text-base font-semibold" style={{ color: 'var(--text)' }}>Smart Suggestions</h3>
          </div>
          <div className="space-y-3">
            {suggestions.map((s, i) => (
              <div
                key={i}
                className="p-3 rounded-lg text-sm"
                style={{ background: 'var(--bg-subtle)', color: 'var(--text)' }}
              >
                {s}
              </div>
            ))}
          </div>
        </div>

        {/* Recent expenses */}
        <div className="card">
          <h3 className="font-display text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>Recent Transactions</h3>
          {recentExpenses.length === 0 ? (
            <div className="text-sm text-center py-8" style={{ color: 'var(--text-muted)' }}>
              No expenses yet. <a href="/dashboard/add" style={{ color: 'var(--accent)' }}>Add one</a>
            </div>
          ) : (
            <div className="space-y-2">
              {recentExpenses.map((e) => {
                const cat = getCategoryById(e.category)
                return (
                  <div key={e.id} className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--border)' }}>
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
                        style={{ background: cat.color + '20' }}
                      >
                        {cat.icon}
                      </div>
                      <div>
                        <div className="text-sm font-medium" style={{ color: 'var(--text)' }}>{cat.label}</div>
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {e.description || format(new Date(e.date), 'MMM d')}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono-custom text-sm font-medium" style={{ color: 'var(--red)' }}>
                      −₹{e.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
