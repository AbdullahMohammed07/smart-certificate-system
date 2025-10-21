'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { CheckCircle, XCircle, Calendar, User, FileText, Shield, Home } from 'lucide-react'
import { format } from 'date-fns'
import { ar } from 'date-fns/locale'

interface CertificateData {
  id: string
  certificateNumber: string
  attendeeName: string
  attendeeEmail: string
  qrCode: string
  isIssued: boolean
  issuedAt?: string
  event: {
    name: string
    date: string
    type: string
  }
  verification?: {
    verificationCode: string
    isValid: boolean
    verifiedAt?: string
  }
}

export default function VerifyCertificate() {
  const params = useParams()
  const router = useRouter()
  const [certificate, setCertificate] = useState<CertificateData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [verificationCode, setVerificationCode] = useState('')

  useEffect(() => {
    const code = params.code as string
    if (code) {
      setVerificationCode(code)
      fetchCertificate(code)
    }
  }, [params.code])

  const fetchCertificate = async (code: string) => {
    try {
      const response = await fetch(`/api/verify/${code}`)
      
      if (response.ok) {
        const data = await response.json()
        setCertificate(data.certificate)
      } else {
        const data = await response.json()
        setError(data.error || 'الشهادة غير موجودة أو غير صالحة')
      }
    } catch (err) {
      setError('حدث خطأ في التحقق من الشهادة')
    } finally {
      setIsLoading(false)
    }
  }

  const getEventTypeLabel = (type: string) => {
    switch (type) {
      case 'training': return 'تدريب'
      case 'workshop': return 'ورشة عمل'
      case 'lecture': return 'محاضرة'
      default: return type
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري التحقق من الشهادة...</p>
        </div>
      </div>
    )
  }

  if (error || !certificate) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <XCircle className="w-6 h-6 text-red-600" />
            </div>
            <CardTitle className="text-red-600">شهادة غير صالحة</CardTitle>
            <CardDescription>
              {error || 'الشهادة المطلوبة غير موجودة أو غير صالحة'}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={() => router.push('/')} className="w-full">
              <Home className="w-4 h-4 ml-2" />
              العودة للصفحة الرئيسية
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            شهادة معتمدة
          </h1>
          <p className="text-lg text-gray-600">
            تم التحقق من صحة هذه الشهادة بنجاح
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Certificate Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="w-5 h-5 ml-2" />
                تفاصيل الشهادة
              </CardTitle>
              <CardDescription>
                معلومات الشهادة والشهادة الصادرة
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">رقم الشهادة</label>
                  <p className="text-lg font-semibold">{certificate.certificateNumber}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">الحالة</label>
                  <Badge variant={certificate.isIssued ? "default" : "secondary"}>
                    {certificate.isIssued ? "صادرة" : "غير صادرة"}
                  </Badge>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">اسم المتدرب</label>
                <div className="flex items-center mt-1">
                  <User className="w-4 h-4 ml-2 text-gray-400" />
                  <p className="text-lg">{certificate.attendeeName}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">البريد الإلكتروني</label>
                <p className="text-lg">{certificate.attendeeEmail}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">الفعالية</label>
                <div className="mt-1">
                  <p className="text-lg font-medium">{certificate.event.name}</p>
                  <div className="flex items-center text-sm text-gray-600 mt-1">
                    <Badge variant="outline" className="mr-2">
                      {getEventTypeLabel(certificate.event.type)}
                    </Badge>
                    <span className="flex items-center">
                      <Calendar className="w-4 h-4 ml-1" />
                      {format(new Date(certificate.event.date), 'dd/MM/yyyy', { locale: ar })}
                    </span>
                  </div>
                </div>
              </div>

              {certificate.issuedAt && (
                <div>
                  <label className="text-sm font-medium text-gray-500">تاريخ الإصدار</label>
                  <p className="text-lg">
                    {format(new Date(certificate.issuedAt), 'dd/MM/yyyy', { locale: ar })}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Verification Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 ml-2" />
                معلومات التحقق
              </CardTitle>
              <CardDescription>
                تفاصيل عملية التحقق من الشهادة
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">رمز التحقق</label>
                <p className="text-lg font-mono bg-gray-100 p-2 rounded">
                  {verificationCode}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">حالة الشهادة</label>
                <div className="flex items-center mt-1">
                  <CheckCircle className="w-5 h-5 text-green-600 ml-2" />
                  <span className="text-green-600 font-medium">شهادة صالحة</span>
                </div>
              </div>

              {certificate.verification?.verifiedAt && (
                <div>
                  <label className="text-sm font-medium text-gray-500">آخر عملية تحقق</label>
                  <p className="text-lg">
                    {format(new Date(certificate.verification.verifiedAt), 'dd/MM/yyyy HH:mm', { locale: ar })}
                  </p>
                </div>
              )}

              <div className="pt-4 border-t">
                <p className="text-sm text-gray-600 mb-4">
                  هذه الشهادة صادرة عن مكتبة الميزاب الرقمية وتم التحقق من صحتها عبر النظام.
                  يمكنك مشاركة رابط التحقق هذا لتأكيد صحة الشهادة.
                </p>
                
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm font-medium text-blue-900 mb-2">
                    رابط التحقق من الشهادة:
                  </p>
                  <p className="text-sm text-blue-700 break-all">
                    {window.location.origin}/verify/{verificationCode}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 text-center">
          <Button onClick={() => router.push('/')} variant="outline">
            <Home className="w-4 h-4 ml-2" />
            العودة للصفحة الرئيسية
          </Button>
        </div>
      </div>
    </div>
  )
}