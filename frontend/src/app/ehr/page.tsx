'use client'

import { useState, useEffect } from 'react'
import { 
  Database, 
  User, 
  FileText, 
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  AlertCircle,
  Clock,
  RefreshCw,
  X
} from 'lucide-react'
import { apiService } from '../services/api'
import Layout from '../components/Layout'
import { useNotifications, NotificationContainer } from '../components/Notification'

interface EHRRecord {
  id: number
  patient_id: string
  patient_name: string
  document_id: number
  document_title: string
  extracted_text: string
  corrected_text: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
  updated_at: string
}

interface Patient {
  id: string
  name: string
  date_of_birth: string
  medical_record_number: string
  last_visit: string
}

export default function EHRPage() {
  const [ehrRecords, setEhrRecords] = useState<EHRRecord[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedRecord, setSelectedRecord] = useState<EHRRecord | null>(null)
  const [showModal, setShowModal] = useState(false)
  
  const { notifications, addNotification, removeNotification } = useNotifications()

  useEffect(() => {
    loadEHRData()
  }, [])

  const loadEHRData = async () => {
    try {
      setLoading(true)
      
      // Load real EHR records from API
      const response = await apiService.getEHRRecords()
      console.log('EHR API Response:', response)
      
      setEhrRecords(response.records || [])
      
      // Extract unique patients from records
      const uniquePatients = response.records?.reduce((acc: Patient[], record: EHRRecord) => {
        const existingPatient = acc.find(p => p.id === record.patient_id)
        if (!existingPatient) {
          acc.push({
            id: record.patient_id,
            name: record.patient_name,
            date_of_birth: 'Unknown',
            medical_record_number: record.patient_id,
            last_visit: record.created_at.split('T')[0]
          })
        }
        return acc
      }, []) || []
      
      setPatients(uniquePatients)
      console.log('Loaded EHR records:', response.records?.length || 0)
    } catch (error) {
      console.error('Error loading EHR data:', error)
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load EHR data'
      })
    } finally {
      setLoading(false)
    }
  }

  const filteredRecords = ehrRecords.filter(record => {
    const matchesSearch = record.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         record.patient_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         record.document_title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || record.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'text-green-600 bg-green-100'
      case 'pending': return 'text-yellow-600 bg-yellow-100'
      case 'rejected': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4" />
      case 'pending': return <Clock className="w-4 h-4" />
      case 'rejected': return <AlertCircle className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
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

  const handleApprove = async (recordId: number) => {
    try {
      await apiService.updateEHRRecordStatus(recordId, 'approved')
      
      setEhrRecords(prev => prev.map(record => 
        record.id === recordId 
          ? { ...record, status: 'approved' as const, updated_at: new Date().toISOString() }
          : record
      ))
      
      addNotification({
        type: 'success',
        title: 'Approved',
        message: 'Record has been approved'
      })
    } catch (error) {
      console.error('Error approving record:', error)
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to approve record'
      })
    }
  }

  const handleReject = async (recordId: number) => {
    try {
      await apiService.updateEHRRecordStatus(recordId, 'rejected')
      
      setEhrRecords(prev => prev.map(record => 
        record.id === recordId 
          ? { ...record, status: 'rejected' as const, updated_at: new Date().toISOString() }
          : record
      ))
      
      addNotification({
        type: 'success',
        title: 'Rejected',
        message: 'Record has been rejected'
      })
    } catch (error) {
      console.error('Error rejecting record:', error)
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to reject record'
      })
    }
  }

  const actions = (
    <button
      onClick={() => setShowModal(true)}
      className="btn btn-primary"
    >
      <Plus className="w-4 h-4" />
      Add Record
    </button>
  )

  if (loading) {
    return (
      <Layout
        title="EHR System"
        subtitle="Electronic Health Records Management"
        actions={actions}
      >
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <RefreshCw className="w-12 h-12 animate-spin text-primary-600 mx-auto mb-4" />
            <p className="text-gray-600">Loading EHR data...</p>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout
      title="EHR System"
      subtitle="Electronic Health Records Management"
      actions={actions}
    >
      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
              <input
                type="text"
                placeholder="Search patients, records, or documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input pl-9 sm:pl-10 w-full text-sm sm:text-base"
              />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="form-input text-sm sm:text-base"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
            <button
              onClick={loadEHRData}
              className="btn btn-outline text-sm sm:text-base px-3 sm:px-4 py-2"
            >
              <RefreshCw className="w-4 h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Refresh</span>
              <span className="sm:hidden">↻</span>
            </button>
          </div>
        </div>
      </div>

      {/* EHR Records Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {filteredRecords.length === 0 ? (
          <div className="p-4 sm:p-8 text-center">
            <Database className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No records found</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : 'No EHR records available'
              }
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <button
                onClick={() => setShowModal(true)}
                className="btn btn-primary"
              >
                <Plus className="w-4 h-4" />
                Add First Record
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[70vh] overflow-y-auto">
            <table className="w-full min-w-[800px]">
              <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
                <tr>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Document
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                    Created
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-3 sm:px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 sm:h-10 sm:w-10">
                          <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-primary-100 flex items-center justify-center">
                            <User className="h-4 w-4 sm:h-5 sm:w-5 text-primary-600" />
                          </div>
                        </div>
                        <div className="ml-2 sm:ml-4 min-w-0 flex-1">
                          <div className="text-sm font-medium text-gray-900 truncate">
                            {record.patient_name}
                          </div>
                          <div className="text-xs sm:text-sm text-gray-500 truncate">
                            {record.patient_id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 sm:px-6 py-4">
                      <div className="text-sm font-medium text-gray-900 truncate max-w-[200px]">
                        {record.document_title}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-500">
                        ID: {record.document_id}
                      </div>
                    </td>
                    <td className="px-3 sm:px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(record.status)}`}>
                        {getStatusIcon(record.status)}
                        <span className="ml-1 capitalize hidden sm:inline">{record.status}</span>
                        <span className="ml-1 capitalize sm:hidden">{record.status.charAt(0).toUpperCase()}</span>
                      </span>
                    </td>
                    <td className="px-3 sm:px-6 py-4 text-sm text-gray-500 hidden sm:table-cell">
                      {formatDate(record.created_at)}
                    </td>
                    <td className="px-3 sm:px-6 py-4 text-sm font-medium">
                      <div className="flex flex-wrap gap-1 sm:gap-2">
                        <button
                          onClick={() => setSelectedRecord(record)}
                          className="text-primary-600 hover:text-primary-900 p-1 rounded"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {record.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(record.id)}
                              className="text-green-600 hover:text-green-900 p-1 rounded"
                              title="Approve"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleReject(record.id)}
                              className="text-red-600 hover:text-red-900 p-1 rounded"
                              title="Reject"
                            >
                              <AlertCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button 
                          className="text-gray-600 hover:text-gray-900 p-1 rounded"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          className="text-red-600 hover:text-red-900 p-1 rounded"
                          title="Delete"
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mt-6 sm:mt-8">
        <div className="bg-white p-3 sm:p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-primary-100 rounded-lg">
              <Database className="w-4 h-4 sm:w-6 sm:h-6 text-primary-600" />
            </div>
            <div className="ml-3 sm:ml-4 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Total Records</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900">{ehrRecords.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-3 sm:p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-4 h-4 sm:w-6 sm:h-6 text-green-600" />
            </div>
            <div className="ml-3 sm:ml-4 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Approved</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900">
                {ehrRecords.filter(r => r.status === 'approved').length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-3 sm:p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-4 h-4 sm:w-6 sm:h-6 text-yellow-600" />
            </div>
            <div className="ml-3 sm:ml-4 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Pending</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900">
                {ehrRecords.filter(r => r.status === 'pending').length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-3 sm:p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertCircle className="w-4 h-4 sm:w-6 sm:h-6 text-red-600" />
            </div>
            <div className="ml-3 sm:ml-4 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Rejected</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900">
                {ehrRecords.filter(r => r.status === 'rejected').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Record Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[95vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex-shrink-0">
              <div className="flex items-center min-w-0 flex-1">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg mr-3">
                  <Database className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
                    EHR Record Details
                  </h3>
                  <p className="text-sm text-gray-500 truncate">
                    {selectedRecord.patient_name} - {selectedRecord.patient_id}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-700 transition-all duration-200 hover:scale-105 flex-shrink-0"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
            
            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <div className="space-y-4 sm:space-y-6">
                {/* Patient Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Patient Name
                    </label>
                    <p className="text-sm text-gray-900 font-medium">{selectedRecord.patient_name}</p>
                  </div>
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Patient ID
                    </label>
                    <p className="text-sm text-gray-900 font-medium">{selectedRecord.patient_id}</p>
                  </div>
                </div>
                
                {/* Document Info */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Document Title
                  </label>
                  <p className="text-sm text-gray-900 font-medium">{selectedRecord.document_title}</p>
                  <p className="text-xs text-gray-500 mt-1">Document ID: {selectedRecord.document_id}</p>
                </div>
                
                {/* Status */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <span className={`inline-flex items-center px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(selectedRecord.status)}`}>
                    {getStatusIcon(selectedRecord.status)}
                    <span className="ml-2 capitalize">{selectedRecord.status}</span>
                  </span>
                </div>
                
                {/* Extracted Text */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Extracted Text
                  </label>
                  <div className="bg-gray-50 rounded-lg p-4 max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                    <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono leading-relaxed">
                      {selectedRecord.extracted_text}
                    </pre>
                  </div>
                </div>
                
                {/* AI Corrected Text */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    AI Corrected Text
                  </label>
                  <div className="bg-green-50 rounded-lg p-4 max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                    <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono leading-relaxed">
                      {selectedRecord.corrected_text}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Modal Footer - View Only */}
            <div className="flex items-center justify-end gap-3 p-4 sm:p-6 border-t border-gray-100 bg-gray-50/50 flex-shrink-0">
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notifications */}
      <NotificationContainer
        notifications={notifications}
        onClose={removeNotification}
      />
    </Layout>
  )
}
