'use client'

import { useEffect, useState } from 'react'
import { DollarSign, Plus } from 'lucide-react'
import Link from 'next/link'

interface Deal {
  id: string
  title: string
  value?: number
  stage: string
  probability: number
  contact?: { id: string; firstName: string; lastName: string }
  company?: { id: string; name: string }
  closeDate?: string
}

const STAGES = [
  { id: 'prospect', name: 'Prospect', color: 'bg-gray-100' },
  { id: 'qualified', name: 'Qualified', color: 'bg-blue-100' },
  { id: 'proposal', name: 'Proposal', color: 'bg-yellow-100' },
  { id: 'negotiation', name: 'Negotiation', color: 'bg-orange-100' },
  { id: 'closed-won', name: 'Closed Won', color: 'bg-green-100' },
  { id: 'closed-lost', name: 'Closed Lost', color: 'bg-red-100' },
]

export default function PipelinePage() {
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)
  const [draggedDeal, setDraggedDeal] = useState<string | null>(null)

  useEffect(() => {
    fetchDeals()
  }, [])

  const fetchDeals = async () => {
    try {
      const response = await fetch('/api/deals')
      const data = await response.json()
      setDeals(data)
    } catch (error) {
      console.error('Failed to fetch deals:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDragStart = (dealId: string) => {
    setDraggedDeal(dealId)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = async (e: React.DragEvent, newStage: string) => {
    e.preventDefault()

    if (!draggedDeal) return

    try {
      const response = await fetch(`/api/deals/${draggedDeal}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ stage: newStage }),
      })

      if (response.ok) {
        fetchDeals()
      }
    } catch (error) {
      alert('Failed to update deal stage')
    } finally {
      setDraggedDeal(null)
    }
  }

  const getDealsByStage = (stage: string) => {
    return deals.filter(deal => deal.stage === stage)
  }

  const getStageTotal = (stage: string) => {
    return getDealsByStage(stage).reduce((sum, deal) => sum + (deal.value || 0), 0)
  }

  if (loading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-96 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Sales Pipeline</h1>
          <p className="mt-2 text-sm text-gray-700">
            Drag and drop deals to move them through your sales stages
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <Link
            href="/deals/new"
            className="inline-flex items-center justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Deal
          </Link>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 overflow-x-auto">
        {STAGES.map((stage) => {
          const stageDeals = getDealsByStage(stage.id)
          const stageTotal = getStageTotal(stage.id)

          return (
            <div
              key={stage.id}
              className="flex flex-col bg-gray-50 rounded-lg"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, stage.id)}
            >
              <div className="p-4 border-b border-gray-200">
                <h3 className="text-sm font-semibold text-gray-900">{stage.name}</h3>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-xs text-gray-500">{stageDeals.length} deals</span>
                  <span className="text-xs font-medium text-gray-900">
                    ${stageTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex-1 p-2 space-y-2 min-h-[400px]">
                {stageDeals.map((deal) => (
                  <div
                    key={deal.id}
                    draggable
                    onDragStart={() => handleDragStart(deal.id)}
                    className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 cursor-move hover:shadow-md transition-shadow"
                  >
                    <h4 className="text-sm font-medium text-gray-900 truncate">
                      {deal.title}
                    </h4>
                    {deal.value && (
                      <div className="mt-1 flex items-center text-sm text-gray-600">
                        <DollarSign className="h-3 w-3 mr-1" />
                        {deal.value.toLocaleString()}
                      </div>
                    )}
                    {deal.company && (
                      <div className="mt-1 text-xs text-gray-500 truncate">
                        🏢 {deal.company.name}
                      </div>
                    )}
                    {deal.contact && (
                      <div className="mt-1 text-xs text-gray-500 truncate">
                        👤 {deal.contact.firstName} {deal.contact.lastName}
                      </div>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        {deal.probability}% probability
                      </span>
                      {deal.closeDate && (
                        <span className="text-xs text-gray-500">
                          {new Date(deal.closeDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-8 bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Pipeline Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-500">Total Deals</p>
            <p className="text-2xl font-semibold text-gray-900">{deals.length}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Value</p>
            <p className="text-2xl font-semibold text-gray-900">
              ${deals.reduce((sum, deal) => sum + (deal.value || 0), 0).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Weighted Value</p>
            <p className="text-2xl font-semibold text-gray-900">
              ${Math.round(deals.reduce((sum, deal) => sum + ((deal.value || 0) * deal.probability / 100), 0)).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Win Rate</p>
            <p className="text-2xl font-semibold text-gray-900">
              {deals.length > 0
                ? Math.round((getDealsByStage('closed-won').length / (getDealsByStage('closed-won').length + getDealsByStage('closed-lost').length || 1)) * 100)
                : 0}%
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
