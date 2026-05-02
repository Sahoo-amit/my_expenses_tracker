'use client'
import { useEffect, useState } from 'react'
import { CATEGORIES, getCategoryById } from '@/lib/categories'
import { TrendingUp, TrendingDown, PiggyBank, AlertTriangle, CheckCircle } from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const MONTH = 5
const YEAR = 2026

type Expense = { id: string; amount: number; category: string; date: string; description: string }

export default function MonthEndPage() {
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

  const catTotals: Record<string, number> = {}
  expenses.forEach((e) => {
    catTotals[e.category] = (catTotals[e.category] ?? 0) + e.amount
  })

  const pieData = Object.entries(catTotals).map(([cat, amt]) => ({
    name: getCategoryById(cat).label,
    value: amt,
    color: getCategoryById(cat).color,
    icon: getCategoryById(cat).icon,
  }))

  const topCat = pieData.sort((a, b) => b.value - a.value)[0]

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading…</div>
    </div>
  )

  return (
    <div className="max-w-4xl animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--text)' }}>May 2026 Summary</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>Your complete month-end financial report</p>
      </div>

      {/* Big numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="card text-center" style={{ borderTop: '3px solid var(--red)' }}>
          <TrendingDown size={24} className="mx-auto mb-2" style={{ color: 'var(--red)' }} />
          <div className="font-display text-3xl font-bold" style={{ color: 'var(--red)' }}>
            ₹{total.toLocaleString('en-IN')}
          </div>
          <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Total Expenses</div>
        </div>

        <div className="card text-center" style={{ borderTop: '3px solid var(--accent)' }}>
          <TrendingUp size={24} className="mx-auto mb-2" style={{ color: 'var(--accent)' }} />
          <div className="font-display text-3xl font-bold" style={{ color: 'var(--accent)' }}>
            {income > 0 ? `₹${income.toLocaleString('en-IN')}` : '—'}
          </div>
          <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Monthly Income</div>
        </div>

        <div
          className="card text-center"
          style={{ borderTop: `3px solid ${savings >= 0 ? 'var(--green)' : 'var(--red)'}` }}
        >
          <PiggyBank size={24} className="mx-auto mb-2" style={{ color: savings >= 0 ? 'var(--green)' : 'var(--red)' }} />
          <div className="font-display text-3xl font-bold" style={{ color: savings >= 0 ? 'var(--green)' : 'var(--red)' }}>
            {income > 0 ? `₹${Math.abs(savings).toLocaleString('en-IN')}` : '—'}
          </div>
          <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            {savings >= 0 ? 'Saved' : 'Over budget'}
          </div>
        </div>
      </div>

      {/* Savings assessment */}
      {income > 0 && (
        <div
          className="card mb-6 flex items-center gap-4"
          style={{
            background: savingsPct >= 20 ? '#ecf4ec' : savingsPct >= 0 ? 'var(--accent-light)' : '#fce7e7',
            border: `1px solid ${savingsPct >= 20 ? '#c8e0c8' : savingsPct >= 0 ? '#fde68a' : '#f5b8b8'}`,
          }}
        >
          {savingsPct >= 20 ? (
            <CheckCircle size={32} style={{ color: 'var(--green)', flexShrink: 0 }} />
          ) : (
            <AlertTriangle size={32} style={{ color: savingsPct >= 0 ? 'var(--accent)' : 'var(--red)', flexShrink: 0 }} />
          )}
          <div>
            <div className="font-display font-bold text-lg">
              {savingsPct >= 20
                ? `Excellent! You saved ${savingsPct.toFixed(1)}% of your income.`
                : savingsPct >= 0
                ? `You saved ${savingsPct.toFixed(1)}%. Aim for 20%+ next month.`
                : `You overspent by ₹${Math.abs(savings).toLocaleString('en-IN')}. Review your budget.`}
            </div>
            <div className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {topCat
                ? `Biggest spend: ${topCat.icon} ${topCat.name} (₹${topCat.value.toLocaleString('en-IN')})`
                : 'No spending recorded yet.'}
            </div>
          </div>
        </div>
      )}

      {/* Pie + breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h3 className="font-display text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>Spending Distribution</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" paddingAngle={2}
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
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
          ) : (
            <div className="flex items-center justify-center h-48 text-sm" style={{ color: 'var(--text-muted)' }}>No data</div>
          )}
        </div>

        <div className="card">
          <h3 className="font-display text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>Category Breakdown</h3>
          <div className="space-y-3">
            {pieData.map((d) => (
              <div key={d.name}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span>{d.icon} {d.name}</span>
                  <span className="font-mono-custom" style={{ color: 'var(--text)' }}>
                    ₹{d.value.toLocaleString('en-IN')}
                    {income > 0 && (
                      <span className="text-xs ml-1" style={{ color: 'var(--text-muted)' }}>
                        ({((d.value / income) * 100).toFixed(1)}%)
                      </span>
                    )}
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${total > 0 ? (d.value / total) * 100 : 0}%`,
                      background: d.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tips for next month */}
      <div className="card">
        <h3 className="font-display text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>Tips for Next Month</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { tip: 'Set a daily spending limit of ₹500 for food and snacks combined', icon: '🎯' },
            { tip: 'Review all subscriptions — cancel any unused ones before the billing date', icon: '📋' },
            { tip: 'Try the 50-30-20 rule: 50% needs, 30% wants, 20% savings', icon: '📐' },
            { tip: 'Track every petrol fill to monitor monthly fuel costs accurately', icon: '⛽' },
          ].map((t, i) => (
            <div key={i} className="flex gap-3 p-3 rounded-xl" style={{ background: 'var(--bg-subtle)' }}>
              <span className="text-xl">{t.icon}</span>
              <p className="text-sm" style={{ color: 'var(--text)' }}>{t.tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
