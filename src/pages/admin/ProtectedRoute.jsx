import { Navigate } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'

export default function ProtectedRoute({ children }) {
  const { adminSession } = useStore()

  if (!adminSession || adminSession.role !== 'admin') {
    return <Navigate to="/admin/login" replace />
  }

  return children
}
