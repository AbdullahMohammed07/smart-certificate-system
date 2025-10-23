import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/prisma'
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

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const event = await db.event.update({
      where: { id: params.id },
      data: {
        name,
        description,
        date: new Date(date),
        type
      }
    })

    return NextResponse.json({
      message: 'تم تحديث الفعالية بنجاح',
      event
    })
  } catch (error) {
    console.error('Update event error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في تحديث الفعالية' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = verifyToken(request)
    if (!admin) {
      return NextResponse.json({ error: 'غير مصرح به' }, { status: 401 })
    }

    await db.event.delete({
      where: { id: params.id }
    })

    return NextResponse.json({
      message: 'تم حذف الفعالية بنجاح'
    })
  } catch (error) {
    console.error('Delete event error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في حذف الفعالية' },
      { status: 500 }
    )
  }
}