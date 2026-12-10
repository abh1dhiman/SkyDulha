import { storeSettings } from '../data/catalog'
import { formatCurrency } from './formatters'

export function getVariantLabel(variant) {
  if (typeof variant === 'string' || typeof variant === 'number') return String(variant)
  return String(variant?.label || variant?.name || variant?.value || '')
}

export function getProductPrice(product, selectedVariant = '') {
  const variant = product.variants?.find((item) => getVariantLabel(item) === selectedVariant)
  return variant?.discountedPriceCents
    ?? variant?.priceCents
    ?? product.discountedPriceCents
    ?? product.salePriceCents
    ?? product.priceCents
}

export function buildWhatsAppMessage({ product, quantity, selectedVariant, productUrl: _productUrl, priceCents }) {
  const productPrice = priceCents ?? getProductPrice(product, selectedVariant)
  const originalPrice = product.originalPriceCents ?? product.priceCents
  const variant = selectedVariant || product.variant || product.strap || product.accent || 'Not specified'
  const brand = product.brand || storeSettings.title
  const lines = [
    'Hello! I want to place an order for the following product.',
    '',
    '🛍️ *NEW PRODUCT ORDER*',
    '',
    `📦 Product Name: ${product.title}`,
    `🏷️ Brand: ${brand}`,
    `🆔 Product ID: ${product.sku || product.id}`,
    `🎨 Selected Variant: ${variant}`,
    `💰 Product Price: ${formatCurrency(productPrice)}`,
  ]

  if (originalPrice != null && productPrice !== originalPrice) {
    lines.push(`🏷️ Original Price: ${formatCurrency(originalPrice)}`)
    lines.push(`💸 Discounted Price: ${formatCurrency(productPrice)}`)
  }

  lines.push(
    `🔢 Quantity: ${quantity}`,
    '',
    '📝 Product Description:',
    product.description || 'Not provided',
    '',
    `🔗 Product Link:`,
  )

  if (product.images?.[0]) lines.push(`🖼️ Product Image: ${product.images[0]}`)

  lines.push('', 'Please confirm product availability and ordering details.', '', 'Thank you!')
  return lines.join('\n')
}

export function createWhatsAppUrl(number, message) {
  const normalizedNumber = String(number || '').replace(/\D/g, '')
  if (!/^\d{8,15}$/.test(normalizedNumber)) return ''
  return `https://wa.me/${normalizedNumber}?text=${encodeURIComponent(message)}`
}
