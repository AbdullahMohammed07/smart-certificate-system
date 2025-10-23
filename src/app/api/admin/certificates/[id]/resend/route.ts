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

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = verifyToken(request)
    if (!admin) {
      return NextResponse.json({ error: 'غير مصرح به' }, { status: 401 })
    }

    const certificate = await db.certificate.findUnique({
      where: { id: params.id },
      include: {
        event: true,
        verification: true
      }
    })

    if (!certificate) {
      return NextResponse.json(
        { error: 'الشهادة غير موجودة' },
        { status: 404 }
      )
    }

    // In a real implementation, you would send an email here
    // For now, we'll just log the action
    console.log(`Resending certificate email to: ${certificate.attendeeEmail}`)
    console.log(`Certificate URL: ${certificate.qrCode}`)

    return NextResponse.json({
      message: 'تم إعادة إرسال البريد الإلكتروني بنجاح',
      email: certificate.attendeeEmail,
      certificateUrl: certificate.qrCode
    })

  } catch (error) {
    console.error('Resend email error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في إعادة إرسال البريد' },
      { status: 500 }
    )
  }
}