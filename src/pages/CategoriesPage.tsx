import { Apple, Beef, Coffee, Croissant, Milk, Package } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const categories = [
  { name: 'Hortifruti', icon: Apple, color: 'bg-[#fff0f1]' },
  { name: 'Açougue', icon: Beef, color: 'bg-[#fceeee]' },
  { name: 'Padaria', icon: Croissant, color: 'bg-[#fff5df]' },
  { name: 'Laticínios', icon: Milk, color: 'bg-[#f5f5f5]' },
  { name: 'Bebidas', icon: Coffee, color: 'bg-[#fff0f1]' },
  { name: 'Limpeza', icon: Package, color: 'bg-[#f5f5f5]' },
]

export function CategoriesPage() {
  const navigate = useNavigate()
  return (
    <div className="px-4 pb-8 pt-6">
      <h1 className="text-2xl font-black text-[#171717]">Categorias</h1>
      <p className="mt-1 text-sm text-[#777777]">Categorias de exemplo — toque para explorar dados demonstrativos.</p>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {categories.map(({ name, icon: Icon, color }) => (
          <button key={name} onClick={() => navigate(`/explorar?categoria=${encodeURIComponent(name)}`)} className={`${color} flex min-h-32 flex-col items-center justify-center rounded-2xl p-4 text-[#171717]`}>
            <Icon size={34} strokeWidth={1.8} />
            <strong className="mt-3">{name}</strong>
          </button>
        ))}
      </div>
    </div>
  )
}
