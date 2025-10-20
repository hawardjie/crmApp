'use client'

import { ReactNode, useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Users,
  Building2,
  Handshake,
  BarChart3,
  Menu,
  X,
  Search,
  Plus,
  CheckSquare,
  Columns3
} from 'lucide-react'

interface LayoutProps {
  children: ReactNode
}

interface SearchResult {
  id: string
  type: 'contact' | 'company' | 'deal'
  title: string
  subtitle?: string
  link: string
}

export default function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [searching, setSearching] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (!target.closest('.search-container')) {
        setShowSearchResults(false)
      }
    }

    if (showSearchResults) {
      document.addEventListener('click', handleClickOutside)
    }

    return () => {
      document.removeEventListener('click', handleClickOutside)
    }
  }, [showSearchResults])

  useEffect(() => {
    const searchTimeout = setTimeout(() => {
      if (searchTerm.trim().length >= 2) {
        performSearch(searchTerm)
      } else {
        setSearchResults([])
        setShowSearchResults(false)
      }
    }, 300)

    return () => clearTimeout(searchTimeout)
  }, [searchTerm])

  const performSearch = async (query: string) => {
    setSearching(true)
    try {
      const [contactsRes, companiesRes, dealsRes] = await Promise.all([
        fetch('/api/contacts').then(r => r.json()),
        fetch('/api/companies').then(r => r.json()),
        fetch('/api/deals').then(r => r.json())
      ])

      const results: SearchResult[] = []
      const lowerQuery = query.toLowerCase()

      // Search contacts
      contactsRes.forEach((contact: any) => {
        const fullName = `${contact.firstName} ${contact.lastName}`.toLowerCase()
        if (fullName.includes(lowerQuery) || contact.email.toLowerCase().includes(lowerQuery)) {
          results.push({
            id: contact.id,
            type: 'contact',
            title: `${contact.firstName} ${contact.lastName}`,
            subtitle: contact.email,
            link: '/contacts'
          })
        }
      })

      // Search companies
      companiesRes.forEach((company: any) => {
        if (company.name.toLowerCase().includes(lowerQuery) ||
            company.industry?.toLowerCase().includes(lowerQuery)) {
          results.push({
            id: company.id,
            type: 'company',
            title: company.name,
            subtitle: company.industry || company.location,
            link: '/companies'
          })
        }
      })

      // Search deals
      dealsRes.forEach((deal: any) => {
        if (deal.title.toLowerCase().includes(lowerQuery) ||
            deal.company?.name.toLowerCase().includes(lowerQuery)) {
          results.push({
            id: deal.id,
            type: 'deal',
            title: deal.title,
            subtitle: deal.value ? `$${deal.value.toLocaleString()}` : deal.stage,
            link: '/deals'
          })
        }
      })

      setSearchResults(results.slice(0, 10))
      setShowSearchResults(true)
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setSearching(false)
    }
  }

  const navigation = [
    { name: 'Dashboard', href: '/', icon: BarChart3 },
    { name: 'Contacts', href: '/contacts', icon: Users },
    { name: 'Companies', href: '/companies', icon: Building2 },
    { name: 'Deals', href: '/deals', icon: Handshake },
    { name: 'Pipeline', href: '/pipeline', icon: Columns3 },
    { name: 'Tasks', href: '/tasks', icon: CheckSquare },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? '' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="relative flex w-full max-w-xs flex-1 flex-col bg-white">
          <div className="absolute right-0 top-0 -mr-12 pt-2">
            <button
              type="button"
              className="ml-1 flex h-10 w-10 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6 text-white" />
            </button>
          </div>
          <div className="h-0 flex-1 overflow-y-auto pt-5 pb-4">
            <div className="flex flex-shrink-0 items-center px-4">
              <h1 className="text-xl font-bold text-gray-900">CRM Pro</h1>
            </div>
            <nav className="mt-5 space-y-1 px-2">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group flex items-center rounded-md px-2 py-2 text-base font-medium ${
                    pathname === item.href
                      ? 'bg-blue-100 text-blue-900'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <item.icon className="mr-4 h-6 w-6 flex-shrink-0" />
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex min-h-0 flex-1 flex-col bg-white shadow">
          <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
            <div className="flex flex-shrink-0 items-center px-4">
              <h1 className="text-xl font-bold text-gray-900">CRM Pro</h1>
            </div>
            <nav className="mt-5 flex-1 space-y-1 px-2">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group flex items-center rounded-md px-2 py-2 text-sm font-medium ${
                    pathname === item.href
                      ? 'bg-blue-100 text-blue-900'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <item.icon className="mr-3 h-6 w-6 flex-shrink-0" />
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top header */}
        <div className="sticky top-0 z-10 bg-white shadow-sm">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <button
                type="button"
                className="border-r border-gray-200 px-4 text-gray-400 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </button>
              <div className="flex-1 px-4 flex justify-between">
                <div className="flex-1 flex">
                  <div className="w-full flex md:ml-0">
                    <div className="relative w-full text-gray-400 focus-within:text-gray-600 search-container">
                      <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none">
                        <Search className="h-5 w-5" />
                      </div>
                      <input
                        className="block w-full pl-8 pr-3 py-2 border border-transparent rounded-md leading-5 bg-gray-100 text-gray-900 placeholder-gray-500 focus:outline-none focus:bg-white focus:border-white focus:ring-white focus:text-gray-900 focus:placeholder-gray-400 sm:text-sm"
                        placeholder="Search contacts, companies, deals..."
                        type="search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onFocus={() => {
                          if (searchResults.length > 0) {
                            setShowSearchResults(true)
                          }
                        }}
                      />

                      {/* Search Results Dropdown */}
                      {showSearchResults && searchResults.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-md shadow-lg border border-gray-200 max-h-96 overflow-y-auto z-50">
                          <div className="p-2">
                            {searchResults.map((result) => (
                              <Link
                                key={`${result.type}-${result.id}`}
                                href={result.link}
                                className="flex items-center px-3 py-2 rounded-md hover:bg-gray-100 transition-colors"
                                onClick={() => {
                                  setShowSearchResults(false)
                                  setSearchTerm('')
                                }}
                              >
                                <div className="flex-shrink-0 mr-3">
                                  {result.type === 'contact' && (
                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                      <Users className="h-4 w-4 text-blue-600" />
                                    </div>
                                  )}
                                  {result.type === 'company' && (
                                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                      <Building2 className="h-4 w-4 text-green-600" />
                                    </div>
                                  )}
                                  {result.type === 'deal' && (
                                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                      <Handshake className="h-4 w-4 text-purple-600" />
                                    </div>
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 truncate">
                                    {result.title}
                                  </p>
                                  {result.subtitle && (
                                    <p className="text-xs text-gray-500 truncate">
                                      {result.subtitle}
                                    </p>
                                  )}
                                </div>
                                <div className="ml-2">
                                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                                    {result.type}
                                  </span>
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* No results message */}
                      {showSearchResults && searchResults.length === 0 && !searching && searchTerm.length >= 2 && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                          <div className="p-4 text-sm text-gray-500 text-center">
                            No results found for "{searchTerm}"
                          </div>
                        </div>
                      )}

                      {/* Loading indicator */}
                      {searching && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                          <div className="p-4 text-sm text-gray-500 text-center">
                            Searching...
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setQuickAddOpen(true)
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Quick Add
              </button>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1">
          <div className="py-6">
            {children}
          </div>
        </main>
      </div>

      {/* Quick Add Modal */}
      {mounted && quickAddOpen && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={() => setQuickAddOpen(false)}
          />

          {/* Modal Content */}
          <div className="relative bg-white rounded-lg shadow-xl max-w-lg w-full z-[10000]">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-gray-900">Quick Add</h3>
                <button
                  type="button"
                  onClick={() => setQuickAddOpen(false)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-3">
                <Link
                  href="/contacts/new"
                  className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  onClick={() => setQuickAddOpen(false)}
                >
                  <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">New Contact</p>
                    <p className="text-sm text-gray-500">Add a new contact to your CRM</p>
                  </div>
                </Link>

                <Link
                  href="/companies/new"
                  className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  onClick={() => setQuickAddOpen(false)}
                >
                  <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">New Company</p>
                    <p className="text-sm text-gray-500">Add a new company to your CRM</p>
                  </div>
                </Link>

                <Link
                  href="/deals/new"
                  className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  onClick={() => setQuickAddOpen(false)}
                >
                  <div className="flex-shrink-0 w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Handshake className="h-5 w-5 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">New Deal</p>
                    <p className="text-sm text-gray-500">Add a new deal to your CRM</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}