import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, type AssessmentSummary } from '../api'

export default function AssessmentList() {
  const [items, setItems] = useState<AssessmentSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      setItems(await api.listAssessments())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load assessments')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function onDelete(id: number) {
    if (!confirm('Delete this assessment and all its submissions?')) return
    try {
      await api.deleteAssessment(id)
      setItems((prev) => prev.filter((a) => a.id !== id))
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to delete')
    }
  }

  if (loading) return <p className="muted">Loading…</p>
  if (error) return <p className="error">{error}</p>

  return (
    <section>
      <div className="page-head">
        <h1>Assessments</h1>
      </div>

      {items.length === 0 ? (
        <div className="empty">
          <p>No assessments yet.</p>
          <Link to="/create" className="btn btn-primary">
            Create your first assessment
          </Link>
        </div>
      ) : (
        <ul className="card-list">
          {items.map((a) => (
            <li key={a.id} className="card">
              <div className="card-body">
                <h3>{a.title}</h3>
                {a.description && <p className="muted">{a.description}</p>}
                <p className="meta">
                  {a.questionCount} question{a.questionCount === 1 ? '' : 's'} ·{' '}
                  {a.submissionCount} response{a.submissionCount === 1 ? '' : 's'}
                </p>
              </div>
              <div className="card-actions">
                <Link to={`/assessments/${a.id}/take`} className="btn btn-primary">
                  Take
                </Link>
                <Link
                  to={`/assessments/${a.id}/submissions`}
                  className="btn btn-secondary"
                >
                  Responses
                </Link>
                <button className="btn btn-danger" onClick={() => onDelete(a.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
