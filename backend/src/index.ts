import app from './app'
import { env } from './config/env'
import { pool } from './config/database'

async function start() {
  // Test DB connection
  try {
    await pool.query('SELECT 1')
    console.log('Database connected')
  } catch (err) {
    console.error('Database connection failed:', err)
    process.exit(1)
  }

  app.listen(env.PORT, () => {
    console.log(`Server running on http://localhost:${env.PORT}`)
    console.log(`Environment: ${env.NODE_ENV}`)
  })
}

start()
