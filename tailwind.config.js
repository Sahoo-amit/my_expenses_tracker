/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        ink: {
          50: '#f5f3ee',
          100: '#e8e3d8',
          200: '#d0c9b5',
          300: '#b3a88a',
          400: '#98896a',
          500: '#7d7057',
          600: '#665c47',
          700: '#52493a',
          800: '#443c30',
          900: '#3b3329',
          950: '#1e1a14',
        },
        amber: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        sage: {
          100: '#ecf4ec',
          200: '#c8e0c8',
          300: '#98c098',
          400: '#629b62',
          500: '#3d7a3d',
          600: '#2d5e2d',
        },
        rose: {
          100: '#fce7e7',
          200: '#f5b8b8',
          300: '#ed8585',
          400: '#e05252',
          500: '#c83030',
          600: '#a01e1e',
        }
      },
      backgroundImage: {
        'paper': "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='400' height='400' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
}
