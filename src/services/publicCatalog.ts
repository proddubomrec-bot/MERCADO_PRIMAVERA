import { supabase } from '../config/supabase'
import { demoProducts, demoStores } from './demoData'
import type { Product, Store } from '../types'

interface StoreRow {
  id: string
  name: string
  category: string | null
  neighborhood: string | null
  cover_image_url: string | null
}

interface ProductRow {
  id: string
  store_id: string
  name: string
  description: string | null
  price_cents: number
  compare_at_cents: number | null
  unit: string
}

interface ProductImageRow {
  product_id: string
  url: string
  sort_order: number
}

export async function getPublicStores(): Promise<Store[]> {
  if (!supabase) return demoStores
  const { data, error } = await supabase
    .from('stores')
    .select('id,name,category,neighborhood,cover_image_url')
    .eq('status', 'active')
    .eq('is_open', true)
    .order('name')
  if (error) throw new Error(`Não foi possível carregar estabelecimentos públicos: ${error.message}`)

  const stores: StoreRow[] = data ?? []
  return stores.map(store => ({
    id: store.id,
    name: store.name,
    category: store.category ?? 'Estabelecimento',
    neighborhood: store.neighborhood ?? 'Região não informada',
    image: store.cover_image_url ?? undefined,
  }))
}

export async function getPublicStore(storeId: string): Promise<Store | null> {
  if (!supabase) return demoStores.find(store => store.id === storeId) ?? null
  const { data, error } = await supabase
    .from('stores')
    .select('id,name,category,neighborhood,cover_image_url')
    .eq('id', storeId)
    .eq('status', 'active')
    .maybeSingle()
  if (error) throw new Error(`Não foi possível carregar o estabelecimento: ${error.message}`)
  if (!data) return null

  const store: StoreRow = data
  return {
    id: store.id,
    name: store.name,
    category: store.category ?? 'Estabelecimento',
    neighborhood: store.neighborhood ?? 'Região não informada',
    image: store.cover_image_url ?? undefined,
  }
}

export async function getPublicProducts(storeId?: string): Promise<Product[]> {
  if (!supabase) {
    const demoStoreId = demoStores[0]?.id
    if (storeId && storeId !== demoStoreId) return []
    return demoProducts.map(product => ({ ...product, storeId: demoStoreId }))
  }
  let query = supabase
    .from('products')
    .select('id,store_id,name,description,price_cents,compare_at_cents,unit')
    .eq('is_active', true)
    .order('name')
  if (storeId) query = query.eq('store_id', storeId)
  const { data, error } = await query
  if (error) throw new Error(`Não foi possível carregar produtos públicos: ${error.message}`)

  const rows: ProductRow[] = data ?? []
  if (!rows.length) return []
  const ids = rows.map(product => product.id)
  const { data: imageData, error: imageError } = await supabase
    .from('product_images')
    .select('product_id,url,sort_order')
    .in('product_id', ids)
    .order('sort_order')
  if (imageError) throw new Error(`Não foi possível carregar imagens públicas: ${imageError.message}`)

  const images: ProductImageRow[] = imageData ?? []
  const firstImage = new Map<string, string>()
  for (const image of images) {
    if (!firstImage.has(image.product_id)) firstImage.set(image.product_id, image.url)
  }
  return rows.map(product => ({
    id: product.id,
    storeId: product.store_id,
    name: product.name,
    description: product.description ?? '',
    price: product.price_cents / 100,
    oldPrice: product.compare_at_cents && product.compare_at_cents > product.price_cents
      ? product.compare_at_cents / 100
      : undefined,
    unit: product.unit,
    image: firstImage.get(product.id),
  }))
}
