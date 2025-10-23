'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Plus, Settings, Edit, Trash2, Upload, Download, Eye } from 'lucide-react'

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

interface Position {
  x: number
  y: number
}

export default function CertificateTemplates() {
  const [adminName, setAdminName] = useState("");
  const [templates, setTemplates] = useState<Template[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)
  const router = useRouter()

  const [formData, setFormData] = useState({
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

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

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
        setTemplates(data.templates)
      } else if (response.status === 401) {
        router.push('/admin')
      }
    } catch (err) {
      setError('حدث خطأ في جلب القوالب')
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setFormData({ ...formData, backgroundImage: result })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const url = editingTemplate ? `/api/admin/templates/${editingTemplate.id}` : '/api/admin/templates'
      const method = editingTemplate ? 'PUT' : 'POST'

      const payload = {
        ...formData,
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
        setIsDialogOpen(false)
        setFormData({ name: '', backgroundImage: '', fontSize: 24, fontFamily: 'Arial', color: '#000000' })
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

  const handleEdit = (template: Template) => {
    setEditingTemplate(template)
    setFormData({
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
    setIsDialogOpen(true)
  }

  const handleDelete = async (templateId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا القالب؟')) return

    try {
      const response = await fetch(`/api/admin/templates/${templateId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        }
      })

      if (response.ok) {
        setSuccess('تم حذف القالب بنجاح')
        fetchTemplates()
      } else {
        const data = await response.json()
        setError(data.error || 'حدث خطأ في حذف القالب')
      }
    } catch (err) {
      setError('حدث خطأ في الاتصال بالخادم')
    }
  }

  const handleSetActive = async (templateId: string) => {
    try {
      const response = await fetch(`/api/admin/templates/${templateId}/activate`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        }
      })

      if (response.ok) {
        setSuccess('تم تفعيل القالب بنجاح')
        fetchTemplates()
      } else {
        const data = await response.json()
        setError(data.error || 'حدث خطأ في تفعيل القالب')
      }
    } catch (err) {
      setError('حدث خطأ في الاتصال بالخادم')
    }
  }

  const handlePreview = (template: Template) => {
    setSelectedTemplate(template)
    setIsPreviewOpen(true)
  }

  const drawPreview = () => {
    const canvas = canvasRef.current
    if (!canvas || !selectedTemplate) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw background image
    const img = new Image()
    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

      // Set text properties
      ctx.font = `${selectedTemplate.fontSize}px ${selectedTemplate.fontFamily}`
      ctx.fillStyle = selectedTemplate.color
      ctx.textAlign = 'center'

      // Draw text elements
      const positions = {
        name: JSON.parse(selectedTemplate.namePosition),
        id: JSON.parse(selectedTemplate.idPosition),
        eventName: JSON.parse(selectedTemplate.eventNamePosition),
        date: JSON.parse(selectedTemplate.datePosition)
      }

      ctx.fillText('اسم المتدرب', positions.name.x, positions.name.y)
      ctx.fillText('رقم الشهادة: 000001', positions.id.x, positions.id.y)
      ctx.fillText('اسم الفعالية', positions.eventName.x, positions.eventName.y)
      ctx.fillText('التاريخ: 01/01/2024', positions.date.x, positions.date.y)

      // Draw QR code placeholder
      const qrPos = JSON.parse(selectedTemplate.qrPosition)
      ctx.fillStyle = '#000'
      ctx.fillRect(qrPos.x - 25, qrPos.y - 25, 50, 50)
      ctx.fillStyle = '#fff'
      ctx.font = '10px Arial'
      ctx.fillText('QR', qrPos.x, qrPos.y + 3)
    }
    img.src = selectedTemplate.backgroundImage
  }

  useEffect(() => {
    if (selectedTemplate && isPreviewOpen) {
      drawPreview()
    }
  }, [selectedTemplate, isPreviewOpen])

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
                قوالب الشهادات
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
                إجمالي القوالب
              </CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{templates.length}</div>
              <p className="text-xs text-muted-foreground">
                قالب تم إنشاؤه
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">قوالب الشهادات</h2>
            <p className="text-gray-600">تصميم وإدارة قوالب الشهادات</p>
          </div>
        </div>

        {templates.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Settings className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                لا توجد قوالب
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                قم بإضافة قالب شهادة للبدء
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <Card key={template.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    <div className="flex items-center space-x-1">
                      {template.isActive && (
                        <Badge variant="default">نشط</Badge>
                      )}
                      <Badge variant="outline">
                        {template.fontSize}px
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                      {template.backgroundImage ? (
                        <img
                          src={template.backgroundImage}
                          alt={template.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          لا توجد صورة
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>الخط: {template.fontFamily}</span>
                      <span>اللون: 
                        <span 
                          className="inline-block w-4 h-4 rounded ml-1 border"
                          style={{ backgroundColor: template.color }}
                        />
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePreview(template)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(template)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(template.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      {!template.isActive && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSetActive(template.id)}
                        >
                          تفعيل
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Preview Dialog */}
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="sm:max-w-[800px]">
            <DialogHeader>
              <DialogTitle>معاينة القالب</DialogTitle>
              <DialogDescription>
                معاينة كيف سيبدو القالب عند استخدامه
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="border rounded-lg overflow-hidden">
                <canvas
                  ref={canvasRef}
                  width="600"
                  height="400"
                  className="w-full"
                />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}