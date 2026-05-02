'use client'
import { useEffect, useState } from 'react'
import { CheckCircle, Wallet } from 'lucide-react'

const MONTH = 5
const YEAR = 2026

export default function IncomePage() {
  const [income, setIncome] = useState('')
  const [saved, setSaved] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    fetch(`/api/income?month=${MONTH}&year=${YEAR}`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.amount) {
          setIncome(data.amount.toString())
          setSaved(data.amount)
        }
        setLoading(false)
      })
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const res = await fetch('/api/income', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: parseFloat(income), month: MONTH, year: YEAR }),
    })
    setSaving(false)
    if (res.ok) {
      setSaved(parseFloat(income))
      setSuccess(true)
      setTimeout(() => setSuccess(false), 2500)
    }
  }

  return (
    <div className="max-w-lg animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--text)' }}>Monthly Income</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>Set your income for May 2026 to track savings</p>
      </div>

      {success && (
        <div className="mb-6 p-4 rounded-xl flex items-center gap-3 animate-fade-in"
          style={{ background: '#ecf4ec', border: '1px solid #c8e0c8' }}>
          <CheckCircle size={18} style={{ color: 'var(--green)' }} />
          <span className="text-sm font-medium" style={{ color: 'var(--green)' }}>Income saved!</span>
        </div>
      )}

      <div className="card mb-6">
        {saved > 0 && (
          <div className="mb-6 p-4 rounded-xl flex items-center gap-3"
            style={{ background: 'var(--accent-light)', border: '1px solid #fde68a' }}>
            <Wallet size={20} style={{ color: 'var(--accent)' }} />
            <div>
              <div className="text-xs font-medium" style={{ color: 'var(--accent)' }}>Current income for May</div>
              <div className="font-display text-2xl font-bold" style={{ color: 'var(--accent)' }}>
                ₹{saved.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
              Monthly income (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-display text-lg font-bold" style={{ color: 'var(--accent)' }}>₹</span>
              <input
                type="number"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                placeholder="e.g. 50000"
                className="input-field"
                style={{ paddingLeft: '2rem', fontSize: '1.1rem', fontFamily: 'JetBrains Mono, monospace' }}
                required
                min="1"
              />
            </div>
            <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>
              Include salary, freelance income, and any other sources
            </p>
          </div>

          <button
            type="submit"
            disabled={saving || loading}
            className="btn-primary w-full"
            style={{ padding: '0.75rem', opacity: saving ? 0.7 : 1 }}
          >
            {saving ? 'Saving…' : saved > 0 ? 'Update Income' : 'Set Income'}
          </button>
        </form>
      </div>

      <div className="card" style={{ background: 'var(--bg-subtle)', border: '1px dashed var(--border)' }}>
        <h3 className="font-display text-sm font-semibold mb-3" style={{ color: 'var(--text)' }}>Why track income?</h3>
        <ul className="space-y-2 text-sm" style={{ color: 'var(--text-muted)' }}>
          <li>📊 See exactly what percentage you're saving each month</li>
          <li>⚠️ Get alerts when you've spent over 80% of income</li>
          <li>🎯 Set realistic daily spending limits</li>
          <li>📅 View month-end savings in the summary report</li>
        </ul>
      </div>
    </div>
  )
}
