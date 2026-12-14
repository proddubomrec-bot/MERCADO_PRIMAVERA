import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../config/supabase'

interface DeliveryAddress {
  id: string
  label: string
  street: string
  number: string | null
  complement: string | null
  neighborhood: string
  city: string
  state: string
  postal_code: string
  is_default: boolean
}

const addressFields = 'id,label,street,number,complement,neighborhood,city,state,postal_code,is_default'

export function ProfilePage() {
  const navigate = useNavigate()
  const [userId, setUserId] = useState('')
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [addresses, setAddresses] = useState<DeliveryAddress[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  async function loadProfile() {
    if (!supabase) {
      setLoading(false)
      return
    }
    setLoading(true)
    setErrorMessage('')
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser()
      if (authError) throw authError
      if (!authData.user) {
        setUserId('')
        setAddresses([])
        return
      }
      setUserId(authData.user.id)
      setEmail(authData.user.email ?? '')
      const [profileResult, addressResult] = await Promise.all([
        supabase.from('profiles').select('full_name,phone').eq('id', authData.user.id).maybeSingle(),
        supabase.from('addresses').select(addressFields).eq('user_id', authData.user.id).order('is_default', { ascending: false }),
      ])
      if (profileResult.error) throw profileResult.error
      if (addressResult.error) throw addressResult.error
      setFullName(profileResult.data?.full_name ?? '')
      setPhone(profileResult.data?.phone ?? '')
      setAddresses(addressResult.data ?? [])
    } catch (reason) {
      setErrorMessage(`Não foi possível carregar o perfil: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
    } finally {
      setLoading(false)
    }
  }

  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => { void loadProfile() }, [])

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !userId) return
    setSaving(true)
    setErrorMessage('')
    setMessage('')
    try {
      const { error } = await supabase.from('profiles')
        .update({ full_name: fullName.trim(), phone: phone.trim() || null, updated_at: new Date().toISOString() })
        .eq('id', userId)
      if (error) throw error
      setMessage('Perfil atualizado.')
    } catch (reason) {
      setErrorMessage(`Não foi possível salvar o perfil: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
    } finally {
      setSaving(false)
    }
  }

  async function addAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !userId) return
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const values = {
      user_id: userId,
      label: String(form.get('label')).trim(),
      street: String(form.get('street')).trim(),
      number: String(form.get('number')).trim() || null,
      complement: String(form.get('complement')).trim() || null,
      neighborhood: String(form.get('neighborhood')).trim(),
      city: String(form.get('city')).trim(),
      state: String(form.get('state')).trim().toUpperCase(),
      postal_code: String(form.get('postal_code')).replace(/\D/g, ''),
      is_default: addresses.length === 0,
    }
    if (values.postal_code.length !== 8) {
      setErrorMessage('Informe um CEP válido com 8 números.')
      return
    }
    setSaving(true)
    setErrorMessage('')
    setMessage('')
    try {
      const { error } = await supabase.from('addresses').insert(values)
      if (error) throw error
      formElement.reset()
      setMessage('Endereço cadastrado.')
      await loadProfile()
    } catch (reason) {
      setErrorMessage(`Não foi possível cadastrar o endereço: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
    } finally {
      setSaving(false)
    }
  }

  async function setDefaultAddress(address: DeliveryAddress) {
    if (!supabase || !userId) return
    setErrorMessage('')
    setMessage('')
    try {
      const { error: clearError } = await supabase.from('addresses')
        .update({ is_default: false })
        .eq('user_id', userId)
      if (clearError) throw clearError
      const { error } = await supabase.from('addresses')
        .update({ is_default: true })
        .eq('id', address.id)
        .eq('user_id', userId)
      if (error) throw error
      setAddresses(current => current.map(item => ({ ...item, is_default: item.id === address.id })))
      setMessage('Endereço padrão atualizado.')
    } catch (reason) {
      setErrorMessage(`Não foi possível atualizar o endereço padrão: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
    }
  }

  async function deleteAddress(address: DeliveryAddress) {
    if (!supabase || !userId) return
    setErrorMessage('')
    try {
      const { error } = await supabase.from('addresses')
        .delete()
        .eq('id', address.id)
        .eq('user_id', userId)
      if (error) throw error
      const remaining = addresses.filter(item => item.id !== address.id)
      setAddresses(remaining)
      setMessage('Endereço removido.')
      if (address.is_default && remaining[0]) await setDefaultAddress(remaining[0])
    } catch (reason) {
      setErrorMessage(`Não foi possível remover o endereço: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
    }
  }

  async function signOut() {
    if (!supabase) return
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      navigate('/')
    } catch (reason) {
      setErrorMessage(`Não foi possível sair da conta: ${reason instanceof Error ? reason.message : 'erro inesperado.'}`)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-6">
      <h1 className="text-2xl font-black text-[#171717]">Meu perfil</h1>
      <p className="mt-1 text-sm text-[#666666]">Seus dados e endereços ficam associados apenas à sua conta.</p>
      {message && <p role="status" className="mt-4 rounded-xl bg-[#e8f7ed] p-3 text-sm text-[#235b37]">{message}</p>}
      {errorMessage && <p role="alert" className="mt-4 rounded-xl bg-[#fff0f1] p-3 text-sm text-[#8b171c]">{errorMessage}</p>}
      {loading ? <p className="mt-6 text-sm text-[#666666]">Carregando perfil...</p> : !supabase ? (
        <p className="mt-5 rounded-xl bg-[#fff7d6] p-4 text-sm">Configure o Supabase para consultar e salvar informações reais de perfil e entrega.</p>
      ) : !userId ? (
        <div className="mt-5 rounded-2xl bg-white p-5"><p>Entre para visualizar seu perfil e endereços.</p><button type="button" onClick={() => navigate('/login')} className="mt-4 min-h-11 rounded-xl bg-[#ed1c24] px-4 font-bold text-white">Entrar</button></div>
      ) : (
        <>
          <form onSubmit={saveProfile} className="mt-5 space-y-4 rounded-2xl border border-[#e6e6e6] bg-white p-5">
            <h2 className="font-black">Dados da conta</h2>
            <label className="block text-sm font-bold">Nome completo<input value={fullName} onChange={event => setFullName(event.target.value)} required minLength={2} maxLength={120} className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
            <label className="block text-sm font-bold">E-mail<input value={email} readOnly className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] bg-[#f7f7f7] px-3 text-[#666666]" /></label>
            <label className="block text-sm font-bold">Telefone<input value={phone} onChange={event => setPhone(event.target.value)} type="tel" maxLength={32} className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
            <button type="submit" disabled={saving} className="min-h-12 w-full rounded-xl bg-[#ed1c24] px-4 font-black text-white disabled:opacity-50">Salvar perfil</button>
          </form>

          <section className="mt-8">
            <h2 className="text-xl font-black">Endereços de entrega</h2>
            {addresses.length === 0 ? <p className="mt-3 rounded-xl bg-white p-4 text-sm text-[#666666]">Nenhum endereço cadastrado.</p> : (
              <div className="mt-3 space-y-3">
                {addresses.map(address => <article key={address.id} className="rounded-2xl border border-[#e6e6e6] bg-white p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-black">{address.label}{address.is_default && <span className="ml-2 rounded-full bg-[#e8f7ed] px-2 py-1 text-[11px] text-[#235b37]">Padrão</span>}</h3><p className="mt-1 text-sm text-[#555555]">{address.street}{address.number ? `, ${address.number}` : ''}{address.complement ? ` — ${address.complement}` : ''}</p><p className="text-sm text-[#666666]">{address.neighborhood}, {address.city} - {address.state} • CEP {address.postal_code}</p></div>
                    <div className="flex gap-2">{!address.is_default && <button type="button" onClick={() => void setDefaultAddress(address)} className="min-h-10 rounded-lg border border-[#dddddd] px-3 text-xs font-bold">Definir padrão</button>}<button type="button" onClick={() => void deleteAddress(address)} className="min-h-10 rounded-lg border border-[#dddddd] px-3 text-xs font-bold text-[#8b171c]">Remover</button></div>
                  </div>
                </article>)}
              </div>
            )}
            <form onSubmit={addAddress} className="mt-4 space-y-3 rounded-2xl border border-[#e6e6e6] bg-white p-4">
              <h3 className="font-black">Adicionar endereço</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-bold">Identificação<input name="label" required maxLength={40} defaultValue="Casa" className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
                <label className="block text-sm font-bold">CEP<input name="postal_code" required inputMode="numeric" pattern="[0-9 -]{8,10}" maxLength={10} placeholder="00000-000" className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
                <label className="block text-sm font-bold sm:col-span-2">Rua<input name="street" required maxLength={180} className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
                <label className="block text-sm font-bold">Número<input name="number" maxLength={30} className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
                <label className="block text-sm font-bold">Complemento<input name="complement" maxLength={100} className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
                <label className="block text-sm font-bold">Bairro<input name="neighborhood" required maxLength={100} className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
                <label className="block text-sm font-bold">Cidade<input name="city" required maxLength={100} className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
                <label className="block text-sm font-bold">Estado (UF)<input name="state" required minLength={2} maxLength={2} pattern="[a-zA-Z]{2}" className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] px-3" /></label>
              </div>
              <button type="submit" disabled={saving} className="min-h-12 w-full rounded-xl bg-[#ed1c24] px-4 font-black text-white disabled:opacity-50">Salvar endereço</button>
            </form>
          </section>
          <button type="button" onClick={() => void signOut()} className="mt-7 min-h-11 rounded-xl border border-[#dddddd] px-4 text-sm font-bold">Sair da conta</button>
        </>
      )}
    </div>
  )
}
