import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProductsPage from './pages/ProductsPage'
import ShortagesPage from './pages/ShortagesPage'

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<ProductsPage />} />
          <Route path="/shortages" element={<ShortagesPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
