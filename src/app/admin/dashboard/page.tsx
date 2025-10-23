'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Users, Calendar, FileText, LogOut, Plus, Settings, Upload } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Event {
  id: string
  name: string
  description?: string
  date: string
  type: string
  createdAt: string
  _count?: {
    attendees: number
    certificates: number
  }
}

interface Template {
  id: string
  name: string
  backgroundImage: string
  namePosition: string
  idPosition: string
  eventNamePosition: string
  datePosition: string
  qrPosition: string
  fontSize: number
  fontFamily: string
  color: string
  isActive: boolean
  createdAt: string
}

export default function AdminDashboard() {
  const [adminName, setAdminName] = useState('')
  const router = useRouter()
  const [events, setEvents] = useState<Event[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false)
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null)

  const [eventFormData, setEventFormData] = useState({
    name: '',
    description: '',
    date: '',
    type: 'training'
  })

  const [templateFormData, setTemplateFormData] = useState({
    name: '',
    backgroundImage: '',
    fontSize: 24,
    fontFamily: 'Arial',
    color: '#000000'
  })

  const [positions, setPositions] = useState({
    name: { x: 200, y: 200 },
    id: { x: 200, y: 250 },
    eventName: { x: 200, y: 300 },
    date: { x: 200, y: 350 },
    qr: { x: 500, y: 400 }
  })

  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const token = localStorage.getItem('adminToken')
    const name = localStorage.getItem('adminName')
    
    if (!token) {
      router.push('/admin')
      return
    }
    
    if (name) {
      setAdminName(name)
    }
    fetchEvents()
    fetchTemplates()
  }, [router])

  const fetchTemplates = async () => {
    try {
      const response = await fetch('/api/admin/templates', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setTemplates(data.templates || [])
      } else if (response.status === 401) {
        router.push('/admin')
      }
    } catch (err) {
      setError('حدث خطأ في جلب القوالب')
      setTemplates([])
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        const base64 = result.replace(/^data:image\/w+;base64,/,"")
        setTemplateFormData({ ...templateFormData, backgroundImage: base64 })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleTemplateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const url = editingTemplate ? `/api/admin/templates/${editingTemplate.id}` : '/api/admin/templates'
      const method = editingTemplate ? 'PUT' : 'POST'

      const payload = {
        ...templateFormData,
        namePosition: JSON.stringify(positions.name),
        idPosition: JSON.stringify(positions.id),
        eventNamePosition: JSON.stringify(positions.eventName),
        datePosition: JSON.stringify(positions.date),
        qrPosition: JSON.stringify(positions.qr)
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setSuccess(editingTemplate ? 'تم تحديث القالب بنجاح' : 'تم إضافة القالب بنجاح')
        setIsTemplateDialogOpen(false)
        setTemplateFormData({ name: '', backgroundImage: '', fontSize: 24, fontFamily: 'Arial', color: '#000000' })
        setEditingTemplate(null)
        fetchTemplates()
      } else {
        const data = await response.json()
        setError(data.error || 'حدث خطأ في حفظ القالب')
      }
    } catch (err) {
      setError('حدث خطأ في الاتصال بالخادم')
    } finally {
      setIsLoading(false)
    }
  }

  const handleEditTemplate = (template: Template) => {
    setEditingTemplate(template)
    setTemplateFormData({
      name: template.name,
      backgroundImage: template.backgroundImage,
      fontSize: template.fontSize,
      fontFamily: template.fontFamily,
      color: template.color
    })
    setPositions({
      name: JSON.parse(template.namePosition),
      id: JSON.parse(template.idPosition),
      eventName: JSON.parse(template.eventNamePosition),
      date: JSON.parse(template.datePosition),
      qr: JSON.parse(template.qrPosition)
    })
    setIsTemplateDialogOpen(true)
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
      } else if (response.status === 401) {
        router.push('/admin')
      }
    } catch (err) {
      setError('حدث خطأ في جلب الفعاليات')
    }
  }

  const handleEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const url = editingEvent ? `/api/admin/events/${editingEvent.id}` : '/api/admin/events'
      const method = editingEvent ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        },
        body: JSON.stringify(eventFormData)
      })

      if (response.ok) {
        setSuccess(editingEvent ? 'تم تحديث الفعالية بنجاح' : 'تم إضافة الفعالية بنجاح')
        setIsEventDialogOpen(false)
        setEventFormData({ name: '', description: '', date: '', type: 'training' })
        setEditingEvent(null)
        fetchEvents()
      } else {
        const data = await response.json()
        setError(data.error || 'حدث خطأ في حفظ الفعالية')
      }
    } catch (err) {
      setError('حدث خطأ في الاتصال بالخادم')
    } finally {
      setIsLoading(false)
    }
  }

  const handleEditEvent = (event: Event) => {
    setEditingEvent(event)
    setEventFormData({
      name: event.name,
      description: event.description || '',
      date: new Date(event.date).toISOString().split('T')[0],
      type: event.type
    })
    setIsEventDialogOpen(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminName')
    router.push('/admin')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">
                لوحة تحكم مكتبة الميزاب الرقمية
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                مرحباً، {adminName}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 ml-2" />
                تسجيل الخروج
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
            <TabsTrigger value="events">الفعاليات</TabsTrigger>
            <TabsTrigger value="certificates">الشهادات</TabsTrigger>
            <TabsTrigger value="templates">القوالب</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    إجمالي الفعاليات
                  </CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">0</div>
                  <p className="text-xs text-muted-foreground">
                    فعاليات نشطة
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    إجمالي الحضور
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">0</div>
                  <p className="text-xs text-muted-foreground">
                    مسجلين في الفعاليات
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    الشهادات الصادرة
                  </CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">0</div>
                  <p className="text-xs text-muted-foreground">
                    شهادة تم إصدارها
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>الفعاليات الأخيرة</CardTitle>
                  <CardDescription>
                    آخر الفعاليات التي تم إضافتها
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">لا توجد فعاليات</p>
                        <p className="text-xs text-muted-foreground">
                          قم بإضافة فعالية جديدة للبدء
                        </p>
                      </div>
                      <Badge variant="secondary">جديد</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>الشهادات الأخيرة</CardTitle>
                  <CardDescription>
                    آخر الشهادات التي تم إصدارها
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">لا توجد شهادات</p>
                        <p className="text-xs text-muted-foreground">
                          سيتم عرض الشهادات هنا عند إصدارها
                        </p>
                      </div>
                      <Badge variant="secondary">جديد</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>الإجراءات السريعة</CardTitle>
                  <CardDescription>
                    وصول سريع إلى الوظائف الشائعة
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => router.push('/admin/events')}
                  >
                    <Calendar className="w-4 h-4 ml-2" />
                    إدارة الفعاليات
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => router.push('/admin/certificates')}
                  >
                    <FileText className="w-4 h-4 ml-2" />
                    إدارة الشهادات
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => router.push('/admin/templates')}
                  >
                    <Settings className="w-4 h-4 ml-2" />
                    تصميم القوالب
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>معلومات النظام</CardTitle>
                  <CardDescription>
                    معلومات عن حالة النظام
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">الإصدار</span>
                    <span className="text-sm font-medium">1.0.0</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">حالة قاعدة البيانات</span>
                    <Badge variant="default">متصلة</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">آخر تحديث</span>
                    <span className="text-sm font-medium">الآن</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="events" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>إدارة الفعاليات</CardTitle>
                    <CardDescription>
                      إضافة وإدارة فعاليات التدريب والورش والمحاضرات
                    </CardDescription>
                  </div>
                  <Button onClick={() => setIsEventDialogOpen(true)}>
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة فعالية
                  </Button>

                  <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>
                          {editingEvent ? 'تحديث فعالية' : 'إضافة فعالية جديدة'}
                        </DialogTitle>
                        <DialogDescription>
                          أدخل بيانات الفعالية الجديدة
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleEventSubmit} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">اسم الفعالية</Label>
                          <Input
                            id="name"
                            value={eventFormData.name}
                            onChange={(e) => setEventFormData({ ...eventFormData, name: e.target.value })}
                            required
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="description">الوصف</Label>
                          <Textarea
                            id="description"
                            value={eventFormData.description}
                            onChange={(e) => setEventFormData({ ...eventFormData, description: e.target.value })}
                            rows={3}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="date">التاريخ</Label>
                          <Input
                            id="date"
                            type="date"
                            value={eventFormData.date}
                            onChange={(e) => setEventFormData({ ...eventFormData, date: e.target.value })}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="type">نوع الفعالية</Label>
                          <Select value={eventFormData.type} onValueChange={(value) => setEventFormData({ ...eventFormData, type: value })}>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر نوع الفعالية" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="training">تدريب</SelectItem>
                              <SelectItem value="workshop">ورشة عمل</SelectItem>
                              <SelectItem value="lecture">محاضرة</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <DialogFooter>
                          <Button type="button" variant="outline" onClick={() => setIsEventDialogOpen(false)}>
                            إلغاء
                          </Button>
                          <Button type="submit" disabled={isLoading}>
                            {isLoading ? 'جاري الحفظ...' : (editingEvent ? 'تحديث' : 'إضافة')}
                          </Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">
                    لا توجد فعاليات
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    قم بإضافة فعالية جديدة للبدء
                  </p>

                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="certificates" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>إدارة الشهادات</CardTitle>
                <CardDescription>
                  عرض وإدارة الشهادات الصادرة
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <FileText className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">
                    لا توجد شهادات
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    سيتم عرض الشهادات هنا عند إصدارها
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="templates" className="space-y-6">
  <Card>
    <CardHeader>
      <div className="flex items-center justify-between">
        <div>
          <CardTitle>قوالب الشهادات</CardTitle>
          <CardDescription>
            تصميم وإدارة قوالب الشهادات
          </CardDescription>
        </div>
        <Button onClick={() => setIsTemplateDialogOpen(true)}>
          <Plus className="w-4 h-4 ml-2" />
          إضافة قالب
        </Button>

        <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingTemplate ? 'تحديث قالب' : 'إضافة قالب جديد'}
              </DialogTitle>
              <DialogDescription>
                تصميم قالب شهادة جديد
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleTemplateSubmit} className="space-y-4">
              {/* Your existing form inputs (name, background, font, positions, etc.) */}
              {/* Keep this part as it is */}
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsTemplateDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'جاري الحفظ...' : (editingTemplate ? 'تحديث' : 'إضافة')}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </CardHeader>

    <CardContent>
      {templates.length === 0 ? (
        <div className="text-center py-12">
          <Settings className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            لا توجد قوالب
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            قم بإضافة قالب شهادة للبدء
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template) => (
            <Card key={template.id}>
              {template.backgroundImage && (
                <img
  src={template.backgroundImage.startsWith('data:') ? template.backgroundImage : `data:image/jpeg;base64,${template.backgroundImage}`}
  alt={template.name}
  className="w-full h-32 object-cover rounded"
/>

                // <img
                //   src={template.backgroundImage}
                //   alt={template.name}
                //   className="w-full h-32 object-cover rounded"
                // />
              )}
              <CardHeader>
                <CardTitle>{template.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p>خط: {template.fontFamily}</p>
                <p>حجم الخط: {template.fontSize}</p>
              </CardContent>
              <div className="p-4">
                <Button variant="outline" size="sm" onClick={() => handleEditTemplate(template)}>
                  تعديل
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </CardContent>
  </Card>
</TabsContent>


          {/* <TabsContent value="templates" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>قوالب الشهادات</CardTitle>
                    <CardDescription>
                      تصميم وإدارة قوالب الشهادات
                    </CardDescription>
                  </div>
                  <Button onClick={() => setIsTemplateDialogOpen(true)}>
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة قالب
                  </Button>

                  <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
                    <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>
                          {editingTemplate ? 'تحديث قالب' : 'إضافة قالب جديد'}
                        </DialogTitle>
                        <DialogDescription>
                          تصميم قالب شهادة جديد
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleTemplateSubmit} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">اسم القالب</Label>
                          <Input
                            id="name"
                            value={templateFormData.name}
                            onChange={(e) => setTemplateFormData({ ...templateFormData, name: e.target.value })}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>صورة الخلفية</Label>
                          <div className="flex items-center space-x-2">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              ref={fileInputRef}
                              className="hidden"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => fileInputRef.current?.click()}
                            >
                              <Upload className="w-4 h-4 ml-2" />
                              رفع صورة
                            </Button>
                            {templateFormData.backgroundImage && (
                              <span className="text-sm text-green-600">تم رفع الصورة</span>
                            )}
                          </div>
                          {templateFormData.backgroundImage && (
                            <div className="mt-2">
                              <img
                                src={templateFormData.backgroundImage}
                                alt="Background preview"
                                className="max-w-full h-32 object-cover rounded"
                              />
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="fontSize">حجم الخط</Label>
                            <Input
                              id="fontSize"
                              type="number"
                              value={templateFormData.fontSize}
                              onChange={(e) => setTemplateFormData({ ...templateFormData, fontSize: parseInt(e.target.value) })}
                              min="12"
                              max="72"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="fontFamily">نوع الخط</Label>
                            <Select value={templateFormData.fontFamily} onValueChange={(value) => setTemplateFormData({ ...templateFormData, fontFamily: value })}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Arial">Arial</SelectItem>
                                <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                                <SelectItem value="Courier New">Courier New</SelectItem>
                                <SelectItem value="Georgia">Georgia</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="color">لون الخط</Label>
                          <Input
                            id="color"
                            type="color"
                            value={templateFormData.color}
                            onChange={(e) => setTemplateFormData({ ...templateFormData, color: e.target.value })}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>مواضع النصوص</Label>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <Label className="text-xs">اسم المتدرب</Label>
                              <div className="flex space-x-1">
                                <Input
                                  type="number"
                                  value={positions.name.x}
                                  onChange={(e) => setPositions({ ...positions, name: { ...positions.name, x: parseInt(e.target.value) } })}
                                  placeholder="X"
                                  className="w-20"
                                />
                                <Input
                                  type="number"
                                  value={positions.name.y}
                                  onChange={(e) => setPositions({ ...positions, name: { ...positions.name, y: parseInt(e.target.value) } })}
                                  placeholder="Y"
                                  className="w-20"
                                />
                              </div>
                            </div>
                            <div>
                              <Label className="text-xs">رقم الشهادة</Label>
                              <div className="flex space-x-1">
                                <Input
                                  type="number"
                                  value={positions.id.x}
                                  onChange={(e) => setPositions({ ...positions, id: { ...positions.id, x: parseInt(e.target.value) } })}
                                  placeholder="X"
                                  className="w-20"
                                />
                                <Input
                                  type="number"
                                  value={positions.id.y}
                                  onChange={(e) => setPositions({ ...positions, id: { ...positions.id, y: parseInt(e.target.value) } })}
                                  placeholder="Y"
                                  className="w-20"
                                />
                              </div>
                            </div>
                            <div>
                              <Label className="text-xs">اسم الفعالية</Label>
                              <div className="flex space-x-1">
                                <Input
                                  type="number"
                                  value={positions.eventName.x}
                                  onChange={(e) => setPositions({ ...positions, eventName: { ...positions.eventName, x: parseInt(e.target.value) } })}
                                  placeholder="X"
                                  className="w-20"
                                />
                                <Input
                                  type="number"
                                  value={positions.eventName.y}
                                  onChange={(e) => setPositions({ ...positions, eventName: { ...positions.eventName, y: parseInt(e.target.value) } })}
                                  placeholder="Y"
                                  className="w-20"
                                />
                              </div>
                            </div>
                            <div>
                              <Label className="text-xs">التاريخ</Label>
                              <div className="flex space-x-1">
                                <Input
                                  type="number"
                                  value={positions.date.x}
                                  onChange={(e) => setPositions({ ...positions, date: { ...positions.date, x: parseInt(e.target.value) } })}
                                  placeholder="X"
                                  className="w-20"
                                />
                                <Input
                                  type="number"
                                  value={positions.date.y}
                                  onChange={(e) => setPositions({ ...positions, date: { ...positions.date, y: parseInt(e.target.value) } })}
                                  placeholder="Y"
                                  className="w-20"
                                />
                              </div>
                            </div>
                            <div>
                              <Label className="text-xs">QR Code</Label>
                              <div className="flex space-x-1">
                                <Input
                                  type="number"
                                  value={positions.qr.x}
                                  onChange={(e) => setPositions({ ...positions, qr: { ...positions.qr, x: parseInt(e.target.value) } })}
                                  placeholder="X"
                                  className="w-20"
                                />
                                <Input
                                  type="number"
                                  value={positions.qr.y}
                                  onChange={(e) => setPositions({ ...positions, qr: { ...positions.qr, y: parseInt(e.target.value) } })}
                                  placeholder="Y"
                                  className="w-20"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        <DialogFooter>
                          <Button type="button" variant="outline" onClick={() => setIsTemplateDialogOpen(false)}>
                            إلغاء
                          </Button>
                          <Button type="submit" disabled={isLoading}>
                            {isLoading ? 'جاري الحفظ...' : (editingTemplate ? 'تحديث' : 'إضافة')}
                          </Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Settings className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">
                    لا توجد قوالب
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    قم بإضافة قالب شهادة للبدء
                  </p>

                </div>
              </CardContent>
            </Card>
          </TabsContent> */}
        </Tabs>
      </main>
    </div>
  )
}