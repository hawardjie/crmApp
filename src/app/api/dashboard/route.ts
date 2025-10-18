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
      dealsByStage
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
          contact: true,
          company: true,
          deal: true
        }
      }),
      prisma.deal.groupBy({
        by: ['stage'],
        _count: { stage: true },
        _sum: { value: true }
      })
    ])

    const dashboardData = {
      stats: {
        totalContacts,
        totalCompanies,
        totalDeals,
        totalDealsValue: totalDealsValue._sum.value || 0
      },
      recentActivities,
      dealsByStage
    }

    return NextResponse.json(dashboardData)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 })
  }
}