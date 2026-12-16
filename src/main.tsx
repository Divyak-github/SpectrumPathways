import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Layout from './components/Layout'
import Home from './pages/Home'
import ServicePage from './pages/ServicePage'
import NotFound from './pages/NotFound'
import AdminLogin from './admin/AdminLogin'
import AdminHome from './admin/AdminHome'
import AdminIntake from './admin/AdminIntake'
import IntakeForm from './pages/IntakeForm'
import './index.css'

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminHome />} />
          <Route path="/admin/intake" element={<AdminIntake />} />
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="intake-form" element={<IntakeForm />} />
            <Route path=":slug" element={<ServicePage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
)
