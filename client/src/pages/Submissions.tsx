import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, type AssessmentDetail, type Submission } from '../api'

export default function Submissions() {
  const { id } = useParams()
  const assessmentId = Number(id)

  const [assessment, setAssessment] = useState<AssessmentDetail | null>(null)
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    Promise.all([
      api.getAssessment(assessmentId),
      api.getSubmissions(assessmentId),
    ])
      .then(([a, s]) => {
        if (!active) return
        setAssessment(a)
        setSubmissions(s)
      })
      .catch((e) =>
        active
          ? setError(e instanceof Error ? e.message : 'Failed to load')
          : undefined,
      )
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [assessmentId])

  if (loading) return <p className="muted">Loading…</p>
  if (error) return <p className="error">{error}</p>

  return (
    <section>
      <div className="page-head">
        <h1>Responses{assessment ? ` · ${assessment.title}` : ''}</h1>
        <Link to={`/assessments/${assessmentId}/take`} className="btn btn-primary">
          Take assessment
        </Link>
      </div>

      {submissions.length === 0 ? (
        <div className="empty">
          <p>No responses yet.</p>
        </div>
      ) : (
        <div className="submissions">
          {submissions.map((s) => (
            <article key={s.id} className="card submission">
              <header className="submission-head">
                <strong>{s.respondentName}</strong>
                <span className="meta">
                  {new Date(s.submittedAt).toLocaleString()}
                </span>
              </header>
              <dl className="answers">
                {s.answers.map((a) => (
                  <div key={a.questionId} className="answer">
                    <dt>{a.questionText}</dt>
                    <dd>{a.values.join(', ') || <em className="muted">—</em>}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
