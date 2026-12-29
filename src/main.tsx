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
import AdminContent from './admin/AdminContent'
import IntakeForm from './pages/IntakeForm'
import Privacy from './pages/Privacy'
import Contact from './pages/Contact'
import Callback from './pages/Callback'
import About from './pages/About'
import FamilyGuidance from './pages/FamilyGuidance'
import './index.css'

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-cream focus:px-3 focus:py-2">
          Skip to content
        </a>
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminHome />} />
          <Route path="/admin/intake" element={<AdminIntake />} />
          <Route path="/admin/content" element={<AdminContent />} />
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="family-guidance" element={<FamilyGuidance />} />
            <Route path="intake-form" element={<IntakeForm />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="contact" element={<Contact />} />
            <Route path="callback" element={<Callback />} />
            <Route path=":slug" element={<ServicePage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
)
