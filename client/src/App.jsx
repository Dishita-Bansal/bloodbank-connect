import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Search from './pages/Search'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import FindDonors from './pages/FindDonors'
import Sos from './pages/Sos'

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/donors" element={<FindDonors />} />
        <Route path="/search" element={<Search />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/register" element={<Auth />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/sos" element={<ProtectedRoute><Sos /></ProtectedRoute>} />
      </Routes>
    </div>
  )
}