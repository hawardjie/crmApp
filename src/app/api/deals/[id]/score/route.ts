import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { scoreDeal } from '@/lib/ai'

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

    const score = await scoreDeal(deal)
    return NextResponse.json(score)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to score deal' }, { status: 500 })
  }
}