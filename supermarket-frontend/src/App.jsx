import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { useEffect } from 'react'
import { checkAuth } from './store/slices/authSlice'
import { hydrateCartFromStorage } from './store/slices/cartSlice'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/AdminDashboard'
import UserDashboard from './pages/UserDashboard'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Landing from './pages/Landing'

function App() {
  const dispatch = useDispatch()
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth)

  useEffect(() => {
    dispatch(checkAuth())
  }, [dispatch])

  useEffect(() => {
    if (isAuthenticated && user?.id != null) {
      dispatch(hydrateCartFromStorage())
    }
  }, [dispatch, isAuthenticated, user?.id])

if (loading) {
  return (
    <div className="min-h-screen flex items-center justify-center relative">
      <div className="absolute w-32 h-32 border border-slate-700 rounded-full animate-spin-slow"></div>
      <div className="absolute w-24 h-24 border border-slate-500 rounded-full animate-spin-slow-reverse"></div>
      <div className="absolute w-16 h-16 bg-slate-400 rounded-full animate-bounce"></div>
    </div>
  )
}




  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" />} />
        
   
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            ) : (
              <Landing />
            )
          }
        >
          {isAuthenticated && (
            <>
              <Route
                index
                element={
                  user?.role === 'admin' ? (
                    <Navigate to="/admin" replace />
                  ) : (
                    <Navigate to="/user" replace />
                  )
                }
              />
              <Route
                path="admin/*"
                element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/user" replace />}
              />
              <Route
                path="user/*"
                element={user?.role === 'user' ? <UserDashboard /> : <Navigate to="/admin" replace />}
              />
            </>
          )}
        </Route>

        {/* When not authenticated, force redirects away from private URLs so the URL updates */}
        {!isAuthenticated && (
          <>
            <Route path="/admin/*" element={<Navigate to="/" replace />} />
            <Route path="/user/*" element={<Navigate to="/" replace />} />
          </>
        )}
        
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}
export default App


