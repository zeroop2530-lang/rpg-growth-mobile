import { useRef, useEffect } from 'react'
import { BASE_TEACHER, PALETTE, HAT_BASIC, CAPE, CROWN, GLOW_RING } from '../../assets/sprites'
import { LEVEL_SPRITE_STAGES } from '../../lib/constants'
import type { PixelGrid } from '../../assets/sprites'

interface Props {
  level: number
  width?: number
  height?: number
}

function getSpriteStage(level: number) {
  for (let i = LEVEL_SPRITE_STAGES.length - 1; i >= 0; i--) {
    if (level >= LEVEL_SPRITE_STAGES[i].minLevel) {
      return LEVEL_SPRITE_STAGES[i]
    }
  }
  return LEVEL_SPRITE_STAGES[0]
}

function mergeSprites(base: PixelGrid, overlay: PixelGrid): PixelGrid {
  return base.map((row, y) =>
    row.map((pixel, x) => (overlay[y]?.[x] !== 0 ? overlay[y][x] : pixel))
  )
}

export default function CharacterSprite({ level, width = 128, height = 128 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const stage = getSpriteStage(level)

    // Build sprite from layers
    let sprite: PixelGrid = BASE_TEACHER.map((row) => [...row])
    if (stage.hat >= 0) sprite = mergeSprites(sprite, HAT_BASIC)
    if (stage.hat >= 3) sprite = mergeSprites(sprite, CROWN)
    if (stage.cape >= 0) sprite = mergeSprites(sprite, CAPE)
    if (stage.glow) sprite = mergeSprites(sprite, GLOW_RING)

    // Render at native 16×16, scale up
    const nativeSize = 16
    const scale = Math.floor(Math.min(width, height) / nativeSize)
    canvas.width = nativeSize * scale
    canvas.height = nativeSize * scale

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.imageSmoothingEnabled = false

    for (let y = 0; y < nativeSize; y++) {
      for (let x = 0; x < nativeSize; x++) {
        const colorIdx = sprite[y]?.[x] ?? 0
        if (colorIdx === 0) continue
        ctx.fillStyle = PALETTE[colorIdx] || 'transparent'
        ctx.fillRect(x * scale, y * scale, scale, scale)
      }
    }
  }, [level, width, height])

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="pixel-perfect"
      style={{ imageRendering: 'pixelated' }}
    />
  )
}
