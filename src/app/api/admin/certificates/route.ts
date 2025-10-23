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

export async function GET(request: NextRequest) {
  try {
    const admin = verifyToken(request)
    if (!admin) {
      return NextResponse.json({ error: 'غير مصرح به' }, { status: 401 })
    }

    const certificates = await db.certificate.findMany({
      include: {
        event: true,
        template: true,
        verification: true
      },
      orderBy: {
        issuedAt: 'desc'
      }
    })

    return NextResponse.json({ certificates })
  } catch (error) {
    console.error('Get certificates error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في جلب الشهادات' },
      { status: 500 }
    )
  }
}