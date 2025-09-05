'use client'

import { ReactNode } from 'react'
import Navigation from './Navigation'

interface LayoutProps {
  children: ReactNode
  title?: string
  subtitle?: string
  actions?: ReactNode
  onUploadClick?: () => void
}

export default function Layout({ 
  children, 
  title, 
  subtitle, 
  actions,
  onUploadClick 
}: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation onUploadClick={onUploadClick} />
      
      {(title || actions) && (
        <div className="bg-white border-b border-gray-200">
          <div className="container py-6">
            <div className="flex items-center justify-between">
              <div>
                {title && <h1 className="text-3xl font-bold text-gray-900">{title}</h1>}
                {subtitle && <p className="text-gray-600 mt-1">{subtitle}</p>}
              </div>
              {actions && <div className="flex items-center gap-4">{actions}</div>}
            </div>
          </div>
        </div>
      )}

      <main className="container py-8">
        {children}
      </main>
    </div>
  )
}
