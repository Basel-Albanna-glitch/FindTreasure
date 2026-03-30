import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Registration from './Registration.jsx'
import Login from './Login.jsx'
import AdminDashboard from './AdminDashboard.jsx'
import StudentDashboard from './StudentDashboard.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
        <div style={{ flex: '1 0 auto' }}>
          <Routes>
            <Route path="/" element={<Registration />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/dashboard" element={<StudentDashboard />} />
          </Routes>
        </div>
        <footer style={{ flexShrink: 0, textAlign: 'center', padding: '15px 0', fontSize: '14px', color: '#888', background: 'transparent' }}>
          &copy; {new Date().getFullYear()} BaselAlbanna
        </footer>
      </div>
    </BrowserRouter>
  </React.StrictMode>,
)
