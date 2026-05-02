'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CATEGORIES } from '@/lib/categories'
import { CheckCircle } from 'lucide-react'

export default function AddExpensePage() {
  const router = useRouter()
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const daily = CATEGORIES.filter((c) => c.type === 'daily')
  const monthly = CATEGORIES.filter((c) => c.type === 'monthly')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!category) { setError('Please select a category'); return }
    setLoading(true)
    setError('')

    const res = await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, category, description, date }),
    })

    setLoading(false)
    if (res.ok) {
      setSuccess(true)
      setAmount('')
      setCategory('')
      setDescription('')
      setTimeout(() => setSuccess(false), 2500)
    } else {
      setError('Failed to add expense')
    }
  }

  return (
    <div className="max-w-2xl animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--text)' }}>Add Expense</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>Record a new transaction for May 2026</p>
      </div>

      {success && (
        <div className="mb-6 p-4 rounded-xl flex items-center gap-3 animate-fade-in"
          style={{ background: '#ecf4ec', border: '1px solid #c8e0c8' }}>
          <CheckCircle size={18} style={{ color: 'var(--green)' }} />
          <span className="text-sm font-medium" style={{ color: 'var(--green)' }}>Expense added successfully!</span>
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Amount */}
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Amount (₹)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-display text-lg font-bold" style={{ color: 'var(--accent)' }}>₹</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="input-field"
                style={{ paddingLeft: '2rem', fontSize: '1.1rem', fontFamily: 'JetBrains Mono, monospace' }}
                required
                min="1"
                step="0.01"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium mb-3" style={{ color: 'var(--text-muted)' }}>Category</label>

            <div className="mb-2">
              <p className="text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Daily Use</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {daily.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-medium transition-all"
                    style={{
                      background: category === cat.id ? cat.color + '20' : 'var(--bg-subtle)',
                      border: `1.5px solid ${category === cat.id ? cat.color : 'transparent'}`,
                      color: category === cat.id ? cat.color : 'var(--text-muted)',
                    }}
                  >
                    <span className="text-lg">{cat.icon}</span>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3">
              <p className="text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Monthly / Recurring</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {monthly.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-medium transition-all"
                    style={{
                      background: category === cat.id ? cat.color + '20' : 'var(--bg-subtle)',
                      border: `1.5px solid ${category === cat.id ? cat.color : 'transparent'}`,
                      color: category === cat.id ? cat.color : 'var(--text-muted)',
                    }}
                  >
                    <span className="text-lg">{cat.icon}</span>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-field"
              min="2026-05-01"
              max="2026-05-31"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Note (optional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Lunch at office canteen"
              className="input-field"
            />
          </div>

          {error && <p className="text-sm" style={{ color: 'var(--red)' }}>{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
            style={{ opacity: loading ? 0.7 : 1, padding: '0.75rem' }}
          >
            {loading ? 'Saving…' : 'Add Expense'}
          </button>
        </form>
      </div>
    </div>
  )
}
