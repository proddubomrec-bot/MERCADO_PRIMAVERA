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

export function AdminPage() {
  const [applications, setApplications] = useState<Application[]>([])
  const [pendingStores, setPendingStores] = useState<PendingStore[]>([])
  const [reasons, setReasons] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(Boolean(supabase))
  const [busyId, setBusyId] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  async function loadApplications() {
    if (!supabase) return
    const [applicationResult, storeResult] = await Promise.all([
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
    ])
    if (applicationResult.error || storeResult.error) {
      setMessage(`Não foi possível carregar revisões: ${applicationResult.error?.message ?? storeResult.error?.message}`)
    } else {
      setApplications(applicationResult.data ?? [])
      setPendingStores(storeResult.data ?? [])
    }
    setLoading(false)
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
    const result = action === 'approve'
      ? await supabase.rpc('approve_merchant', { p_application_id: application.id })
      : await supabase.rpc('reject_merchant', { p_application_id: application.id, p_reason: reasons[application.id].trim() })
    if (result.error) {
      setMessage(`A decisão não foi concluída: ${result.error.message}`)
    } else {
      setMessage(action === 'approve' ? 'Comerciante aprovado.' : 'Solicitação recusada.')
      await loadApplications()
    }
    setBusyId(null)
  }

  async function reviewStore(store: PendingStore, approve: boolean) {
    if (!supabase) return
    setBusyId(store.id)
    setMessage('')
    const { error } = await supabase.rpc('review_store', { p_store_id: store.id, p_approve: approve })
    if (error) {
      setMessage(`A revisão da loja não foi concluída: ${error.message}`)
    } else {
      setMessage(approve ? 'Loja aprovada e publicada.' : 'Loja recusada e suspensa.')
      await loadApplications()
    }
    setBusyId(null)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-6">
      <p className="text-xs font-black uppercase tracking-widest text-[#ed1c24]">ZUPPI • administração</p>
      <h1 className="mt-2 text-2xl font-black text-[#171717]">Solicitações de comerciantes</h1>
      <p className="mt-1 text-sm text-[#777777]">Aprovação disponível apenas a contas administrativas provisionadas fora do cadastro público.</p>
      {message && <p role="status" className="mt-4 rounded-xl bg-[#fff0f1] p-3 text-sm">{message}</p>}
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
    </div>
  )
}
