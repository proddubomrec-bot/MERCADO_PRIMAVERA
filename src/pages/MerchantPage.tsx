import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../config/supabase'
import { getNextOrderStatuses, parsePriceCents, type OrderStatus } from '../services/merchantCatalog'

interface MerchantStore {
  id: string
  name: string
  slug: string
  category: string
  status: 'draft' | 'pending' | 'active' | 'suspended'
  is_open: boolean
  delivery_fee_cents: number
  address: string | null
  neighborhood: string | null
  phone: string | null
}

interface MerchantProduct {
  id: string
  name: string
  description: string | null
  price_cents: number
  unit: string
  is_active: boolean
}

interface MerchantOrder {
  id: string
  status: OrderStatus
  total_cents: number
  created_at: string
  order_items: { id: string; product_name: string; quantity: number }[]
}

const statusLabels: Record<MerchantStore['status'], string> = {
  draft: 'Rascunho',
  pending: 'Aguardando aprovação',
  active: 'Aprovada',
  suspended: 'Suspensa',
}

const orderStatusLabels: Record<OrderStatus, string> = {
  pending: 'Pendente',
  confirmed: 'Confirmado',
  preparing: 'Em preparo',
  ready: 'Pronto',
  in_delivery: 'Em entrega',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
}

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function MerchantPage() {
  const [stores, setStores] = useState<MerchantStore[]>([])
  const [selectedStoreId, setSelectedStoreId] = useState('')
  const [products, setProducts] = useState<MerchantProduct[]>([])
  const [orders, setOrders] = useState<MerchantOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [workspaceLoading, setWorkspaceLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [editingProduct, setEditingProduct] = useState<MerchantProduct | null>(null)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  async function loadStores() {
    if (!supabase) {
      setLoading(false)
      return
    }
    setLoading(true)
    setErrorMessage('')
    try {
      const { data, error } = await supabase
        .from('stores')
        .select('id,name,slug,category,status,is_open,delivery_fee_cents,address,neighborhood,phone,created_at')
        .order('created_at', { ascending: false })
      if (error) throw error
      const ownStores: MerchantStore[] = data ?? []
      setStores(ownStores)
      setSelectedStoreId(current => ownStores.some(store => store.id === current) ? current : ownStores[0]?.id ?? '')
    } catch (reason) {
      setErrorMessage(`Não foi possível carregar suas lojas: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
    } finally {
      setLoading(false)
    }
  }

  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => { void loadStores() }, [])

  useEffect(() => {
    let active = true
    async function loadWorkspace() {
      if (!supabase || !selectedStoreId) {
        setProducts([])
        setOrders([])
        return
      }
      setWorkspaceLoading(true)
      setErrorMessage('')
      try {
        const [productResult, orderResult] = await Promise.all([
          supabase.from('products')
            .select('id,name,description,price_cents,unit,is_active')
            .eq('store_id', selectedStoreId)
            .order('name'),
          supabase.from('orders')
            .select('id,status,total_cents,created_at,order_items(id,product_name,quantity)')
            .eq('store_id', selectedStoreId)
            .order('created_at', { ascending: false })
            .limit(50),
        ])
        if (productResult.error) throw productResult.error
        if (orderResult.error) throw orderResult.error
        if (active) {
          setProducts(productResult.data ?? [])
          setOrders((orderResult.data ?? []) as MerchantOrder[])
        }
      } catch (reason) {
        if (active) setErrorMessage(`Não foi possível carregar o catálogo e os pedidos: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
      } finally {
        if (active) setWorkspaceLoading(false)
      }
    }
    void loadWorkspace()
    return () => { active = false }
  }, [selectedStoreId])

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !selectedStoreId) return
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const priceCents = parsePriceCents(String(form.get('price')))
    if (priceCents === null) {
      setErrorMessage('Informe um preço válido para o produto.')
      return
    }
    const values = {
      name: String(form.get('name')).trim(),
      description: String(form.get('description')).trim() || null,
      price_cents: priceCents,
      unit: String(form.get('unit')).trim(),
    }
    setSaving(true)
    setErrorMessage('')
    setMessage('')
    try {
      const result = editingProduct
        ? await supabase.from('products').update(values).eq('id', editingProduct.id).eq('store_id', selectedStoreId).select('id').maybeSingle()
        : await supabase.from('products').insert({ ...values, store_id: selectedStoreId }).select('id').maybeSingle()
      if (result.error) throw result.error
      if (!result.data) throw new Error('Sem permissão para alterar este produto ou produto não encontrado.')
      formElement.reset()
      setEditingProduct(null)
      setMessage(editingProduct ? 'Produto atualizado.' : 'Produto cadastrado.')
      try {
        await reloadWorkspace()
      } catch (reason) {
        setErrorMessage(`Produto salvo, mas não foi possível atualizar a lista: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
      }
    } catch (reason) {
      setErrorMessage(`Não foi possível salvar o produto: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
    } finally {
      setSaving(false)
    }
  }

  async function reloadWorkspace() {
    if (!supabase || !selectedStoreId) return
    const [productResult, orderResult] = await Promise.all([
      supabase.from('products').select('id,name,description,price_cents,unit,is_active').eq('store_id', selectedStoreId).order('name'),
      supabase.from('orders').select('id,status,total_cents,created_at,order_items(id,product_name,quantity)').eq('store_id', selectedStoreId).order('created_at', { ascending: false }).limit(50),
    ])
    if (productResult.error) throw productResult.error
    if (orderResult.error) throw orderResult.error
    setProducts(productResult.data ?? [])
    setOrders((orderResult.data ?? []) as MerchantOrder[])
  }

  async function toggleProduct(product: MerchantProduct) {
    if (!supabase || !selectedStoreId) return
    setBusyId(product.id)
    setErrorMessage('')
    try {
      const { data, error } = await supabase.from('products')
        .update({ is_active: !product.is_active })
        .eq('id', product.id)
        .eq('store_id', selectedStoreId)
        .select('id')
        .maybeSingle()
      if (error) throw error
      if (!data) throw new Error('Sem permissão para alterar este produto.')
      setProducts(current => current.map(item => item.id === product.id ? { ...item, is_active: !item.is_active } : item))
    } catch (reason) {
      setErrorMessage(`Não foi possível atualizar a disponibilidade: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
    } finally {
      setBusyId(null)
    }
  }

  async function updateOrder(order: MerchantOrder, nextStatus: OrderStatus) {
    if (!supabase) return
    setBusyId(order.id)
    setErrorMessage('')
    setMessage('')
    try {
      const { error } = await supabase.rpc('update_order_status', {
        p_order_id: order.id,
        p_next_status: nextStatus,
      })
      if (error) throw error
      setMessage(`Pedido atualizado para “${orderStatusLabels[nextStatus]}”.`)
      try {
        await reloadWorkspace()
      } catch (reason) {
        setErrorMessage(`O status foi atualizado, mas não foi possível recarregar os dados: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
      }
    } catch (reason) {
      setErrorMessage(`O status não foi atualizado: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
    } finally {
      setBusyId(null)
    }
  }

  async function toggleStoreOpen(store: MerchantStore) {
    if (!supabase) return
    setBusyId(store.id)
    setErrorMessage('')
    try {
      const { data, error } = await supabase.from('stores')
        .update({ is_open: !store.is_open })
        .eq('id', store.id)
        .select('id')
        .maybeSingle()
      if (error) throw error
      if (!data) throw new Error('sem permissão para esta loja.')
      setStores(current => current.map(item => item.id === store.id ? { ...item, is_open: !item.is_open } : item))
    } catch (reason) {
      setErrorMessage(`Não foi possível atualizar a loja: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
    } finally {
      setBusyId(null)
    }
  }

  const selectedStore = stores.find(store => store.id === selectedStoreId)

  return (
    <div className="mx-auto max-w-4xl px-4 pb-8 pt-6">
      <p className="text-xs font-black uppercase tracking-widest text-[#ed1c24]">ZUPPI para comerciantes</p>
      <h1 className="mt-2 text-2xl font-black text-[#171717]">Painel da loja</h1>
      <p className="mt-1 text-sm text-[#666666]">Catálogo e pedidos acessíveis somente às lojas autorizadas pela sua conta.</p>
      {message && <p role="status" className="mt-4 rounded-xl bg-[#e8f7ed] p-3 text-sm text-[#235b37]">{message}</p>}
      {errorMessage && <p role="alert" className="mt-4 rounded-xl bg-[#fff0f1] p-3 text-sm text-[#8b171c]">{errorMessage}</p>}

      {loading ? <p className="mt-6 text-sm text-[#666666]">Carregando suas lojas...</p> : !supabase ? (
        <p className="mt-6 rounded-xl bg-[#fff7d6] p-4 text-sm">Configure o Supabase para acessar dados e operações reais da loja.</p>
      ) : stores.length === 0 ? (
        <p className="mt-6 rounded-xl bg-white p-4 text-sm text-[#666666]">Nenhuma loja autorizada foi encontrada nesta conta.</p>
      ) : (
        <>
          <label className="mt-5 block text-sm font-bold">Estabelecimento
            <select value={selectedStoreId} onChange={event => setSelectedStoreId(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] bg-white px-3">
              {stores.map(store => <option key={store.id} value={store.id}>{store.name} — {statusLabels[store.status]}</option>)}
            </select>
          </label>
          {selectedStore && <section className="mt-4 rounded-2xl border border-[#e6e6e6] bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h2 className="font-black">{selectedStore.name}</h2><p className="mt-1 text-sm text-[#666666]">{selectedStore.category} • {selectedStore.neighborhood || selectedStore.address || 'Endereço não informado'}</p><p className="mt-1 text-xs text-[#666666]">/{selectedStore.slug} • {statusLabels[selectedStore.status]}</p></div>
              <span className="rounded-full bg-[#f5f5f5] px-3 py-1 text-xs font-bold">{selectedStore.is_open ? 'Aberta' : 'Fechada'}</span>
            </div>
            {selectedStore.status === 'active' && <button type="button" disabled={busyId === selectedStore.id} onClick={() => void toggleStoreOpen(selectedStore)} className="mt-4 min-h-11 rounded-xl border border-[#dddddd] px-4 text-sm font-bold disabled:opacity-50">{selectedStore.is_open ? 'Fechar loja temporariamente' : 'Abrir loja'}</button>}
          </section>}

          <section className="mt-7">
            <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-black">Produtos</h2><span className="text-sm text-[#666666]">{products.length} cadastrados</span></div>
            {workspaceLoading ? <p className="mt-3 text-sm text-[#666666]">Carregando catálogo e pedidos...</p> : products.length === 0 ? <p className="mt-3 rounded-xl bg-white p-4 text-sm text-[#666666]">Ainda não há produtos nesta loja.</p> : (
              <div className="mt-3 space-y-3">
                {products.map(product => <article key={product.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6e6e6] bg-white p-4">
                  <div className="min-w-0"><h3 className="font-black">{product.name}</h3><p className="mt-1 text-sm text-[#666666]">{currency.format(product.price_cents / 100)} / {product.unit} • {product.is_active ? 'Disponível' : 'Indisponível'}</p>{product.description && <p className="mt-1 line-clamp-2 text-xs text-[#666666]">{product.description}</p>}</div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => { setEditingProduct(product); setMessage(''); setErrorMessage('') }} className="min-h-10 rounded-lg border border-[#dddddd] px-3 text-sm font-bold">Editar</button>
                    <button type="button" disabled={busyId === product.id} onClick={() => void toggleProduct(product)} className="min-h-10 rounded-lg bg-[#ed1c24] px-3 text-sm font-bold text-white disabled:opacity-50">{product.is_active ? 'Desativar' : 'Ativar'}</button>
                  </div>
                </article>)}
              </div>
            )}

            <form key={editingProduct?.id ?? 'new-product'} onSubmit={saveProduct} className="mt-4 space-y-3 rounded-2xl border border-[#e6e6e6] bg-white p-4">
              <h3 className="font-black">{editingProduct ? `Editar ${editingProduct.name}` : 'Cadastrar produto'}</h3>
              <label className="block text-sm font-bold">Nome<input name="name" required minLength={1} maxLength={160} defaultValue={editingProduct?.name ?? ''} className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
              <label className="block text-sm font-bold">Descrição<textarea name="description" maxLength={2000} defaultValue={editingProduct?.description ?? ''} rows={2} className="mt-2 w-full rounded-xl border border-[#dddddd] p-3" /></label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-bold">Preço (R$)<input name="price" type="number" min="0" max="21474836.47" step="0.01" required defaultValue={editingProduct ? (editingProduct.price_cents / 100).toFixed(2) : ''} className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
                <label className="block text-sm font-bold">Unidade<input name="unit" required maxLength={24} defaultValue={editingProduct?.unit ?? 'un.'} className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
              </div>
              <div className="flex flex-wrap gap-3">
                <button type="submit" disabled={saving} className="min-h-12 flex-1 rounded-xl bg-[#ed1c24] px-4 font-black text-white disabled:opacity-50">{saving ? 'Salvando...' : editingProduct ? 'Salvar alterações' : 'Cadastrar produto'}</button>
                {editingProduct && <button type="button" onClick={() => setEditingProduct(null)} className="min-h-12 rounded-xl border border-[#dddddd] px-4 font-bold">Cancelar</button>}
              </div>
            </form>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-black">Pedidos recebidos</h2>
            {workspaceLoading ? <p className="mt-3 text-sm text-[#666666]">Carregando pedidos...</p> : orders.length === 0 ? <p className="mt-3 rounded-xl bg-white p-4 text-sm text-[#666666]">Nenhum pedido registrado para esta loja.</p> : (
              <div className="mt-3 space-y-3">
                {orders.map(order => <article key={order.id} className="rounded-2xl border border-[#e6e6e6] bg-white p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-black">Pedido {order.id.slice(0, 8)}</h3><p className="mt-1 text-sm text-[#666666]">{new Date(order.created_at).toLocaleString('pt-BR')} • {orderStatusLabels[order.status]}</p></div><strong>{currency.format(order.total_cents / 100)}</strong></div>
                  <ul className="mt-3 list-inside list-disc text-sm text-[#555555]">{order.order_items.map(item => <li key={item.id}>{item.quantity} × {item.product_name}</li>)}</ul>
                  {getNextOrderStatuses(order.status).length > 0 && <div className="mt-3 flex flex-wrap gap-2">{getNextOrderStatuses(order.status).map(status => <button key={status} type="button" disabled={busyId === order.id} onClick={() => void updateOrder(order, status)} className="min-h-10 rounded-lg border border-[#dddddd] px-3 text-sm font-bold disabled:opacity-50">{status === 'cancelled' ? 'Cancelar pedido' : `Marcar: ${orderStatusLabels[status]}`}</button>)}</div>}
                </article>)}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
