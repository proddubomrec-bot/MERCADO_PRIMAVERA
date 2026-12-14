import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ShoppingBag } from 'lucide-react'
import { useCart } from '../contexts/CartContext'
import { getPublicProducts } from '../services/publicCatalog'
import type { Product } from '../types'

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function ProductDetailsPage() {
  const { storeId, productId } = useParams()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { add } = useCart()

  useEffect(() => {
    let active = true
    async function load() {
      try {
        if (!storeId || !productId) {
          setProduct(null)
          return
        }
        const products = await getPublicProducts(storeId)
        if (active) setProduct(products.find(item => item.id === productId) ?? null)
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : 'Não foi possível carregar o produto.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [storeId, productId])

  if (loading) return <p className="p-6 text-center text-sm text-[#666666]">Carregando produto...</p>
  if (error) return <p role="alert" className="p-6 text-center text-sm text-[#ed1c24]">{error}</p>
  if (!product) return <div className="p-6 text-center"><h1 className="font-black">Produto não encontrado ou indisponível</h1><Link to="/explorar" className="mt-3 inline-block text-[#ed1c24]">Voltar para explorar</Link></div>

  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-5">
      <Link to={`/loja/${storeId}`} className="inline-flex min-h-11 items-center gap-2 font-bold text-[#555555]"><ArrowLeft size={18} /> Voltar à loja</Link>
      {product.image ? <img src={product.image} alt={product.name} className="mt-3 max-h-[28rem] w-full rounded-3xl object-cover" /> : <div className="mt-3 grid h-64 place-items-center rounded-3xl bg-[#eeeeee] text-[#666666]">Imagem não cadastrada</div>}
      <div className="mt-5 rounded-2xl bg-white p-5">
        <p className="text-sm font-bold text-[#ed1c24]">{product.category ?? 'Produto'}</p>
        <h1 className="mt-1 text-2xl font-black">{product.name}</h1>
        <p className="mt-3 text-sm leading-6 text-[#555555]">{product.description || 'Descrição não informada.'}</p>
        <p className="mt-5 text-xl font-black text-[#ed1c24]">{currency.format(product.price)} <span className="text-sm font-bold text-[#666666]">/ {product.unit}</span></p>
        {product.demo && <p className="mt-3 rounded-xl bg-[#fff7d6] p-3 text-sm font-bold text-[#5b4b1b]">Produto demonstrativo — nenhum item físico está disponível para compra.</p>}
        <button type="button" onClick={() => add(product)} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#ed1c24] px-4 font-black text-white"><ShoppingBag size={18} /> Adicionar ao carrinho</button>
      </div>
    </div>
  )
}
