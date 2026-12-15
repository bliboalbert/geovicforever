import { Navigate, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import BridalPage from './pages/BridalPage'
import NotFoundPage from './pages/NotFoundPage'
import OutlineGate from './components/OutlineGate'
import { BRIDAL_PATH } from './lib/outlineAccess'

export default function App() {
  return (
    <div className="wedding-page">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path={BRIDAL_PATH}
          element={
            <OutlineGate>
              <BridalPage />
            </OutlineGate>
          }
        />
        {/* Short /bridal alias also soft-gated: no discovery without outline unlock */}
        <Route
          path="/bridal"
          element={
            <OutlineGate>
              <Navigate to={BRIDAL_PATH} replace />
            </OutlineGate>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}
