import client from './client'

export interface ShortageEntry {
  shortage_warehouse_id: number
  shortage_warehouse_name: string
  current_qty: number
  reorder_level: number
  deficit: number
  suggested_source_id: number | null
  suggested_source_name: string | null
  source_available_qty: number
}

export interface ShortageRow {
  product_id: number
  product_name: string
  category: string
  shortages: ShortageEntry[]
}

export const fetchShortages = () =>
  client.get<ShortageRow[]>('/report/shortages').then(r => r.data)
