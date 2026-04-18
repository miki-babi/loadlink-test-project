import { useAppDispatch } from '../store/hooks'
import { openTransfer } from '../store/slices/transferSlice'
import type { ProductRow } from '../api/products'
import StatusBadge from './StatusBadge'

interface Props { products: ProductRow[] }

export default function ProductsTable({ products }: Props) {
  const dispatch = useAppDispatch()

  const handleSuggestTransfer = (p: ProductRow) => {
    // Determine which warehouse is short and which has excess
    const aShort = p.warehouse_a_qty < p.reorder_level
    const bShort = p.warehouse_b_qty < p.reorder_level

    let fromId: number, fromName: string, toId: number, toName: string, maxQty: number

    if (aShort && !bShort) {
      // A is short, B has stock — transfer B → A
      fromId = p.warehouse_b_id; fromName = 'Warehouse B'
      toId   = p.warehouse_a_id; toName   = 'Warehouse A'
      maxQty = p.warehouse_b_qty
    } else if (bShort && !aShort) {
      // B is short, A has stock — transfer A → B
      fromId = p.warehouse_a_id; fromName = 'Warehouse A'
      toId   = p.warehouse_b_id; toName   = 'Warehouse B'
      maxQty = p.warehouse_a_qty
    } else {
      // Both short or other edge case — default A → B
      fromId = p.warehouse_a_id; fromName = 'Warehouse A'
      toId   = p.warehouse_b_id; toName   = 'Warehouse B'
      maxQty = p.warehouse_a_qty
    }

    dispatch(openTransfer({
      product_id:          p.id,
      product_name:        p.name,
      from_warehouse_id:   fromId,
      from_warehouse_name: fromName,
      to_warehouse_id:     toId,
      to_warehouse_name:   toName,
      max_qty:             maxQty,
    }))
  }

  const isShortage = (p: ProductRow) =>
    p.warehouse_a_qty < p.reorder_level || p.warehouse_b_qty < p.reorder_level

  return (
    <div className="card">
      <div className="table-wrapper">
        <table id="products-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Warehouse A</th>
              <th>Warehouse B</th>
              <th>Reorder Level</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => {
              const shortage = isShortage(p)
              const aLow = p.warehouse_a_qty < p.reorder_level
              const bLow = p.warehouse_b_qty < p.reorder_level
              return (
                <tr
                  key={p.id}
                  className={shortage ? 'row-shortage' : ''}
                  id={`product-row-${p.id}`}
                >
                  <td className="product-name">{p.name}</td>
                  <td className="muted">{p.category}</td>
                  <td>
                    <span className={`stock-qty ${aLow ? 'low' : 'ok'}`}>
                      {aLow ? '↓' : '•'} {p.warehouse_a_qty}
                    </span>
                  </td>
                  <td>
                    <span className={`stock-qty ${bLow ? 'low' : 'ok'}`}>
                      {bLow ? '↓' : '•'} {p.warehouse_b_qty}
                    </span>
                  </td>
                  <td className="muted">{p.reorder_level}</td>
                  <td>
                    <StatusBadge
                      warehouseAQty={p.warehouse_a_qty}
                      warehouseBQty={p.warehouse_b_qty}
                      reorderLevel={p.reorder_level}
                    />
                  </td>
                  <td>
                    {shortage && (
                      <button
                        id={`suggest-transfer-${p.id}`}
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleSuggestTransfer(p)}
                      >
                        ⇄ Suggest Transfer
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
