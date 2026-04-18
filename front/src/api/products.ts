import client from './client'

export interface ProductRow {
  id: number
  name: string
  category: string
  warehouse_a_qty: number
  warehouse_b_qty: number
  reorder_level: number
  warehouse_a_id: number
  warehouse_b_id: number
}

export const fetchProducts = () =>
  client.get<ProductRow[]>('/products').then(r => r.data)
