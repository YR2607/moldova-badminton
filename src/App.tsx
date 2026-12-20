import { lazy, Suspense, useEffect, useRef } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import { trackPageView } from './analytics'
import './App.css'

const About = lazy(() => import('./pages/About'))
const Clubs = lazy(() => import('./pages/Clubs'))
const CompetitionResults = lazy(() => import('./pages/CompetitionResults'))
const Competitions = lazy(() => import('./pages/Competitions'))
const Contact = lazy(() => import('./pages/Contact'))
const Documents = lazy(() => import('./pages/Documents'))
const News = lazy(() => import('./pages/News'))
const NewsArticle = lazy(() => import('./pages/NewsArticle'))
const Privacy = lazy(() => import('./pages/Privacy'))
const Team = lazy(() => import('./pages/Team'))
const Tournament = lazy(() => import('./pages/Tournament'))
const Admin = lazy(() => import('./admin/Admin'))

function ScrollToTop() {
  const { pathname } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    // Wait a tick so the page sets its own document.title first.
    const isFirst = first.current
    first.current = false
    const timer = setTimeout(() => trackPageView(pathname, isFirst), 300)
    return () => clearTimeout(timer)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="admin" element={
            <Suspense fallback={null}>
              <Admin />
            </Suspense>
          } />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="documents" element={<Documents />} />
          <Route path="about/documents" element={<Navigate to="/documents" replace />} />
          <Route path="competitions" element={<Competitions />} />
          <Route path="competitions/results" element={<CompetitionResults />} />
          <Route path="competitions/:id" element={<Tournament />} />
          <Route path="news" element={<News />} />
          <Route path="news/:slug" element={<NewsArticle />} />
          <Route path="clubs" element={<Clubs />} />
          <Route path="team" element={<Team />} />
          <Route path="contact" element={<Contact />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
