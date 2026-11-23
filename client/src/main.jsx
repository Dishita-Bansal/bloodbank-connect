import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { StockProvider } from './context/StockContext.jsx'
import { DonorProvider } from './context/DonorContext.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <StockProvider>
        <DonorProvider>
          <App />
        </DonorProvider>
      </StockProvider>
    </AuthProvider>
  </BrowserRouter>
)