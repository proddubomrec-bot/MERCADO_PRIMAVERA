import { describe, expect, it } from 'vitest'
import { addCartItem, getCartSubtotalCents, setCartItemQuantity, type CartItem } from '../services/cart'
import type { Product } from '../types'

function product(id: string, storeId: string, price: number): Product {
  return { id, storeId, name: `Produto ${id}`, description: '', price, unit: 'un.' }
}

describe('cart calculations and validation', () => {
  it('calculates the subtotal in integer cents and merges duplicate products', () => {
    const first = addCartItem([], product('one', 'store', 7.99))
    const second = addCartItem(first.items, product('one', 'store', 7.99))
    const third = addCartItem(second.items, product('two', 'store', 1.25), 3)

    expect(third.items.map(item => item.quantity)).toEqual([2, 3])
    expect(getCartSubtotalCents(third.items)).toBe(1973)
  })

  it('rejects invalid quantities, unsafe prices, and products from another store', () => {
    const initial: CartItem[] = addCartItem([], product('one', 'store-a', 2)).items

    expect(addCartItem(initial, product('two', 'store-a', 1), 0).error).toMatch(/quantidade/i)
    expect(addCartItem(initial, product('two', 'store-b', 1)).error).toMatch(/uma loja/i)
    expect(addCartItem([], product('bad-price', 'store-a', Number.NaN)).error).toMatch(/não pode ser adicionado/i)
  })

  it('keeps quantity changes within the supported bounds', () => {
    const items = addCartItem([], product('one', 'store-a', 1)).items

    expect(setCartItemQuantity(items, 'one', 5)[0].quantity).toBe(5)
    expect(setCartItemQuantity(items, 'one', 100)[0].quantity).toBe(1)
  })

  it('does not let quantity changes exceed the supported order subtotal', () => {
    const items = addCartItem([], product('high-value', 'store-a', 20_000_000)).items

    expect(setCartItemQuantity(items, 'high-value', 2)[0].quantity).toBe(1)
  })
})
