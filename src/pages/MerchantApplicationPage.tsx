import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../config/supabase'

interface Application {
  business_name: string
  status: 'pending' | 'approved' | 'rejected'
}

export function MerchantApplicationPage() {
  const [userId, setUserId] = useState<string | null>(null)
  const [application, setApplication] = useState<Application | null>(null)
  const [loading, setLoading] = useState(Boolean(supabase))
  const [message, setMessage] = useState('')

  async function load() {
    if (!supabase) return
    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError) {
      setMessage(`Não foi possível validar a conta: ${userError.message}`)
      setLoading(false)
      return
    }
    if (!userData.user) {
      setLoading(false)
      return
    }
    setUserId(userData.user.id)
    const { data, error } = await supabase
      .from('merchant_applications')
      .select('business_name,status')
      .eq('user_id', userData.user.id)
      .maybeSingle()
    if (error) setMessage(`Não foi possível consultar a solicitação: ${error.message}`)
    else setApplication(data)
    setLoading(false)
  }

  // Supabase data loading is asynchronous; this effect synchronizes the view with the current user.
  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => { void load() }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !userId) return
    const form = new FormData(event.currentTarget)
    const { error } = await supabase.rpc('apply_for_merchant', {
      p_business_name: String(form.get('business_name')),
      p_tax_id: String(form.get('tax_id')),
      p_contact_phone: String(form.get('contact_phone')),
    })
    if (error) {
      setMessage(`Não foi possível enviar: ${error.message}`)
      return
    }
    setMessage('Solicitação enviada. A equipe de administração precisa aprová-la antes da criação da loja.')
    await load()
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-8 pt-6">
      <p className="text-xs font-black uppercase tracking-widest text-[#ed1c24]">ZUPPI para comerciantes</p>
      <h1 className="mt-2 text-2xl font-black text-[#171717]">Venda na ZUPPI</h1>
      <p className="mt-2 text-sm text-[#777777]">O acesso comercial só é liberado após análise administrativa. Enviar os dados não aprova nem altera seu papel.</p>
      {loading ? <p className="mt-5 text-sm text-[#777777]">Verificando sua conta...</p> : !supabase ? (
        <p className="mt-5 rounded-xl bg-[#fff0f1] p-4 text-sm">Integração indisponível: configure o Supabase para solicitar análise.</p>
      ) : !userId ? (
        <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-[#555555]">Entre ou crie uma conta de cliente para enviar uma solicitação comercial.</p>
          <div className="mt-4 flex gap-3"><Link to="/login" className="rounded-xl bg-[#ed1c24] px-4 py-3 font-bold text-white">Entrar</Link><Link to="/cadastro" className="rounded-xl border border-[#dddddd] px-4 py-3 font-bold">Criar conta</Link></div>
        </div>
      ) : application?.status === 'pending' ? (
        <div className="mt-5 rounded-2xl border border-[#f1d45a] bg-[#fff8d9] p-5">
          <strong>Solicitação em análise</strong><p className="mt-1 text-sm">{application.business_name}</p>
        </div>
      ) : application?.status === 'approved' ? (
        <div className="mt-5 rounded-2xl border border-[#dddddd] bg-white p-5">
          <p className="text-sm">Comerciante aprovado: {application.business_name}</p>
          <Link to="/comerciante" className="mt-3 inline-block rounded-xl bg-[#ed1c24] px-4 py-3 font-bold text-white">Acessar painel de lojas</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-5 space-y-4 rounded-2xl bg-white p-5 shadow-sm">
          {application?.status === 'rejected' && <p className="rounded-xl bg-[#fff8d9] p-3 text-sm">A solicitação anterior foi recusada. Envie uma nova para reanálise.</p>}
          <label className="block text-sm font-bold">Nome do negócio<input name="business_name" required minLength={2} maxLength={120} className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
          <label className="block text-sm font-bold">CNPJ ou documento empresarial<input name="tax_id" required minLength={8} maxLength={32} className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
          <label className="block text-sm font-bold">Telefone de contato<input name="contact_phone" required minLength={8} maxLength={32} type="tel" className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
          {message && <p role="status" className="rounded-xl bg-[#fff0f1] p-3 text-sm">{message}</p>}
          <button className="w-full rounded-xl bg-[#ed1c24] px-4 py-3 font-black text-white">Enviar para análise</button>
        </form>
      )}
      {message && !userId && !loading && <p role="status" className="mt-3 text-sm text-[#555555]">{message}</p>}
    </div>
  )
}
