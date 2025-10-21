interface EmailData {
  to: string
  subject: string
  html: string
  text?: string
}

export class EmailService {
  private static instance: EmailService

  static getInstance(): EmailService {
    if (!EmailService.instance) {
      EmailService.instance = new EmailService()
    }
    return EmailService.instance
  }

  async sendCertificateEmail(data: {
    to: string
    attendeeName: string
    eventName: string
    certificateNumber: string
    downloadUrl: string
    verificationUrl: string
  }): Promise<boolean> {
    try {
      const subject = 'شهادة حضورك من مكتبة الميزاب الرقمية'
      
      const html = `
        <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #1f2937; margin: 0;">مكتبة الميزاب الرقمية</h1>
            <p style="color: #6b7280; margin: 10px 0 0 0;">نظام إدارة الشهادات</p>
          </div>
          
          <div style="background: #f9fafb; padding: 30px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="color: #1f2937; margin: 0 0 20px 0;">تهانينا! 🎉</h2>
            <p style="color: #374151; margin: 0 0 15px 0; line-height: 1.6;">
              عزيزي/عزيزتي <strong>${data.attendeeName}</strong>،
            </p>
            <p style="color: #374151; margin: 0 0 15px 0; line-height: 1.6;">
              يسعدنا أن نعلمك أنه تم إصدار شهادة حضورك بنجاح للفعالية:
            </p>
            <div style="background: white; padding: 20px; border-radius: 6px; margin: 20px 0;">
              <h3 style="color: #1f2937; margin: 0 0 10px 0;">${data.eventName}</h3>
              <p style="color: #6b7280; margin: 0; font-size: 14px;">
                رقم الشهادة: <strong>${data.certificateNumber}</strong>
              </p>
            </div>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.downloadUrl}" 
               style="background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 0 10px 10px 0;">
              تحميل الشهادة
            </a>
            <a href="${data.verificationUrl}" 
               style="background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 0 0 10px 0;">
              التحقق من الشهادة
            </a>
          </div>
          
          <div style="background: #fef3c7; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <p style="color: #92400e; margin: 0; font-size: 14px;">
              <strong>ملاحظة:</strong> يمكنك استخدام رابط التحقق للتحقق من صحة شهادتك في أي وقت.
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; margin: 0; font-size: 12px;">
              هذا البريد تم إرساله تلقائياً من نظام مكتبة الميزاب الرقمية.
            </p>
            <p style="color: #6b7280; margin: 5px 0 0 0; font-size: 12px;">
              إذا لم تكن أنت من طلب هذه الشهادة، يرجى التواصل معنا.
            </p>
          </div>
        </div>
      `

      const text = `
        مكتبة الميزاب الرقمية - نظام إدارة الشهادات
        
        تهانينا! 🎉
        
        عزيزي/عزيزتي ${data.attendeeName}،
        
        يسعدنا أن نعلمك أنه تم إصدار شهادة حضورك بنجاح للفعالية:
        
        ${data.eventName}
        رقم الشهادة: ${data.certificateNumber}
        
        تحميل الشهادة: ${data.downloadUrl}
        التحقق من الشهادة: ${data.verificationUrl}
        
        ملاحظة: يمكنك استخدام رابط التحقق للتحقق من صحة شهادتك في أي وقت.
        
        هذا البريد تم إرساله تلقائياً من نظام مكتبة الميزاب الرقمية.
        إذا لم تكن أنت من طلب هذه الشهادة، يرجى التواصل معنا.
      `

      // In a real implementation, you would use a service like SendGrid, Mailgun, etc.
      // For now, we'll just log the email
      console.log('Email would be sent:', {
        to: data.to,
        subject,
        html,
        text
      })

      return true
    } catch (error) {
      console.error('Error sending certificate email:', error)
      return false
    }
  }

  async sendAdminNotification(data: {
    adminEmail: string
    eventName: string
    attendeeName: string
    action: string
  }): Promise<boolean> {
    try {
      const subject = `إشعار من نظام الشهادات: ${data.action}`
      
      const html = `
        <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #1f2937; margin: 0;">مكتبة الميزاب الرقمية</h1>
            <p style="color: #6b7280; margin: 10px 0 0 0;">نظام إدارة الشهادات</p>
          </div>
          
          <div style="background: #f9fafb; padding: 30px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="color: #1f2937; margin: 0 0 20px 0;">إشعار جديد</h2>
            <p style="color: #374151; margin: 0 0 15px 0; line-height: 1.6;">
              تم ${data.action} شهادة جديدة:
            </p>
            <div style="background: white; padding: 20px; border-radius: 6px; margin: 20px 0;">
              <p style="color: #374151; margin: 0 0 10px 0;">
                <strong>الفعالية:</strong> ${data.eventName}
              </p>
              <p style="color: #374151; margin: 0 0 10px 0;">
                <strong>المتدرب:</strong> ${data.attendeeName}
              </p>
              <p style="color: #374151; margin: 0;">
                <strong>الإجراء:</strong> ${data.action}
              </p>
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; margin: 0; font-size: 12px;">
              هذا البريد تم إرساله تلقائياً من نظام مكتبة الميزاب الرقمية.
            </p>
          </div>
        </div>
      `

      // Log the admin notification
      console.log('Admin notification would be sent:', {
        to: data.adminEmail,
        subject,
        html
      })

      return true
    } catch (error) {
      console.error('Error sending admin notification:', error)
      return false
    }
  }
}

export const emailService = EmailService.getInstance()