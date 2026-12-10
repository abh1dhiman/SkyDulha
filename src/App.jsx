import { Navigate, Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import { StoreProvider, useStore } from './context/StoreContext'
import HomePage from './pages/HomePage'
import ShopPage from './pages/ShopPage'
import ProductPage from './pages/ProductPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import OrderConfirmationPage from './pages/OrderConfirmationPage'
import NotFoundPage from './pages/NotFoundPage'
import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminProductsPage from './pages/admin/AdminProductsPage'
import AdminOrdersPage from './pages/admin/AdminOrdersPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'
import ProtectedRoute from './pages/admin/ProtectedRoute'
import ErrorBoundary from './components/ErrorBoundary'
import { ContactPage, LegalPage } from './pages/CustomerPages'
import { AdminAnalyticsPage, AdminEnquiriesPage } from './pages/admin/AdminOperationsPage'
import AdminCouponsPage from './pages/admin/AdminCouponsPage'
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage'

function AppShell() {
  const { adminSession } = useStore()

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <Header />
      <main className="mx-auto w-full max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/category/:slug" element={<ShopPage />} />
          <Route path="/collection/:slug" element={<ShopPage />} />
          <Route path="/search" element={<ShopPage />} />
          <Route path="/product/:slug" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
          <Route path="/checkout/success" element={<OrderConfirmationPage />} />
          <Route path="/checkout/failure" element={<LegalPage title="Payment pending"><p>Your payment was not confirmed by the provider. No paid status is shown until the server verifies gateway evidence. You can return to your cart and try again.</p></LegalPage>} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<LegalPage title="Frequently asked questions"><p>Orders are dispatched after confirmation. Delivery estimates depend on destination and serviceability. COD is available where permitted.</p><p>For product questions, use the concierge form and include the watch reference where possible.</p></LegalPage>} />
          <Route path="/shipping-policy" element={<LegalPage title="Shipping policy"><p>Place your order directly through WhatsApp. Our team will assist you with product details, availability, shipping charges, and delivery information before confirming your order.</p></LegalPage>} />
          <Route path="/return-policy" element={<LegalPage title="Return policy"><p>Returns are reviewed against the delivery date, product condition, and the applicable order policy. No return is marked refunded until the reconciliation step is complete.</p></LegalPage>} />
          <Route path="/privacy-policy" element={<LegalPage title="Privacy policy"><p>We use customer information to fulfil orders, provide support, and maintain account security. We do not expose private addresses, payment credentials, or support messages publicly.</p></LegalPage>} />
          <Route path="/terms" element={<LegalPage title="Terms"><p>Prices, inventory, and delivery estimates are validated at checkout. External payment and courier services are only treated as active when their configured integrations confirm success.</p></LegalPage>} />
          <Route path="/admin/login" element={adminSession ? <Navigate to="/admin" replace /> : <AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <ProtectedRoute>
                <AdminProductsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <ProtectedRoute>
                <AdminOrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute>
                <AdminSettingsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/admin/coupons" element={<ProtectedRoute><AdminCouponsPage /></ProtectedRoute>} />
          <Route path="/admin/categories" element={<ProtectedRoute><AdminCategoriesPage /></ProtectedRoute>} />
          <Route path="/admin/categories/:slug/products" element={<ProtectedRoute><AdminProductsPage /></ProtectedRoute>} />
          <Route path="/admin/enquiries" element={<ProtectedRoute><AdminEnquiriesPage /></ProtectedRoute>} />
          <Route path="/admin/analytics" element={<ProtectedRoute><AdminAnalyticsPage /></ProtectedRoute>} />
          <Route path="/admin/products/new" element={<ProtectedRoute><AdminProductsPage /></ProtectedRoute>} />
          <Route path="/admin/products/:id/edit" element={<ProtectedRoute><AdminProductsPage /></ProtectedRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary><StoreProvider><AppShell /></StoreProvider></ErrorBoundary>
  )
}
