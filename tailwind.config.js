/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0A0F1E',
          50: '#1A2038',
          100: '#151B30',
          200: '#111728',
          300: '#0E1323',
          400: '#0C101F',
          500: '#0A0F1E',
          600: '#080C18',
          700: '#060912',
          800: '#04060C',
          900: '#020306',
        },
        electric: {
          DEFAULT: '#4FA3FF',
          50: '#E8F2FF',
          100: '#B8D9FF',
          200: '#88C0FF',
          300: '#4FA3FF',
          400: '#3D96F5',
          500: '#2B89EB',
        },
        amber: {
          DEFAULT: '#F5A623',
          50: '#FEF3E0',
          100: '#FDE7C1',
          200: '#FBCF83',
          300: '#F5A623',
          400: '#E09515',
          500: '#C98410',
        },
        danger: {
          DEFAULT: '#E63946',
          50: '#FDE8EA',
          100: '#F9BFC4',
          200: '#F0868E',
          300: '#E63946',
          400: '#D42836',
          500: '#B81D29',
        },
        surface: {
          DEFAULT: '#111827',
          50: '#1E293B',
          100: '#1A2332',
          200: '#151C2C',
          300: '#111827',
          400: '#0D1321',
        },
      },
      fontFamily: {
        sora: ['Sora', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-green': 'pulseGreen 2s ease-in-out infinite',
        'pulse-amber': 'pulseAmber 2s ease-in-out infinite',
        'pulse-red': 'pulseRed 2s ease-in-out infinite',
        'pulse-blue': 'pulseBlue 2s ease-in-out infinite',
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        pulseGreen: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(34, 197, 94, 0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgba(34, 197, 94, 0)' },
        },
        pulseAmber: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(245, 166, 35, 0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgba(245, 166, 35, 0)' },
        },
        pulseRed: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(230, 57, 70, 0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgba(230, 57, 70, 0)' },
        },
        pulseBlue: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(79, 163, 255, 0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgba(79, 163, 255, 0)' },
        },
        slideIn: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(79, 163, 255, 0.2)' },
          '100%': { boxShadow: '0 0 20px rgba(79, 163, 255, 0.4)' },
        },
      },
    },
  },
  plugins: [],
};
