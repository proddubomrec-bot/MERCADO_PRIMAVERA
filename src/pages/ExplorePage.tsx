import { useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { StoreCard } from '../components/StoreCard'
import { demoStores } from '../services/demoData'

export function ExplorePage() {
  const [query, setQuery] = useState('')
  const stores = demoStores.filter(store => `${store.name} ${store.category}`.toLowerCase().includes(query.toLowerCase()))
  return (
    <div className="px-4 pb-8 pt-6">
      <h1 className="text-2xl font-black text-[#183228]">Explorar estabelecimentos</h1>
      <p className="mt-1 text-sm text-[#7a847f]">Exemplos demonstrativos da região</p>
      <div className="mt-5 flex gap-2">
        <label className="flex h-12 flex-1 items-center gap-2 rounded-xl border border-[#e4e9e4] bg-white px-3">
          <Search size={18} className="text-[#98a39e]" />
          <input value={query} onChange={event => setQuery(event.target.value)} className="w-full outline-none" placeholder="Nome ou categoria" />
        </label>
        <button aria-label="Filtros" className="grid size-12 place-items-center rounded-xl border border-[#e4e9e4] bg-white"><SlidersHorizontal size={19} /></button>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stores.map(store => <StoreCard key={store.id} store={store} />)}
      </div>
    </div>
  )
}
