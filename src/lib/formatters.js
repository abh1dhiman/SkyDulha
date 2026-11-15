export function formatCurrency(amount, currency = 'INR') {
  const safeAmount = Number(amount || 0)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(safeAmount)
}

export function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

export function formatReference(value) {
  return (value || '').toString().toUpperCase()
}
