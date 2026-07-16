export type QuestionType = 'Text' | 'SingleChoice' | 'MultipleChoice'

export interface Question {
  id: number
  text: string
  type: QuestionType
  options: string[]
  order: number
}

export interface AssessmentSummary {
  id: number
  title: string
  description: string
  createdAt: string
  questionCount: number
  submissionCount: number
}

export interface AssessmentDetail {
  id: number
  title: string
  description: string
  createdAt: string
  questions: Question[]
}

export interface Answer {
  questionId: number
  questionText: string
  values: string[]
}

export interface Submission {
  id: number
  assessmentId: number
  respondentName: string
  submittedAt: string
  answers: Answer[]
}

export interface CreateQuestionInput {
  text: string
  type: QuestionType
  options: string[]
}

export interface CreateAssessmentInput {
  title: string
  description: string
  questions: CreateQuestionInput[]
}

export interface SubmitAnswerInput {
  questionId: number
  values: string[]
}

export interface SubmitAssessmentInput {
  respondentName: string
  answers: SubmitAnswerInput[]
}

const BASE = '/api'

export class ApiError extends Error {
  errors?: Record<string, string[]>
  constructor(message: string, errors?: Record<string, string[]>) {
    super(message)
    this.name = 'ApiError'
    this.errors = errors
  }
}

async function handle<T>(res: Response): Promise<T> {
  if (res.ok) {
    if (res.status === 204) return undefined as T
    return (await res.json()) as T
  }

  let message = `Request failed (${res.status})`
  let errors: Record<string, string[]> | undefined
  try {
    const body = await res.json()
    if (body?.errors) {
      errors = body.errors
      message = Object.values(body.errors).flat().join(' ')
    } else if (body?.title) {
      message = body.title
    }
  } catch {
    // ignore non-JSON bodies
  }
  throw new ApiError(message, errors)
}

export const api = {
  listAssessments: () =>
    fetch(`${BASE}/assessments`).then((r) => handle<AssessmentSummary[]>(r)),

  getAssessment: (id: number) =>
    fetch(`${BASE}/assessments/${id}`).then((r) => handle<AssessmentDetail>(r)),

  createAssessment: (input: CreateAssessmentInput) =>
    fetch(`${BASE}/assessments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }).then((r) => handle<AssessmentDetail>(r)),

  deleteAssessment: (id: number) =>
    fetch(`${BASE}/assessments/${id}`, { method: 'DELETE' }).then((r) =>
      handle<void>(r),
    ),

  submit: (id: number, input: SubmitAssessmentInput) =>
    fetch(`${BASE}/assessments/${id}/submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }).then((r) => handle<Submission>(r)),

  getSubmissions: (id: number) =>
    fetch(`${BASE}/assessments/${id}/submissions`).then((r) =>
      handle<Submission[]>(r),
    ),
}
