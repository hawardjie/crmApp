import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateContactInsights } from '@/lib/ai'

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  try {
    const contact = await prisma.contact.findUnique({
      where: { id },
      include: {
        company: true,
        deals: true,
        activities: {
          orderBy: { date: 'desc' }
        }
      }
    })

    if (!contact) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 })
    }

    const insights = await generateContactInsights(contact)
    return NextResponse.json(insights)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to generate insights' }, { status: 500 })
  }
}