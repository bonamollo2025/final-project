'use client'

import { useState, useEffect } from 'react'
import { 
  Upload, 
  FileText, 
  Search,
  Filter,
  Download,
  Eye,
  Trash2,
  Calendar,
  User,
  Database,
  RefreshCw
} from 'lucide-react'
import { apiService } from '../services/api'
import DocumentWorkflow from '../components/DocumentWorkflow'
import Navigation from '../components/Navigation'
import { useNotifications, NotificationContainer } from '../components/Notification'
import ConfirmDialog from '../components/ConfirmDialog'
import DocumentPreview from '../components/DocumentPreview'

interface Document {
  id: number
  title: string
  filename: string
  status: string
  created_at: string
  file_size: number
  file_type: string
  confidence_score?: number
  ehs_patient_id?: string
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showWorkflow, setShowWorkflow] = useState(false)
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null)
  const [deleteDialog, setDeleteDialog] = useState<{
    isOpen: boolean
    document: Document | null
  }>({ isOpen: false, document: null })
  const [deleting, setDeleting] = useState(false)
  const [previewDialog, setPreviewDialog] = useState<{
    isOpen: boolean
    document: Document | null
  }>({ isOpen: false, document: null })
  const [ehrRecords, setEhrRecords] = useState<any[]>([])
  
  const { notifications, addNotification, removeNotification } = useNotifications()

  useEffect(() => {
    loadDocuments()
    loadEHRRecords()
  }, [])

  const loadEHRRecords = async () => {
    try {
      const response = await apiService.getEHRRecords()
      setEhrRecords(response.records || [])
    } catch (error) {
      console.error('Error loading EHR records:', error)
    }
  }

  const loadDocuments = async () => {
    try {
      setLoading(true)
      const response = await apiService.getDocuments()
      setDocuments(response.documents || [])
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load documents'
      })
    } finally {
      setLoading(false)
    }
  }

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.filename.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100'
      case 'processing': return 'text-blue-600 bg-blue-100'
      case 'failed': return 'text-red-600 bg-red-100'
      case 'pending': return 'text-yellow-600 bg-yellow-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getEHRStatusColor = (status: string | null) => {
    switch (status) {
      case 'approved': return 'text-green-600 bg-green-100'
      case 'pending': return 'text-yellow-600 bg-yellow-100'
      case 'rejected': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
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

  const handleDeleteClick = (document: Document) => {
    setDeleteDialog({ isOpen: true, document })
  }

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.document) return

    try {
      setDeleting(true)
      await apiService.deleteDocument(deleteDialog.document.id)
      
      // Remove document from local state
      setDocuments(prev => prev.filter(doc => doc.id !== deleteDialog.document!.id))
      
      addNotification({
        type: 'success',
        title: 'Document Deleted',
        message: `"${deleteDialog.document.title}" has been deleted successfully`
      })
      
      setDeleteDialog({ isOpen: false, document: null })
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Delete Failed',
        message: 'Failed to delete document. Please try again.'
      })
    } finally {
      setDeleting(false)
    }
  }

  const handleDeleteCancel = () => {
    setDeleteDialog({ isOpen: false, document: null })
  }

  const handlePreviewClick = (document: Document) => {
    setPreviewDialog({ isOpen: true, document })
  }

  const handlePreviewClose = () => {
    setPreviewDialog({ isOpen: false, document: null })
  }

  const handleApproveDocument = async (documentId: number) => {
    try {
      // Find the EHR record for this document
      const ehrRecord = ehrRecords.find(record => record.document_id === documentId)
      if (ehrRecord) {
        await apiService.updateEHRRecordStatus(ehrRecord.id, 'approved')
        addNotification({
          type: 'success',
          title: 'Document Approved',
          message: 'Document has been approved in the EHR system'
        })
        // Refresh EHR records
        loadEHRRecords()
      } else {
        addNotification({
          type: 'error',
          title: 'Error',
          message: 'No EHR record found for this document'
        })
      }
    } catch (error) {
      console.error('Error approving document:', error)
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to approve document'
      })
    }
  }

  const handleRejectDocument = async (documentId: number) => {
    try {
      // Find the EHR record for this document
      const ehrRecord = ehrRecords.find(record => record.document_id === documentId)
      if (ehrRecord) {
        await apiService.updateEHRRecordStatus(ehrRecord.id, 'rejected')
        addNotification({
          type: 'success',
          title: 'Document Rejected',
          message: 'Document has been rejected in the EHR system'
        })
        // Refresh EHR records
        loadEHRRecords()
      } else {
        addNotification({
          type: 'error',
          title: 'Error',
          message: 'No EHR record found for this document'
        })
      }
    } catch (error) {
      console.error('Error rejecting document:', error)
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to reject document'
      })
    }
  }

  const hasEHRRecord = (documentId: number) => {
    const hasRecord = ehrRecords.some(record => record.document_id === documentId)
    console.log(`Document ${documentId} has EHR record:`, hasRecord, 'EHR records:', ehrRecords.length)
    return hasRecord
  }

  const getEHRRecordStatus = (documentId: number) => {
    const record = ehrRecords.find(record => record.document_id === documentId)
    return record ? record.status : null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="bg-white border-b border-gray-200">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Documents</h1>
              <p className="text-gray-600 mt-1">Manage and process your documents</p>
            </div>
            <button
              onClick={() => setShowWorkflow(true)}
              className="btn btn-primary"
            >
              <Upload className="w-5 h-5" />
              Upload Document
            </button>
          </div>
        </div>
      </div>

      <main className="container py-8">
        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search documents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="form-input pl-10 w-full"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="form-input"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
              </select>
              <button
                onClick={loadDocuments}
                className="btn btn-outline"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Documents Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600">Loading documents...</p>
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className="p-8 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No documents found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || statusFilter !== 'all' 
                  ? 'Try adjusting your search or filter criteria'
                  : 'Upload your first document to get started'
                }
              </p>
              {!searchTerm && statusFilter === 'all' && (
                <button
                  onClick={() => setShowWorkflow(true)}
                  className="btn btn-primary"
                >
                  <Upload className="w-4 h-4" />
                  Upload Document
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Document
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      EHR Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Size
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Patient ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredDocuments.map((document) => (
                    <tr key={document.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-lg bg-primary-100 flex items-center justify-center">
                              <FileText className="h-5 w-5 text-primary-600" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {document.title}
                            </div>
                            <div className="text-sm text-gray-500">
                              {document.filename}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(document.status)}`}>
                          {document.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {hasEHRRecord(document.id) ? (
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getEHRStatusColor(getEHRRecordStatus(document.id))}`}>
                            {getEHRRecordStatus(document.id)}
                          </span>
                        ) : (
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-600">
                            Not in EHR
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatFileSize(document.file_size)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {document.ehs_patient_id || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(document.created_at)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handlePreviewClick(document)}
                            className="text-primary-600 hover:text-primary-900"
                            title="Preview document and extracted text"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              // Download functionality
                              addNotification({
                                type: 'info',
                                title: 'Download',
                                message: 'Download functionality coming soon'
                              })
                            }}
                            className="text-gray-600 hover:text-gray-900"
                            title="Download document"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(document)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete document"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-primary-100 rounded-lg">
                <FileText className="w-6 h-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Documents</p>
                <p className="text-2xl font-bold text-gray-900">{documents.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <Database className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {documents.filter(d => d.status === 'completed').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <RefreshCw className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Processing</p>
                <p className="text-2xl font-bold text-gray-900">
                  {documents.filter(d => d.status === 'processing').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <User className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">
                  {documents.filter(d => d.status === 'pending').length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Document Workflow Modal */}
      {showWorkflow && (
        <DocumentWorkflow
          onClose={() => {
            setShowWorkflow(false)
            loadDocuments() // Refresh the documents list when closing
          }}
          onComplete={() => {
            setShowWorkflow(false)
            loadDocuments() // Refresh the documents list
          }}
        />
      )}

      {/* Document Preview Dialog */}
      <DocumentPreview
        isOpen={previewDialog.isOpen}
        onClose={handlePreviewClose}
        document={previewDialog.document}
        onApprove={handleApproveDocument}
        onReject={handleRejectDocument}
        showApprovalActions={previewDialog.document ? hasEHRRecord(previewDialog.document.id) : false}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Delete Document"
        message={`Are you sure you want to delete "${deleteDialog.document?.title}"? This action cannot be undone.`}
        confirmText={deleting ? "Deleting..." : "Delete"}
        cancelText="Cancel"
        type="danger"
      />

      {/* Notifications */}
      <NotificationContainer
        notifications={notifications}
        onClose={removeNotification}
      />
    </div>
  )
}
