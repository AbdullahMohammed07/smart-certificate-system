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

    const { 
      name, 
      backgroundImage, 
      namePosition, 
      idPosition, 
      eventNamePosition, 
      datePosition, 
      qrPosition, 
      fontSize, 
      fontFamily, 
      color 
    } = await request.json()

    if (!name || !backgroundImage || !namePosition || !idPosition || !eventNamePosition || !datePosition || !qrPosition) {
      return NextResponse.json(
        { error: 'جميع الحقول المطلوبة يجب ملؤها' },
        { status: 400 }
      )
    }

    const template = await db.certificateTemplate.update({
      where: { id: params.id },
      data: {
        name,
        backgroundImage,
        namePosition,
        idPosition,
        eventNamePosition,
        datePosition,
        qrPosition,
        fontSize: fontSize || 24,
        fontFamily: fontFamily || 'Arial',
        color: color || '#000000'
      }
    })

    return NextResponse.json({
      message: 'تم تحديث القالب بنجاح',
      template
    })
  } catch (error) {
    console.error('Update template error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في تحديث القالب' },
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

    await db.certificateTemplate.delete({
      where: { id: params.id }
    })

    return NextResponse.json({
      message: 'تم حذف القالب بنجاح'
    })
  } catch (error) {
    console.error('Delete template error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في حذف القالب' },
      { status: 500 }
    )
  }
}