import { useEffect, useState } from 'react'
import { ArrowLeft, Clock3, MapPin, Star } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { getPublicProducts, getPublicStore } from '../services/publicCatalog'
import type { Product, Store } from '../types'
import { supabase } from '../config/supabase'

export function StoreDetailsPage() {
  const { storeId } = useParams()
  const navigate = useNavigate()
  const [store, setStore] = useState<Store | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      if (!storeId) {
        setLoading(false)
        return
      }
      try {
        const foundStore = await getPublicStore(storeId)
        if (!active) return
        setStore(foundStore)
        if (foundStore) setProducts(await getPublicProducts(foundStore.id))
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : 'Falha ao carregar o estabelecimento.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [storeId])

  if (loading) return <p className="p-6 text-center text-sm text-[#777777]">Carregando estabelecimento...</p>
  if (error) return <div role="alert" className="p-6 text-center text-sm text-[#ed1c24]">{error}</div>
  if (!store) return <div className="p-6 text-center"><h1 className="font-black">Estabelecimento não encontrado ou indisponível</h1><button onClick={() => navigate('/explorar')} className="mt-3 text-[#ed1c24]">Voltar para explorar</button></div>
  return (
    <div className="pb-8">
      <div className="relative h-52 sm:h-64">
        {store.image ? <img src={store.image} alt={store.name} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center bg-[#f0f0f0] text-sm text-[#777777]">Imagem não cadastrada</div>}
        <button onClick={() => navigate(-1)} className="absolute left-4 top-4 grid size-10 place-items-center rounded-full bg-white shadow" aria-label="Voltar"><ArrowLeft size={20} /></button>
      </div>
      <div className="-mt-5 relative rounded-t-[28px] bg-[#f7f7f7] px-4 pt-5">
        <h1 className="text-2xl font-black text-[#171717]">{store.name}</h1>
        <div className="mt-2 flex flex-wrap gap-3 text-xs font-bold text-[#666666]">
          {store.rating !== undefined && <span className="flex items-center gap-1"><Star size={14} fill="#f5b942" color="#f5b942" /> {store.rating}</span>}
          {store.deliveryTime && <span className="flex items-center gap-1"><Clock3 size={14} /> {store.deliveryTime}</span>}
          {store.neighborhood && <span className="flex items-center gap-1"><MapPin size={14} /> {store.neighborhood}</span>}
        </div>
        {!supabase && <p className="mt-3 rounded-xl bg-[#fff7d6] px-3 py-2 text-xs font-bold text-[#7a651e]">Dados demonstrativos — estabelecimento não cadastrado no ambiente real.</p>}
        <h2 className="mb-3 mt-6 text-xl font-black text-[#171717]">{supabase ? 'Produtos' : 'Produtos de demonstração'}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {products.map(product => <ProductCard key={product.id} product={product} />)}
        </div>
        {products.length === 0 && <p className="rounded-xl bg-white p-4 text-sm text-[#777777]">Nenhum produto publicado nesta loja.</p>}
      </div>
    </div>
  )
}
