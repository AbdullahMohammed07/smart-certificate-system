'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Users, Calendar, FileText, LogOut, Plus, Settings } from 'lucide-react'

export default function AdminDashboard() {
  const [adminName, setAdminName] = useState('')
  const router = useRouter()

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
  }, [router])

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
                  <Button>
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة فعالية
                  </Button>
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
                  <div className="mt-6">
                    <Button>
                      <Plus className="w-4 h-4 ml-2" />
                      إضافة فعالية
                    </Button>
                  </div>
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
                  <Button>
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة قالب
                  </Button>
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
                  <div className="mt-6">
                    <Button>
                      <Plus className="w-4 h-4 ml-2" />
                      إضافة قالب
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}