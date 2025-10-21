import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { fullName, email } = await request.json()

    if (!fullName || !email) {
      return NextResponse.json(
        { error: 'الاسم الكامل والبريد الإلكتروني مطلوبان' },
        { status: 400 }
      )
    }

    // Check if attendee exists in any event
    const attendee = await db.attendee.findFirst({
      where: {
        email: email,
        name: {
          contains: fullName,
          mode: 'insensitive'
        }
      },
      include: {
        event: true
      }
    })

    if (!attendee) {
      return NextResponse.json(
        { error: 'البريد الإلكتروني أو الاسم غير مسجل في أي فعالية' },
        { status: 404 }
      )
    }

    // Check if certificate already exists
    const existingCertificate = await db.certificate.findFirst({
      where: {
        attendeeEmail: email,
        attendeeName: fullName,
        eventId: attendee.eventId
      }
    })

    if (existingCertificate) {
      return NextResponse.json({
        message: 'تم العثور على شهادة سابقة',
        certificateId: existingCertificate.id,
        eventName: attendee.event.name
      })
    }

    return NextResponse.json({
      message: 'تم التحقق بنجاح',
      attendeeId: attendee.id,
      eventName: attendee.event.name,
      eventDate: attendee.event.date
    })

  } catch (error) {
    console.error('Verification error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في التحقق من البيانات' },
      { status: 500 }
    )
  }
}