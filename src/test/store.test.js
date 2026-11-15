import { describe, expect, it } from 'vitest'
import { calculateCartSummary } from '../lib/cart'
import { formatCurrency } from '../lib/formatters'
import { calculateCouponDiscount } from '../lib/coupons'

describe('cart calculations', () => {
  it('adds shipping for carts below the threshold', () => {
    const summary = calculateCartSummary(
      [
        { priceCents: 1000, quantity: 1 },
        { priceCents: 500, quantity: 1 },
      ],
      149,
      2499,
    )

    expect(summary.subtotal).toBe(1500)
    expect(summary.shipping).toBe(149)
    expect(summary.total).toBe(1649)
  })

  it('formats Indian rupees without floating-point issues', () => {
    expect(formatCurrency(150000)).toBe('₹1,50,000')
  })

  it('applies a capped percentage coupon without negative totals', () => {
    expect(calculateCouponDiscount({ active: true, type: 'percentage', value: 30, maxDiscount: 12000, minCart: 0 }, 80000)).toBe(12000)
  })

  it('rejects expired and exhausted coupons', () => {
    expect(() => calculateCouponDiscount({ active: true, type: 'fixed', value: 1000, minCart: 0, endsAt: '2020-01-01T00:00:00.000Z' }, 5000)).toThrow('expired')
    expect(() => calculateCouponDiscount({ active: true, type: 'fixed', value: 1000, minCart: 0, usageLimit: 1, uses: 1 }, 5000)).toThrow('usage limit')
  })
})
