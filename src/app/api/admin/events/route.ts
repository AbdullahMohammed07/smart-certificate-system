import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

// Middleware to verify admin token
function verifyToken(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }

  const token = authHeader.substring(7)
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any
    return decoded
  } catch (error) {
    return null
  }
}

export async function GET(request: NextRequest) {
  try {
    const admin = verifyToken(request)
    if (!admin) {
      return NextResponse.json({ error: 'غير مصرح به' }, { status: 401 })
    }

    const events = await prisma.event.findMany({
      include: {
        _count: {
          select: {
            attendees: true,
            certificates: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({ events })
  } catch (error) {
    console.error('Get events error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في جلب الفعاليات' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = verifyToken(request)
    if (!admin) {
      return NextResponse.json({ error: 'غير مصرح به' }, { status: 401 })
    }

    const { name, description, date, type } = await request.json()

    if (!name || !date || !type) {
      return NextResponse.json(
        { error: 'الاسم والتاريخ والنوع مطلوبون' },
        { status: 400 }
      )
    }

    const event = await prisma.event.create({
      data: {
        name,
        description,
        date: new Date(date),
        type
      }
    })

    return NextResponse.json({
      message: 'تم إضافة الفعالية بنجاح',
      event
    })
  } catch (error) {
    console.error('Create event error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في إضافة الفعالية' },
      { status: 500 }
    )
  }
}