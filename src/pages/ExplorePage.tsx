import { useEffect, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { StoreCard } from '../components/StoreCard'
import { getPublicStores } from '../services/publicCatalog'
import { supabase } from '../config/supabase'
import type { Store } from '../types'
import { useSearchParams } from 'react-router-dom'

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [stores, setStores] = useState<Store[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const query = searchParams.get('q') ?? ''
  const category = searchParams.get('categoria') ?? ''

  useEffect(() => {
    let active = true
    void getPublicStores().then(data => {
      if (active) setStores(data)
    }).catch(reason => {
      if (active) setError(reason instanceof Error ? reason.message : 'Falha ao carregar estabelecimentos.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const visibleStores = stores.filter(store =>
    `${store.name} ${store.category}`.toLowerCase().includes(query.toLowerCase())
    && (!category || store.category === category),
  )
  return (
    <div className="px-4 pb-8 pt-6">
      <h1 className="text-2xl font-black text-[#171717]">Explorar estabelecimentos</h1>
      <p className="mt-1 text-sm text-[#777777]">{supabase ? 'Estabelecimentos públicos disponíveis na região.' : 'Demonstração: resultados e localização não são dados reais.'}</p>
      <p className="mt-2 text-xs font-bold text-[#ed1c24]">Filtros avançados indisponíveis nesta versão.</p>
      <div className="mt-5 flex gap-2">
        <label className="flex h-12 flex-1 items-center gap-2 rounded-xl border border-[#e6e6e6] bg-white px-3">
          <Search size={18} className="text-[#98a39e]" />
          <input value={query} onChange={event => setSearchParams(event.target.value ? { q: event.target.value } : {})} className="w-full outline-none" placeholder="Nome da loja" />
        </label>
        <button aria-label="Filtros indisponíveis" title="Filtros avançados em breve" disabled className="grid size-12 place-items-center rounded-xl border border-[#e6e6e6] bg-white text-[#999999] disabled:cursor-not-allowed"><SlidersHorizontal size={19} /></button>
      </div>
      {category && <p className="mt-3 text-sm text-[#171717]">Categoria: <strong>{category}</strong> <button className="ml-2 text-[#ed1c24]" onClick={() => setSearchParams({})}>Limpar</button></p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleStores.map(store => <StoreCard key={store.id} store={store} />)}
      </div>
      {loading && <p className="mt-6 text-sm text-[#777777]">Carregando...</p>}
      {error && <p role="alert" className="mt-6 rounded-xl bg-[#fff0f1] p-4 text-sm">{error}</p>}
      {!loading && !error && visibleStores.length === 0 && <p className="mt-6 rounded-xl bg-white p-4 text-sm text-[#777777]">Nenhum estabelecimento disponível para esta busca.</p>}
    </div>
  )
}
