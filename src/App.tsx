import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './layouts/AppLayout'
import { HomePage } from './pages/HomePage'
import { ExplorePage } from './pages/ExplorePage'
import { CategoriesPage } from './pages/CategoriesPage'
import { StoreDetailsPage } from './pages/StoreDetailsPage'
import { LoginPage, SignupPage } from './pages/AuthPages'
import { MerchantPage } from './pages/MerchantPage'
import { AdminPage } from './pages/AdminPage'
import { MerchantApplicationPage } from './pages/MerchantApplicationPage'
import { ProtectedRoute } from './components/ProtectedRoute'
import { CartProvider } from './contexts/CartContext'
import { CartPage } from './pages/CartPage'
import { ProductDetailsPage } from './pages/ProductDetailsPage'
import { ProfilePage } from './pages/ProfilePage'

function App() {
  const [showSplash, setShowSplash] = useState(() => !sessionStorage.getItem('zuppi-splash-seen'))

  useEffect(() => {
    if (!showSplash) return
    const timer = window.setTimeout(() => {
      sessionStorage.setItem('zuppi-splash-seen', '1')
      setShowSplash(false)
    }, 900)
    return () => window.clearTimeout(timer)
  }, [showSplash])

  if (showSplash) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-[#ed1c24] text-white">
        <div className="text-center">
          <div className="mx-auto grid size-24 place-items-center rounded-[28px] bg-white text-4xl font-black text-[#ed1c24] shadow-xl">Z</div>
          <h1 className="mt-5 text-2xl font-black tracking-[.2em]">ZUPPI</h1>
          <p className="mt-1 text-sm text-white/85">O comércio da sua região, mais perto.</p>
        </div>
      </div>
    )
  }

  return (
    <CartProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explorar" element={<ExplorePage />} />
          <Route path="/categorias" element={<CategoriesPage />} />
          <Route path="/loja/:storeId" element={<StoreDetailsPage />} />
          <Route path="/loja/:storeId/produto/:productId" element={<ProductDetailsPage />} />
          <Route path="/carrinho" element={<CartPage />} />
          <Route path="/perfil" element={<ProtectedRoute allowedRoles={['customer', 'merchant', 'administrator']}><ProfilePage /></ProtectedRoute>} />
          <Route path="/vender" element={<MerchantApplicationPage />} />
          <Route path="/comerciante" element={<ProtectedRoute allowedRoles={['merchant']}><MerchantPage /></ProtectedRoute>} />
          <Route path="/administracao" element={<ProtectedRoute allowedRoles={['administrator']}><AdminPage /></ProtectedRoute>} />
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<SignupPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </CartProvider>
  )
}

export default App
