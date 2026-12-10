import { Navigate, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import BridalPage from './pages/BridalPage'
import NotFoundPage from './pages/NotFoundPage'

const BRIDAL_PATH = '/bridalhtml-3a6a09d13fb4ee8e'

export default function App() {
  return (
    <div className="wedding-page">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path={BRIDAL_PATH} element={<BridalPage />} />
        <Route path="/bridal" element={<Navigate to={BRIDAL_PATH} replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}
