import { Routes, Route } from 'react-router'
import Header from './components/common/Header'
import Footer from './components/common/Footer'
import Home from './pages/Home'
import Auth from './pages/Auth'
import Admin from './pages/Admin'
import NotFound from './pages/NotFound'
import AdminRoute from './routes/AdminRoute'

// Faltan Carrito y MiCuenta; se agregan conforme se creen.
function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/auth" element={<Auth />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  )
}

export default App
