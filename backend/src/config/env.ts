import * as dotenv from 'dotenv'
dotenv.config()

function required(name: string): string {
  const val = process.env[name]
  if (!val) throw new Error(`Missing required env var: ${name}`)
  return val
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  PORT: parseInt(process.env.PORT ?? '4000'),
  DATABASE_URL: required('DATABASE_URL'),
  JWT_SECRET: required('JWT_SECRET'),
  JWT_REFRESH_SECRET: required('JWT_REFRESH_SECRET'),
  SMTP_HOST: process.env.SMTP_HOST ?? 'smtp.ethereal.email',
  SMTP_PORT: parseInt(process.env.SMTP_PORT ?? '587'),
  SMTP_USER: process.env.SMTP_USER ?? '',
  SMTP_PASS: process.env.SMTP_PASS ?? '',
  EMAIL_FROM: process.env.EMAIL_FROM ?? 'noreply@partyplanner.app',
  FRONTEND_URL: process.env.FRONTEND_URL ?? 'http://localhost:3000',
}
