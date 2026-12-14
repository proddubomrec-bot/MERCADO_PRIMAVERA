import { BarChart3, PackagePlus, ShoppingBag, Store } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function MerchantPage() {
  const navigate = useNavigate()
  return (
    <div className="px-4 pb-8 pt-6">
      <div className="flex items-center justify-between">
        <div><p className="text-sm text-[#7a847f]">Painel demonstrativo</p><h1 className="text-2xl font-black text-[#183228]">Minha loja</h1></div>
        <button onClick={() => navigate('/')} className="grid size-11 place-items-center rounded-xl bg-[#edf5ef] text-[#16794a]"><Store size={21} /></button>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[['Pedidos hoje', '12'], ['Em preparação', '4'], ['Vendas do dia', 'R$ 840'], ['Avaliação', '4.8']].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-[#edf0eb] bg-white p-4"><p className="text-xs text-[#7a847f]">{label}</p><strong className="mt-1 block text-xl text-[#183228]">{value}</strong></div>
        ))}
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[{ icon: PackagePlus, label: 'Adicionar produto' }, { icon: ShoppingBag, label: 'Gerenciar pedidos' }, { icon: BarChart3, label: 'Relatórios' }].map(({ icon: Icon, label }) => (
          <button key={label} className="flex items-center gap-3 rounded-2xl border border-[#edf0eb] bg-white p-4 text-left font-extrabold text-[#183228]"><span className="grid size-10 place-items-center rounded-xl bg-[#edf5ef] text-[#16794a]"><Icon size={20} /></span>{label}</button>
        ))}
      </div>
      <div className="mt-5 rounded-2xl border border-[#edf0eb] bg-white p-4">
        <h2 className="font-black text-[#183228]">Pedidos recentes</h2>
        {[['#1048', 'Ana Costa', 'R$ 86,40', 'Preparando'], ['#1047', 'João Lima', 'R$ 42,20', 'Novo']].map(([id, customer, total, status]) => (
          <div key={id} className="mt-3 flex items-center justify-between border-t border-[#f0f2ef] pt-3 text-sm"><span><strong>{id}</strong><br /><small className="text-[#7a847f]">{customer}</small></span><strong>{total}</strong><span className="rounded-full bg-[#fff3bd] px-2 py-1 text-xs font-bold">{status}</span></div>
        ))}
      </div>
    </div>
  )
}
