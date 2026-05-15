import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  open: boolean
  level: number
  onClose: () => void
}

export default function LevelUpModal({ open, level, onClose }: Props) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (open) {
      setShow(true)
      const t = setTimeout(() => {
        setShow(false)
        onClose()
      }, 3000)
      return () => clearTimeout(t)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
        >
          <motion.div
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: [0, 1.2, 1], rotate: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="text-center"
          >
            <div className="font-pixel text-rpg-gold text-4xl mb-4 drop-shadow-lg">
              ⬆ LEVEL UP! ⬆
            </div>
            <div className="font-pixel text-rpg-text text-xl">
              你升到了 <span className="text-rpg-gold">Level {level}</span> !
            </div>
            <div className="mt-8 text-6xl animate-bounce">🎉</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
