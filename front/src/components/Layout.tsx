import { NavLink } from 'react-router-dom'

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">📦</div>
          <span>Loadlink</span>
        </div>

        <p className="nav-section-label">Inventory</p>

        <NavLink
          id="nav-products"
          to="/"
          end
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          <span className="nav-icon">🗂</span>
          Products
        </NavLink>

        <NavLink
          id="nav-shortages"
          to="/shortages"
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          <span className="nav-icon">⚠️</span>
          Shortages
        </NavLink>
      </aside>

      <main className="main-content">{children}</main>
    </div>
  )
}
