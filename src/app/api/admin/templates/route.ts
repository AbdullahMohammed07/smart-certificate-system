import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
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

    const templates = await db.certificateTemplate.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({ templates })
  } catch (error) {
    console.error('Get templates error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في جلب القوالب' },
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

    // If this template is set as active, deactivate all other templates
    const templateData: any = {
      name,
      backgroundImage,
      namePosition,
      idPosition,
      eventNamePosition,
      datePosition,
      qrPosition,
      fontSize: fontSize || 24,
      fontFamily: fontFamily || 'Arial',
      color: color || '#000000',
      isActive: false
    }

    const template = await db.certificateTemplate.create({
      data: templateData
    })

    return NextResponse.json({
      message: 'تم إضافة القالب بنجاح',
      template
    })
  } catch (error) {
    console.error('Create template error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في إضافة القالب' },
      { status: 500 }
    )
  }
}