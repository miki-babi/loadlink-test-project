import { useState, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { closeTransfer, submitTransfer } from '../store/slices/transferSlice'
import { loadProducts } from '../store/slices/productsSlice'
import { loadShortages } from '../store/slices/shortagesSlice'

export default function TransferModal() {
  const dispatch    = useAppDispatch()
  const { draft, status, error } = useAppSelector(s => s.transfer)
  const [qty, setQty] = useState(1)

  // Reset qty whenever a new draft opens
  useEffect(() => {
    if (draft) setQty(1)
  }, [draft])

  if (!draft) return null

  const loading   = status === 'loading'
  const succeeded = status === 'succeeded'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await dispatch(
      submitTransfer({
        product_id:        draft.product_id,
        from_warehouse_id: draft.from_warehouse_id,
        to_warehouse_id:   draft.to_warehouse_id,
        quantity:          qty,
      }),
    )
    // Refresh both tables on success
    dispatch(loadProducts())
    dispatch(loadShortages())
  }

  const handleClose = () => dispatch(closeTransfer())

  return (
    <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) handleClose() }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header">
          <h2 className="modal-title" id="modal-title">Transfer Stock</h2>
          <button className="modal-close" onClick={handleClose} aria-label="Close">✕</button>
        </div>

        {/* Pre-filled details */}
        <div className="modal-info-grid">
          <div className="modal-info-item">
            <div className="modal-info-label">Product</div>
            <div className="modal-info-value">{draft.product_name}</div>
          </div>
          <div className="modal-info-item">
            <div className="modal-info-label">Available in source</div>
            <div className="modal-info-value">{draft.max_qty} units</div>
          </div>
          <div className="modal-info-item">
            <div className="modal-info-label">From</div>
            <div className="modal-info-value">{draft.from_warehouse_name}</div>
          </div>
          <div className="modal-info-item">
            <div className="modal-info-label">To</div>
            <div className="modal-info-value">{draft.to_warehouse_name}</div>
          </div>
        </div>

        {error && <div className="error-msg">⚠ {error}</div>}
        {succeeded && (
          <div className="success-msg">
            ✓ Transfer completed! Table refreshed.
          </div>
        )}

        {!succeeded && (
          <form onSubmit={handleSubmit} id="transfer-form">
            <div className="form-group">
              <label className="form-label" htmlFor="transfer-qty">
                Quantity to Transfer
              </label>
              <input
                id="transfer-qty"
                className="form-input"
                type="number"
                min={1}
                max={draft.max_qty}
                value={qty}
                onChange={e => setQty(Number(e.target.value))}
                required
                disabled={loading}
              />
              <p className="form-hint">Max available: {draft.max_qty} units</p>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading || qty < 1 || qty > draft.max_qty}
                id="transfer-submit"
              >
                {loading ? (
                  <>
                    <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
                    Transferring…
                  </>
                ) : (
                  '→ Transfer'
                )}
              </button>
            </div>
          </form>
        )}

        {succeeded && (
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={handleClose}>
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
