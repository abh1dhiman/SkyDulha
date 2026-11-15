export const watchCategories = [
  'Classic',
  'Casual',
  'Luxury',
  'Sports & Rugged',
  'Chronograph',
  'Automatic & Mechanical',
  'Digital',
  'Smartwatches',
  'Vintage',
  'Minimalist',
  'Couple Watches',
  "Men's Watches",
  "Women's Watches",
  'Unisex Watches',
]

export function normalizeWatchCategory(category) {
  const mapped = category?.trim()
  if (!mapped) return category

  const aliases = {
    Dress: 'Classic',
    'Formal & Dress': 'Classic',
    Diver: 'Sports & Rugged',
    Elegant: 'Luxury',
    Heritage: 'Vintage',
    Field: 'Classic',
  }

  return aliases[mapped] || mapped
}
