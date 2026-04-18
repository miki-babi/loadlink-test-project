import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { loadProducts } from '../store/slices/productsSlice'
import ProductsTable from '../components/ProductsTable'
import TransferModal from '../components/TransferModal'

export default function ProductsPage() {
  const dispatch = useAppDispatch()
  const { items, status, error } = useAppSelector(s => s.products)

  useEffect(() => {
    dispatch(loadProducts())
  }, [dispatch])

  const total    = items.length
  const shortages = items.filter(
    p => p.warehouse_a_qty < p.reorder_level || p.warehouse_b_qty < p.reorder_level,
  ).length
  const healthy = total - shortages

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Products</h1>
        <p className="page-subtitle">
          Stock levels across Warehouse A and Warehouse B
        </p>
      </div>

      {/* Stats bar */}
      <div className="stats-bar">
        <div className="stat-card">
          <div className="stat-label">Total Products</div>
          <div className="stat-value accent">{total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">In Shortage</div>
          <div className="stat-value danger">{shortages}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Healthy</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{healthy}</div>
        </div>
      </div>

      {status === 'loading' && (
        <div className="state-container">
          <div className="spinner" />
          <p className="state-msg">Loading products…</p>
        </div>
      )}

      {status === 'failed' && (
        <div className="state-container">
          <span className="state-icon">⚠️</span>
          <p className="state-msg">{error}</p>
          <button className="btn btn-outline" onClick={() => dispatch(loadProducts())}>
            Retry
          </button>
        </div>
      )}

      {status === 'succeeded' && items.length === 0 && (
        <div className="state-container">
          <span className="state-icon">📭</span>
          <p className="state-msg">No products found. Add some to get started.</p>
        </div>
      )}

      {status === 'succeeded' && items.length > 0 && (
        <ProductsTable products={items} />
      )}

      <TransferModal />
    </>
  )
}
