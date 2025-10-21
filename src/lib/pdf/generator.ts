import jsPDF from 'jspdf'
import QRCode from 'qrcode'

interface Position {
  x: number
  y: number
}

interface CertificateData {
  attendeeName: string
  certificateNumber: string
  eventName: string
  eventDate: string
  issuedDate: string
  verificationCode: string
  verificationUrl: string
}

interface Template {
  backgroundImage: string
  namePosition: string
  idPosition: string
  eventNamePosition: string
  datePosition: string
  qrPosition: string
  fontSize: number
  fontFamily: string
  color: string
}

export class CertificateGenerator {
  private template: Template
  private data: CertificateData

  constructor(template: Template, data: CertificateData) {
    this.template = template
    this.data = data
  }

  private parsePosition(positionStr: string): Position {
    try {
      return JSON.parse(positionStr)
    } catch (error) {
      console.error('Error parsing position:', error)
      return { x: 0, y: 0 }
    }
  }

  private async generateQRCode(): Promise<string> {
    try {
      return await QRCode.toDataURL(this.data.verificationUrl, {
        width: 100,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      })
    } catch (error) {
      console.error('Error generating QR code:', error)
      return ''
    }
  }

  async generatePDF(): Promise<Blob> {
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    })

    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()

    // Add background image if available
    if (this.template.backgroundImage) {
      try {
        pdf.addImage(this.template.backgroundImage, 'JPEG', 0, 0, pageWidth, pageHeight)
      } catch (error) {
        console.error('Error adding background image:', error)
        // Fallback to white background
        pdf.setFillColor(255, 255, 255)
        pdf.rect(0, 0, pageWidth, pageHeight, 'F')
      }
    } else {
      // White background
      pdf.setFillColor(255, 255, 255)
      pdf.rect(0, 0, pageWidth, pageHeight, 'F')
    }

    // Set text properties
    pdf.setFontSize(this.template.fontSize)
    pdf.setTextColor(this.template.color)

    // Parse positions
    const namePos = this.parsePosition(this.template.namePosition)
    const idPos = this.parsePosition(this.template.idPosition)
    const eventNamePos = this.parsePosition(this.template.eventNamePosition)
    const datePos = this.parsePosition(this.template.datePosition)
    const qrPos = this.parsePosition(this.template.qrPosition)

    // Add text elements
    pdf.text(this.data.attendeeName, namePos.x, namePos.y)
    pdf.text(`رقم الشهادة: ${this.data.certificateNumber}`, idPos.x, idPos.y)
    pdf.text(this.data.eventName, eventNamePos.x, eventNamePos.y)
    pdf.text(`التاريخ: ${this.data.eventDate}`, datePos.x, datePos.y)

    // Add QR code
    try {
      const qrCodeDataUrl = await this.generateQRCode()
      if (qrCodeDataUrl) {
        pdf.addImage(qrCodeDataUrl, 'PNG', qrPos.x - 15, qrPos.y - 15, 30, 30)
      }
    } catch (error) {
      console.error('Error adding QR code to PDF:', error)
    }

    // Add border
    pdf.setDrawColor(0, 0, 0)
    pdf.setLineWidth(0.5)
    pdf.rect(5, 5, pageWidth - 10, pageHeight - 10)

    return new Blob([pdf.output('blob')], { type: 'application/pdf' })
  }

  static async generateCertificate(
    template: Template,
    data: CertificateData
  ): Promise<Blob> {
    const generator = new CertificateGenerator(template, data)
    return await generator.generatePDF()
  }
}