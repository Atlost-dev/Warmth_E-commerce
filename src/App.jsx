import { Routes, Route } from 'react-router';
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Carrito from './pages/Carrito';
import Admin from './pages/Admin';
import PrivateRoute from './routes/PrivateRoute';
import AdminRoute from './routes/AdminRoute';

// Faltan MiCuenta y NotFound; se agregan conforme se creen.
function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/auth" element={<Auth />} />
        <Route
          path="/carrito"
          element={
            <PrivateRoute>
              <Carrito />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          }
        />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
