import type { Product, Store } from '../types'

export const demoStores: Store[] = [
  { id: 'demo-hortifruti', name: 'Hortifruti Exemplo', category: 'Hortifruti', neighborhood: 'Bairro demonstrativo', distance: '1,2 km', rating: 4.9, deliveryTime: '20-30 min', promoted: true, image: '/images/store-demo.svg' },
  { id: 'demo-mercado', name: 'Mercado Exemplo', category: 'Supermercado', neighborhood: 'Bairro demonstrativo', distance: '2,1 km', rating: 4.8, deliveryTime: '25-40 min', promoted: true, image: '/images/store-demo.svg' },
  { id: 'demo-padaria', name: 'Padaria Exemplo', category: 'Padaria', neighborhood: 'Bairro demonstrativo', distance: '800 m', rating: 4.7, deliveryTime: '15-25 min', image: '/images/store-demo.svg' },
]

export const demoProducts: Product[] = [
  { id: '1', name: 'Tomate italiano', description: 'Tomate fresco selecionado', price: 7.99, oldPrice: 9.49, unit: 'kg', category: 'Hortifruti', image: '/images/product-demo.svg', demo: true },
  { id: '2', name: 'Maçã Fuji', description: 'Doce e crocante', price: 12.49, oldPrice: 14.90, unit: 'kg', category: 'Hortifruti', image: '/images/product-demo.svg', demo: true },
  { id: '3', name: 'Pão francês', description: 'Saído na hora', price: 14.90, unit: 'kg', category: 'Padaria', image: '/images/product-demo.svg', demo: true },
  { id: '4', name: 'Leite integral', description: 'Leite 1 litro', price: 5.49, oldPrice: 6.20, unit: 'un.', category: 'Laticínios', image: '/images/product-demo.svg', demo: true },
]
