export const dulhaCategories = [
  'Sherwani',
  'Wedding Suits',
  'Indo-Western Outfits',
  'Kurta Pajama',
  'Jodhpuri Suits',
  'Blazers & Waistcoats',
  'Wedding Footwear',
  'Groom Accessories',
  'Pagdi & Safa',
  'Sehra',
  'Brooches & Kalgi',
  'Dupatta & Stoles',
  'Groom Jewellery',
  'Wedding Gift Sets',
]

export const dulhaCollections = [
  'Royal Dulha Collection',
  'Premium Wedding Collection',
  'Engagement Collection',
  'Reception Collection',
  'Haldi & Mehndi Collection',
  'Festive Collection',
]

export const initialCategories = [
  ...dulhaCategories,
  ...dulhaCollections,
].map((title, index) => ({
  id: `category-${index + 1}`,
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
  title,
  description: `Explore our curated ${title.toLowerCase()} range.`,
  imageUrl: '',
  published: true,
  sortOrder: index,
}))

export const watchCategories = dulhaCategories

export function normalizeWatchCategory(category) {
  return category?.trim() || 'Groom Accessories'
}
