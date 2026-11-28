import { Routes, Route } from 'react-router'
import Admin from './pages/Admin'

// Ruta provisional: se reemplaza por las 6 páginas de src/pages conforme se creen.
function App() {
  return (
    <Routes>
      <Route path="/" element={<h1>Warmth</h1>} />
      <Route path="/admin" element={<Admin />} />
    </Routes>
  )
}

export default App
