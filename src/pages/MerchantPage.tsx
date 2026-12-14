import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../config/supabase'

interface MerchantStore {
  id: string
  name: string
  slug: string
  status: 'draft' | 'pending' | 'active' | 'suspended'
  is_open: boolean
  delivery_fee_cents: number
}

const statusLabels: Record<MerchantStore['status'], string> = {
  draft: 'Rascunho',
  pending: 'Aguardando aprovação',
  active: 'Aprovada',
  suspended: 'Suspensa',
}

export function MerchantPage() {
  const [stores, setStores] = useState<MerchantStore[]>([])
  const [loading, setLoading] = useState(Boolean(supabase))
  const [message, setMessage] = useState('')

  async function loadStores() {
    if (!supabase) return
    const { data, error } = await supabase.rpc('get_my_stores')
    if (error) setMessage(`Não foi possível carregar suas lojas: ${error.message}`)
    else setStores(data ?? [])
    setLoading(false)
  }

  // Supabase data loading is asynchronous; this effect synchronizes the view with the current session.
  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => { void loadStores() }, [])

  async function createStore(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const { error } = await supabase.rpc('create_store', {
      p_name: String(form.get('name')),
      p_slug: String(form.get('slug')),
      p_category: String(form.get('category')),
      p_description: String(form.get('description')) || null,
      p_address: String(form.get('address')) || null,
      p_neighborhood: String(form.get('neighborhood')) || null,
      p_phone: String(form.get('phone')) || null,
    })
    if (error) {
      setMessage(`Não foi possível cadastrar a loja: ${error.message}`)
      return
    }
    formElement.reset()
    setMessage('Loja enviada para aprovação. Ela não aparecerá para clientes até ser aprovada.')
    await loadStores()
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-6">
      <p className="text-xs font-black uppercase tracking-widest text-[#ed1c24]">ZUPPI para comerciantes</p>
      <h1 className="mt-2 text-2xl font-black text-[#171717]">Suas lojas</h1>
      <p className="mt-1 text-sm text-[#777777]">Acesso restrito a contas de comerciante aprovadas. Cada loja exige aprovação antes de ser publicada.</p>
      {message && <p role="status" className="mt-4 rounded-xl bg-[#fff0f1] p-3 text-sm">{message}</p>}

      <section className="mt-5 space-y-3">
        <h2 className="font-black text-[#171717]">Lojas da sua conta</h2>
        {loading ? <p className="text-sm text-[#777777]">Carregando...</p> : stores.length === 0 ? (
          <p className="rounded-xl bg-white p-4 text-sm text-[#777777]">Você ainda não cadastrou uma loja.</p>
        ) : stores.map(store => (
          <article key={store.id} className="rounded-2xl border border-[#e6e6e6] bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div><h3 className="font-black">{store.name}</h3><p className="text-sm text-[#777777]">/{store.slug}</p></div>
              <span className="rounded-full bg-[#fff8d9] px-3 py-1 text-xs font-bold">{statusLabels[store.status]}</span>
            </div>
            {store.status === 'active' && <p className="mt-2 text-sm">{store.is_open ? 'Aberta' : 'Fechada'} • Frete configurado: {(store.delivery_fee_cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>}
          </article>
        ))}
      </section>

      <form onSubmit={createStore} className="mt-7 space-y-4 rounded-2xl border border-[#e6e6e6] bg-white p-5">
        <h2 className="font-black text-[#171717]">Cadastrar estabelecimento</h2>
        <label className="block text-sm font-bold">Nome da loja<input name="name" required minLength={2} maxLength={120} className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
        <label className="block text-sm font-bold">Identificador (slug)<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" minLength={3} maxLength={60} placeholder="minha-loja" className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /><small className="mt-1 block font-normal text-[#777777]">Somente letras minúsculas, números e hífens.</small></label>
        <label className="block text-sm font-bold">Categoria<input name="category" required minLength={2} maxLength={80} className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
        <label className="block text-sm font-bold">Descrição<textarea name="description" maxLength={1000} rows={3} className="mt-2 w-full rounded-xl border border-[#dddddd] p-3" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-bold">Endereço<input name="address" className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
          <label className="block text-sm font-bold">Bairro<input name="neighborhood" className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
        </div>
        <label className="block text-sm font-bold">Telefone da loja<input name="phone" type="tel" className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
        <button className="w-full rounded-xl bg-[#ed1c24] px-4 py-3 font-black text-white">Enviar loja para aprovação</button>
      </form>
      <Link to="/vender" className="mt-4 inline-block text-sm font-bold text-[#ed1c24]">Ver análise da conta comercial</Link>
    </div>
  )
}
