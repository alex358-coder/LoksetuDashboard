import { BrowserRouter } from 'react-router-dom'
import { Toasts } from './components/common/Toasts'
import { AppProvider } from './context/AppContext'
import { AuthProvider } from './context/AuthContext'
import { AppRoutes } from './routes/AppRoutes'

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AuthProvider>
          <AppRoutes />
          <Toasts />
        </AuthProvider>
      </AppProvider>
    </BrowserRouter>
  )
}
