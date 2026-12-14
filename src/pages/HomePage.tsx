import { useEffect, useState, type FormEvent } from 'react'
import { Search, MapPin, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { StoreCard } from '../components/StoreCard'
import { ProductCard } from '../components/ProductCard'
import { getPublicProducts, getPublicStores } from '../services/publicCatalog'
import type { Product, Store } from '../types'
import { supabase } from '../config/supabase'

export function HomePage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [stores, setStores] = useState<Store[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const isDemo = !supabase

  useEffect(() => {
    let active = true
    void getPublicStores().then(async result => {
      if (!active) return
      setStores(result)
      if (result[0]) {
        const catalog = await getPublicProducts(result[0].id)
        if (active) setProducts(catalog)
      }
    }).catch(error => {
      if (active) setMessage(error instanceof Error ? error.message : 'Falha ao carregar o catálogo.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    navigate(query.trim() ? `/explorar?q=${encodeURIComponent(query.trim())}` : '/explorar')
  }
  return (
    <div className="px-4 pb-8 pt-5">
      <div className="mb-5 flex items-center justify-between">
        <button className="flex items-center gap-2 text-left" onClick={() => navigate('/explorar')}>
          <span className="grid size-9 place-items-center rounded-full bg-[#fff0f1] text-[#ed1c24]"><MapPin size={18} /></span>
          <span><span className="block text-xs text-[#777777]">Localização ilustrativa</span><strong className="text-sm text-[#171717]">Região demonstrativa</strong></span>
        </button>
      </div>
      <form onSubmit={search} className="mb-5 flex h-12 w-full items-center gap-3 rounded-2xl border border-[#e6e6e6] bg-white px-4 text-sm text-[#777777] shadow-sm">
        <Search size={19} />
        <input value={query} onChange={event => setQuery(event.target.value)} aria-label={isDemo ? 'Buscar estabelecimentos de demonstração' : 'Buscar estabelecimentos'} className="w-full outline-none" placeholder={isDemo ? 'Buscar estabelecimentos de exemplo' : 'Buscar estabelecimentos'} />
        <button className="font-bold text-[#ed1c24]">Buscar</button>
      </form>

      <section className="mb-7 rounded-3xl bg-[#ed1c24] px-5 py-7 text-white">
        <p className="text-xs font-black uppercase tracking-[.18em] text-[#ffd84d]">{isDemo ? 'ZUPPI • DEMONSTRAÇÃO' : 'ZUPPI • COMÉRCIO LOCAL'}</p>
        <h1 className="mt-2 max-w-sm text-3xl font-black leading-tight">Tudo perto de você, em um só lugar.</h1>
        <button onClick={() => navigate('/explorar')} className="mt-5 rounded-xl bg-[#ffd84d] px-5 py-3 text-sm font-black text-[#171717]">Explorar estabelecimentos</button>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-black text-[#171717]">Lojas próximas</h2>
          <button onClick={() => navigate('/explorar')} className="flex items-center text-sm font-bold text-[#ed1c24]">Ver todas <ChevronRight size={17} /></button>
        </div>
        {isDemo && <p className="mb-3 text-xs font-bold text-[#777777]">Lojas, preços e ofertas abaixo são exemplos e não estão disponíveis para compra.</p>}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map(store => <StoreCard key={store.id} store={store} />)}
        </div>
        {loading && <p className="text-sm text-[#777777]">Carregando estabelecimentos...</p>}
        {!loading && !message && stores.length === 0 && <p className="rounded-xl bg-white p-4 text-sm text-[#777777]">Nenhum estabelecimento aberto no momento.</p>}
      </section>

      {products.length > 0 && <section className="mt-8">
        <h2 className="mb-3 text-xl font-black text-[#171717]">{isDemo ? 'Ofertas de demonstração' : `Produtos de ${stores[0]?.name ?? 'estabelecimento'}`}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {products.map(product => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>}
      {message && <p role="alert" className="mt-5 rounded-xl bg-[#fff0f1] p-4 text-sm">{message}</p>}
    </div>
  )
}
