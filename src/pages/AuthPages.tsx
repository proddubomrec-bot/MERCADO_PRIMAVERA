import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../config/supabase'

export function LoginPage() {
  const navigate = useNavigate()
  const [show, setShow] = useState(false)
  const [message, setMessage] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (!isSupabaseConfigured || !supabase) {
      setMessage('Modo demonstração: conecte o Supabase em .env para entrar com uma conta real.')
      return
    }
    const { error } = await supabase.auth.signInWithPassword({ email: String(data.get('email')), password: String(data.get('password')) })
    setMessage(error?.message ?? 'Login realizado.')
    if (!error) navigate('/')
  }
  return <AuthCard title="Bem-vindo de volta" subtitle="Entre para acompanhar pedidos e favoritos">
    <form onSubmit={submit} className="mt-6 space-y-4">
      <AuthInput label="E-mail" name="email" type="email" placeholder="voce@email.com" />
      <label className="block text-sm font-bold text-[#3d5047]">Senha
        <span className="mt-2 flex items-center rounded-xl border border-[#dde5df] bg-white px-3">
          <input name="password" type={show ? 'text' : 'password'} minLength={6} required className="h-12 w-full outline-none" placeholder="Sua senha" />
          <button type="button" onClick={() => setShow(!show)} aria-label="Mostrar senha">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </span>
      </label>
      <AuthMessage message={message} />
      <button className="h-12 w-full rounded-xl bg-[#16794a] font-black text-white">Entrar</button>
    </form>
    <p className="mt-5 text-center text-sm text-[#7a847f]">Novo por aqui? <Link to="/cadastro" className="font-black text-[#16794a]">Criar conta</Link></p>
  </AuthCard>
}

export function SignupPage() {
  const [show, setShow] = useState(false)
  const [message, setMessage] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (!isSupabaseConfigured || !supabase) {
      setMessage('Modo demonstração: conecte o Supabase em .env para criar uma conta.')
      return
    }
    const { error } = await supabase.auth.signUp({
      email: String(data.get('email')),
      password: String(data.get('password')),
      options: { data: { full_name: String(data.get('name')) } },
    })
    setMessage(error?.message ?? 'Conta criada. Confira seu e-mail, se a confirmação estiver ativada.')
  }
  return <AuthCard title="Criar conta" subtitle="Comece a comprar nos estabelecimentos da região">
    <form onSubmit={submit} className="mt-6 space-y-4">
      <AuthInput label="Nome completo" name="name" type="text" placeholder="Seu nome" />
      <AuthInput label="E-mail" name="email" type="email" placeholder="voce@email.com" />
      <label className="block text-sm font-bold text-[#3d5047]">Senha
        <span className="mt-2 flex items-center rounded-xl border border-[#dde5df] bg-white px-3">
          <input name="password" type={show ? 'text' : 'password'} minLength={6} required className="h-12 w-full outline-none" placeholder="Mínimo 6 caracteres" />
          <button type="button" onClick={() => setShow(!show)} aria-label="Mostrar senha">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </span>
      </label>
      <label className="flex items-start gap-2 text-xs text-[#69766f]"><input type="checkbox" required className="mt-0.5" /> Concordo com os termos de uso e a política de privacidade.</label>
      <AuthMessage message={message} />
      <button className="h-12 w-full rounded-xl bg-[#16794a] font-black text-white">Criar conta</button>
    </form>
    <p className="mt-5 text-center text-sm text-[#7a847f]">Já tem conta? <Link to="/login" className="font-black text-[#16794a]">Entrar</Link></p>
  </AuthCard>
}

function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return <div className="mx-auto min-h-[calc(100dvh-4rem)] max-w-md px-5 py-6">
    <Link to="/" className="mb-8 grid size-10 place-items-center rounded-full bg-[#edf5ef] text-[#16794a]" aria-label="Voltar"><ArrowLeft size={20} /></Link>
    <h1 className="text-3xl font-black text-[#183228]">{title}</h1>
    <p className="mt-2 text-sm text-[#7a847f]">{subtitle}</p>
    {children}
  </div>
}

function AuthInput({ label, name, type, placeholder }: { label: string; name: string; type: string; placeholder: string }) {
  return <label className="block text-sm font-bold text-[#3d5047]">{label}<input name={name} type={type} required className="mt-2 h-12 w-full rounded-xl border border-[#dde5df] bg-white px-3 outline-none focus:border-[#16794a]" placeholder={placeholder} /></label>
}

function AuthMessage({ message }: { message: string }) {
  return message ? <p className="rounded-xl bg-[#edf5ef] px-3 py-3 text-xs font-bold text-[#486155]">{message}</p> : null
}
