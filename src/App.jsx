import { Routes, Route } from 'react-router';
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Carrito from './pages/Carrito';
import Admin from './pages/Admin';
import MiCuenta from './pages/MiCuenta';
import NotFound from './pages/NotFound';
import PrivateRoute from './routes/PrivateRoute';
import AdminRoute from './routes/AdminRoute';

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
            <PrivateRoute soloClientes>
              <Carrito />
            </PrivateRoute>
          }
        />
        <Route
          path="/mi-cuenta"
          element={
            <PrivateRoute>
              <MiCuenta />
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
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
