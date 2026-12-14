import { ArrowLeft, Clock3, MapPin, Star } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { demoProducts, demoStores } from '../services/demoData'

export function StoreDetailsPage() {
  const { storeId } = useParams()
  const navigate = useNavigate()
  const store = demoStores.find(item => item.id === storeId) ?? demoStores[0]
  return (
    <div className="pb-8">
      <div className="relative h-52 sm:h-64">
        <img src={store.image} alt={store.name} className="h-full w-full object-cover" />
        <button onClick={() => navigate(-1)} className="absolute left-4 top-4 grid size-10 place-items-center rounded-full bg-white shadow" aria-label="Voltar"><ArrowLeft size={20} /></button>
      </div>
      <div className="-mt-5 relative rounded-t-[28px] bg-[#f7f8f5] px-4 pt-5">
        <h1 className="text-2xl font-black text-[#183228]">{store.name}</h1>
        <div className="mt-2 flex flex-wrap gap-3 text-xs font-bold text-[#66766e]">
          <span className="flex items-center gap-1"><Star size={14} fill="#f5b942" color="#f5b942" /> {store.rating}</span>
          <span className="flex items-center gap-1"><Clock3 size={14} /> {store.deliveryTime}</span>
          <span className="flex items-center gap-1"><MapPin size={14} /> {store.neighborhood}</span>
        </div>
        <p className="mt-3 rounded-xl bg-[#fff7d6] px-3 py-2 text-xs font-bold text-[#7a651e]">Dados demonstrativos — estabelecimento não cadastrado no ambiente real.</p>
        <h2 className="mb-3 mt-6 text-xl font-black text-[#183228]">Produtos em destaque</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {demoProducts.map(product => <ProductCard key={product.id} product={product} />)}
        </div>
      </div>
    </div>
  )
}
