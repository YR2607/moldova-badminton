import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Admin from './admin/Admin'
import Layout from './components/Layout'
import About from './pages/About'
import Clubs from './pages/Clubs'
import CompetitionResults from './pages/CompetitionResults'
import CompetitionRules from './pages/CompetitionRules'
import Competitions from './pages/Competitions'
import Contact from './pages/Contact'
import DocumentDetail from './pages/DocumentDetail'
import Documents from './pages/Documents'
import Home from './pages/Home'
import News from './pages/News'
import NewsArticle from './pages/NewsArticle'
import Team from './pages/Team'
import Tournament from './pages/Tournament'
import './App.css'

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
        <Route path="admin" element={<Admin />} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="documents" element={<Documents />} />
          <Route path="documents/:id" element={<DocumentDetail />} />
          <Route path="about/documents" element={<Navigate to="/documents" replace />} />
          <Route path="competitions" element={<Competitions />} />
          <Route path="competitions/rules" element={<CompetitionRules />} />
          <Route path="competitions/results" element={<CompetitionResults />} />
          <Route path="competitions/:id" element={<Tournament />} />
          <Route path="news" element={<News />} />
          <Route path="news/:slug" element={<NewsArticle />} />
          <Route path="clubs" element={<Clubs />} />
          <Route path="team" element={<Team />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
