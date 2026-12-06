/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        burgundy: {
          DEFAULT: '#9F3034',
          dark: '#822327',
          light: '#B9464A',
          soft: '#F7E7E7',
        },
        cream: {
          DEFAULT: '#FAF5ED',
          dark: '#F1E7D7',
          border: '#E6D9C5',
        },
        gold: {
          DEFAULT: '#D9AD63',
          dark: '#B98C40',
          light: '#F4E6C8',
        },
        canvas: '#FFFDF9',
        charcoal: {
          DEFAULT: '#302724',
          muted: '#5E514C',
          subtle: '#8A7B74',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 28px -8px rgba(48, 39, 36, 0.08), 0 2px 6px -2px rgba(48, 39, 36, 0.04)',
        'card-hover': '0 16px 36px -10px rgba(48, 39, 36, 0.14), 0 4px 10px -2px rgba(48, 39, 36, 0.06)',
        soft: '0 4px 16px rgba(48, 39, 36, 0.06)',
      },
    },
  },
  plugins: [],
};
