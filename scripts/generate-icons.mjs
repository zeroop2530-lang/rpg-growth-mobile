import zlib from 'node:zlib'
import fs from 'node:fs'

function createPNG(width, height, pixelFn) {
  const channels = 4
  const rawData = Buffer.alloc(width * height * channels)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels
      const [r, g, b, a] = pixelFn(x, y, width, height)
      rawData[idx] = r
      rawData[idx + 1] = g
      rawData[idx + 2] = b
      rawData[idx + 3] = a
    }
  }

  const deflated = zlib.deflateSync(encodeScanlines(rawData, width, height))
  return buildPNG(width, height, deflated)
}

function encodeScanlines(rawData, width, height) {
  const channels = 4
  const lineSize = width * channels + 1
  const result = Buffer.alloc(height * lineSize)
  for (let y = 0; y < height; y++) {
    result[y * lineSize] = 0
    rawData.copy(result, y * lineSize + 1, y * width * channels, (y + 1) * width * channels)
  }
  return result
}

function buildPNG(width, height, idat) {
  const chunks = []
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0
  chunks.push(createChunk('IHDR', ihdr))
  chunks.push(createChunk('IDAT', idat))
  chunks.push(createChunk('IEND', Buffer.alloc(0)))
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  return Buffer.concat([sig, ...chunks])
}

function createChunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)
  const typeB = Buffer.from(type)
  const crc = crc32(Buffer.concat([typeB, data]))
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc, 0)
  return Buffer.concat([length, typeB, data, crcBuf])
}

function crc32(buf) {
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i]
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

function drawIcon(x, y, w, h) {
  const cx = w / 2, cy = h / 2
  const dx = Math.abs(x - cx), dy = y - cy + 6
  if (dy < -14 || dy > 14) return [0, 0, 0, 0]
  const halfW = 14 - (dy > 8 ? (dy - 8) * 0.8 : 0)
  if (Math.abs(dx) > halfW) return [0, 0, 0, 0]
  let r = 26, g = 28, b = 44
  if (Math.abs(dx) > halfW - 2 || Math.abs(dy + 6) > 12 || (dy > 8 && Math.abs(dx) > halfW - 3)) {
    r = 241; g = 196; b = 15
  }
  if (Math.abs(dx) < 4 && Math.abs(dy) < 4 && (Math.abs(dx) === 0 || Math.abs(dy) === 0 || Math.abs(dx) === Math.abs(dy))) {
    r = 241; g = 196; b = 15
  }
  return [r, g, b, 255]
}

const png192 = createPNG(192, 192, drawIcon)
fs.writeFileSync('public/icons/icon-192.png', png192)

function drawIcon512(x, y, w, h) {
  const sx = (x / w) * 192
  const sy = (y / h) * 192
  return drawIcon(Math.round(sx), Math.round(sy), 192, 192)
}
const png512 = createPNG(512, 512, drawIcon512)
fs.writeFileSync('public/icons/icon-512.png', png512)

console.log('Icons generated: 192x192 and 512x512')
