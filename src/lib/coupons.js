import { normalizeMoney } from './cart'

export function calculateCouponDiscount(coupon, subtotal, now = new Date()) {
  if (!coupon || !coupon.active) throw new Error('That coupon is invalid or inactive.')
  if (coupon.startsAt && new Date(coupon.startsAt) > now) throw new Error('That coupon is not active yet.')
  if (coupon.endsAt && new Date(coupon.endsAt) <= now) throw new Error('That coupon has expired.')
  if (coupon.usageLimit != null && Number(coupon.uses || 0) >= coupon.usageLimit) throw new Error('That coupon has reached its usage limit.')
  if (subtotal < normalizeMoney(coupon.minCart)) throw new Error('Your cart does not meet the minimum spend for this coupon.')

  const rawDiscount = coupon.type === 'percentage'
    ? Math.floor(subtotal * Number(coupon.value || 0) / 100)
    : normalizeMoney(coupon.value)
  const cappedDiscount = coupon.maxDiscount == null ? rawDiscount : Math.min(rawDiscount, normalizeMoney(coupon.maxDiscount))
  return Math.min(subtotal, normalizeMoney(cappedDiscount))
}
