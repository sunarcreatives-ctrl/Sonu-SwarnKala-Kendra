/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: 'rgb(var(--rgb-cream-bg) / <alpha-value>)',
        surface: 'rgb(var(--rgb-surface) / <alpha-value>)',
        burgundy: {
          DEFAULT: 'rgb(var(--rgb-primary) / <alpha-value>)',
          dark: 'rgb(var(--rgb-primary-dark) / <alpha-value>)',
          light: '#9E2332',
        },
        gold: {
          DEFAULT: 'rgb(var(--rgb-gold) / <alpha-value>)',
          light: 'rgb(var(--rgb-gold-light) / <alpha-value>)',
          dark: '#A67C1E',
          rich: '#C59B27',
        },
        espresso: 'rgb(var(--rgb-text-dark) / <alpha-value>)',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 14px 36px -10px rgba(92, 24, 18, 0.14), 0 4px 14px -4px rgba(212, 175, 55, 0.22)',
        glass: '0 8px 32px rgba(122, 22, 34, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
        'gold-glow': '0 10px 25px -5px rgba(212, 175, 55, 0.42), inset 0 1px 1px rgba(255, 255, 255, 0.85)',
      },
    },
  },
  plugins: [],
};
