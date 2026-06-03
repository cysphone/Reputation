import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import { config } from 'dotenv'

// Forcibly inject env vars into process.env before initialization
config({ path: '.env.local' })
config({ path: '.env' })

const prismaClientSingleton = () => {
  const connectionString = process.env['DATABASE_URL']
  
  if (!connectionString) {
    throw new Error('DATABASE_URL is not defined in the environment')
  }

  const pool = new Pool({ connectionString })
  const adapter = new PrismaPg(pool)
  return new PrismaClient({ adapter })
}

declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>
}

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma
