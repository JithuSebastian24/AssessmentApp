import { Link, Navigate, Route, Routes } from 'react-router-dom'
import AssessmentList from './pages/AssessmentList'
import CreateAssessment from './pages/CreateAssessment'
import TakeAssessment from './pages/TakeAssessment'
import Submissions from './pages/Submissions'
import './App.css'

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <Link to="/" className="brand">
          Assessment App
        </Link>
        <nav>
          <Link to="/">Assessments</Link>
          <Link to="/create" className="btn btn-primary">
            New assessment
          </Link>
        </nav>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<AssessmentList />} />
          <Route path="/create" element={<CreateAssessment />} />
          <Route path="/assessments/:id/take" element={<TakeAssessment />} />
          <Route path="/assessments/:id/submissions" element={<Submissions />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
