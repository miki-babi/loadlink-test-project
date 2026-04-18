import client from './client'

export interface TransferPayload {
  product_id: number
  from_warehouse_id: number
  to_warehouse_id: number
  quantity: number
}

export const postTransfer = (payload: TransferPayload) =>
  client.post<{ message: string }>('/transfer', payload).then(r => r.data)
