'use client'

import { useState, useEffect } from 'react'
import { CheckCircle, AlertCircle, Info, X, AlertTriangle } from 'lucide-react'

export interface NotificationProps {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message: string
  duration?: number
  onClose: (id: string) => void
}

const notificationStyles = {
  success: {
    icon: CheckCircle,
    bgColor: 'var(--success-50)',
    borderColor: 'var(--success-200)',
    textColor: 'var(--success-800)',
    iconColor: 'var(--success-600)'
  },
  error: {
    icon: AlertCircle,
    bgColor: 'var(--error-50)',
    borderColor: 'var(--error-200)',
    textColor: 'var(--error-800)',
    iconColor: 'var(--error-600)'
  },
  warning: {
    icon: AlertTriangle,
    bgColor: 'var(--warning-50)',
    borderColor: 'var(--warning-200)',
    textColor: 'var(--warning-800)',
    iconColor: 'var(--warning-600)'
  },
  info: {
    icon: Info,
    bgColor: 'var(--primary-50)',
    borderColor: 'var(--primary-200)',
    textColor: 'var(--primary-800)',
    iconColor: 'var(--primary-600)'
  }
}

export default function Notification({ 
  id, 
  type, 
  title, 
  message, 
  duration = 5000, 
  onClose 
}: NotificationProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [isLeaving, setIsLeaving] = useState(false)

  const styles = notificationStyles[type]
  const Icon = styles.icon

  useEffect(() => {
    // Fade in
    const timer = setTimeout(() => setIsVisible(true), 100)
    
    // Auto close
    const closeTimer = setTimeout(() => {
      handleClose()
    }, duration)

    return () => {
      clearTimeout(timer)
      clearTimeout(closeTimer)
    }
  }, [duration])

  const handleClose = () => {
    setIsLeaving(true)
    setTimeout(() => onClose(id), 300)
  }

  return (
    <div
      className={`notification transform transition-all duration-300 ease-out ${
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      } ${isLeaving ? 'translate-x-full opacity-0' : ''}`}
      style={{
        backgroundColor: styles.bgColor,
        borderColor: styles.borderColor
      }}
    >
      <div className="flex items-start gap-3">
        <div 
          className="flex-shrink-0 mt-0.5"
          style={{ color: styles.iconColor }}
        >
          <Icon className="w-5 h-5" />
        </div>
        
        <div className="flex-1 min-w-0">
          <h4 
            className="text-sm font-medium mb-1"
            style={{ color: styles.textColor }}
          >
            {title}
          </h4>
          <p 
            className="text-sm"
            style={{ color: styles.textColor }}
          >
            {message}
          </p>
        </div>
        
        <button
          onClick={handleClose}
          className="flex-shrink-0 p-1 hover:bg-white hover:bg-opacity-50 rounded transition-colors"
          style={{ color: styles.textColor }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

// Notification container
export function NotificationContainer({ 
  notifications, 
  onClose 
}: { 
  notifications: NotificationProps[]
  onClose: (id: string) => void 
}) {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm">
      {notifications.map((notification) => (
        <Notification
          key={notification.id}
          {...notification}
          onClose={onClose}
        />
      ))}
    </div>
  )
}

// Hook for managing notifications
export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationProps[]>([])

  const addNotification = (notification: Omit<NotificationProps, 'id' | 'onClose'>) => {
    const id = Math.random().toString(36).substr(2, 9)
    const newNotification: NotificationProps = {
      ...notification,
      id,
      onClose: removeNotification
    }
    
    setNotifications(prev => [...prev, newNotification])
    
    return id
  }

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const clearAll = () => {
    setNotifications([])
  }

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAll
  }
}
