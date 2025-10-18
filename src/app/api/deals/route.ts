import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const deals = await prisma.deal.findMany({
      include: {
        contact: true,
        company: true,
        activities: {
          orderBy: { date: 'desc' },
          take: 5
        }
      },
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(deals)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch deals' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, value, stage, probability, contactId, companyId, closeDate, description } = body

    const deal = await prisma.deal.create({
      data: {
        title,
        value,
        stage,
        probability,
        contactId,
        companyId,
        closeDate: closeDate ? new Date(closeDate) : null,
        description
      },
      include: {
        contact: true,
        company: true,
        activities: true
      }
    })

    return NextResponse.json(deal, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create deal' }, { status: 500 })
  }
}