import { Navigate, Route, Routes } from 'react-router-dom'
import { Box, Container } from '@mui/material'

import { Header } from './components/headers/Header'
import { EnConstruccion } from './components/layout/EnConstruccion'
import { NoAutorizado } from './components/layout/NoAutorizado'
import { PrivateRoute } from './components/layout/PrivateRoute'

import { MisTareas } from './pages/cuadrilla/MisTareas'
import { Home } from './pages/home/Home'
import { DetalleIncidente } from './pages/incidentes/DetalleIncidente'
import { Login } from './pages/login/Login'
import { Bandeja } from './pages/operador/Bandeja'
import { MisReportes } from './pages/vecino/MisReportes'
import { Reportar } from './pages/vecino/Reportar'

const PANTALLAS_ADMIN = ['Tipos y SLA', 'Cuadrillas', 'Importar vecinos (CSV)', 'Notificaciones simuladas', 'Panel de demo (reloj)']

export function App() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <Container component="main" sx={{ py: 3, flexGrow: 1 }}>
        <Routes>
          {/* Públicas */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/no-autorizado" element={<NoAutorizado />} />

          {/* Vecino */}
          <Route path="/vecino" element={<PrivateRoute rolRequerido="VECINO"><MisReportes /></PrivateRoute>} />
          <Route path="/vecino/reportar" element={<PrivateRoute rolRequerido="VECINO"><Reportar /></PrivateRoute>} />
          <Route path="/vecino/incidentes/:id" element={<PrivateRoute rolRequerido="VECINO"><DetalleIncidente rutaBase="/vecino" /></PrivateRoute>} />

          {/* Operador */}
          <Route path="/operador" element={<PrivateRoute rolRequerido="OPERADOR"><Bandeja /></PrivateRoute>} />
          <Route path="/operador/incidentes/:id" element={<PrivateRoute rolRequerido="OPERADOR"><DetalleIncidente rutaBase="/operador" /></PrivateRoute>} />

          {/* Cuadrilla */}
          <Route path="/cuadrilla" element={<PrivateRoute rolRequerido="CUADRILLA"><MisTareas /></PrivateRoute>} />
          <Route path="/cuadrilla/incidentes/:id" element={<PrivateRoute rolRequerido="CUADRILLA"><DetalleIncidente rutaBase="/cuadrilla" /></PrivateRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<PrivateRoute rolRequerido="ADMIN"><EnConstruccion titulo="Admin" pantallas={PANTALLAS_ADMIN} /></PrivateRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Container>
    </Box>
  )
}
