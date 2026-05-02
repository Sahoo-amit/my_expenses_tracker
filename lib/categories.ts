export type Category = {
  id: string
  label: string
  icon: string
  color: string
  type: 'daily' | 'monthly'
}

export const CATEGORIES: Category[] = [
  // Daily use
  { id: 'food', label: 'Food & Meals', icon: '🍱', color: '#e05252', type: 'daily' },
  { id: 'petrol', label: 'Petrol / Fuel', icon: '⛽', color: '#d97706', type: 'daily' },
  { id: 'snacks', label: 'Snacks & Beverages', icon: '☕', color: '#f59e0b', type: 'daily' },
  { id: 'transport', label: 'Transport', icon: '🚌', color: '#8b5cf6', type: 'daily' },
  { id: 'groceries', label: 'Groceries', icon: '🛒', color: '#3d7a3d', type: 'daily' },
  { id: 'shopping', label: 'Shopping', icon: '🛍️', color: '#ec4899', type: 'daily' },
  // Monthly / recurring
  { id: 'mobile_recharge', label: 'Mobile Recharge', icon: '📱', color: '#2563eb', type: 'monthly' },
  { id: 'electricity', label: 'Electricity Bill', icon: '⚡', color: '#ca8a04', type: 'monthly' },
  { id: 'food_subscription', label: 'Food Subscription', icon: '📦', color: '#7c3aed', type: 'monthly' },
  { id: 'streaming', label: 'Streaming / OTT', icon: '🎬', color: '#0891b2', type: 'monthly' },
  { id: 'rent', label: 'Rent / EMI', icon: '🏠', color: '#64748b', type: 'monthly' },
  { id: 'other', label: 'Other', icon: '💸', color: '#94a3b8', type: 'daily' },
]

export const getCategoryById = (id: string) =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1]
