'use client'

import { useState, useEffect } from 'react'
import { 
  Upload, 
  FileText, 
  Brain, 
  Eye, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Download,
  Database,
  ArrowRight,
  RefreshCw,
  X
} from 'lucide-react'
import { apiService } from '../services/api'

interface DocumentWorkflowProps {
  onClose?: () => void
  onComplete?: () => void
}

interface ProcessingStep {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  status: 'pending' | 'processing' | 'completed' | 'error'
  result?: any
}

export default function DocumentWorkflow({ onClose, onComplete }: DocumentWorkflowProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [documentId, setDocumentId] = useState<number | null>(null)
  const [extractedText, setExtractedText] = useState<string>('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [processingStatus, setProcessingStatus] = useState<any>(null)

  const steps: ProcessingStep[] = [
    {
      id: 'upload',
      title: 'Upload Document',
      description: 'Upload your document (PDF, PNG, JPG, etc.)',
      icon: <Upload className="w-6 h-6" />,
      status: uploadedFile ? 'completed' : 'pending'
    },
    {
      id: 'extract',
      title: 'Extract Text',
      description: 'OCR engine extracts and processes text from your document',
      icon: <Eye className="w-6 h-6" />,
      status: currentStep > 1 ? 'completed' : currentStep === 1 ? 'processing' : 'pending'
    },
    {
      id: 'review',
      title: 'Review Results',
      description: 'Review the extracted text and make adjustments',
      icon: <FileText className="w-6 h-6" />,
      status: currentStep > 4 ? 'completed' : currentStep === 4 ? 'processing' : 'pending'
    },
    {
      id: 'ehr',
      title: 'Insert to EHR',
      description: 'Insert the processed content into EHR system',
      icon: <Database className="w-6 h-6" />,
      status: currentStep > 5 ? 'completed' : currentStep === 5 ? 'processing' : 'pending'
    }
  ]

  const handleFileUpload = async (file: File) => {
    try {
      setError(null)
      setIsProcessing(true)
      setCurrentStep(1)

      // Upload document
      const uploadResponse = await apiService.uploadDocument(file, {
        title: file.name,
        output_format: 'text'
      })

      setDocumentId(uploadResponse.id)
      setUploadedFile(file)
      setCurrentStep(1)

      // Start polling for processing status
      pollProcessingStatus(uploadResponse.id)

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
      setIsProcessing(false)
      setCurrentStep(0)
    }
  }

  const pollProcessingStatus = async (docId: number) => {
    const maxAttempts = 60 // 5 minutes with 5-second intervals
    let attempts = 0

    const poll = async () => {
      try {
        const status = await apiService.getDocumentProcessingStatus(docId)
        setProcessingStatus(status)

        if (status.status === 'completed') {
          // Get the corrected text from processing result
          let correctedText = status.result?.corrected_text || status.result?.extracted_text
          if (correctedText) {
            // Clean up any <think> tags that might still be present
            if (correctedText.includes('<think>')) {
              const parts = correctedText.split('</think>')
              if (parts.length > 1) {
                correctedText = parts[1].trim()
              }
            }
            setExtractedText(correctedText)
          } else {
            // Fallback to API call if processing result doesn't have text
            const textResponse = await apiService.getExtractedText(docId)
            setExtractedText(textResponse.extracted_text)
          }
          setCurrentStep(4) // Move to review step (step 4 shows extracted text)
          setIsProcessing(false)
        } else if (status.status === 'failed') {
          setError(status.error_message || 'Processing failed')
          setIsProcessing(false)
        } else if (attempts < maxAttempts) {
          attempts++
          setTimeout(poll, 5000) // Poll every 5 seconds
        } else {
          setError('Processing timeout')
          setIsProcessing(false)
        }
      } catch (err) {
        if (attempts < maxAttempts) {
          attempts++
          setTimeout(poll, 5000)
        } else {
          setError('Failed to get processing status')
          setIsProcessing(false)
        }
      }
    }

    poll()
  }

  const handleInsertToEHR = async () => {
    try {
      setCurrentStep(5) // Move to EHR processing step
      setError(null)
      
      if (!documentId) {
        throw new Error('No document ID available')
      }
      
      // Insert to EHR
      const ehrResult = await apiService.insertToEHR(documentId)
      
      if (ehrResult.success) {
        setCurrentStep(6) // Move to success step
      } else {
        throw new Error(ehrResult.message || 'Failed to insert to EHR')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to insert to EHR')
      setCurrentStep(4) // Go back to review step
    }
  }

  const resetWorkflow = () => {
    setCurrentStep(0)
    setUploadedFile(null)
    setDocumentId(null)
    setExtractedText('')
    setIsProcessing(false)
    setError(null)
    setProcessingStatus(null)
    
    // Call the onComplete callback to refresh the documents list
    if (onComplete) {
      onComplete()
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[95vh] sm:h-[90vh] flex flex-col mx-2 sm:mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-3 sm:p-6 border-b flex-shrink-0">
          <h2 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">Document Processing Workflow</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 flex-shrink-0 ml-2"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="p-3 sm:p-6 border-b flex-shrink-0">
          <div className="flex items-center justify-between overflow-x-auto">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center flex-shrink-0">
                <div className={`
                  flex items-center justify-center w-8 h-8 sm:w-12 sm:h-12 rounded-full border-2 transition-all
                  ${step.status === 'completed' ? 'bg-green-500 border-green-500 text-white' :
                    step.status === 'processing' ? 'bg-blue-500 border-blue-500 text-white animate-pulse' :
                    step.status === 'error' ? 'bg-red-500 border-red-500 text-white' :
                    'bg-gray-100 border-gray-300 text-gray-500'}
                `}>
                  {step.status === 'processing' ? (
                    <RefreshCw className="w-4 h-4 sm:w-6 sm:h-6 animate-spin" />
                  ) : step.status === 'completed' ? (
                    <CheckCircle className="w-4 h-4 sm:w-6 sm:h-6" />
                  ) : step.status === 'error' ? (
                    <AlertCircle className="w-4 h-4 sm:w-6 sm:h-6" />
                  ) : (
                    <div className="w-4 h-4 sm:w-6 sm:h-6">{step.icon}</div>
                  )}
                </div>
                <div className="ml-2 sm:ml-3 hidden sm:block">
                  <h3 className="font-semibold text-gray-900 text-xs sm:text-sm">{step.title}</h3>
                  <p className="text-xs sm:text-sm text-gray-500">{step.description}</p>
                </div>
                {index < steps.length - 1 && (
                  <ArrowRight className="w-3 h-3 sm:w-5 sm:h-5 text-gray-300 mx-2 sm:mx-4 flex-shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 min-h-0">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                <p className="text-red-700">{error}</p>
              </div>
            </div>
          )}

          {currentStep === 0 && (
            <div className="text-center">
              <div className="w-16 h-16 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                <Upload className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Upload Your Document</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6 px-4">
                Upload a PDF, image, or other document to begin the OCR processing workflow.
              </p>
              <FileUploadZone onFileSelect={handleFileUpload} />
            </div>
          )}

          {currentStep >= 1 && currentStep <= 3 && isProcessing && (
            <div className="text-center">
              <div className="w-16 h-16 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-6 bg-blue-100 rounded-full flex items-center justify-center">
                <RefreshCw className="w-8 h-8 sm:w-12 sm:h-12 text-blue-500 animate-spin" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Processing Document</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-4 px-4">
                {currentStep === 1 && "Uploading your document..."}
                {currentStep === 2 && "Extracting text using OCR..."}
                {currentStep === 3 && "AI is correcting and enhancing the text..."}
              </p>
              {processingStatus && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">
                    Status: <span className="font-semibold">{processingStatus.status}</span>
                  </p>
                </div>
              )}
            </div>
          )}

          {currentStep >= 4 && extractedText && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold">Extracted & Corrected Text</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => navigator.clipboard.writeText(extractedText)}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium"
                  >
                    Copy Text
                  </button>
                  <button
                    onClick={() => {
                      const blob = new Blob([extractedText], { type: 'text/plain' })
                      const url = URL.createObjectURL(blob)
                      const a = document.createElement('a')
                      a.href = url
                      a.download = `${uploadedFile?.name || 'document'}_extracted.txt`
                      a.click()
                      URL.revokeObjectURL(url)
                    }}
                    className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg text-sm font-medium"
                  >
                    <Download className="w-4 h-4 inline mr-1" />
                    Download
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 p-2 sm:p-4 rounded-lg mb-4 sm:mb-6">
                <div className="h-64 sm:h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                  <pre className="whitespace-pre-wrap text-xs sm:text-sm text-gray-800 font-mono leading-relaxed">
                    {extractedText}
                  </pre>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
                <button
                  onClick={handleInsertToEHR}
                  className="px-4 sm:px-6 py-2 sm:py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium flex items-center justify-center text-sm sm:text-base"
                >
                  <Database className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                  Insert to EHR
                </button>
                <button
                  onClick={resetWorkflow}
                  className="px-4 sm:px-6 py-2 sm:py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium text-sm sm:text-base"
                >
                  Process Another Document
                </button>
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
                <RefreshCw className="w-12 h-12 text-green-500 animate-spin" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Inserting to EHR</h3>
              <p className="text-gray-600">
                The processed content is being inserted into the EHR system...
              </p>
            </div>
          )}

          {currentStep === 6 && (
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-12 h-12 text-green-500" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Success!</h3>
              <p className="text-gray-600 mb-6">
                The document has been successfully processed and inserted into the EHR system.
              </p>
              <button
                onClick={resetWorkflow}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
              >
                Process Another Document
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

interface FileUploadZoneProps {
  onFileSelect: (file: File) => void
}

function FileUploadZone({ onFileSelect }: FileUploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [isValidating, setIsValidating] = useState(false)

  const validateFile = (file: File): boolean => {
    const allowedTypes = [
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/tiff',
      'image/bmp'
    ]
    
    const allowedExtensions = ['.pdf', '.png', '.jpg', '.jpeg', '.tiff', '.bmp']
    const maxSize = 10 * 1024 * 1024 // 10MB
    
    const hasValidType = allowedTypes.includes(file.type) || 
      allowedExtensions.some(ext => file.name.toLowerCase().endsWith(ext))
    
    const hasValidSize = file.size <= maxSize
    
    return hasValidType && hasValidSize
  }

  const handleFile = (file: File) => {
    setIsValidating(true)
    
    if (!validateFile(file)) {
      alert('Invalid file type or size. Please upload PDF, PNG, JPG, JPEG, TIFF, or BMP files up to 10MB.')
      setIsValidating(false)
      return
    }
    
    onFileSelect(file)
    setIsValidating(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFile(files[0])
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
  }

  return (
    <div
      className={`
        border-2 border-dashed rounded-lg p-4 sm:p-8 text-center transition-all duration-200 cursor-pointer
        ${isDragOver 
          ? 'border-blue-500 bg-blue-50 scale-105 shadow-lg' 
          : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
        }
        ${isValidating ? 'opacity-50 pointer-events-none' : ''}
      `}
      onDrop={handleDrop}
      onDragOver={(e) => {
        e.preventDefault()
        setIsDragOver(true)
      }}
      onDragLeave={() => setIsDragOver(false)}
      onClick={() => document.getElementById('file-upload')?.click()}
    >
      <div className="relative">
        <Upload className={`w-8 h-8 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4 transition-colors ${
          isDragOver ? 'text-blue-500' : 'text-gray-400'
        }`} />
        {isDragOver && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-500 rounded-full flex items-center justify-center animate-pulse">
              <Upload className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
            </div>
          </div>
        )}
      </div>
      
      <p className={`text-base sm:text-lg font-medium mb-2 transition-colors ${
        isDragOver ? 'text-blue-700' : 'text-gray-900'
      }`}>
        {isDragOver ? 'Drop your file here!' : 'Drop your file here, or click to browse'}
      </p>
      
      <p className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
        Supports PDF, PNG, JPG, JPEG, TIFF, BMP files up to 10MB
      </p>
      
      {isValidating && (
        <div className="flex items-center justify-center mb-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-sm text-gray-600">Validating file...</span>
        </div>
      )}
      
      <input
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.tiff,.bmp"
        onChange={handleFileInput}
        className="hidden"
        id="file-upload"
        disabled={isValidating}
      />
      
      {!isValidating && (
        <button
          type="button"
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
          onClick={(e) => {
            e.stopPropagation()
            document.getElementById('file-upload')?.click()
          }}
        >
          Choose File
        </button>
      )}
    </div>
  )
}
