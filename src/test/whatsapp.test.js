import { describe, expect, it } from 'vitest'
import { buildWhatsAppMessage, createWhatsAppUrl, getProductPrice } from '../lib/whatsapp'

const product = {
  id: 'watch-1',
  slug: 'watch-1',
  sku: 'SKU-1',
  title: 'Aurora & Co. "Classic"',
  priceCents: 5000,
  discountedPriceCents: 4200,
  description: 'A refined watch with 50% off & free shipping.',
  images: ['https://example.com/watch.jpg'],
  strap: 'Steel bracelet',
}

describe('WhatsApp product orders', () => {
  it('builds a dynamic message with discounted price, quantity, product links, and safe encoding', () => {
    const message = buildWhatsAppMessage({
      product,
      quantity: 3,
      productUrl: 'https://shop.example/product/watch-1',
    })
    const url = createWhatsAppUrl('+91 98765 43210', message)

    expect(message).toContain('Product Name: Aurora & Co. "Classic"')
    expect(message).toContain('Brand: SKY Dulha Collection')
    expect(message).toContain('Product ID: SKU-1')
    expect(message).toContain('Selected Variant: Steel bracelet')
    expect(message).toContain('Product Price: ₹4,200')
    expect(message).toContain('Original Price: ₹5,000')
    expect(message).toContain('Quantity: 3')
    expect(message).toContain('50% off & free shipping.')
    expect(message).toContain('Product Image: https://example.com/watch.jpg')
    expect(url).toMatch(/^https:\/\/wa\.me\/919876543210\?text=/)
    expect(decodeURIComponent(url.split('?text=')[1])).toBe(message)
  })

  it('uses the selected variant price when provided', () => {
    const variantProduct = {
      ...product,
      variants: [
        { label: 'Small / Gold', priceCents: 6000 },
        { label: 'Large / Silver', priceCents: 7500 },
      ],
    }

    expect(getProductPrice(variantProduct, 'Large / Silver')).toBe(7500)
    expect(buildWhatsAppMessage({
      product: variantProduct,
      quantity: 1,
      selectedVariant: 'Large / Silver',
      productUrl: 'https://shop.example/product/watch-1',
      priceCents: getProductPrice(variantProduct, 'Large / Silver'),
    })).toContain('Product Price: ₹7,500')
  })

  it('rejects invalid WhatsApp numbers', () => {
    expect(createWhatsAppUrl('YOUR_WHATSAPP_NUMBER', 'hello')).toBe('')
  })
})
