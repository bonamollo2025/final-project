'use client'

import { useState, useEffect } from 'react'
import { X, FileText, Image, Download, Eye, Loader2, AlertCircle } from 'lucide-react'
import { apiService } from '../services/api'

interface DocumentPreviewProps {
  isOpen: boolean
  onClose: () => void
  document: {
    id: number
    title: string
    filename: string
    file_type: string
    status: string
  } | null
  onApprove?: (documentId: number) => void
  onReject?: (documentId: number) => void
  showApprovalActions?: boolean
}

interface ExtractedTextData {
  extracted_text: string
  confidence_score?: number
  status: string
  processing_completed_at?: string
}

export default function DocumentPreview({
  isOpen,
  onClose,
  document,
  onApprove,
  onReject,
  showApprovalActions = false
}: DocumentPreviewProps) {
  const [activeTab, setActiveTab] = useState<'original' | 'extracted'>('original')
  const [extractedText, setExtractedText] = useState<ExtractedTextData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [documentUrl, setDocumentUrl] = useState<string | null>(null)
  const [pdfLoadError, setPdfLoadError] = useState(false)
  const [pdfDownloadAttempted, setPdfDownloadAttempted] = useState(false)

  useEffect(() => {
    if (isOpen && document) {
      loadExtractedText()
      generateDocumentUrl()
      setPdfLoadError(false)
      setPdfDownloadAttempted(false)
    }
  }, [isOpen, document])

  // Debug logging
  useEffect(() => {
    console.log('DocumentPreview props:', {
      isOpen,
      document: document?.id,
      showApprovalActions,
      hasOnApprove: !!onApprove,
      hasOnReject: !!onReject
    })
  }, [isOpen, document, showApprovalActions, onApprove, onReject])

  // Check if PDF is trying to download instead of preview
  useEffect(() => {
    if (documentUrl && document?.file_type === 'application/pdf') {
      const timer = setTimeout(() => {
        setPdfDownloadAttempted(true)
      }, 3000) // Wait 3 seconds to see if PDF loads properly
      
      return () => clearTimeout(timer)
    }
  }, [documentUrl, document])

  const loadExtractedText = async () => {
    if (!document) return

    try {
      setLoading(true)
      setError(null)
      const data = await apiService.getExtractedText(document.id)
      setExtractedText(data)
    } catch (err) {
      setError('Failed to load extracted text')
      console.error('Error loading extracted text:', err)
    } finally {
      setLoading(false)
    }
  }

  const generateDocumentUrl = async () => {
    if (!document) return
    
    try {
      // Generate URL for document preview (not download)
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'
      const url = `${baseUrl}/documents/${document.id}/file`
      
      // Test if the file exists by making a HEAD request
      try {
        const response = await fetch(url, { method: 'HEAD' })
        if (!response.ok) {
          if (response.status === 404) {
            setError('Document file not found on server')
            return
          }
          throw new Error(`HTTP ${response.status}`)
        }
        setDocumentUrl(url)
      } catch (fetchError) {
        console.error('Error checking file existence:', fetchError)
        setError('Failed to access document file')
      }
    } catch (error) {
      console.error('Error generating document URL:', error)
      setError('Failed to generate document URL')
    }
  }

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) {
      return <Image className="w-6 h-6 text-blue-500" />
    }
    return <FileText className="w-6 h-6 text-red-500" />
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (!isOpen || !document) return null

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl h-[95vh] flex flex-col mx-auto overflow-hidden">
        {/* Modern Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center min-w-0 flex-1">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg">
              {getFileIcon(document.file_type)}
            </div>
            <div className="ml-4 min-w-0 flex-1">
              <h3 className="text-xl font-bold text-gray-900 truncate">{document.title}</h3>
              <p className="text-sm text-gray-500 truncate mt-1">{document.filename}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-700 transition-all duration-200 hover:scale-105"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modern Tab Navigation */}
        <div className="flex bg-gray-50/50 px-6 py-2">
          <button
            onClick={() => setActiveTab('original')}
            className={`px-6 py-3 text-sm font-semibold rounded-xl transition-all duration-200 flex items-center ${
              activeTab === 'original'
                ? 'bg-white text-blue-600 shadow-md border border-blue-100'
                : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
            }`}
          >
            <Eye className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Original Document</span>
            <span className="sm:hidden">Original</span>
          </button>
          <button
            onClick={() => setActiveTab('extracted')}
            className={`px-6 py-3 text-sm font-semibold rounded-xl transition-all duration-200 flex items-center ml-2 ${
              activeTab === 'extracted'
                ? 'bg-white text-blue-600 shadow-md border border-blue-100'
                : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
            }`}
          >
            <FileText className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Extracted Text</span>
            <span className="sm:hidden">Text</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 min-h-0 overflow-hidden bg-gray-50/30">
          {activeTab === 'original' ? (
            <div className="h-full flex flex-col">
              <div className="p-6 bg-white border-b border-gray-100 flex-shrink-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-1">Document Preview</h4>
                    <p className="text-sm text-gray-600">
                      View and interact with the original uploaded document
                    </p>
                  </div>
                  {documentUrl && (
                    <div className="flex gap-3">
                      <a
                        href={documentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors duration-200 hover:shadow-md"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Open in New Tab
                      </a>
                      <a
                        href={documentUrl}
                        download
                        className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors duration-200 hover:shadow-md"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download PDF
                      </a>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex-1 p-6 overflow-auto min-h-0">
                {document.file_type.startsWith('image/') ? (
                  <div className="flex items-center justify-center h-full overflow-auto bg-white rounded-xl shadow-sm border border-gray-200">
                    <img
                      src={documentUrl || ''}
                      alt={document.title}
                      className="max-w-full max-h-full object-contain rounded-lg"
                      onError={() => setError('Failed to load document preview')}
                    />
                  </div>
                ) : (
                  <div className="flex flex-col h-full">
                    {documentUrl ? (
                      (pdfLoadError || pdfDownloadAttempted) ? (
                        <div className="flex items-center justify-center h-full bg-white rounded-xl shadow-sm border border-gray-200">
                          <div className="text-center p-8">
                            <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mx-auto mb-6">
                              <FileText className="w-10 h-10 text-blue-500" />
                            </div>
                            <h4 className="text-xl font-semibold text-gray-900 mb-3">
                              PDF Preview
                            </h4>
                            <p className="text-gray-600 mb-6 max-w-md">
                              {pdfDownloadAttempted 
                                ? "The PDF is being downloaded instead of previewed. Use the options below to view the document."
                                : "Your browser doesn't support PDF preview. Use the options below to view or download the document."
                              }
                            </p>
                            <div className="flex justify-center gap-3">
                              <a
                                href={documentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 hover:shadow-md"
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                Open in New Tab
                              </a>
                              <a
                                href={`${documentUrl.replace('/file', '/download')}`}
                                download
                                className="inline-flex items-center px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors duration-200 hover:shadow-md"
                              >
                                <Download className="w-4 h-4 mr-2" />
                                Download PDF
                              </a>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="h-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                          <iframe
                            src={`${documentUrl}#toolbar=0&navpanes=0&scrollbar=1&view=FitH&zoom=100`}
                            className="w-full h-full border-0"
                            title={`Preview of ${document.title}`}
                            onError={() => setPdfLoadError(true)}
                            onLoad={() => {
                              setPdfLoadError(false)
                              setPdfDownloadAttempted(false)
                            }}
                            sandbox="allow-same-origin allow-scripts allow-downloads"
                            loading="lazy"
                          />
                        </div>
                      )
                    ) : (
                      <div className="flex items-center justify-center h-full bg-white rounded-xl shadow-sm border border-gray-200">
                        <div className="text-center p-8">
                          <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                            <FileText className="w-10 h-10 text-gray-500" />
                          </div>
                          <h4 className="text-xl font-semibold text-gray-900 mb-3">
                            Document Not Available
                          </h4>
                          <p className="text-gray-600">
                            Document URL not available
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col">
              <div className="p-6 bg-white border-b border-gray-100 flex-shrink-0">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">Extracted Text</h4>
                    <p className="text-sm text-gray-600 mb-4">
                      AI-corrected text extracted from the document
                    </p>
                    {extractedText && (
                      <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-gray-600">Status: <span className="font-medium text-gray-900">{extractedText.status}</span></span>
                        </div>
                        {extractedText.confidence_score && (
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <span className="text-gray-600">Confidence: <span className="font-medium text-gray-900">{(extractedText.confidence_score * 100).toFixed(1)}%</span></span>
                          </div>
                        )}
                        {extractedText.processing_completed_at && (
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                            <span className="text-gray-600">Processed: <span className="font-medium text-gray-900">{formatDate(extractedText.processing_completed_at)}</span></span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-3">
                    {extractedText?.extracted_text && (
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(extractedText.extracted_text)
                        }}
                        className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors duration-200 hover:shadow-md"
                      >
                        <span className="hidden sm:inline">Copy Text</span>
                        <span className="sm:hidden">Copy</span>
                      </button>
                    )}
                    {showApprovalActions && onApprove && onReject && document && (
                      <>
                        <button
                          onClick={() => onApprove(document.id)}
                          className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors duration-200 hover:shadow-md"
                        >
                          <span className="hidden sm:inline">Approve</span>
                          <span className="sm:hidden">✓</span>
                        </button>
                        <button
                          onClick={() => onReject(document.id)}
                          className="inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors duration-200 hover:shadow-md"
                        >
                          <span className="hidden sm:inline">Reject</span>
                          <span className="sm:hidden">✗</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex-1 p-6 overflow-auto min-h-0">
                {loading ? (
                  <div className="flex items-center justify-center h-full bg-white rounded-xl shadow-sm border border-gray-200">
                    <div className="text-center p-8">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Loading Text</h4>
                      <p className="text-gray-600">Extracting and processing text from document...</p>
                    </div>
                  </div>
                ) : error ? (
                  <div className="flex items-center justify-center h-full bg-white rounded-xl shadow-sm border border-gray-200">
                    <div className="text-center p-8">
                      <div className="w-16 h-16 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center mx-auto mb-6">
                        <AlertCircle className="w-8 h-8 text-red-600" />
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Text</h4>
                      <p className="text-gray-600 mb-6">{error}</p>
                      <button
                        onClick={loadExtractedText}
                        className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 hover:shadow-md"
                      >
                        Try Again
                      </button>
                    </div>
                  </div>
                ) : extractedText?.extracted_text ? (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col min-h-0 overflow-hidden">
                    <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                      <h5 className="text-sm font-medium text-gray-700">Document Content</h5>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <div className="h-full overflow-auto p-6">
                        <pre className="whitespace-pre-wrap text-sm text-gray-800 leading-relaxed font-mono scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                          {extractedText.extracted_text}
                        </pre>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full bg-white rounded-xl shadow-sm border border-gray-200">
                    <div className="text-center p-8">
                      <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                        <FileText className="w-8 h-8 text-gray-500" />
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">
                        No Extracted Text
                      </h4>
                      <p className="text-gray-600">
                        {document.status === 'processing' 
                          ? 'Document is still being processed'
                          : 'No extracted text available for this document'
                        }
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
