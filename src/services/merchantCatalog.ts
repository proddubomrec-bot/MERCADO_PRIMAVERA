export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'in_delivery' | 'delivered' | 'cancelled'

const nextStatuses: Partial<Record<OrderStatus, OrderStatus[]>> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'],
  ready: ['in_delivery'],
  in_delivery: ['delivered'],
}

export function parsePriceCents(value: string): number | null {
  const normalized = value.trim()
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null
  const price = Number(normalized)
  const cents = Math.round(price * 100)
  if (!Number.isFinite(price) || price < 0 || !Number.isSafeInteger(cents) || cents > 2_147_483_647) return null
  return cents
}

export function getNextOrderStatuses(status: OrderStatus): OrderStatus[] {
  return nextStatuses[status] ?? []
}
