import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { addCartItem, getCartSubtotalCents, setCartItemQuantity, type CartItem } from '../services/cart'
import type { Product } from '../types'

interface CartContextValue {
  items: CartItem[]
  subtotalCents: number
  message: string
  add: (product: Product) => void
  setQuantity: (productId: string, quantity: number) => void
  remove: (productId: string) => void
  clear: () => void
  dismissMessage: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [message, setMessage] = useState('')

  const add = useCallback((product: Product) => {
    const result = addCartItem(items, product)
    if (result.error) {
      setMessage(result.error)
      return
    }
    setItems(result.items)
    setMessage(`${product.name} adicionado ao carrinho.`)
  }, [items])

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setItems(current => setCartItemQuantity(current, productId, quantity))
  }, [])

  const remove = useCallback((productId: string) => {
    setItems(current => current.filter(item => item.product.id !== productId))
  }, [])

  const clear = useCallback(() => {
    setItems([])
    setMessage('Carrinho esvaziado.')
  }, [])

  const dismissMessage = useCallback(() => setMessage(''), [])

  const value = useMemo(() => ({
    items,
    subtotalCents: getCartSubtotalCents(items),
    message,
    add,
    setQuantity,
    remove,
    clear,
    dismissMessage,
  }), [items, message, add, setQuantity, remove, clear, dismissMessage])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useCart() {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart deve ser usado dentro de CartProvider.')
  return value
}
