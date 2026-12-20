import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import About from './pages/About'
import Clubs from './pages/Clubs'
import CompetitionResults from './pages/CompetitionResults'
import Competitions from './pages/Competitions'
import Contact from './pages/Contact'
import Documents from './pages/Documents'
import Home from './pages/Home'
import News from './pages/News'
import NotFound from './pages/NotFound'
import NewsArticle from './pages/NewsArticle'
import Team from './pages/Team'
import Tournament from './pages/Tournament'
import './App.css'

const Admin = lazy(() => import('./admin/Admin'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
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
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
