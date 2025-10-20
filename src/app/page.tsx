'use client'

import { useEffect, useState } from 'react'
import { Users, Building2, Handshake, DollarSign, Activity, TrendingUp, CheckSquare, AlertCircle, Calendar } from 'lucide-react'
import Link from 'next/link'
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface DashboardStats {
  totalContacts: number
  totalCompanies: number
  totalDeals: number
  totalDealsValue: number
  totalTasks: number
  pendingTasks: number
  overdueTasks: number
}

interface Activity {
  id: string
  type: string
  subject: string
  date: string
  contact?: { firstName: string; lastName: string }
  company?: { name: string }
  deal?: { title: string }
}

interface DealsByStage {
  stage: string
  _count: { stage: number }
  _sum: { value: number | null }
}

interface Task {
  id: string
  title: string
  dueDate?: string
  priority: string
  status: string
  contact?: { firstName: string; lastName: string }
  company?: { name: string }
  deal?: { title: string }
}

interface DashboardData {
  stats: DashboardStats
  recentActivities: Activity[]
  dealsByStage: DealsByStage[]
  upcomingTasks: Task[]
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard')
      .then(res => res.json())
      .then(data => {
        setData(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Failed to fetch dashboard data:', err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="h-8 w-8 bg-gray-200 rounded"></div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-gray-500">Failed to load dashboard data</p>
        </div>
      </div>
    )
  }

  const stats = [
    {
      name: 'Total Contacts',
      value: data.stats.totalContacts,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      link: '/contacts'
    },
    {
      name: 'Total Companies',
      value: data.stats.totalCompanies,
      icon: Building2,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      link: '/companies'
    },
    {
      name: 'Total Deals',
      value: data.stats.totalDeals,
      icon: Handshake,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      link: '/deals'
    },
    {
      name: 'Total Deal Value',
      value: `$${data.stats.totalDealsValue.toLocaleString()}`,
      icon: DollarSign,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      link: '/pipeline'
    }
  ]

  const taskStats = [
    {
      name: 'Active Tasks',
      value: data.stats.totalTasks,
      icon: CheckSquare,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
      link: '/tasks'
    },
    {
      name: 'Pending Tasks',
      value: data.stats.pendingTasks,
      icon: Calendar,
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-100',
      link: '/tasks'
    },
    {
      name: 'Overdue Tasks',
      value: data.stats.overdueTasks,
      icon: AlertCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      link: '/tasks'
    }
  ]

  // Prepare chart data
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

  const dealStageData = data.dealsByStage.map((stage, index) => ({
    name: stage.stage.charAt(0).toUpperCase() + stage.stage.slice(1).replace(/-/g, ' '),
    deals: stage._count.stage,
    value: stage._sum.value || 0,
    color: COLORS[index % COLORS.length]
  }))

  const taskStatusData = [
    { name: 'Pending', value: data.stats.pendingTasks, color: '#F59E0B' },
    { name: 'Active', value: data.stats.totalTasks - data.stats.pendingTasks - data.stats.overdueTasks, color: '#10B981' },
    { name: 'Overdue', value: data.stats.overdueTasks, color: '#EF4444' }
  ].filter(item => item.value > 0)

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-sm text-gray-700">
            Overview of your CRM data and recent activities
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Link key={stat.name} href={stat.link}>
              <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className={`flex-shrink-0 ${stat.bgColor} p-2 rounded-md`}>
                      <stat.icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          {stat.name}
                        </dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {stat.value}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Task Stats */}
      <div className="mt-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {taskStats.map((stat) => (
            <Link key={stat.name} href={stat.link}>
              <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className={`flex-shrink-0 ${stat.bgColor} p-2 rounded-md`}>
                      <stat.icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          {stat.name}
                        </dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {stat.value}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Charts Section */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Deal Pipeline Chart */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Pipeline by Stage</h3>
          {dealStageData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dealStageData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip
                  formatter={(value: any, name: string) => {
                    if (name === 'value') return [`$${value.toLocaleString()}`, 'Total Value']
                    return [value, 'Deals Count']
                  }}
                />
                <Legend />
                <Bar dataKey="deals" fill="#3B82F6" name="Deals" />
                <Bar dataKey="value" fill="#10B981" name="Value ($)" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-500 text-center py-12">No pipeline data available</p>
          )}
        </div>

        {/* Task Distribution Chart */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Task Distribution</h3>
          {taskStatusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={taskStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {taskStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-500 text-center py-12">No task data available</p>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Recent Activities */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Recent Activities
              </h3>
              <Activity className="h-5 w-5 text-gray-400" />
            </div>
            <div className="mt-6 flow-root">
              <ul className="-mb-8">
                {data.recentActivities.map((activity, index) => (
                  <li key={activity.id}>
                    <div className="relative pb-8">
                      {index !== data.recentActivities.length - 1 && (
                        <span
                          className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                          aria-hidden="true"
                        />
                      )}
                      <div className="relative flex space-x-3">
                        <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <Activity className="h-4 w-4 text-blue-600" />
                        </div>
                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                          <div>
                            <p className="text-sm text-gray-900">
                              {activity.subject}
                            </p>
                            <p className="text-xs text-gray-500">
                              {activity.contact && `${activity.contact.firstName} ${activity.contact.lastName}`}
                              {activity.company && ` at ${activity.company.name}`}
                            </p>
                          </div>
                          <div className="text-right text-sm whitespace-nowrap text-gray-500">
                            {new Date(activity.date).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Deals by Stage */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Deals by Stage
              </h3>
              <TrendingUp className="h-5 w-5 text-gray-400" />
            </div>
            <div className="mt-6">
              {data.dealsByStage.length > 0 ? (
                <div className="space-y-4">
                  {data.dealsByStage.map((stage) => (
                    <div key={stage.stage} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-blue-600 rounded-full mr-3"></div>
                        <span className="text-sm font-medium text-gray-900 capitalize">
                          {stage.stage}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">
                          {stage._count.stage} deals
                        </p>
                        <p className="text-xs text-gray-500">
                          ${(stage._sum.value || 0).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No deals found</p>
              )}
            </div>
          </div>
        </div>

        {/* Upcoming Tasks */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Upcoming Tasks
              </h3>
              <CheckSquare className="h-5 w-5 text-gray-400" />
            </div>
            <div className="mt-6">
              {data.upcomingTasks && data.upcomingTasks.length > 0 ? (
                <div className="space-y-3">
                  {data.upcomingTasks.map((task) => (
                    <div key={task.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {task.title}
                        </p>
                        {(task.contact || task.company) && (
                          <p className="text-xs text-gray-500 mt-1">
                            {task.contact && `${task.contact.firstName} ${task.contact.lastName}`}
                            {task.contact && task.company && ' • '}
                            {task.company && task.company.name}
                          </p>
                        )}
                      </div>
                      <div className="ml-2 flex flex-col items-end">
                        {task.dueDate && (
                          <span className="text-xs text-gray-500">
                            {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                        <span className={`mt-1 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          task.priority === 'high' ? 'bg-red-100 text-red-800' :
                          task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {task.priority}
                        </span>
                      </div>
                    </div>
                  ))}
                  <Link href="/tasks" className="block text-sm text-blue-600 hover:text-blue-800 font-medium text-center mt-4">
                    View all tasks →
                  </Link>
                </div>
              ) : (
                <p className="text-sm text-gray-500">No upcoming tasks</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}