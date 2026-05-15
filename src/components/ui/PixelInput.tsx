import { type InputHTMLAttributes, forwardRef } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

const PixelInput = forwardRef<HTMLInputElement, Props>(({ label, className = '', ...props }, ref) => {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="font-pixel text-xs text-rpg-text/70">{label}</label>}
      <input ref={ref} className={`pixel-input ${className}`} {...props} />
    </div>
  )
})

PixelInput.displayName = 'PixelInput'
export default PixelInput
