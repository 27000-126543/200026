import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

function uploadPlugin() {
  return {
    name: 'upload-plugin',
    configureServer(server) {
      server.middlewares.use('/api/upload', (req, res, next) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end('Method Not Allowed')
          return
        }

        const chunks = []
        req.on('data', chunk => chunks.push(chunk))
        req.on('end', () => {
          const buffer = Buffer.concat(chunks)

          const boundary = req.headers['content-type']?.split('boundary=')[1]
          if (!boundary) {
            res.statusCode = 400
            res.end('No boundary')
            return
          }

          const boundaryBuffer = Buffer.from(`--${boundary}`)
          const parts = []
          let start = 0

          while (start < buffer.length) {
            const boundaryIndex = buffer.indexOf(boundaryBuffer, start)
            if (boundaryIndex === -1) break

            if (start > 0) {
              parts.push(buffer.slice(start, boundaryIndex - 2))
            }

            start = boundaryIndex + boundaryBuffer.length + 2
          }

          for (const part of parts) {
            const headerEnd = part.indexOf('\r\n\r\n')
            if (headerEnd === -1) continue

            const header = part.slice(0, headerEnd).toString()
            const filenameMatch = header.match(/filename="(.+?)"/)
            if (!filenameMatch) continue

            const filename = filenameMatch[1]
            const fileData = part.slice(headerEnd + 4)

            const ext = path.extname(filename)
            const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`
            const uploadDir = path.resolve(process.cwd(), 'public/uploads')

            if (!fs.existsSync(uploadDir)) {
              fs.mkdirSync(uploadDir, { recursive: true })
            }

            const filePath = path.join(uploadDir, uniqueName)
            fs.writeFileSync(filePath, fileData)

            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ url: `/uploads/${uniqueName}`, filename: uniqueName }))
            return
          }

          res.statusCode = 400
          res.end('No file found in upload')
        })
      })
    }
  }
}

export default defineConfig({
  plugins: [react(), uploadPlugin()],
  server: {
    port: 3000,
    open: true
  }
})
