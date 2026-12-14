export type Role = 'customer' | 'merchant' | 'administrator'

export interface Store {
  id: string
  name: string
  category: string
  neighborhood?: string
  distance?: string
  rating?: number
  deliveryTime?: string
  image?: string
  promoted?: boolean
}

export interface Product {
  id: string
  storeId?: string
  name: string
  description: string
  price: number
  oldPrice?: number
  unit: string
  image?: string
  category?: string
  demo?: boolean
}
