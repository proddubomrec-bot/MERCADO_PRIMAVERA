import type { Product } from '../types'
import { Link } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'

export function ProductCard({ product }: { product: Product }) {
  const format = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
  const { add } = useCart()
  return (
    <article className="overflow-hidden rounded-2xl border border-[#ececec] bg-white">
      <div className="relative h-36">
        {product.image ? <img src={product.image} alt={product.name} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center bg-[#f0f0f0] text-xs text-[#777777]">Sem imagem</div>}
        {product.oldPrice && <span className="absolute left-2 top-2 rounded-lg bg-[#ffd84d] px-2 py-1 text-[11px] font-black">{product.demo ? 'OFERTA DEMO' : 'OFERTA'}</span>}
      </div>
      <div className="p-3">
        <h3 className="line-clamp-1 font-extrabold text-[#171717]">
          {product.storeId ? <Link to={`/loja/${product.storeId}/produto/${product.id}`} className="rounded-sm focus-visible:outline-2 focus-visible:outline-[#ed1c24]">{product.name}</Link> : product.name}
        </h3>
        <p className="mt-1 line-clamp-1 text-xs text-[#777777]">{product.description}</p>
        <div className="mt-3 flex items-end justify-between">
          <div>
            {product.oldPrice && <p className="text-[11px] text-[#999999] line-through">{format.format(product.oldPrice)}</p>}
            <p className="font-black text-[#ed1c24]">{format.format(product.price)} <span className="text-xs font-bold text-[#777777]">/ {product.unit}</span></p>
          </div>
          <button type="button" onClick={() => add(product)} disabled={!product.storeId} title={!product.storeId ? 'Produto indisponível' : undefined} className="min-h-10 rounded-lg bg-[#ed1c24] px-3 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:bg-[#f0f0f0] disabled:text-[#777777]" aria-label={`Adicionar ${product.name} ao carrinho`}>Adicionar</button>
        </div>
      </div>
    </article>
  )
}
