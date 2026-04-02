import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { ReactNode } from "react"
import { useAuth } from "./hooks"

import Home from "./pages/Home"
import Dashboard from "./pages/Dashboard"
import SOS from "./pages/SOS"
import Login from "./pages/Login"
import Register from "./pages/Register"
import AdminSosReview from "./pages/AdminSosReview"
import RescueDashboard from "./pages/RescueDashboard"

interface PrivateRouteProps {
  children: ReactNode
}

function PrivateRoute({ children }: PrivateRouteProps) {
  const { isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" />
  }

  return children
}

export default function App() {
  // @ts-ignore
  const { user } = useAuth()

  return (
    <BrowserRouter>
      <Routes>
        {/* WELCOME PAGE */}
        <Route path="/" element={<Home />} />

        {/* AUTH */}
        <Route path="/auth/login" element={<Login />} />
        <Route path="/auth/register" element={<Register />} />

        {/* CITIZEN PAGE */}
        <Route
          path="/citizen"
          element={
            <PrivateRoute>
              <SOS />
            </PrivateRoute>
          }
        />

        {/* LEGACY CITIZEN ROUTE */}
        <Route
          path="/sos"
          element={
            <PrivateRoute>
              <SOS />
            </PrivateRoute>
          }
        />

        {/* RESPONDER/RESCUE DASHBOARD */}
        <Route
          path="/responder"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />

        {/* LEGACY RESPONDER ROUTE */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />

        {/* RESCUE ALIAS */}
        <Route
          path="/rescue"
          element={
            <PrivateRoute>
              <RescueDashboard />
            </PrivateRoute>
          }
        />

        {/* ADMIN SOS REVIEW */}
        <Route
          path="/admin/sos-review"
          element={
            <PrivateRoute>
              <AdminSosReview />
            </PrivateRoute>
          }
        />

        {/* ADMIN ROUTE */}
        <Route
          path="/admin"
          element={
            <PrivateRoute>
              <AdminSosReview />
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
