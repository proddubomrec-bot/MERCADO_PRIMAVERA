import { Clock3, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Store } from '../types'

export function StoreCard({ store }: { store: Store }) {
  return (
    <Link to={`/loja/${store.id}`} className="block overflow-hidden rounded-2xl border border-[#ececec] bg-white shadow-[0_8px_24px_rgba(0,0,0,.06)] transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ed1c24]">
      <div className="relative h-36">
        {store.image ? <img src={store.image} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center bg-[#f0f0f0] text-sm text-[#777777]">Imagem não cadastrada</div>}
        {store.promoted && <span className="absolute left-3 top-3 rounded-full bg-[#ffd84d] px-3 py-1 text-xs font-black text-[#171717]">DEMO • PROMOÇÃO</span>}
      </div>
      <div className="p-4">
        <h3 className="text-base font-extrabold text-[#171717]">{store.name}</h3>
        <p className="mt-1 text-sm text-[#777777]">{store.category} • {store.neighborhood ?? 'Região não informada'}</p>
        <div className="mt-3 flex items-center gap-3 text-xs font-bold text-[#555555]">
          {store.rating !== undefined && <span className="flex items-center gap-1"><Star size={14} fill="#f5b942" color="#f5b942" /> {store.rating}</span>}
          {store.deliveryTime && <span className="flex items-center gap-1"><Clock3 size={14} /> {store.deliveryTime}</span>}
          {store.distance && <span>{store.distance}</span>}
        </div>
      </div>
    </Link>
  )
}
