'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Settings,
  Zap
} from 'lucide-react'

export default function Navigation() {
  const pathname = usePathname()

  const navItems = [
    { href: '/', label: 'Dashboard' },
    { href: '/documents', label: 'Documents' },
    { href: '/ehr', label: 'EHR' }
  ]

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link href="/" className="logo">
            <Zap className="w-8 h-8" />
            OCR System
          </Link>
          
          <nav className="nav">
            {navItems.map((item) => (
              <Link 
                key={item.href}
                href={item.href} 
                className={`nav-link ${pathname === item.href ? 'text-primary-600' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          
          <div className="header-actions">
            <Link href="/settings" className="btn btn-outline">
              <Settings className="w-4 h-4" />
              Settings
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
