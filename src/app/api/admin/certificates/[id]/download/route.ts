import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/prisma'
import jwt from 'jsonwebtoken'
import { CertificateGenerator } from '@/lib/pdf/generator'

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

export async function GET(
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
        template: true,
        verification: true
      }
    })

    if (!certificate) {
      return NextResponse.json(
        { error: 'الشهادة غير موجودة' },
        { status: 404 }
      )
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

    const pdfBlob = await CertificateGenerator.generateCertificate(certificate.template, certificateData)

    const response = new NextResponse(pdfBlob, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="certificate-${certificate.certificateNumber}.pdf"`,
      },
    })

    return response

  } catch (error) {
    console.error('Download certificate error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ في تحميل الشهادة' },
      { status: 500 }
    )
  }
}