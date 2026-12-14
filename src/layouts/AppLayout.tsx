import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { Compass, Home, ShoppingBag, Store, UserRound } from 'lucide-react'
import { useCart } from '../contexts/CartContext'

export function AppLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { items, message, dismissMessage } = useCart()
  const cartCount = items.reduce((count, item) => count + item.quantity, 0)

  useEffect(() => {
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [pathname])

  return (
    <div className="min-h-[100dvh] bg-[#f7f7f7] pb-20 md:pb-0">
      <header className="sticky top-0 z-40 border-b border-[#ececec] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <button onClick={() => navigate('/')} className="flex items-center gap-2" aria-label="Ir para início">
            <span className="grid size-9 place-items-center rounded-xl bg-[#ed1c24] text-lg font-black text-white">Z</span>
            <span className="hidden text-lg font-extrabold tracking-[.16em] text-[#171717] sm:block">ZUPPI</span>
          </button>
          <Link to="/carrinho" className="relative grid size-10 place-items-center rounded-full bg-[#fff0f1] text-[#ed1c24]" aria-label={`Carrinho, ${cartCount} ${cartCount === 1 ? 'item' : 'itens'}`}>
            <ShoppingBag size={20} />
            {cartCount > 0 && <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-[#171717] px-1 text-[10px] font-black text-white">{cartCount}</span>}
          </Link>
          <button onClick={() => navigate('/perfil')} className="grid size-10 place-items-center rounded-full bg-[#fff0f1] text-[#ed1c24]" aria-label="Perfil e conta">
            <UserRound size={20} />
          </button>
        </div>
      </header>

      <main className="mx-auto min-h-[calc(100dvh-4rem)] max-w-6xl">
        {message && <div role="status" className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-xl bg-[#fff7d6] px-4 py-3 text-sm font-bold text-[#5b4b1b]"><span>{message}</span><button type="button" onClick={dismissMessage} aria-label="Fechar mensagem" className="min-h-8 px-2">Fechar</button></div>}
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-[#ececec] bg-white px-2 pb-[max(.5rem,env(safe-area-inset-bottom))] pt-2 md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {[
            { to: '/', label: 'Início', icon: Home },
            { to: '/explorar', label: 'Explorar', icon: Compass },
            { to: '/categorias', label: 'Categorias', icon: ShoppingBag },
            { to: '/carrinho', label: 'Carrinho', icon: ShoppingBag },
            { to: '/vender', label: 'Vender', icon: Store },
          ].map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg py-1 text-[11px] font-bold ${isActive ? 'text-[#ed1c24]' : 'text-[#777777]'}`}>
              <Icon size={21} strokeWidth={2.2} />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
