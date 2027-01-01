import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: '#FAF6EE',
          50: '#FFFEFC',
          100: '#FAF6EE',
          200: '#F1E9DC',
          300: '#E5D8C5',
        },
        sage: {
          DEFAULT: '#C9DFBE',
          soft: '#E4F0DD',
          deep: '#5A8250',
          ink: '#2F4D28',
        },
        blush: {
          DEFAULT: '#F2C4BE',
          soft: '#FCEAE7',
          deep: '#D17064',
          ink: '#7F3028',
        },
        butter: {
          DEFAULT: '#F9DC8A',
          soft: '#FEF3CE',
          deep: '#CE8F20',
          ink: '#6D490B',
        },
        peach: {
          DEFAULT: '#F9CFBA',
          soft: '#FDEEE5',
          deep: '#DC774E',
          ink: '#7F391C',
        },
        lilac: {
          DEFAULT: '#D7CCF4',
          soft: '#F0ECFB',
          deep: '#8670C2',
          ink: '#423073',
        },
        sky: {
          paper: '#C5DFF0',
          soft: '#E6F2FA',
          deep: '#5A94BB',
          ink: '#214D6A',
        },
        taupe: {
          DEFAULT: '#B5967B',
          soft: '#DFCEBC',
          deep: '#886B52',
        },
        olive: {
          DEFAULT: '#7B6B53',
          dark: '#524634',
          ink: '#2E271E',
        },
        ink: {
          DEFAULT: '#2B241D',
          soft: '#574C3F',
          muted: '#867867',
        },
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'Georgia', 'serif'],
        sans: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
        hand: ['var(--font-caveat)', 'cursive'],
      },
      boxShadow: {
        paper: '0 3px 14px -3px rgba(82, 70, 52, 0.11), 0 1px 3px rgba(82, 70, 52, 0.05)',
        'paper-lg': '0 12px 32px -10px rgba(46, 39, 30, 0.18), 0 2px 6px rgba(46, 39, 30, 0.06)',
        pill: '0 8px 28px -6px rgba(46, 39, 30, 0.22)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        'soft-pop': {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'burn-fade': {
          '0%': { opacity: '1', transform: 'scale(1) translateY(0)' },
          '50%': { opacity: '0.6', transform: 'scale(0.97) translateY(-6px)', filter: 'blur(1px)' },
          '100%': { opacity: '0', transform: 'scale(0.9) translateY(-20px)', filter: 'blur(6px)' },
        },
        'float-up': {
          '0%': { transform: 'translateY(14px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        'soft-pop': 'soft-pop 0.25s ease-out',
        'burn-fade': 'burn-fade 0.9s ease-in forwards',
        'float-up': 'float-up 0.35s ease-out',
      },
    },
  },
  plugins: [],
};

export default config;
