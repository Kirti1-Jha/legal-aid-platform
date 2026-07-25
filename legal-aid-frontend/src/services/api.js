import axios from 'axios'

const AUTH_URL = 'http://localhost:8081'
const TRANSLATION_URL = 'http://localhost:8082'
const DOCUMENT_URL = 'http://localhost:8083'
const RESOURCE_MATCHING_URL = 'http://localhost:8084'
const CASES_URL = 'http://localhost:8085'
const PYTHON_AI_URL = 'http://localhost:8000'

export const authAPI = axios.create({
  baseURL: AUTH_URL,
  headers: { 'Content-Type': 'application/json' },
})

export const translationAPI = axios.create({
  baseURL: TRANSLATION_URL,
  headers: { 'Content-Type': 'application/json' },
})

export const documentAPI = axios.create({
  baseURL: DOCUMENT_URL,
  // No Content-Type here — this service sends multipart/form-data uploads,
  // and axios sets the correct multipart boundary header automatically
  // when a FormData body is passed. Forcing JSON here breaks the upload.
})

export const resourceAPI = axios.create({
  baseURL: RESOURCE_MATCHING_URL,
  headers: { 'Content-Type': 'application/json' },
})

export const casesAPI = axios.create({
  baseURL: CASES_URL,
  headers: { 'Content-Type': 'application/json' },
})

export const pythonAPI = axios.create({
  baseURL: PYTHON_AI_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Used by AssistantPage for the conversational /api/assistant/chat endpoint.
// NOTE: python-ai-service does not currently implement this route (only
// /api/ocr/*, /api/nlp/entities, /api/classify exist as of this repo).
// AssistantPage already handles this gracefully — it catches the failed
// request and falls back to its local rule-based classifier — so the
// assistant page still works today. Add a real /api/assistant/chat route
// to python-ai-service if/when you want live AI-backed replies instead of
// the local fallback.
export const aiAPI = axios.create({
  baseURL: PYTHON_AI_URL,
  headers: { 'Content-Type': 'application/json' },
})
