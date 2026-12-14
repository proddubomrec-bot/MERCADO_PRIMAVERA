import type { Product } from '../types'

export interface CartItem {
  product: Product
  quantity: number
  unitPriceCents: number
}

export interface CartResult {
  items: CartItem[]
  error?: string
}

const maxCartLines = 50
const maxSubtotalCents = 2_147_483_647

export function addCartItem(items: CartItem[], product: Product, quantity = 1): CartResult {
  const storeId = product.storeId
  const unitPriceCents = Math.round(product.price * 100)
  if (!storeId || !Number.isSafeInteger(unitPriceCents) || unitPriceCents < 0) {
    return { items, error: 'Este produto não pode ser adicionado ao carrinho.' }
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return { items, error: 'A quantidade deve estar entre 1 e 99.' }
  }
  if (items.length && items[0].product.storeId !== storeId) {
    return { items, error: 'O carrinho aceita produtos de uma loja por vez. Remova os itens antes de trocar de loja.' }
  }

  const existing = items.find(item => item.product.id === product.id)
  if (!existing && items.length >= maxCartLines) {
    return { items, error: 'O carrinho pode conter no máximo 50 produtos diferentes.' }
  }
  if (existing && existing.quantity + quantity > 99) {
    return { items, error: 'A quantidade máxima por produto é 99.' }
  }
  const updatedItems = existing
    ? items.map(item => item.product.id === product.id
        ? { ...item, quantity: item.quantity + quantity }
        : item)
    : [...items, { product, quantity, unitPriceCents }]
  if (getCartSubtotalCents(updatedItems) > maxSubtotalCents) {
    return { items, error: 'O subtotal ultrapassa o limite permitido para um pedido.' }
  }
  return { items: updatedItems }
}

export function setCartItemQuantity(items: CartItem[], productId: string, quantity: number): CartItem[] {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return items
  const updatedItems = items.map(item => item.product.id === productId ? { ...item, quantity } : item)
  return getCartSubtotalCents(updatedItems) <= maxSubtotalCents ? updatedItems : items
}

export function getCartSubtotalCents(items: CartItem[]): number {
  return items.reduce((subtotal, item) => subtotal + item.unitPriceCents * item.quantity, 0)
}
