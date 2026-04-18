interface StatusBadgeProps {
  warehouseAQty: number
  warehouseBQty: number
  reorderLevel: number
}

export default function StatusBadge({
  warehouseAQty,
  warehouseBQty,
  reorderLevel,
}: StatusBadgeProps) {
  const aShort = warehouseAQty < reorderLevel
  const bShort = warehouseBQty < reorderLevel

  if (aShort && bShort) {
    return <span className="badge badge-shortage">⚠ Both Short</span>
  }
  if (aShort || bShort) {
    return <span className="badge badge-warning">⚠ Shortage</span>
  }
  return <span className="badge badge-ok">✓ OK</span>
}
