'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { 
  Upload, 
  FileText, 
  Brain, 
  Database,
  Users,
  CheckCircle,
  TrendingUp,
  Clock,
  ArrowRight
} from 'lucide-react'
import DocumentWorkflow from './components/DocumentWorkflow'
import Navigation from './components/Navigation'
import { useNotifications, NotificationContainer } from './components/Notification'

export default function HomePage() {
  const [isVisible, setIsVisible] = useState(false)
  const [showWorkflow, setShowWorkflow] = useState(false)
  const router = useRouter()
  
  const { notifications, addNotification, removeNotification } = useNotifications()

  useEffect(() => {
    setIsVisible(true)
  }, [])

  const features = [
    {
      icon: <FileText className="w-6 h-6" />,
      title: 'Advanced OCR',
      description: 'Multi-engine text extraction with AI correction',
      color: 'var(--primary-600)',
      gradient: 'linear-gradient(135deg, var(--primary-100), var(--primary-200))'
    },
    {
      icon: <Brain className="w-6 h-6" />,
      title: 'AI Processing',
      description: 'Intelligent document analysis and correction',
      color: 'var(--success-600)',
      gradient: 'linear-gradient(135deg, var(--success-100), var(--success-200))'
    },
    {
      icon: <Database className="w-6 h-6" />,
      title: 'EHS Integration',
      description: 'Seamless healthcare system connectivity',
      color: 'var(--warning-600)',
      gradient: 'linear-gradient(135deg, var(--warning-100), var(--warning-200))'
    }
  ]

  const stats = [
    { 
      label: 'Documents Processed', 
      value: '1,234', 
      change: '+12%', 
      changeType: 'positive',
      icon: <FileText className="w-6 h-6" />,
      color: 'var(--primary-600)',
      gradient: 'linear-gradient(135deg, var(--primary-100), var(--primary-200))'
    },
    { 
      label: 'Accuracy Rate', 
      value: '94.2%', 
      change: '+2.1%', 
      changeType: 'positive',
      icon: <CheckCircle className="w-6 h-6" />,
      color: 'var(--success-600)',
      gradient: 'linear-gradient(135deg, var(--success-100), var(--success-200))'
    },
    { 
      label: 'Processing Time', 
      value: '2.3s', 
      change: '-15%', 
      changeType: 'positive',
      icon: <Clock className="w-6 h-6" />,
      color: 'var(--warning-600)',
      gradient: 'linear-gradient(135deg, var(--warning-100), var(--warning-200))'
    },
    { 
      label: 'Active Users', 
      value: '89', 
      change: '+8%', 
      changeType: 'positive',
      icon: <Users className="w-6 h-6" />,
      color: 'var(--primary-600)',
      gradient: 'linear-gradient(135deg, var(--primary-100), var(--primary-200))'
    }
  ]

  const quickActions = [
    {
      icon: <Upload className="w-8 h-8" />,
      title: 'Upload Document',
      description: 'Process new files with advanced OCR',
      action: () => setShowWorkflow(true),
      color: 'var(--primary-600)',
      gradient: 'linear-gradient(135deg, var(--primary-50), var(--primary-100))'
    },
    {
      icon: <Database className="w-8 h-8" />,
      title: 'EHS Integration',
      description: 'Configure system integration',
      action: () => router.push('/ehr'),
      color: 'var(--success-600)',
      gradient: 'linear-gradient(135deg, var(--success-50), var(--success-100))'
    }
  ]


  const handleGetStarted = () => {
    setShowWorkflow(true)
    addNotification({
      type: 'info',
      title: 'Getting Started',
      message: 'Upload your first document to begin processing'
    })
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <Navigation />

      {/* Main Content */}
      <main className="container py-8">
        {/* Hero Section */}
        <section className={`hero ${isVisible ? 'animate-fade-in-up' : ''}`}>
          <h1 className="hero-title">
            Advanced Document Processing with AI
          </h1>
          <p className="hero-subtitle">
            Transform your documents with cutting-edge OCR technology, machine learning, 
            and seamless EHS integration for healthcare professionals.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button 
              className="btn btn-primary"
              onClick={handleGetStarted}
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </button>
            <button className="btn btn-outline">
              Watch Demo
            </button>
          </div>
        </section>

        {/* Stats Grid */}
        <section className={`stats-grid ${isVisible ? 'animate-fade-in-up' : ''}`} style={{animationDelay: '0.2s'}}>
          {stats.map((stat, index) => (
            <div key={index} className="stat-card">
              <div className="flex items-center justify-center mb-4">
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ background: stat.gradient || 'var(--primary-100)' }}
                >
                  <div style={{ color: stat.color }}>
                    {stat.icon}
                  </div>
                </div>
              </div>
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
              <div className={`stat-change ${stat.changeType}`}>
                <TrendingUp className="w-4 h-4" />
                {stat.change}
              </div>
            </div>
          ))}
        </section>

        {/* Features Grid */}
        <section className={`features-grid ${isVisible ? 'animate-fade-in-up' : ''}`} style={{animationDelay: '0.4s'}}>
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div 
                className="feature-icon"
                style={{ background: feature.gradient }}
              >
                <div style={{ color: feature.color }}>
                  {feature.icon}
                </div>
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </div>
          ))}
        </section>

        {/* Quick Actions */}
        <section className={`quick-actions ${isVisible ? 'animate-fade-in-up' : ''}`} style={{animationDelay: '0.4s'}}>
          <div className="quick-actions-header">
            <h2 className="card-title">Quick Actions</h2>
          </div>
          <div className="quick-actions-grid">
            {quickActions.map((action, index) => (
              <button 
                key={index}
                className="action-card"
                onClick={action.action}
                style={{ background: action.gradient }}
              >
                <div 
                  className="action-icon"
                  style={{ color: action.color }}
                >
                  {action.icon}
                </div>
                <h3 className="action-title">{action.title}</h3>
                <p className="action-description">{action.description}</p>
              </button>
            ))}
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-text">
            <p>&copy; 2024 OCR System. All rights reserved.</p>
            <p className="mt-2 text-sm">
              Built with modern technologies for healthcare professionals
            </p>
          </div>
        </div>
      </footer>

      {/* Document Workflow */}
      {showWorkflow && (
        <DocumentWorkflow
          onClose={() => setShowWorkflow(false)}
          onComplete={() => {
            setShowWorkflow(false)
            addNotification({
              type: 'success',
              title: 'Document Processed',
              message: 'Your document has been successfully processed and is now available in the Documents page.'
            })
          }}
        />
      )}


      {/* Notifications */}
      <NotificationContainer
        notifications={notifications}
        onClose={removeNotification}
      />
    </div>
  )
}
