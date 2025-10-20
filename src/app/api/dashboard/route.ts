import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const [
      totalContacts,
      totalCompanies,
      totalDeals,
      totalDealsValue,
      recentActivities,
      dealsByStage,
      totalTasks,
      pendingTasks,
      overdueTasks,
      upcomingTasks
    ] = await Promise.all([
      prisma.contact.count(),
      prisma.company.count(),
      prisma.deal.count(),
      prisma.deal.aggregate({
        _sum: { value: true }
      }),
      prisma.activity.findMany({
        take: 10,
        orderBy: { date: 'desc' },
        include: {
          contact: { select: { id: true, firstName: true, lastName: true } },
          company: { select: { id: true, name: true } },
          deal: { select: { id: true, title: true } }
        }
      }),
      prisma.deal.groupBy({
        by: ['stage'],
        _count: { stage: true },
        _sum: { value: true }
      }),
      prisma.task.count(),
      prisma.task.count({ where: { status: 'pending' } }),
      prisma.task.count({
        where: {
          status: { not: 'completed' },
          dueDate: { lt: new Date() }
        }
      }),
      prisma.task.findMany({
        take: 5,
        where: {
          status: { not: 'completed' },
          dueDate: { gte: new Date() }
        },
        orderBy: { dueDate: 'asc' },
        include: {
          contact: { select: { id: true, firstName: true, lastName: true } },
          company: { select: { id: true, name: true } },
          deal: { select: { id: true, title: true } }
        }
      })
    ])

    const dashboardData = {
      stats: {
        totalContacts,
        totalCompanies,
        totalDeals,
        totalDealsValue: totalDealsValue._sum.value || 0,
        totalTasks,
        pendingTasks,
        overdueTasks
      },
      recentActivities,
      dealsByStage,
      upcomingTasks
    }

    return NextResponse.json(dashboardData)
  } catch (error) {
    console.error('Dashboard error:', error)
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 })
  }
}