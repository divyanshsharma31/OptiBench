export function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatCurrency(value) {
  if (value == null || value === 0) return '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatLabel(value) {
  if (!value) return '—'
  return value.replace(/_/g, ' ')
}

export function truncate(text, max = 60) {
  if (!text) return '—'
  return text.length > max ? `${text.slice(0, max)}…` : text
}
