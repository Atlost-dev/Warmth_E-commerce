import { Routes, Route } from 'react-router'
import Header from './components/common/Header'
import Footer from './components/common/Footer'
import Home from './pages/Home'
import Admin from './pages/Admin'

// Faltan Auth, Carrito, MiCuenta y NotFound; se agregan conforme se creen.
function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
      <Footer />
    </>
  )
}

export default App
