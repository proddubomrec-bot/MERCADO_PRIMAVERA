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

function App() {
  const [showSplash, setShowSplash] = useState(() => !sessionStorage.getItem('mp-splash-seen'))

  useEffect(() => {
    if (!showSplash) return
    const timer = window.setTimeout(() => {
      sessionStorage.setItem('mp-splash-seen', '1')
      setShowSplash(false)
    }, 900)
    return () => window.clearTimeout(timer)
  }, [showSplash])

  if (showSplash) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-[#16794a] text-white">
        <div className="text-center">
          <div className="mx-auto grid size-24 place-items-center rounded-[28px] bg-white text-3xl font-black text-[#16794a] shadow-xl">MP</div>
          <h1 className="mt-5 text-2xl font-black">Mercado Primavera</h1>
          <p className="mt-1 text-sm text-white/75">O comércio local mais perto de você</p>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/explorar" element={<ExplorePage />} />
        <Route path="/categorias" element={<CategoriesPage />} />
        <Route path="/loja/:storeId" element={<StoreDetailsPage />} />
        <Route path="/comerciante" element={<MerchantPage />} />
        <Route path="/administracao" element={<AdminPage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<SignupPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
