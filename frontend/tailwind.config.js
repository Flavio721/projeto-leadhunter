/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0B1120', sidebar: '#111827', surface: '#172033', surface2: '#1E293B',
        line: '#293548', ink: '#F8FAFC', muted: '#94A3B8',
        primary: { DEFAULT: '#3B82F6', hover: '#2563EB' },
        success: '#22C55E', warning: '#F59E0B', danger: '#EF4444',
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
