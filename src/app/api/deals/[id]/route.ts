import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  try {
    const deal = await prisma.deal.findUnique({
      where: { id },
      include: {
        contact: true,
        company: true,
        activities: {
          orderBy: { date: 'desc' }
        }
      }
    })

    if (!deal) {
      return NextResponse.json({ error: 'Deal not found' }, { status: 404 })
    }

    return NextResponse.json(deal)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch deal' }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  try {
    const body = await request.json()
    const { title, value, stage, probability, contactId, companyId, closeDate, description } = body

    const deal = await prisma.deal.update({
      where: { id },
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

    return NextResponse.json(deal)
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Deal not found' }, { status: 404 })
    }
    return NextResponse.json({ error: 'Failed to update deal' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  try {
    await prisma.deal.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Deal deleted successfully' })
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Deal not found' }, { status: 404 })
    }
    return NextResponse.json({ error: 'Failed to delete deal' }, { status: 500 })
  }
}