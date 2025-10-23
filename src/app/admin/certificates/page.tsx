"use client";

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FileText, Search, Download, Mail, Eye, Calendar, User } from 'lucide-react'
import { format } from 'date-fns'
import { ar } from 'date-fns/locale'

interface Certificate {
  id: string
  certificateNumber: string
  attendeeName: string
  attendeeEmail: string
  eventId: string
  templateId: string
  qrCode: string
  pdfPath?: string
  isIssued: boolean
  issuedAt?: string
  event: {
    id: string
    name: string
    date: string
    type: string
  }
  template: {
    id: string
    name: string
  }
  verification?: {
    id: string
    verificationCode: string
    isValid: boolean
    verifiedAt?: string
  }
}

export default function CertificatesManagement() {
  const [adminName, setAdminName] = useState("");
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [filteredCertificates, setFilteredCertificates] = useState<Certificate[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterEvent, setFilterEvent] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [events, setEvents] = useState<any[]>([])
  const router = useRouter()

  useEffect(() => {
    const name = localStorage.getItem('adminName');
    if (name) {
      setAdminName(name);
    }
   
    const token = localStorage.getItem('adminToken')
    if (!token) {
      router.push('/admin')
      return
    }
    fetchCertificates()
    fetchEvents()
  }, [router])

  useEffect(() => {
    filterCertificates()
  }, [certificates, searchTerm, filterEvent, filterStatus])

  const fetchCertificates = async () => {
    try {
      const response = await fetch('/api/admin/certificates', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setCertificates(data.certificates)
      } else if (response.status === 401) {
        router.push('/admin')
      }
    } catch (err) {
      setError('حدث خطأ في جلب الشهادات')
    }
  }

  const fetchEvents = async () => {
    try {
      const response = await fetch('/api/admin/events', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setEvents(data.events)
      }
    } catch (err) {
      console.error('Error fetching events:', err)
    }
  }

  const filterCertificates = () => {
    let filtered = certificates

    if (searchTerm) {
      filtered = filtered.filter(cert => 
        cert.attendeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cert.attendeeEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cert.certificateNumber.includes(searchTerm)
      )
    }

    if (filterEvent && filterEvent !== 'all') {
      filtered = filtered.filter(cert => cert.eventId === filterEvent)
    }

    if (filterStatus && filterStatus !== 'all') {
      filtered = filtered.filter(cert => 
        filterStatus === 'issued' ? cert.isIssued : !cert.isIssued
      )
    }

    setFilteredCertificates(filtered)
  }

  const handleDownload = async (certificateId: string) => {
    try {
      const response = await fetch(`/api/admin/certificates/${certificateId}/download`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        }
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `certificate-${certificateId}.pdf`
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
    }
  }

  const handleResendEmail = async (certificateId: string) => {
    try {
      const response = await fetch(`/api/admin/certificates/${certificateId}/resend`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        }
      })

      if (response.ok) {
        setSuccess('تم إعادة إرسال البريد الإلكتروني بنجاح')
      } else {
        const data = await response.json()
        setError(data.error || 'فشل إعادة إرسال البريد')
      }
    } catch (err) {
      setError('حدث خطأ في إعادة إرسال البريد')
    }
  }

  const handleViewCertificate = (certificate: Certificate) => {
    // Open verification link in new tab
    if (certificate.qrCode) {
      window.open(certificate.qrCode, '_blank')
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Button
                variant="ghost"
                onClick={() => router.push('/admin/dashboard')}
                className="mr-4"
              >
                ←
              </Button>
              <h1 className="text-xl font-semibold text-gray-900">
                إدارة الشهادات
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                مرحباً، {adminName}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {error && (
          <Alert className="mb-6" variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-6 border-green-200 bg-green-50">
            <AlertDescription className="text-green-700">{success}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                إجمالي الشهادات
              </CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{certificates.length}</div>
              <p className="text-xs text-muted-foreground">
                شهادة تم إنشاؤها
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">الشهادات الصادرة</h2>
            <p className="text-gray-600">عرض وإدارة الشهادات الصادرة للمتدربين</p>
          </div>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">البحث والتصفية</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="search">بحث</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    id="search"
                    placeholder="ابحث بالاسم أو البريد أو رقم الشهادة"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="event">الفعالية</Label>
                <Select value={filterEvent} onValueChange={setFilterEvent}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الفعالية" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">الكل</SelectItem>
                    {events.map((event) => (
                      <SelectItem key={event.id} value={event.id}>
                        {event.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">الحالة</Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الحالة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">الكل</SelectItem>
                    <SelectItem value="issued">صادرة</SelectItem>
                    <SelectItem value="not-issued">غير صادرة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Certificates Table */}
        <Card>
          <CardHeader>
            <CardTitle>قائمة الشهادات</CardTitle>
            <CardDescription>
              {filteredCertificates.length} شهادة
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredCertificates.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">
                  لا توجد شهادات
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {certificates.length === 0 
                    ? 'سيتم عرض الشهادات هنا عند إصدارها' 
                    : 'لا توجد شهادات تطابق معايير البحث'
                  }
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم الشهادة</TableHead>
                    <TableHead>اسم المتدرب</TableHead>
                    <TableHead>البريد الإلكتروني</TableHead>
                    <TableHead>الفعالية</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>تاريخ الإصدار</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCertificates.map((certificate) => (
                    <TableRow key={certificate.id}>
                      <TableCell className="font-medium">
                        {certificate.certificateNumber}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <User className="w-4 h-4 ml-2 text-gray-400" />
                          {certificate.attendeeName}
                        </div>
                      </TableCell>
                      <TableCell>{certificate.attendeeEmail}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{certificate.event.name}</div>
                          <div className="text-sm text-gray-500">
                            {getEventTypeLabel(certificate.event.type)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={certificate.isIssued ? "default" : "secondary"}>
                          {certificate.isIssued ? "صادرة" : "غير صادرة"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {certificate.issuedAt ? (
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 ml-1 text-gray-400" />
                            {format(new Date(certificate.issuedAt), 'dd/MM/yyyy', { locale: ar })}
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewCertificate(certificate)}
                            title="عرض الشهادة"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownload(certificate.id)}
                            title="تحميل الشهادة"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleResendEmail(certificate.id)}
                            title="إعادة إرسال البريد"
                          >
                            <Mail className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}