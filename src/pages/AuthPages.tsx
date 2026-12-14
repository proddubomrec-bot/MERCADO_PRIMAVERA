import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../config/supabase'

export function LoginPage() {
  const navigate = useNavigate()
  const [show, setShow] = useState(false)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (!isSupabaseConfigured || !supabase) {
      setMessage('Modo demonstração: conecte o Supabase em .env para entrar com uma conta real.')
      return
    }
    setSubmitting(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: String(data.get('email')), password: String(data.get('password')) })
      if (error) throw error
      setMessage('Login realizado.')
      navigate('/')
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : 'Não foi possível entrar. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }
  return <AuthCard title="Bem-vindo de volta" subtitle="Entre para acompanhar pedidos e favoritos">
    <form onSubmit={submit} className="mt-6 space-y-4">
      <AuthInput label="E-mail" name="email" type="email" placeholder="voce@email.com" />
      <label className="block text-sm font-bold text-[#3d5047]">Senha
        <span className="mt-2 flex items-center rounded-xl border border-[#dddddd] bg-white px-3">
          <input name="password" type={show ? 'text' : 'password'} minLength={6} required className="h-12 w-full outline-none" placeholder="Sua senha" />
          <button type="button" onClick={() => setShow(!show)} aria-label="Mostrar senha">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </span>
      </label>
      <AuthMessage message={message} />
      <button disabled={submitting} className="h-12 w-full rounded-xl bg-[#ed1c24] font-black text-white disabled:opacity-50">{submitting ? 'Entrando...' : 'Entrar'}</button>
    </form>
    <p className="mt-5 text-center text-sm text-[#777777]">Novo por aqui? <Link to="/cadastro" className="font-black text-[#ed1c24]">Criar conta</Link></p>
  </AuthCard>
}

export function SignupPage() {
  const [show, setShow] = useState(false)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (!isSupabaseConfigured || !supabase) {
      setMessage('Modo demonstração: conecte o Supabase em .env para criar uma conta.')
      return
    }
    setSubmitting(true)
    try {
      const { error } = await supabase.auth.signUp({
        email: String(data.get('email')),
        password: String(data.get('password')),
        options: { data: { full_name: String(data.get('name')) } },
      })
      if (error) throw error
      setMessage('Conta criada. Confira seu e-mail, se a confirmação estiver ativada.')
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : 'Não foi possível criar a conta. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }
  return <AuthCard title="Criar conta" subtitle="Comece a comprar nos estabelecimentos da região">
    <form onSubmit={submit} className="mt-6 space-y-4">
      <AuthInput label="Nome completo" name="name" type="text" placeholder="Seu nome" />
      <AuthInput label="E-mail" name="email" type="email" placeholder="voce@email.com" />
      <label className="block text-sm font-bold text-[#3d5047]">Senha
        <span className="mt-2 flex items-center rounded-xl border border-[#dddddd] bg-white px-3">
          <input name="password" type={show ? 'text' : 'password'} minLength={6} required className="h-12 w-full outline-none" placeholder="Mínimo 6 caracteres" />
          <button type="button" onClick={() => setShow(!show)} aria-label="Mostrar senha">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </span>
      </label>
      <label className="flex items-start gap-2 text-xs text-[#69766f]"><input type="checkbox" required className="mt-0.5" /> Concordo com os termos de uso e a política de privacidade.</label>
      <AuthMessage message={message} />
      <button disabled={submitting} className="h-12 w-full rounded-xl bg-[#ed1c24] font-black text-white disabled:opacity-50">{submitting ? 'Criando conta...' : 'Criar conta'}</button>
    </form>
    <p className="mt-5 text-center text-sm text-[#777777]">Já tem conta? <Link to="/login" className="font-black text-[#ed1c24]">Entrar</Link></p>
    <p className="mt-3 text-center text-sm text-[#777777]">Quer vender? <Link to="/vender" className="font-black text-[#ed1c24]">Solicite análise comercial</Link></p>
  </AuthCard>
}

function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return <div className="mx-auto min-h-[calc(100dvh-4rem)] max-w-md px-5 py-6">
    <Link to="/" className="mb-8 grid size-10 place-items-center rounded-full bg-[#fff0f1] text-[#ed1c24]" aria-label="Voltar"><ArrowLeft size={20} /></Link>
    <h1 className="text-3xl font-black text-[#171717]">{title}</h1>
    <p className="mt-2 text-sm text-[#777777]">{subtitle}</p>
    {children}
  </div>
}

function AuthInput({ label, name, type, placeholder }: { label: string; name: string; type: string; placeholder: string }) {
  return <label className="block text-sm font-bold text-[#333333]">{label}<input name={name} type={type} required className="mt-2 h-12 w-full rounded-xl border border-[#dddddd] bg-white px-3 outline-none focus:border-[#ed1c24]" placeholder={placeholder} /></label>
}

function AuthMessage({ message }: { message: string }) {
  return message ? <p role="status" aria-live="polite" className="rounded-xl bg-[#fff0f1] px-3 py-3 text-xs font-bold text-[#555555]">{message}</p> : null
}
