import { Link } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useCart } from '../contexts/CartContext'

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function CartPage() {
  const { items, subtotalCents, setQuantity, remove, clear } = useCart()

  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-6">
      <h1 className="text-2xl font-black text-[#171717]">Seu carrinho</h1>
      <p className="mt-1 text-sm text-[#666666]">Confira os itens e o subtotal antes de continuar.</p>
      {items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-[#e6e6e6] bg-white p-8 text-center">
          <ShoppingBag className="mx-auto text-[#ed1c24]" size={36} aria-hidden="true" />
          <h2 className="mt-3 text-lg font-black">Seu carrinho está vazio</h2>
          <p className="mt-1 text-sm text-[#666666]">Explore uma loja e adicione produtos para montar seu pedido.</p>
          <Link to="/explorar" className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-[#ed1c24] px-5 font-black text-white">Explorar lojas</Link>
        </div>
      ) : (
        <>
          <div className="mt-5 space-y-3">
            {items.map(({ product, quantity, unitPriceCents }) => (
              <article key={product.id} className="flex gap-3 rounded-2xl border border-[#e6e6e6] bg-white p-3 sm:p-4">
                {product.image ? <img src={product.image} alt="" className="size-20 shrink-0 rounded-xl object-cover sm:size-24" /> : <div className="grid size-20 shrink-0 place-items-center rounded-xl bg-[#f0f0f0] text-xs text-[#666666] sm:size-24">Sem imagem</div>}
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-black">{product.name}</h2>
                  <p className="mt-1 text-sm text-[#666666]">{currency.format(unitPriceCents / 100)} / {product.unit}</p>
                  <p className="mt-1 font-bold text-[#171717]">{currency.format(unitPriceCents * quantity / 100)}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end justify-between">
                  <button type="button" onClick={() => remove(product.id)} aria-label={`Remover ${product.name}`} className="grid size-10 place-items-center rounded-lg text-[#666666] hover:bg-[#fff0f1] hover:text-[#ed1c24]"><Trash2 size={18} /></button>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => quantity === 1 ? remove(product.id) : setQuantity(product.id, quantity - 1)} aria-label={`Diminuir ${product.name}`} className="grid size-10 place-items-center rounded-lg border border-[#dddddd]"><Minus size={16} /></button>
                    <span className="min-w-5 text-center text-sm font-bold" aria-label="Quantidade">{quantity}</span>
                    <button type="button" onClick={() => setQuantity(product.id, quantity + 1)} disabled={quantity >= 99} aria-label={`Aumentar ${product.name}`} className="grid size-10 place-items-center rounded-lg border border-[#dddddd] disabled:opacity-50"><Plus size={16} /></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-5 rounded-2xl border border-[#e6e6e6] bg-white p-5">
            <div className="flex justify-between font-black"><span>Subtotal</span><span>{currency.format(subtotalCents / 100)}</span></div>
            <p className="mt-3 rounded-xl bg-[#fff7d6] p-3 text-sm text-[#5b4b1b]">
              Revisão demonstrativa: checkout, cálculo final de entrega e criação de pedidos estão desativados. Nenhuma compra ou cobrança será realizada.
            </p>
            <button type="button" disabled className="mt-4 min-h-12 w-full rounded-xl bg-[#d7d7d7] px-4 font-black text-[#555555]" title="Checkout indisponível nesta versão">Continuar para pedido — indisponível</button>
            <button type="button" onClick={clear} className="mt-3 min-h-11 w-full rounded-xl border border-[#dddddd] px-4 text-sm font-bold text-[#555555]">Esvaziar carrinho</button>
          </div>
        </>
      )}
    </div>
  )
}
