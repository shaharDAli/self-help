import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { DataProvider } from './context/DataContext.jsx'
import CloudSyncGate from './components/CloudSyncGate.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <DataProvider>
        <BrowserRouter>
          <CloudSyncGate>
            <App />
          </CloudSyncGate>
        </BrowserRouter>
      </DataProvider>
    </AuthProvider>
  </StrictMode>,
)
