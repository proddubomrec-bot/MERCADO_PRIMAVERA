import { Building2, CircleDollarSign, ShoppingBag, Users } from 'lucide-react'

export function AdminPage() {
  return (
    <div className="px-4 pb-8 pt-6">
      <p className="text-sm text-[#7a847f]">Área administrativa • demonstração</p>
      <h1 className="text-2xl font-black text-[#183228]">Visão geral</h1>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[{ icon: Building2, label: 'Lojas', value: '128' }, { icon: Users, label: 'Clientes', value: '2.840' }, { icon: ShoppingBag, label: 'Pedidos', value: '684' }, { icon: CircleDollarSign, label: 'GMV', value: 'R$ 38 mil' }].map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-2xl border border-[#edf0eb] bg-white p-4"><span className="grid size-9 place-items-center rounded-xl bg-[#edf5ef] text-[#16794a]"><Icon size={18} /></span><strong className="mt-3 block text-xl text-[#183228]">{value}</strong><p className="text-xs text-[#7a847f]">{label}</p></div>
        ))}
      </div>
      <div className="mt-5 rounded-2xl border border-[#edf0eb] bg-white p-4">
        <h2 className="font-black text-[#183228]">Lojas aguardando revisão</h2>
        {['Mercado Central', 'Casa dos Pães', 'Empório da Serra'].map(name => <div key={name} className="mt-3 flex justify-between border-t border-[#f0f2ef] pt-3 text-sm"><strong>{name}</strong><button className="font-bold text-[#16794a]">Revisar</button></div>)}
      </div>
    </div>
  )
}
