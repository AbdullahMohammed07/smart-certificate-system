import prisma from '@/lib/prisma'      // adjust the path if needed
import bcrypt from 'bcryptjs'

async function main() {
  const email = 'admin@mizab-library.com'   // your admin email
  const password = 'admin123'               // your admin password
  const name = 'Super Admin'                // admin name

  // Hash the password
  const hashedPassword = await bcrypt.hash(password, 10)

  // Create admin in DB
  const admin = await prisma.admin.create({
    data: {
      email,
      password: hashedPassword,
      name,
      role: 'ADMIN'
    }
  })

  console.log('Admin created:', admin)
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect()
  })
