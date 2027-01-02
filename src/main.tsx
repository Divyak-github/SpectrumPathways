import React, { lazy, Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Layout from './components/Layout'
import './index.css'

const Home = lazy(() => import('./pages/Home'))
const ServicePage = lazy(() => import('./pages/ServicePage'))
const NotFound = lazy(() => import('./pages/NotFound'))
const AdminLogin = lazy(() => import('./admin/AdminLogin'))
const AdminHome = lazy(() => import('./admin/AdminHome'))
const AdminIntake = lazy(() => import('./admin/AdminIntake'))
const AdminContent = lazy(() => import('./admin/AdminContent'))
const IntakeForm = lazy(() => import('./pages/IntakeForm'))
const Privacy = lazy(() => import('./pages/Privacy'))
const Contact = lazy(() => import('./pages/Contact'))
const Callback = lazy(() => import('./pages/Callback'))
const About = lazy(() => import('./pages/About'))
const FamilyGuidance = lazy(() => import('./pages/FamilyGuidance'))
const Careers = lazy(() => import('./pages/Careers'))
const Blog = lazy(() => import('./pages/Blog'))
const GuidePage = lazy(() => import('./pages/GuidePage'))

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-cream focus:px-3 focus:py-2">
          Skip to content
        </a>
        <Suspense fallback={<div role="status" className="p-6 text-center">Loading page…</div>}>
          <Routes>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminHome />} />
            <Route path="/admin/intake" element={<AdminIntake />} />
            <Route path="/admin/content" element={<AdminContent />} />
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="careers" element={<Careers />} />
              <Route path="blog" element={<Blog />} />
              <Route path="blog/:slug" element={<GuidePage />} />
              <Route path="family-guidance" element={<FamilyGuidance />} />
              <Route path="intake-form" element={<IntakeForm />} />
              <Route path="privacy" element={<Privacy />} />
              <Route path="contact" element={<Contact />} />
              <Route path="callback" element={<Callback />} />
              <Route path=":slug" element={<ServicePage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
)
