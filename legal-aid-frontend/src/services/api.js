import axios from 'axios'
 
const AUTH_URL = 'http://localhost:8081'
const TRANSLATION_URL = 'http://localhost:8082'
const CASES_URL = 'http://localhost:8085'
const PYTHON_AI_URL = 'http://localhost:8000'
const RESOURCE_MATCHING_URL = 'http://localhost:8084'

export const authAPI = axios.create({
    baseURL:AUTH_URL,
    headers: {'Content-Type': 'application/json'}
})
 
export const translationAPI = axios.create({
    baseURL:TRANSLATION_URL,
    headers: {'Content-Type': 'application/json'}
})
 
export const casesAPI = axios.create({
    baseURL:CASES_URL,
    headers: {'Content-Type': 'application/json'}
})
 
export const pythonAPI = axios.create({
    baseURL:PYTHON_AI_URL,
    headers: {'Content-Type': 'application/json'}
})

export const resourceAPI = axios.create({
    baseURL: RESOURCE_MATCHING_URL,
    headers: { 'Content-Type': 'application/json' }
})
 
