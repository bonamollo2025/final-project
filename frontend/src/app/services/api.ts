// API service for OCR System
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

export interface UploadResponse {
  id: number
  title: string
  filename: string
  status: string
  created_at: string
  message?: string
}

export interface ProcessingStatus {
  processing_id: number
  status: string
  progress: number
  result?: any
  estimated_time?: string
}

export interface ProcessingOptions {
  output_format: string
  enhancement_modules: string[]
}

class ApiService {
  private baseUrl: string

  constructor() {
    this.baseUrl = API_BASE_URL
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`
    
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error)
      throw error
    }
  }

  // Upload document
  async uploadDocument(
    file: File,
    options: {
      title?: string
      description?: string
      category_id?: number
      ehs_patient_id?: string
      enhancement_modules?: string[]
      output_format?: string
    } = {}
  ): Promise<UploadResponse> {
    const formData = new FormData()
    formData.append('file', file)
    
    if (options.title) formData.append('title', options.title)
    if (options.description) formData.append('description', options.description)
    if (options.category_id) formData.append('category_id', options.category_id.toString())
    if (options.ehs_patient_id) formData.append('ehs_patient_id', options.ehs_patient_id)
    if (options.enhancement_modules) {
      formData.append('enhancement_modules', JSON.stringify(options.enhancement_modules))
    }
    if (options.output_format) formData.append('output_format', options.output_format)

    const response = await fetch(`${this.baseUrl}/documents/upload`, {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.detail || `Upload failed with status: ${response.status}`)
    }

    return await response.json()
  }

  // Get processing status for a document
  async getDocumentProcessingStatus(documentId: number): Promise<any> {
    return this.request(`/documents/${documentId}/processing-status`)
  }

  // Get extracted text from a document
  async getExtractedText(documentId: number): Promise<any> {
    return this.request(`/documents/${documentId}/extracted-text`)
  }

  // Insert document to EHR
  async insertToEHR(documentId: number, patientId?: string): Promise<any> {
    return this.request(`/documents/${documentId}/insert-to-ehs`, {
      method: 'POST',
      body: JSON.stringify({ patient_id: patientId }),
    })
  }

  // Get EHR status for a document
  async getEHRStatus(documentId: number): Promise<any> {
    return this.request(`/documents/${documentId}/ehs-status`)
  }

  // Get documents list
  async getDocuments(params: {
    skip?: number
    limit?: number
    category_id?: number
    status?: string
  } = {}): Promise<any> {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) searchParams.append(key, value.toString())
    })
    
    const endpoint = `/documents/?${searchParams.toString()}`
    return this.request(endpoint)
  }

  // Get document by ID
  async getDocument(documentId: number): Promise<any> {
    return this.request(`/documents/${documentId}`)
  }

  // Delete document
  async deleteDocument(documentId: number): Promise<any> {
    return this.request(`/documents/${documentId}`, {
      method: 'DELETE'
    })
  }

  // Start OCR processing
  async startOCRProcessing(
    documentId: number,
    options: ProcessingOptions
  ): Promise<any> {
    return this.request(`/processing/ocr`, {
      method: 'POST',
      body: JSON.stringify({
        document_id: documentId,
        options
      }),
    })
  }

  // Health check
  async healthCheck(): Promise<{ status: string; service: string; version: string }> {
    return this.request('/health')
  }

  // EHR Records
  async getEHRRecords(params: {
    skip?: number
    limit?: number
    status?: string
    patient_id?: string
  } = {}): Promise<any> {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) searchParams.append(key, value.toString())
    })
    
    const endpoint = `/ehr/records?${searchParams.toString()}`
    return this.request(endpoint)
  }

  async getEHRRecord(recordId: number): Promise<any> {
    return this.request(`/ehr/records/${recordId}`)
  }

  async updateEHRRecordStatus(recordId: number, status: string): Promise<any> {
    return this.request(`/ehr/records/${recordId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    })
  }

  async deleteEHRRecord(recordId: number): Promise<any> {
    return this.request(`/ehr/records/${recordId}`, {
      method: 'DELETE'
    })
  }

  async getEHRStats(): Promise<any> {
    return this.request('/ehr/stats')
  }
}

export const apiService = new ApiService()
export default apiService
