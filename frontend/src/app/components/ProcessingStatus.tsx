'use client'

import { useState, useEffect } from 'react'
import { CheckCircle, Clock, AlertCircle, Loader2, FileText, BarChart3 } from 'lucide-react'
import apiService, { ProcessingStatus } from '../services/api'

interface ProcessingStatusProps {
  documentId: number
  onComplete?: (result: any) => void
}

export default function ProcessingStatus({ documentId, onComplete }: ProcessingStatusProps) {
  const [status, setStatus] = useState<ProcessingStatus | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const checkStatus = async () => {
      try {
        setIsLoading(true)
        // For now, we'll simulate the status since the backend has mock responses
        // In production, you'd poll the actual status endpoint
        const mockStatus: ProcessingStatus = {
          processing_id: documentId,
          status: 'processing',
          progress: 0,
          estimated_time: '30 seconds'
        }
        
        setStatus(mockStatus)
        
        // Simulate progress updates
        let progress = 0
        const progressInterval = setInterval(() => {
          progress += Math.random() * 15
          if (progress >= 100) {
            progress = 100
            clearInterval(progressInterval)
            
            const completedStatus: ProcessingStatus = {
              processing_id: documentId,
              status: 'completed',
              progress: 100,
              result: {
                confidence_score: 0.92,
                processing_time: 25.5,
                pages_processed: 1,
                extracted_text: "Sample extracted text from document..."
              }
            }
            
            setStatus(completedStatus)
            if (onComplete) {
              onComplete(completedStatus.result)
            }
          } else {
            setStatus(prev => prev ? { ...prev, progress: Math.round(progress) } : null)
          }
        }, 1000)
        
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to get status')
      } finally {
        setIsLoading(false)
      }
    }

    checkStatus()
  }, [documentId, onComplete])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-6">
        <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
        <span className="ml-2 text-gray-600">Checking status...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center p-4 bg-red-50 border border-red-200 rounded-lg">
        <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
        <span className="text-red-700">Error: {error}</span>
      </div>
    )
  }

  if (!status) {
    return null
  }

  const getStatusIcon = () => {
    switch (status.status) {
      case 'completed':
        return <CheckCircle className="w-6 h-6 text-green-500" />
      case 'processing':
        return <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
      case 'failed':
        return <AlertCircle className="w-6 h-6 text-red-500" />
      default:
        return <Clock className="w-6 h-6 text-gray-500" />
    }
  }

  const getStatusColor = () => {
    switch (status.status) {
      case 'completed':
        return 'text-green-600 bg-green-50 border-green-200'
      case 'processing':
        return 'text-blue-600 bg-blue-50 border-blue-200'
      case 'failed':
        return 'text-red-600 bg-red-50 border-red-200'
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Document Processing
            </h3>
            <p className="text-sm text-gray-600">
              ID: {documentId}
            </p>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor()}`}>
          {status.status.charAt(0).toUpperCase() + status.status.slice(1)}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Progress</span>
          <span>{status.progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${status.progress}%` }}
          />
        </div>
      </div>

      {/* Status Details */}
      <div className="space-y-3">
        {status.estimated_time && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            <span>Estimated time: {status.estimated_time}</span>
          </div>
        )}

        {status.result && (
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">Processing Results</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Confidence Score:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {(status.result.confidence_score * 100).toFixed(1)}%
                </span>
              </div>
              <div>
                <span className="text-gray-600">Processing Time:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {status.result.processing_time}s
                </span>
              </div>
              <div>
                <span className="text-gray-600">Pages Processed:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {status.result.pages_processed}
                </span>
              </div>
            </div>
            
            {status.result.extracted_text && (
              <div className="mt-3">
                <span className="text-gray-600 text-sm">Extracted Text:</span>
                <div className="mt-1 p-2 bg-white border border-gray-200 rounded text-sm text-gray-800 max-h-32 overflow-y-auto">
                  {status.result.extracted_text}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {status.status === 'completed' && (
        <div className="flex gap-3 mt-6">
          <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
            <FileText className="w-4 h-4" />
            View Full Text
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
            <BarChart3 className="w-4 h-4" />
            View Analytics
          </button>
        </div>
      )}
    </div>
  )
}
