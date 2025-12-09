import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import cardRoutes from './routes/cardRoutes.js'
import pixRoutes from './routes/pixRoutes.js'
import pdfRoutes from './routes/pdfRoutes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ limit: '50mb', extended: true }))

app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/cards', cardRoutes)
app.use('/api/pix', pixRoutes)
app.use('/api/pdf', pdfRoutes)

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`)
})
