import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { CertificateGenerator } from '@/lib/pdf/generator'
import { emailService } from '@/lib/email/service'

export async function POST(request: NextRequest) {
  try {
    const { fullName, email } = await request.json()

    if (!fullName || !email) {
      return NextResponse.json(
        { error: 'الاسم الكامل والبريد الإلكتروني مطلوبان' },
        { status: 400 }
      )
    }

    // Find attendee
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

    // Get active template
    const template = await db.certificateTemplate.findFirst({
      where: {
        isActive: true
      }
    })

    if (!template) {
      return NextResponse.json(
        { error: 'لم يتم العثور على قالب شهادة نشط' },
        { status: 404 }
      )
    }

    // Check if certificate already exists
    let certificate = await db.certificate.findFirst({
      where: {
        attendeeEmail: email,
        attendeeName: fullName,
        eventId: attendee.eventId
      }
    })

    // Create new certificate if it doesn't exist
    if (!certificate) {
      // Generate unique certificate number
      const lastCertificate = await db.certificate.findFirst({
        orderBy: {
          certificateNumber: 'desc'
        }
      })

      const nextNumber = lastCertificate 
        ? parseInt(lastCertificate.certificateNumber) + 1 
        : 1
      const certificateNumber = nextNumber.toString().padStart(6, '0')

      // Generate verification code
      const verificationCode = Math.random().toString(36).substring(2, 15)

      certificate = await db.certificate.create({
        data: {
          certificateNumber,
          attendeeName: fullName,
          attendeeEmail: email,
          eventId: attendee.eventId,
          templateId: template.id,
          qrCode: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/verify/${verificationCode}`,
          isIssued: true,
          issuedAt: new Date(),
          verification: {
            create: {
              verificationCode,
              isValid: true
            }
          }
        },
        include: {
          event: true,
          template: true,
          verification: true
        }
      })

      // Send email notification
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
      await emailService.sendCertificateEmail({
        to: email,
        attendeeName: fullName,
        eventName: attendee.event.name,
        certificateNumber: certificate.certificateNumber,
        downloadUrl: `${baseUrl}/api/certificate/download`,
        verificationUrl: certificate.qrCode
      })

      // Send admin notification
      const admin = await db.admin.findFirst()
      if (admin) {
        await emailService.sendAdminNotification({
          adminEmail: admin.email,
          eventName: attendee.event.name,
          attendeeName: fullName,
          action: 'إصدار شهادة جديدة'
        })
      }
    }

    // Generate PDF certificate
    const certificateData = {
      attendeeName: certificate.attendeeName,
      certificateNumber: certificate.certificateNumber,
      eventName: certificate.event.name,
      eventDate: new Date(certificate.event.date).toLocaleDateString('ar-SA'),
      issuedDate: certificate.issuedAt ? new Date(certificate.issuedAt).toLocaleDateString('ar-SA') : new Date().toLocaleDateString('ar-SA'),
      verificationCode: certificate.verification?.verificationCode || '',
      verificationUrl: certificate.qrCode
    }

    const pdfBlob = await CertificateGenerator.generateCertificate(template, certificateData)

    const response = new NextResponse(pdfBlob, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="certificate-${certificate.certificateNumber}.pdf"`,
      },
    })

    return response

  } catch (error) {
    console.error('Download error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في تحميل الشهادة' },
      { status: 500 }
    )
  }
}