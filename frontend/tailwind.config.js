module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#0c2340',
        secondary: '#1e3a5f',
        accent: '#2563eb',
        navy: '#0f172a',
        surface: '#f8fafc',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 24px -4px rgba(12, 35, 64, 0.08)',
        elevated: '0 14px 36px -8px rgba(12, 35, 64, 0.14)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease-out forwards',
      },
    },
  },
  plugins: [],
};
