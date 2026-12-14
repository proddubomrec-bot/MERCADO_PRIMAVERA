import { Clock3, Star } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Store } from '../types'

export function StoreCard({ store }: { store: Store }) {
  const navigate = useNavigate()
  return (
    <article onClick={() => navigate(`/loja/${store.id}`)} className="cursor-pointer overflow-hidden rounded-2xl border border-[#edf0eb] bg-white shadow-[0_8px_24px_rgba(24,50,40,.06)] transition hover:-translate-y-0.5">
      <div className="relative h-36">
        <img src={store.image} alt="" className="h-full w-full object-cover" />
        {store.promoted && <span className="absolute left-3 top-3 rounded-full bg-[#ffd84d] px-3 py-1 text-xs font-black text-[#183228]">DEMO • PROMOÇÃO</span>}
      </div>
      <div className="p-4">
        <h3 className="text-base font-extrabold text-[#183228]">{store.name}</h3>
        <p className="mt-1 text-sm text-[#7a847f]">{store.category} • {store.neighborhood}</p>
        <div className="mt-3 flex items-center gap-3 text-xs font-bold text-[#56675f]">
          <span className="flex items-center gap-1"><Star size={14} fill="#f5b942" color="#f5b942" /> {store.rating}</span>
          <span className="flex items-center gap-1"><Clock3 size={14} /> {store.deliveryTime}</span>
          <span>{store.distance}</span>
        </div>
      </div>
    </article>
  )
}
