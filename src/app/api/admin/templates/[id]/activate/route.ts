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

    // Deactivate all templates
    await db.certificateTemplate.updateMany({
      data: {
        isActive: false
      }
    })

    // Activate the selected template
    const template = await db.certificateTemplate.update({
      where: { id: params.id },
      data: {
        isActive: true
      }
    })

    return NextResponse.json({
      message: 'تم تفعيل القالب بنجاح',
      template
    })
  } catch (error) {
    console.error('Activate template error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في تفعيل القالب' },
      { status: 500 }
    )
  }
}