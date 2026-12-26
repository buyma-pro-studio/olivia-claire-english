/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Nunito"', '"Noto Sans KR"', 'system-ui', 'sans-serif'],
        display: ['"Fredoka"', '"Nunito"', '"Noto Sans KR"', 'sans-serif'],
      },
      colors: {
        cream: '#FFFBF5',
        warmcard: '#FFFFFF',
        coral: {
          50: '#FFF4F1',
          100: '#FFE5DE',
          200: '#FFC8BA',
          400: '#FF8A6B',
          500: '#F97052',
          600: '#E55739',
        },
        sage: {
          50: '#F2FAF5',
          100: '#DFF4E7',
          400: '#5BB98C',
          500: '#38A169',
          600: '#2F855A',
        },
        skyjoy: {
          50: '#F0F9FF',
          100: '#E0F2FE',
          400: '#38BDF8',
          500: '#0EA5E9',
        },
        sunbeam: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          400: '#FBBF24',
          500: '#F59E0B',
        },
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(45, 55, 72, 0.08)',
        glow: '0 0 0 6px rgba(249, 112, 82, 0.18)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        waveBar: {
          '0%, 100%': { transform: 'scaleY(0.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
        popIn: {
          '0%': { opacity: '0', transform: 'scale(0.92) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
      },
      animation: {
        float: 'float 3.2s ease-in-out infinite',
        waveBar: 'waveBar 0.7s ease-in-out infinite',
        popIn: 'popIn 0.28s ease-out forwards',
      },
    },
  },
  plugins: [],
};
