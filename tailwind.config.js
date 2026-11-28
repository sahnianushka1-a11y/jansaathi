/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f2f7f4',
          100: '#e0ece5',
          200: '#c2d9cd',
          300: '#97bfa9',
          400: '#68a081',
          500: '#468364',
          600: '#336a4f',
          700: '#295541',
          800: '#224435',
          900: '#1c382c',
          950: '#0f2018',
        },
        mint: {
          50: '#f0faf5',
          100: '#dcf3e7',
          200: '#bbe7d2',
          300: '#8dd4b5',
          400: '#5bb994',
          500: '#389e79',
          600: '#288062',
          700: '#226650',
          800: '#1d5241',
          900: '#194437',
        },
        saffron: {
          50: '#fdf6ec',
          100: '#fae8cc',
          200: '#f5cf97',
          300: '#efb05d',
          400: '#e99330',
          500: '#e27a1a',
          600: '#cc5f13',
          700: '#aa4712',
          800: '#8b3a16',
          900: '#723016',
        },
        parchment: {
          50: '#fbfaf6',
          100: '#f5f3ea',
          200: '#eae5d5',
          300: '#dbd3bb',
        },
        ink: {
          900: '#1a2420',
          700: '#3a463f',
          500: '#5f6b63',
          400: '#7d887f',
        },
        success: '#2e7d4f',
        warning: '#b97a12',
        danger: '#b3402e',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,32,24,0.05), 0 4px 16px rgba(15,32,24,0.06)',
        lift: '0 2px 4px rgba(15,32,24,0.06), 0 12px 32px rgba(15,32,24,0.12)',
        deep: '0 24px 64px -16px rgba(15,32,24,0.28)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(1)', opacity: '0.45' },
          '80%': { transform: 'scale(1.9)', opacity: '0' },
          '100%': { transform: 'scale(1.9)', opacity: '0' },
        },
        'wave-bar': {
          '0%, 100%': { transform: 'scaleY(0.3)' },
          '50%': { transform: 'scaleY(1)' },
        },
        'breathe': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.04)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'fade-in': 'fade-in 0.35s ease-out both',
        'pulse-ring': 'pulse-ring 2.2s cubic-bezier(0.4,0,0.6,1) infinite',
        'wave-bar': 'wave-bar 1s ease-in-out infinite',
        'breathe': 'breathe 3.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
