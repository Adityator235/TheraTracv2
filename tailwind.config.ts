import type { Config } from 'tailwindcss';

/**
 * TheraTrac design tokens — Constitution Article 6.
 *
 * Extends (never replaces) the default Tailwind theme. No color, spacing, or
 * typography value may appear in a component file that is not traceable to
 * this token system.
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: {
          primary: '#0A0F1E',
          surface: '#111827',
          elevated: '#1F2937',
        },
        brand: {
          primary: {
            DEFAULT: '#2563EB',
            hover: '#1D4ED8',
          },
          accent: {
            DEFAULT: '#10B981',
            hover: '#059669',
          },
        },
        text: {
          primary: '#F9FAFB',
          secondary: '#9CA3AF',
          disabled: '#4B5563',
        },
        state: {
          success: '#10B981',
          warning: '#F59E0B',
          error: '#EF4444',
          info: '#3B82F6',
        },
        border: {
          default: '#1F2937',
          subtle: '#374151',
        },
      },
      fontSize: {
        xs: '14px',
        sm: '16px',
        base: '18px',
        lg: '20px',
        xl: '24px',
        '2xl': '30px',
        '3xl': '36px',
        '4xl': '48px',
      },
    },
  },
  plugins: [],
} satisfies Config;