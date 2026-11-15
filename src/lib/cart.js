export function calculateCartSummary(items, shippingFeeInr, shippingThresholdInr) {
  const subtotal = items.reduce((sum, item) => sum + Number(item.priceCents) * Number(item.quantity), 0)
  const shipping = subtotal >= shippingThresholdInr ? 0 : shippingFeeInr
  const total = subtotal + shipping

  return {
    subtotal,
    shipping,
    total,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
  }
}

export function getSafeOrderReference() {
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase()
  return `WL-${Date.now().toString().slice(-6)}-${suffix}`
}

export function normalizeMoney(value) {
  return Math.max(0, Math.round(Number(value || 0)))
}

export function hasInventoryForOrder(items) {
  return items.every((item) => item.quantity <= item.stock)
}
