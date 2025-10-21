'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Download, CheckCircle } from 'lucide-react'

export default function Home() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [isVerified, setIsVerified] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleVerify = async () => {
    if (!fullName || !email) {
      setError('يرجى ملء جميع الحقول المطلوبة')
      return
    }

    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch('/api/certificate/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fullName, email }),
      })

      const data = await response.json()

      if (response.ok) {
        setIsVerified(true)
        setSuccess('تم التحقق من البريد الإلكتروني بنجاح')
      } else {
        setError(data.error || 'فشل التحقق من البريد الإلكتروني')
      }
    } catch (err) {
      setError('حدث خطأ في الاتصال بالخادم')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownload = async () => {
    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/certificate/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fullName, email }),
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `certificate-${fullName.replace(/\s+/g, '-')}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        setSuccess('تم تحميل الشهادة بنجاح')
      } else {
        const data = await response.json()
        setError(data.error || 'فشل تحميل الشهادة')
      }
    } catch (err) {
      setError('حدث خطأ في تحميل الشهادة')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="mx-auto w-24 h-24 mb-4">
            <img
              src="/logo.svg"
              alt="مكتبة الميزاب الرقمية"
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            مكتبة الميزاب الرقمية
          </h1>
          <p className="text-lg text-gray-600">
            نظام استخراج شهادات الحضور والاعتماد
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl text-center">
              استخراج شهادة الحضور
            </CardTitle>
            <CardDescription className="text-center">
              أدخل بياناتك لاستخراج شهادة حضور الفعالية
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            {success && (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-700">
                  {success}
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="fullName">الاسم الكامل</Label>
              <Input
                id="fullName"
                type="text"
                placeholder="أدخل اسمك الكامل"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={isVerified}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input
                id="email"
                type="email"
                placeholder="أدخل بريدك الإلكتروني"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isVerified}
              />
            </div>

            {!isVerified ? (
              <Button
                onClick={handleVerify}
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                    جاري التحقق...
                  </>
                ) : (
                  'تحقق'
                )}
              </Button>
            ) : (
              <Button
                onClick={handleDownload}
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                    جاري التحميل...
                  </>
                ) : (
                  <>
                    <Download className="ml-2 h-4 w-4" />
                    تحميل الشهادة
                  </>
                )}
              </Button>
            )}
          </CardContent>
        </Card>

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>للحصول على المساعدة، يرجى التواصل مع إدارة مكتبة الميزاب الرقمية</p>
        </div>
      </div>
    </div>
  )
}