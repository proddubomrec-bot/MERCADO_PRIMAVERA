import { Plus } from 'lucide-react'
import type { Product } from '../types'

export function ProductCard({ product, onAdd }: { product: Product; onAdd?: () => void }) {
  const format = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
  return (
    <article className="overflow-hidden rounded-2xl border border-[#edf0eb] bg-white">
      <div className="relative h-36">
        <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
        {product.oldPrice && <span className="absolute left-2 top-2 rounded-lg bg-[#ffd84d] px-2 py-1 text-[11px] font-black">OFERTA DEMO</span>}
      </div>
      <div className="p-3">
        <h3 className="line-clamp-1 font-extrabold text-[#183228]">{product.name}</h3>
        <p className="mt-1 line-clamp-1 text-xs text-[#7a847f]">{product.description}</p>
        <div className="mt-3 flex items-end justify-between">
          <div>
            {product.oldPrice && <p className="text-[11px] text-[#9aa49f] line-through">{format.format(product.oldPrice)}</p>}
            <p className="font-black text-[#16794a]">{format.format(product.price)} <span className="text-xs font-bold text-[#7a847f]">/ {product.unit}</span></p>
          </div>
          <button onClick={onAdd} className="grid size-9 place-items-center rounded-xl bg-[#16794a] text-white" aria-label={`Adicionar ${product.name}`}>
            <Plus size={20} />
          </button>
        </div>
      </div>
    </article>
  )
}
