import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  amount: number
  trigger: number // increment to re-trigger
}

export default function XPFloat({ amount, trigger }: Props) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (trigger > 0) {
      setVisible(true)
      const t = setTimeout(() => setVisible(false), 1200)
      return () => clearTimeout(t)
    }
  }, [trigger])

  if (amount === 0) return null

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1, y: 0, scale: 0.5 }}
          animate={{ opacity: 0, y: -40, scale: 1.2 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="fixed top-1/2 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
        >
          <span className="font-pixel text-2xl text-rpg-gold drop-shadow-lg">
            +{amount} XP
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
