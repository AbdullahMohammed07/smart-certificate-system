import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const verificationCode = params.code

    // Find verification record
    const verification = await db.certificateVerification.findUnique({
      where: { verificationCode },
      include: {
        certificate: {
          include: {
            event: true
          }
        }
      }
    })

    if (!verification) {
      return NextResponse.json(
        { error: 'رمز التحقق غير موجود' },
        { status: 404 }
      )
    }

    if (!verification.isValid) {
      return NextResponse.json(
        { error: 'الشهادة غير صالحة' },
        { status: 400 }
      )
    }

    // Update verification record
    await db.certificateVerification.update({
      where: { id: verification.id },
      data: {
        verifiedAt: new Date(),
        ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown'
      }
    })

    return NextResponse.json({
      message: 'تم التحقق من الشهادة بنجاح',
      certificate: verification.certificate
    })

  } catch (error) {
    console.error('Verification error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في التحقق من الشهادة' },
      { status: 500 }
    )
  }
}