import { useEffect, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { StoreCard } from '../components/StoreCard'
import { getPublicProducts, getPublicStores } from '../services/publicCatalog'
import { supabase } from '../config/supabase'
import type { Product, Store } from '../types'
import { ProductCard } from '../components/ProductCard'
import { useSearchParams } from 'react-router-dom'

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [stores, setStores] = useState<Store[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const query = searchParams.get('q') ?? ''
  const category = searchParams.get('categoria') ?? ''

  useEffect(() => {
    let active = true
    void getPublicStores().then(data => {
      if (active) setStores(data)
      return getPublicProducts()
    }).then(catalog => {
      if (active) setProducts(catalog)
    }).catch(reason => {
      if (active) setError(reason instanceof Error ? reason.message : 'Falha ao carregar estabelecimentos.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const normalizedQuery = query.trim().toLocaleLowerCase('pt-BR')
  const visibleStores = stores.filter(store =>
    (!normalizedQuery || `${store.name} ${store.category}`.toLocaleLowerCase('pt-BR').includes(normalizedQuery))
    && (!category || store.category === category),
  )
  const visibleProducts = products.filter(product =>
    (!normalizedQuery || `${product.name} ${product.description} ${product.category ?? ''}`.toLocaleLowerCase('pt-BR').includes(normalizedQuery))
    && (!category || product.category === category),
  )
  return (
    <div className="px-4 pb-8 pt-6">
      <h1 className="text-2xl font-black text-[#171717]">Explorar estabelecimentos</h1>
      <p className="mt-1 text-sm text-[#777777]">{supabase ? 'Estabelecimentos públicos disponíveis na região.' : 'Demonstração: resultados e localização não são dados reais.'}</p>
      <div className="mt-5 flex gap-2">
        <label className="flex h-12 flex-1 items-center gap-2 rounded-xl border border-[#e6e6e6] bg-white px-3">
          <Search size={18} className="text-[#98a39e]" />
          <input value={query} onChange={event => {
            const value = event.target.value
            setSearchParams(current => {
              const next = new URLSearchParams(current)
              if (value) next.set('q', value)
              else next.delete('q')
              return next
            })
          }} className="w-full outline-none" placeholder="Buscar lojas e produtos" aria-label="Buscar lojas e produtos" />
        </label>
        <button aria-label="Filtros indisponíveis" title="Filtros avançados indisponíveis" disabled className="grid size-12 place-items-center rounded-xl border border-[#e6e6e6] bg-white text-[#999999] disabled:cursor-not-allowed"><SlidersHorizontal size={19} /></button>
      </div>
      {category && <p className="mt-3 text-sm text-[#171717]">Categoria: <strong>{category}</strong> <button className="ml-2 text-[#ed1c24]" onClick={() => setSearchParams({})}>Limpar</button></p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleStores.map(store => <StoreCard key={store.id} store={store} />)}
      </div>
      {visibleProducts.length > 0 && <section className="mt-8">
        <h2 className="mb-3 text-xl font-black text-[#171717]">Produtos encontrados</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {visibleProducts.map(product => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>}
      {loading && <p className="mt-6 text-sm text-[#777777]">Carregando...</p>}
      {error && <p role="alert" className="mt-6 rounded-xl bg-[#fff0f1] p-4 text-sm">{error}</p>}
      {!loading && !error && visibleStores.length === 0 && visibleProducts.length === 0 && <p className="mt-6 rounded-xl bg-white p-4 text-sm text-[#777777]">Nenhum resultado para esta busca.</p>}
    </div>
  )
}
