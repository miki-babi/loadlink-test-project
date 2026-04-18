import { useAppDispatch } from '../store/hooks'
import { openTransfer } from '../store/slices/transferSlice'
import type { ShortageRow } from '../api/report'

interface Props { shortages: ShortageRow[] }

export default function ShortagesPanel({ shortages }: Props) {
  const dispatch = useAppDispatch()

  if (shortages.length === 0) {
    return (
      <div className="state-container">
        <span className="state-icon">🎉</span>
        <p className="state-msg">No shortages detected — all warehouses are healthy!</p>
      </div>
    )
  }

  return (
    <div className="shortage-grid" id="shortages-grid">
      {shortages.map(row =>
        row.shortages.map((s, i) => (
          <div
            key={`${row.product_id}-${i}`}
            className="shortage-card"
            id={`shortage-card-${row.product_id}-${i}`}
          >
            <div className="shortage-card-header">
              <div>
                <div className="shortage-card-name">{row.product_name}</div>
                <div className="shortage-card-category">{row.category}</div>
              </div>
              <span className="badge badge-shortage">⚠ Shortage</span>
            </div>

            <div className="shortage-detail">
              <div className="shortage-detail-row">
                <span className="shortage-label">Warehouse in shortage</span>
                <span className="shortage-value">{s.shortage_warehouse_name}</span>
              </div>
              <div className="shortage-detail-row">
                <span className="shortage-label">Current stock</span>
                <span className="shortage-value danger">{s.current_qty} units</span>
              </div>
              <div className="shortage-detail-row">
                <span className="shortage-label">Reorder level</span>
                <span className="shortage-value">{s.reorder_level} units</span>
              </div>
              <div className="shortage-detail-row">
                <span className="shortage-label">Deficit</span>
                <span className="shortage-value danger">−{s.deficit} units</span>
              </div>
            </div>

            {s.suggested_source_id ? (
              <>
                <div className="suggestion-box">
                  💡 {s.suggested_source_name} has {s.source_available_qty} units available
                </div>
                <button
                  id={`suggest-btn-${row.product_id}-${i}`}
                  className="btn btn-ghost"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() =>
                    dispatch(
                      openTransfer({
                        product_id:          row.product_id,
                        product_name:        row.product_name,
                        from_warehouse_id:   s.suggested_source_id!,
                        from_warehouse_name: s.suggested_source_name!,
                        to_warehouse_id:     s.shortage_warehouse_id,
                        to_warehouse_name:   s.shortage_warehouse_name,
                        max_qty:             s.source_available_qty,
                      }),
                    )
                  }
                >
                  ⇄ Transfer from {s.suggested_source_name}
                </button>
              </>
            ) : (
              <div className="suggestion-box" style={{ opacity: 0.6 }}>
                ⚠ No source warehouse has sufficient excess stock
              </div>
            )}
          </div>
        )),
      )}
    </div>
  )
}
