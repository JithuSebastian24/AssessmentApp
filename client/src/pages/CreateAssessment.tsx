import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  api,
  ApiError,
  type CreateQuestionInput,
  type QuestionType,
} from '../api'

interface DraftQuestion {
  text: string
  type: QuestionType
  options: string[]
}

function emptyQuestion(): DraftQuestion {
  return { text: '', type: 'Text', options: ['', ''] }
}

const TYPE_LABELS: Record<QuestionType, string> = {
  Text: 'Short text',
  SingleChoice: 'Single choice',
  MultipleChoice: 'Multiple choice',
}

export default function CreateAssessment() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [questions, setQuestions] = useState<DraftQuestion[]>([emptyQuestion()])
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function updateQuestion(index: number, patch: Partial<DraftQuestion>) {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, ...patch } : q)),
    )
  }

  function updateOption(qIndex: number, oIndex: number, value: string) {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex
          ? { ...q, options: q.options.map((o, j) => (j === oIndex ? value : o)) }
          : q,
      ),
    )
  }

  function addOption(qIndex: number) {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex ? { ...q, options: [...q.options, ''] } : q,
      ),
    )
  }

  function removeOption(qIndex: number, oIndex: number) {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex
          ? { ...q, options: q.options.filter((_, j) => j !== oIndex) }
          : q,
      ),
    )
  }

  function addQuestion() {
    setQuestions((prev) => [...prev, emptyQuestion()])
  }

  function removeQuestion(index: number) {
    setQuestions((prev) => prev.filter((_, i) => i !== index))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!title.trim()) {
      setError('Please enter a title.')
      return
    }
    if (questions.length === 0) {
      setError('Add at least one question.')
      return
    }

    const payloadQuestions: CreateQuestionInput[] = []
    for (const q of questions) {
      if (!q.text.trim()) {
        setError('Every question needs text.')
        return
      }
      const isChoice = q.type !== 'Text'
      const options = q.options.map((o) => o.trim()).filter(Boolean)
      if (isChoice && options.length < 2) {
        setError(`"${q.text}" needs at least two options.`)
        return
      }
      payloadQuestions.push({
        text: q.text.trim(),
        type: q.type,
        options: isChoice ? options : [],
      })
    }

    setSaving(true)
    try {
      const created = await api.createAssessment({
        title: title.trim(),
        description: description.trim(),
        questions: payloadQuestions,
      })
      navigate(`/assessments/${created.id}/take`)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to create the assessment.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <div className="page-head">
        <h1>New assessment</h1>
      </div>

      {error && <p className="error">{error}</p>}

      <form onSubmit={onSubmit} className="form">
        <label className="field">
          <span>Title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Onboarding quiz"
          />
        </label>

        <label className="field">
          <span>Description (optional)</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
          />
        </label>

        <h2>Questions</h2>
        {questions.map((q, qi) => {
          const isChoice = q.type !== 'Text'
          return (
            <div key={qi} className="question-editor">
              <div className="question-editor-head">
                <strong>Question {qi + 1}</strong>
                {questions.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeQuestion(qi)}
                  >
                    Remove
                  </button>
                )}
              </div>

              <label className="field">
                <span>Question text</span>
                <input
                  value={q.text}
                  onChange={(e) => updateQuestion(qi, { text: e.target.value })}
                  placeholder="What would you like to ask?"
                />
              </label>

              <label className="field">
                <span>Type</span>
                <select
                  value={q.type}
                  onChange={(e) =>
                    updateQuestion(qi, { type: e.target.value as QuestionType })
                  }
                >
                  {(Object.keys(TYPE_LABELS) as QuestionType[]).map((t) => (
                    <option key={t} value={t}>
                      {TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </label>

              {isChoice && (
                <div className="field">
                  <span>Options</span>
                  {q.options.map((o, oi) => (
                    <div key={oi} className="option-row">
                      <input
                        value={o}
                        onChange={(e) => updateOption(qi, oi, e.target.value)}
                        placeholder={`Option ${oi + 1}`}
                      />
                      {q.options.length > 2 && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => removeOption(qi, oi)}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => addOption(qi)}
                  >
                    + Add option
                  </button>
                </div>
              )}
            </div>
          )
        })}

        <button type="button" className="btn btn-secondary" onClick={addQuestion}>
          + Add question
        </button>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Create assessment'}
          </button>
        </div>
      </form>
    </section>
  )
}
