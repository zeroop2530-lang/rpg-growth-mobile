import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        mono: ['"Courier Prime"', 'monospace'],
      },
      colors: {
        rpg: {
          bg: '#1a1c2c',
          surface: '#2d2d44',
          text: '#e0e0e0',
          gold: '#f1c40f',
          hp: '#e74c3c',
          xp: '#3498db',
          common: '#95a5a6',
          uncommon: '#2ecc71',
          rare: '#3498db',
          epic: '#9b59b6',
          legendary: '#e67e22',
        },
      },
      boxShadow: {
        pixel: '4px 4px 0 0 rgba(0,0,0,0.4)',
        'pixel-sm': '2px 2px 0 0 rgba(0,0,0,0.4)',
        'pixel-inset': 'inset 2px 2px 0 0 rgba(0,0,0,0.4)',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
} satisfies Config
