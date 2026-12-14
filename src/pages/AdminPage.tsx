import { useEffect, useState } from 'react'
import { supabase } from '../config/supabase'

interface Application {
  id: string
  user_id: string
  business_name: string
  tax_id: string
  contact_phone: string
  created_at: string
}

interface PendingStore {
  id: string
  name: string
  slug: string
  category: string
}

interface AdminStore {
  id: string
  name: string
  category: string
  status: 'draft' | 'pending' | 'active' | 'suspended'
  is_open: boolean
}

interface AdminUser {
  id: string
  full_name: string
  role: 'customer' | 'merchant' | 'administrator'
  created_at: string
}

interface AdminOrder {
  id: string
  store_id: string
  status: string
  total_cents: number
  created_at: string
}

const statusLabels: Record<AdminStore['status'], string> = {
  draft: 'Rascunho',
  pending: 'Aguardando aprovação',
  active: 'Aprovada',
  suspended: 'Suspensa',
}

const roleLabels: Record<AdminUser['role'], string> = {
  customer: 'Cliente',
  merchant: 'Comerciante',
  administrator: 'Administrador',
}

export function AdminPage() {
  const [applications, setApplications] = useState<Application[]>([])
  const [pendingStores, setPendingStores] = useState<PendingStore[]>([])
  const [stores, setStores] = useState<AdminStore[]>([])
  const [users, setUsers] = useState<AdminUser[]>([])
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [reasons, setReasons] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(Boolean(supabase))
  const [busyId, setBusyId] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  async function loadApplications() {
    if (!supabase) return
    setLoading(true)
    try {
      const [applicationResult, pendingStoreResult, storeResult, userResult, orderResult] = await Promise.all([
        supabase
          .from('merchant_applications')
          .select('id,user_id,business_name,tax_id,contact_phone,created_at')
          .eq('status', 'pending')
          .order('created_at', { ascending: true }),
        supabase
          .from('stores')
          .select('id,name,slug,category')
          .eq('status', 'pending')
          .order('created_at', { ascending: true }),
        supabase
          .from('stores')
          .select('id,name,category,status,is_open')
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('profiles')
          .select('id,full_name,role,created_at')
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('orders')
          .select('id,store_id,status,total_cents,created_at')
          .order('created_at', { ascending: false })
          .limit(50),
      ])
      const failedResult = [applicationResult, pendingStoreResult, storeResult, userResult, orderResult].find(result => result.error)
      if (failedResult?.error) throw failedResult.error
      setApplications(applicationResult.data ?? [])
      setPendingStores(pendingStoreResult.data ?? [])
      setStores(storeResult.data ?? [])
      setUsers(userResult.data ?? [])
      setOrders(orderResult.data ?? [])
    } catch (reason) {
      setMessage(`Não foi possível carregar o painel administrativo: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
    } finally {
      setLoading(false)
    }
  }

  // Supabase data loading is asynchronous; this effect synchronizes the view with pending reviews.
  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => { void loadApplications() }, [])

  async function decide(application: Application, action: 'approve' | 'reject') {
    if (!supabase) return
    if (action === 'reject' && (reasons[application.id]?.trim().length ?? 0) < 3) {
      setMessage('Informe um motivo com pelo menos 3 caracteres para recusar.')
      return
    }
    setBusyId(application.id)
    setMessage('')
    try {
      const result = action === 'approve'
        ? await supabase.rpc('approve_merchant', { p_application_id: application.id })
        : await supabase.rpc('reject_merchant', { p_application_id: application.id, p_reason: reasons[application.id].trim() })
      if (result.error) throw result.error
      setMessage(action === 'approve' ? 'Comerciante aprovado.' : 'Solicitação recusada.')
      await loadApplications()
    } catch (reason) {
      setMessage(`A decisão não foi concluída: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
    } finally {
      setBusyId(null)
    }
  }

  async function reviewStore(store: PendingStore, approve: boolean) {
    if (!supabase) return
    setBusyId(store.id)
    setMessage('')
    try {
      const { error } = await supabase.rpc('review_store', { p_store_id: store.id, p_approve: approve })
      if (error) throw error
      setMessage(approve ? 'Loja aprovada e publicada.' : 'Loja recusada e suspensa.')
      await loadApplications()
    } catch (reason) {
      setMessage(`A revisão da loja não foi concluída: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-6">
      <p className="text-xs font-black uppercase tracking-widest text-[#ed1c24]">ZUPPI • administração</p>
      <h1 className="mt-2 text-2xl font-black text-[#171717]">Solicitações de comerciantes</h1>
      <p className="mt-1 text-sm text-[#777777]">Aprovação disponível apenas a contas administrativas provisionadas fora do cadastro público.</p>
      {message && <p role="status" className="mt-4 rounded-xl bg-[#fff0f1] p-3 text-sm">{message}</p>}
      {loading ? <p className="mt-4 text-sm text-[#666666]">Carregando visão geral...</p> : (
        <section className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-white p-4"><span className="text-xs text-[#666666]">Lojas (últimas 50)</span><p className="mt-1 text-2xl font-black">{stores.length}</p></div>
          <div className="rounded-2xl bg-white p-4"><span className="text-xs text-[#666666]">Contas (últimas 50)</span><p className="mt-1 text-2xl font-black">{users.length}</p></div>
          <div className="rounded-2xl bg-white p-4"><span className="text-xs text-[#666666]">Pedidos (últimos 50)</span><p className="mt-1 text-2xl font-black">{orders.length}</p></div>
          <div className="rounded-2xl bg-white p-4"><span className="text-xs text-[#666666]">Revisões pendentes</span><p className="mt-1 text-2xl font-black">{applications.length + pendingStores.length}</p></div>
        </section>
      )}
      <div className="mt-5 space-y-4">
        {loading ? <p className="text-sm text-[#777777]">Carregando solicitações...</p> : applications.length === 0 ? (
          <p className="rounded-2xl border border-[#e6e6e6] bg-white p-5 text-sm text-[#777777]">Não há solicitações pendentes.</p>
        ) : applications.map(application => (
          <article key={application.id} className="rounded-2xl border border-[#e6e6e6] bg-white p-5">
            <h2 className="font-black text-[#171717]">{application.business_name}</h2>
            <p className="mt-2 text-sm text-[#555555]">Documento: {application.tax_id}</p>
            <p className="text-sm text-[#555555]">Contato: {application.contact_phone}</p>
            <p className="mt-1 text-xs text-[#777777]">Conta solicitante: {application.user_id}</p>
            <label className="mt-4 block text-sm font-bold">Motivo da recusa (obrigatório para recusar)
              <textarea value={reasons[application.id] ?? ''} onChange={event => setReasons(current => ({ ...current, [application.id]: event.target.value }))} maxLength={500} rows={2} className="mt-2 w-full rounded-xl border border-[#dddddd] p-3" />
            </label>
            <div className="mt-3 flex gap-3">
              <button disabled={busyId === application.id} onClick={() => void decide(application, 'approve')} className="rounded-xl bg-[#ed1c24] px-4 py-2 font-bold text-white disabled:opacity-50">Aprovar comerciante</button>
              <button disabled={busyId === application.id} onClick={() => void decide(application, 'reject')} className="rounded-xl border border-[#171717] px-4 py-2 font-bold text-[#171717] disabled:opacity-50">Recusar solicitação</button>
            </div>
          </article>
        ))}
      </div>
      <section className="mt-8">
        <h2 className="text-xl font-black text-[#171717]">Lojas aguardando publicação</h2>
        <div className="mt-4 space-y-3">
          {pendingStores.length === 0 ? <p className="rounded-2xl border border-[#e6e6e6] bg-white p-5 text-sm text-[#777777]">Não há lojas pendentes.</p> : pendingStores.map(store => (
            <article key={store.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6e6e6] bg-white p-4">
              <div><h3 className="font-black">{store.name}</h3><p className="text-sm text-[#777777]">{store.category} • /{store.slug}</p></div>
              <div className="flex gap-2">
                <button disabled={busyId === store.id} onClick={() => void reviewStore(store, true)} className="rounded-xl bg-[#ed1c24] px-3 py-2 text-sm font-bold text-white disabled:opacity-50">Aprovar</button>
                <button disabled={busyId === store.id} onClick={() => void reviewStore(store, false)} className="rounded-xl border border-[#171717] px-3 py-2 text-sm font-bold disabled:opacity-50">Recusar</button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-xl font-black text-[#171717]">Estabelecimentos</h2>
        {stores.length === 0 ? <p className="mt-3 rounded-2xl border border-[#e6e6e6] bg-white p-5 text-sm text-[#777777]">Nenhum estabelecimento encontrado.</p> : <div className="mt-3 space-y-2">{stores.map(store => <article key={store.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e6e6e6] bg-white p-4"><div><h3 className="font-bold">{store.name}</h3><p className="text-sm text-[#666666]">{store.category}</p></div><span className="text-sm font-bold">{store.status === 'active' ? (store.is_open ? 'Aprovada • aberta' : 'Aprovada • fechada') : statusLabels[store.status]}</span></article>)}</div>}
      </section>
      <section className="mt-8">
        <h2 className="text-xl font-black text-[#171717]">Contas de usuário</h2>
        {users.length === 0 ? <p className="mt-3 rounded-2xl border border-[#e6e6e6] bg-white p-5 text-sm text-[#777777]">Nenhuma conta encontrada.</p> : <div className="mt-3 space-y-2">{users.map(user => <article key={user.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e6e6e6] bg-white p-4"><div><h3 className="font-bold">{user.full_name || 'Nome não informado'}</h3><p className="text-xs text-[#666666]">{user.id}</p></div><span className="text-sm font-bold">{roleLabels[user.role]}</span></article>)}</div>}
      </section>
      <section className="mt-8">
        <h2 className="text-xl font-black text-[#171717]">Visão geral dos pedidos</h2>
        {orders.length === 0 ? <p className="mt-3 rounded-2xl border border-[#e6e6e6] bg-white p-5 text-sm text-[#777777]">Nenhum pedido encontrado.</p> : <div className="mt-3 space-y-2">{orders.map(order => <article key={order.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e6e6e6] bg-white p-4"><div><h3 className="font-bold">Pedido {order.id.slice(0, 8)}</h3><p className="text-xs text-[#666666]">Loja {order.store_id.slice(0, 8)} • {new Date(order.created_at).toLocaleString('pt-BR')}</p></div><div className="text-right"><p className="font-bold">{(order.total_cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p><p className="text-xs text-[#666666]">{order.status}</p></div></article>)}</div>}
      </section>
    </div>
  )
}
