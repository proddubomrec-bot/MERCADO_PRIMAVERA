import { Search, MapPin, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { StoreCard } from '../components/StoreCard'
import { ProductCard } from '../components/ProductCard'
import { demoProducts, demoStores } from '../services/demoData'

export function HomePage() {
  const navigate = useNavigate()
  return (
    <div className="px-4 pb-8 pt-5">
      <div className="mb-5 flex items-center justify-between">
        <button className="flex items-center gap-2 text-left" onClick={() => navigate('/explorar')}>
          <span className="grid size-9 place-items-center rounded-full bg-[#eaf4ee] text-[#16794a]"><MapPin size={18} /></span>
          <span><span className="block text-xs text-[#7a847f]">Entregar em</span><strong className="text-sm text-[#183228]">Centro — Primavera</strong></span>
        </button>
      </div>
      <button onClick={() => navigate('/categorias')} className="mb-5 flex h-12 w-full items-center gap-3 rounded-2xl border border-[#e4e9e4] bg-white px-4 text-left text-sm text-[#98a39e] shadow-sm">
        <Search size={19} /> Buscar produtos ou lojas
      </button>

      <section className="mb-7 rounded-3xl bg-[#16794a] px-5 py-7 text-white">
        <p className="text-xs font-black uppercase tracking-[.18em] text-[#ffd84d]">Dados demonstrativos</p>
        <h1 className="mt-2 max-w-sm text-3xl font-black leading-tight">Tudo perto de você, em um só lugar.</h1>
        <button onClick={() => navigate('/explorar')} className="mt-5 rounded-xl bg-[#ffd84d] px-5 py-3 text-sm font-black text-[#183228]">Explorar estabelecimentos</button>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-black text-[#183228]">Lojas próximas</h2>
          <button onClick={() => navigate('/explorar')} className="flex items-center text-sm font-bold text-[#16794a]">Ver todas <ChevronRight size={17} /></button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {demoStores.map(store => <StoreCard key={store.id} store={store} />)}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-black text-[#183228]">Ofertas de hoje</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {demoProducts.map(product => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>
    </div>
  )
}
