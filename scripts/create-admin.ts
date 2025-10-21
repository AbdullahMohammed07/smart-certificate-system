import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function createDefaultAdmin() {
  try {
    const hashedPassword = await bcrypt.hash('admin123', 12)
    
    const admin = await prisma.admin.create({
      data: {
        email: 'admin@mizab-library.com',
        password: hashedPassword,
        name: 'مدير النظام'
      }
    })

    console.log('Default admin created:', {
      id: admin.id,
      email: admin.email,
      name: admin.name
    })
  } catch (error) {
    console.error('Error creating default admin:', error)
  } finally {
    await prisma.$disconnect()
  }
}

createDefaultAdmin()