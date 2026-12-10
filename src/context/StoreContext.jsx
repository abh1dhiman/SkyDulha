import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { catalog, storeSettings } from '../data/catalog'
import { calculateCartSummary, getSafeOrderReference, hasInventoryForOrder, normalizeMoney } from '../lib/cart'
import { formatCurrency } from '../lib/formatters'
import { calculateCouponDiscount } from '../lib/coupons'
import { initialCategories, normalizeWatchCategory } from '../data/categories'
import { demoAdminCredentials, isDemoAdminEnabled, isSupabaseConfigured, supabaseClient } from '../lib/supabase'

const CART_KEY = 'watchlane-cart'
const ORDERS_KEY = 'watchlane-orders'
const ADMIN_KEY = 'watchlane-admin-session'
const CUSTOMER_KEY = 'watchlane-customer-session'
const ADDRESSES_KEY = 'watchlane-addresses'
const COUPONS_KEY = 'watchlane-coupons'
const ENQUIRIES_KEY = 'watchlane-enquiries'
const PRODUCTS_KEY = 'watchlane-products'

const StoreContext = createContext(null)

function readFromStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function StoreProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => readFromStorage(CART_KEY, []))
  const [adminSession, setAdminSession] = useState(() => (isSupabaseConfigured ? null : readFromStorage(ADMIN_KEY, null)))
  const [orders, setOrders] = useState(() => readFromStorage(ORDERS_KEY, []))
  const [customer, setCustomer] = useState(() => readFromStorage(CUSTOMER_KEY, null))
  const [addresses, setAddresses] = useState(() => readFromStorage(ADDRESSES_KEY, []))
  const [coupons, setCoupons] = useState(() => readFromStorage(COUPONS_KEY, [
    { id: 'welcome10', code: 'WELCOME10', type: 'percentage', value: 10, minCart: 100000, active: true, uses: 0 },
  ]))
  const [enquiries, setEnquiries] = useState(() => readFromStorage(ENQUIRIES_KEY, []))
  const [products, setProducts] = useState(() => (isSupabaseConfigured ? [] : readFromStorage(PRODUCTS_KEY, catalog)).map((product) => ({ ...product, category: normalizeWatchCategory(product.category) })))
  const [categories, setCategories] = useState(isSupabaseConfigured ? [] : initialCategories)
  const [catalogLoading, setCatalogLoading] = useState(Boolean(supabaseClient))
  const [catalogError, setCatalogError] = useState('')
  const [catalogRefreshKey, setCatalogRefreshKey] = useState(0)

  useEffect(() => {
    window.localStorage.setItem(CART_KEY, JSON.stringify(cartItems))
  }, [cartItems])

  useEffect(() => {
    window.localStorage.setItem(ADMIN_KEY, JSON.stringify(adminSession))
  }, [adminSession])

  useEffect(() => {
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders))
  }, [orders])

  useEffect(() => {
    if (!supabaseClient) return undefined

    const loadAdminProfile = async (session) => {
      if (!session?.user) {
        setAdminSession(null)
        return
      }

      const { data, error } = await supabaseClient
        .from('profiles')
        .select('display_name, role')
        .eq('id', session.user.id)
        .maybeSingle()

      if (error || data?.role !== 'admin') {
        setAdminSession(null)
        return
      }

      setAdminSession({
        email: session.user.email,
        role: data.role,
        displayName: data.display_name || 'Admin',
      })
    }

    supabaseClient.auth.getSession().then(({ data }) => loadAdminProfile(data.session))
    const { data: subscription } = supabaseClient.auth.onAuthStateChange((_event, session) => loadAdminProfile(session))
    return () => subscription.subscription.unsubscribe()
  }, [])

  useEffect(() => window.localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer)), [customer])
  useEffect(() => window.localStorage.setItem(ADDRESSES_KEY, JSON.stringify(addresses)), [addresses])
  useEffect(() => window.localStorage.setItem(COUPONS_KEY, JSON.stringify(coupons)), [coupons])
  useEffect(() => window.localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(enquiries)), [enquiries])
  useEffect(() => window.localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products)), [products])

  useEffect(() => {
    if (!supabaseClient) return undefined
    let cancelled = false
    setCatalogLoading(true)

    const loadCatalog = async () => {
      try {
        const [categoryResult, productResult] = await Promise.all([
          supabaseClient.from('categories').select('*').order('sort_order').order('title'),
          (adminSession?.role === 'admin'
            ? supabaseClient.from('products').select('*')
            : supabaseClient.from('products').select('*').eq('published', true).eq('archived', false)).order('created_at', { ascending: false }),
        ])
        if (cancelled) return
        const requestError = categoryResult.error || productResult.error
        if (requestError) throw requestError
        const categoryRows = categoryResult.data
        const productRows = productResult.data

        if (categoryRows) {
          setCategories(categoryRows.map((row) => ({
            id: row.id,
            slug: row.slug,
            title: row.title,
            description: row.description || '',
            imageUrl: row.image_url || '',
            published: row.published,
            sortOrder: row.sort_order ?? 0,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
          })).sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title)))
        }

        if (productRows) {
          setProducts(productRows.map((row) => ({
            id: row.id,
            slug: row.slug,
            sku: row.sku,
            title: row.title,
            category: row.category,
            subcategory: row.subcategory || '',
            priceCents: row.sale_price_inr || row.price_inr,
            originalPriceCents: row.sale_price_inr ? row.price_inr : null,
            salePriceCents: row.sale_price_inr || null,
            stock: row.stock_quantity,
            published: row.published,
            archived: row.archived || false,
            featured: row.featured || false,
            isNew: row.is_new || false,
            bestSeller: row.best_seller || false,
            badge: row.details?.badge || '',
            description: row.description || '',
            images: Array.isArray(row.images) ? row.images : [],
            colors: Array.isArray(row.colors) ? row.colors : [],
            sizes: Array.isArray(row.sizes) ? row.sizes : [],
            fabric: row.fabric || '',
            occasion: row.occasion || '',
            features: Array.isArray(row.details?.features) ? row.details.features : [],
            details: row.details || {},
            createdAt: row.created_at,
          })))
        }
        setCatalogError('')
      } catch (error) {
        if (!cancelled) setCatalogError(error.message || 'Could not load products and categories from Supabase.')
      } finally {
        if (!cancelled) setCatalogLoading(false)
      }
    }

    loadCatalog()
    return () => { cancelled = true }
  }, [adminSession?.role, catalogRefreshKey])

  const refreshCatalog = useCallback(() => setCatalogRefreshKey((current) => current + 1), [])

  const addToCart = (product, quantity = 1) => {
    setCartItems((current) => {
      const existing = current.find((item) => item.id === product.id)
      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock || 10) }
            : item,
        )
      }

      return [...current, { ...product, quantity: Math.min(quantity, product.stock || 1) }]
    })
  }

  const updateQuantity = (id, quantity) => {
    setCartItems((current) =>
      current
        .map((item) => (item.id === id ? { ...item, quantity: Math.min(item.stock, Math.max(1, Number(quantity || 1))) } : item))
        .filter((item) => item.quantity > 0),
    )
  }

  const removeFromCart = (id) => setCartItems((current) => current.filter((item) => item.id !== id))
  const clearCart = () => setCartItems([])

  const validateCoupon = (code, subtotal) => {
    const coupon = coupons.find((item) => item.code.toLowerCase() === String(code).trim().toLowerCase() && item.active)
    if (!coupon) throw new Error('That coupon is invalid or inactive.')
    if (subtotal < coupon.minCart) throw new Error(`Add ${formatCurrency(coupon.minCart - subtotal)} more to use this coupon.`)
    const eligibleSubtotal = coupon.productIds?.length
      ? cartItems.filter((item) => coupon.productIds.includes(item.id)).reduce((sum, item) => sum + item.priceCents * item.quantity, 0)
      : subtotal
    if (coupon.productIds?.length && eligibleSubtotal === 0) throw new Error('This coupon does not apply to the products in your cart.')
    const discount = calculateCouponDiscount(coupon, eligibleSubtotal)
    return { ...coupon, discount, eligibleSubtotal }
  }

  const addAddress = (address) => setAddresses((current) => [{ ...address, id: `address-${Date.now()}` }, ...current])
  const removeAddress = (id) => setAddresses((current) => current.filter((address) => address.id !== id))
  const loginCustomer = ({ email, name = '' }) => {
    const session = { email, name: name || email.split('@')[0], verified: false }
    setCustomer(session)
    return session
  }
  const logoutCustomer = () => setCustomer(null)
  const submitEnquiry = (payload) => {
    const enquiry = { ...payload, id: `enquiry-${Date.now()}`, status: 'new', createdAt: new Date().toISOString() }
    setEnquiries((current) => [enquiry, ...current])
    return enquiry
  }

  const saveProduct = async (product) => {
    const normalizedProduct = {
      ...product,
      priceCents: normalizeMoney(product.priceCents),
      stock: Math.max(0, Math.floor(Number(product.stock) || 0)),
      images: product.images.filter(Boolean),
    }
    if (supabaseClient) {
      const categoryRow = categories.find((category) => String(category.title || '').trim().toLocaleLowerCase() === String(normalizedProduct.category || '').trim().toLocaleLowerCase())
      if (!categoryRow) throw new Error(`The selected category “${normalizedProduct.category || '—'}” is not available in the catalog. Refresh categories and select one from the list.`)
      normalizedProduct.category = categoryRow.title
      const payload = {
        slug: normalizedProduct.slug,
        sku: normalizedProduct.sku,
        title: normalizedProduct.title,
        category: normalizedProduct.category,
        category_id: categoryRow.dbId || categoryRow.id,
        subcategory: normalizedProduct.subcategory || '',
        description: normalizedProduct.description,
        price_inr: normalizedProduct.originalPriceCents || normalizedProduct.priceCents,
        sale_price_inr: normalizedProduct.salePriceCents || null,
        stock_quantity: normalizedProduct.stock,
        published: normalizedProduct.published,
        archived: Boolean(normalizedProduct.archived),
        visible: normalizedProduct.published,
        featured: Boolean(normalizedProduct.featured),
        is_new: Boolean(normalizedProduct.isNew),
        best_seller: Boolean(normalizedProduct.bestSeller),
        colors: normalizedProduct.colors || [],
        sizes: normalizedProduct.sizes || [],
        fabric: normalizedProduct.fabric || '',
        occasion: normalizedProduct.occasion || '',
        images: normalizedProduct.images,
        details: {
          badge: normalizedProduct.badge || '',
          features: normalizedProduct.features || [],
        },
      }
      const { data, error } = normalizedProduct.dbId
        ? await supabaseClient.from('products').update(payload).eq('id', normalizedProduct.dbId).select().single()
        : await supabaseClient.from('products').insert(payload).select().single()
      if (error) throw error
      if (data) {
        normalizedProduct.id = data.id
        normalizedProduct.dbId = data.id
      }
    }
    setProducts((current) => {
      const exists = current.some((item) => item.id === normalizedProduct.id)
      return exists ? current.map((item) => item.id === normalizedProduct.id ? normalizedProduct : item) : [normalizedProduct, ...current]
    })
  }
  const removeProduct = async (id) => {
    if (supabaseClient) {
      const { error } = await supabaseClient.from('products').delete().eq('id', id)
      if (error) throw error
    }
    setProducts((current) => current.filter((product) => product.id !== id))
  }

  const saveCategory = async (category) => {
    const existingCategory = categories.find((item) => item.id === category.id || (category.dbId && (item.dbId || item.id) === category.dbId))
    const localId = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${categories.length}`
    let savedCategory = { ...category, id: category.id || `category-${localId}` }
    if (supabaseClient) {
      const payload = {
        slug: category.slug,
        title: category.title,
        description: category.description,
        image_url: category.imageUrl,
        published: category.published,
        sort_order: category.sortOrder,
      }
      const query = category.dbId
        ? supabaseClient.from('categories').update(payload).eq('id', category.dbId).select().single()
        : supabaseClient.from('categories').insert(payload).select().single()
      const { data, error } = await query
      if (error) throw error
      if (data) savedCategory = { ...category, id: data.id, dbId: data.id }
    }
    if (existingCategory && existingCategory.title !== savedCategory.title) {
      setProducts((current) => current.map((product) => product.category === existingCategory.title ? { ...product, category: savedCategory.title } : product))
    }
    setCategories((current) => {
      const exists = current.some((item) => item.id === savedCategory.id)
      return (exists ? current.map((item) => item.id === savedCategory.id ? savedCategory : item) : [...current, savedCategory])
        .sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title))
    })
  }

  const removeCategory = async (id) => {
    if (supabaseClient) {
      const { error } = await supabaseClient.from('categories').delete().eq('id', id)
      if (error) throw error
    }
    setCategories((current) => current.filter((category) => category.id !== id))
  }

  const summary = useMemo(
    () => calculateCartSummary(cartItems, storeSettings.shippingFeeInr, storeSettings.shippingThresholdInr),
    [cartItems],
  )

  const checkoutOrder = async ({ customerDetails, paymentMethod = 'cod', coupon = null }) => {
    if (!cartItems.length) throw new Error('Your cart is empty.')

    const normalizedItems = cartItems.map((item) => ({
      id: item.id,
      productId: item.id,
      title: item.title,
      sku: item.sku,
      priceCents: normalizeMoney(item.priceCents),
      quantity: Number(item.quantity || 1),
      stock: Number(item.stock || 0),
    }))

    if (!hasInventoryForOrder(normalizedItems)) {
      throw new Error('One or more items no longer have enough stock to complete this order.')
    }

    const order = {
      id: crypto.randomUUID ? crypto.randomUUID() : `order-${Date.now()}`,
      orderReference: getSafeOrderReference(),
      createdAt: new Date().toISOString(),
      customer: {
        name: customerDetails.name,
        email: customerDetails.email,
        phone: customerDetails.phone,
      },
      shippingAddress: {
        line1: customerDetails.line1,
        line2: customerDetails.line2 || '',
        city: customerDetails.city,
        country: customerDetails.country || 'India',
        pincode: customerDetails.pincode,
      },
      paymentMethod,
      paymentStatus: paymentMethod === 'online' ? 'awaiting_verification' : 'pending_cod',
      fulfilmentStatus: 'pending',
      items: normalizedItems.map((item) => ({
        ...item,
        lineTotal: item.quantity * item.priceCents,
      })),
      subtotal: summary.subtotal,
      discount: coupon?.discount || 0,
      shippingFee: summary.shipping,
      total: Math.max(0, summary.total - (coupon?.discount || 0)),
      currency: storeSettings.currency,
    }

    setOrders((current) => [order, ...current])
    if (coupon) setCoupons((current) => current.map((item) => item.id === coupon.id ? { ...item, uses: Number(item.uses || 0) + 1 } : item))
    clearCart()
    return order
  }

  const loginAdmin = async ({ email, password }) => {
    if (isDemoAdminEnabled && email === demoAdminCredentials.email && password === demoAdminCredentials.password) {
      const session = { email, role: 'admin', displayName: 'Development Admin', demo: true }
      setAdminSession(session)
      return session
    }
    if (!isSupabaseConfigured || !supabaseClient) throw new Error('Admin login requires configured Supabase credentials.')
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password })
    if (error) throw error
    const { data: profile, error: profileError } = await supabaseClient
      .from('profiles')
      .select('display_name, role')
      .eq('id', data.user.id)
      .single()
    if (profileError || profile?.role !== 'admin') {
      await supabaseClient.auth.signOut()
      throw new Error('This account is not authorized for store management.')
    }
    const session = { email: data.user.email, role: profile.role, displayName: profile.display_name || 'Admin' }
    setAdminSession(session)
    return session
  }

  const logoutAdmin = async () => {
    if (supabaseClient) {
      await supabaseClient.auth.signOut()
    }
    setAdminSession(null)
  }

  const value = useMemo(
    () => ({
      cartItems,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      summary,
      checkoutOrder,
      orders,
      customer,
      addresses,
      addAddress,
      removeAddress,
      loginCustomer,
      logoutCustomer,
      coupons,
      setCoupons,
      validateCoupon,
      enquiries,
      setEnquiries,
      products,
      saveProduct,
      removeProduct,
      categories,
      catalogLoading,
      catalogError,
      refreshCatalog,
      saveCategory,
      removeCategory,
      submitEnquiry,
      adminSession,
      loginAdmin,
      logoutAdmin,
      storeSettings,
      catalog: products,
    }),
    [adminSession, cartItems, orders, summary, customer, addresses, coupons, enquiries, products, categories, catalogLoading, catalogError, refreshCatalog],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('Store context must be used inside StoreProvider.')
  return context
}
