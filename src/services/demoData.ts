import type { Product, Store } from '../types'

export const demoStores: Store[] = [
  { id: 'hortifruti-verde', name: 'Hortifruti Verde', category: 'Hortifruti', neighborhood: 'Centro', distance: '1,2 km', rating: 4.9, deliveryTime: '20-30 min', promoted: true, image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80' },
  { id: 'mercado-bom-preco', name: 'Mercado Bom Preço', category: 'Supermercado', neighborhood: 'Jardim Primavera', distance: '2,1 km', rating: 4.8, deliveryTime: '25-40 min', promoted: true, image: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80' },
  { id: 'padaria-do-bairro', name: 'Padaria do Bairro', category: 'Padaria', neighborhood: 'Vila Nova', distance: '800 m', rating: 4.7, deliveryTime: '15-25 min', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80' },
]

export const demoProducts: Product[] = [
  { id: '1', name: 'Tomate italiano', description: 'Tomate fresco selecionado', price: 7.99, oldPrice: 9.49, unit: 'kg', category: 'Hortifruti', image: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa812?auto=format&fit=crop&w=700&q=80' },
  { id: '2', name: 'Maçã Fuji', description: 'Doce e crocante', price: 12.49, oldPrice: 14.90, unit: 'kg', category: 'Hortifruti', image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=700&q=80' },
  { id: '3', name: 'Pão francês', description: 'Saído na hora', price: 14.90, unit: 'kg', category: 'Padaria', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80' },
  { id: '4', name: 'Leite integral', description: 'Leite 1 litro', price: 5.49, oldPrice: 6.20, unit: 'un.', category: 'Laticínios', image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=700&q=80' },
]
