import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const companies = await prisma.company.findMany({
      include: {
        contacts: true,
        deals: true,
        activities: {
          orderBy: { date: 'desc' },
          take: 5
        }
      },
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(companies)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch companies' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, website, industry, size, location } = body

    const company = await prisma.company.create({
      data: {
        name,
        website,
        industry,
        size,
        location
      },
      include: {
        contacts: true,
        deals: true,
        activities: true
      }
    })

    return NextResponse.json(company, { status: 201 })
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Company name already exists' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to create company' }, { status: 500 })
  }
}