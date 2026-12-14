import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Compass, Home, ShoppingBag, Store, UserRound } from 'lucide-react'

export function AppLayout() {
  const navigate = useNavigate()

  return (
    <div className="min-h-[100dvh] bg-[#f7f7f7] pb-20 md:pb-0">
      <header className="sticky top-0 z-40 border-b border-[#ececec] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <button onClick={() => navigate('/')} className="flex items-center gap-2" aria-label="Ir para início">
            <span className="grid size-9 place-items-center rounded-xl bg-[#ed1c24] text-lg font-black text-white">Z</span>
            <span className="hidden text-lg font-extrabold tracking-[.16em] text-[#171717] sm:block">ZUPPI</span>
          </button>
          <button onClick={() => navigate('/login')} className="grid size-10 place-items-center rounded-full bg-[#fff0f1] text-[#ed1c24]" aria-label="Entrar">
            <UserRound size={20} />
          </button>
        </div>
      </header>

      <main className="mx-auto min-h-[calc(100dvh-4rem)] max-w-6xl">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-[#ececec] bg-white px-2 pb-[max(.5rem,env(safe-area-inset-bottom))] pt-2 md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4">
          {[
            { to: '/', label: 'Início', icon: Home },
            { to: '/explorar', label: 'Explorar', icon: Compass },
            { to: '/categorias', label: 'Categorias', icon: ShoppingBag },
            { to: '/vender', label: 'Vender', icon: Store },
          ].map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `flex flex-col items-center gap-1 rounded-lg py-1 text-[11px] font-bold ${isActive ? 'text-[#ed1c24]' : 'text-[#777777]'}`}>
              <Icon size={21} strokeWidth={2.2} />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
