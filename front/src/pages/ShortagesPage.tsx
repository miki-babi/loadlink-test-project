import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { loadShortages } from '../store/slices/shortagesSlice'
import ShortagesPanel from '../components/ShortagesPanel'
import TransferModal from '../components/TransferModal'

export default function ShortagesPage() {
  const dispatch = useAppDispatch()
  const { items, status, error } = useAppSelector(s => s.shortages)

  useEffect(() => {
    dispatch(loadShortages())
  }, [dispatch])

  const totalShortageEntries = items.reduce((acc, r) => acc + r.shortages.length, 0)

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Shortage Report</h1>
        <p className="page-subtitle">
          Products with stock below reorder level — transfer suggestions included
        </p>
      </div>

      {/* Stats */}
      <div className="stats-bar">
        <div className="stat-card">
          <div className="stat-label">Affected Products</div>
          <div className="stat-value danger">{items.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Shortage Events</div>
          <div className="stat-value warning">{totalShortageEntries}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Transferable</div>
          <div className="stat-value accent">
            {items.reduce(
              (acc, r) =>
                acc + r.shortages.filter(s => s.suggested_source_id !== null).length,
              0,
            )}
          </div>
        </div>
      </div>

      {status === 'loading' && (
        <div className="state-container">
          <div className="spinner" />
          <p className="state-msg">Analysing stock levels…</p>
        </div>
      )}

      {status === 'failed' && (
        <div className="state-container">
          <span className="state-icon">⚠️</span>
          <p className="state-msg">{error}</p>
          <button className="btn btn-outline" onClick={() => dispatch(loadShortages())}>
            Retry
          </button>
        </div>
      )}

      {status === 'succeeded' && <ShortagesPanel shortages={items} />}

      <TransferModal />
    </>
  )
}
