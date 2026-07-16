import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, ApiError, type AssessmentDetail } from '../api'

export default function TakeAssessment() {
  const { id } = useParams()
  const assessmentId = Number(id)
  const navigate = useNavigate()

  const [assessment, setAssessment] = useState<AssessmentDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [respondentName, setRespondentName] = useState('')
  const [answers, setAnswers] = useState<Record<number, string[]>>({})
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    let active = true
    api
      .getAssessment(assessmentId)
      .then((a) => {
        if (active) setAssessment(a)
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

  function setText(qId: number, value: string) {
    setAnswers((prev) => ({ ...prev, [qId]: [value] }))
  }

  function setSingle(qId: number, value: string) {
    setAnswers((prev) => ({ ...prev, [qId]: [value] }))
  }

  function toggleMulti(qId: number, value: string) {
    setAnswers((prev) => {
      const current = prev[qId] ?? []
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value]
      return { ...prev, [qId]: next }
    })
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!assessment) return
    setError(null)

    if (!respondentName.trim()) {
      setError('Please enter your name.')
      return
    }
    for (const q of assessment.questions) {
      const values = (answers[q.id] ?? []).filter((v) => v.trim())
      if (values.length === 0) {
        setError(`Please answer: "${q.text}"`)
        return
      }
    }

    setSubmitting(true)
    try {
      await api.submit(assessmentId, {
        respondentName: respondentName.trim(),
        answers: assessment.questions.map((q) => ({
          questionId: q.id,
          values: (answers[q.id] ?? []).filter((v) => v.trim()),
        })),
      })
      setDone(true)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to submit your answers.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <p className="muted">Loading…</p>
  if (error && !assessment) return <p className="error">{error}</p>
  if (!assessment) return <p className="error">Assessment not found.</p>

  if (done) {
    return (
      <section className="empty">
        <h1>Thanks, {respondentName}!</h1>
        <p className="muted">Your answers have been recorded.</p>
        <div className="form-actions">
          <Link
            to={`/assessments/${assessmentId}/submissions`}
            className="btn btn-primary"
          >
            View responses
          </Link>
          <button
            className="btn btn-secondary"
            onClick={() => navigate('/')}
          >
            Back to assessments
          </button>
        </div>
      </section>
    )
  }

  return (
    <section>
      <div className="page-head">
        <h1>{assessment.title}</h1>
      </div>
      {assessment.description && (
        <p className="muted">{assessment.description}</p>
      )}

      {error && <p className="error">{error}</p>}

      <form onSubmit={onSubmit} className="form">
        <label className="field">
          <span>Your name</span>
          <input
            value={respondentName}
            onChange={(e) => setRespondentName(e.target.value)}
            placeholder="Enter your name"
          />
        </label>

        {assessment.questions.map((q, i) => (
          <fieldset key={q.id} className="question-editor">
            <legend>
              {i + 1}. {q.text}
            </legend>

            {q.type === 'Text' && (
              <input
                value={answers[q.id]?.[0] ?? ''}
                onChange={(e) => setText(q.id, e.target.value)}
                placeholder="Your answer"
              />
            )}

            {q.type === 'SingleChoice' &&
              q.options.map((o) => (
                <label key={o} className="choice">
                  <input
                    type="radio"
                    name={`q-${q.id}`}
                    checked={(answers[q.id]?.[0] ?? '') === o}
                    onChange={() => setSingle(q.id, o)}
                  />
                  <span>{o}</span>
                </label>
              ))}

            {q.type === 'MultipleChoice' &&
              q.options.map((o) => (
                <label key={o} className="choice">
                  <input
                    type="checkbox"
                    checked={(answers[q.id] ?? []).includes(o)}
                    onChange={() => toggleMulti(q.id, o)}
                  />
                  <span>{o}</span>
                </label>
              ))}
          </fieldset>
        ))}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit answers'}
          </button>
        </div>
      </form>
    </section>
  )
}
