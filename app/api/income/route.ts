import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = (session.user as any).id
  const { searchParams } = new URL(req.url)
  const month = parseInt(searchParams.get('month') ?? '5')
  const year = parseInt(searchParams.get('year') ?? '2026')

  const income = await prisma.income.findUnique({
    where: { userId_month_year: { userId, month, year } },
  })

  return NextResponse.json(income)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = (session.user as any).id
  const { amount, month, year } = await req.json()

  const income = await prisma.income.upsert({
    where: { userId_month_year: { userId, month, year } },
    update: { amount: parseFloat(amount) },
    create: { userId, amount: parseFloat(amount), month, year },
  })

  return NextResponse.json(income)
}
