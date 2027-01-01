import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { ink: '#14201C', paper: '#FAF7F0', accent: { DEFAULT: '#0B6B4F', dark: '#084C38', soft: '#E3EFE9', mist: '#F0F6F2' } },
    fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], display: ['Fraunces', 'Georgia', 'serif'] },
    boxShadow: {
      card: '0 1px 2px rgba(20,32,28,.04), 0 10px 28px -14px rgba(20,32,28,.14)',
      lift: '0 2px 4px rgba(20,32,28,.05), 0 18px 36px -16px rgba(20,32,28,.22)',
      preview: '0 24px 60px -24px rgba(8,76,56,.35), 0 4px 14px -6px rgba(20,32,28,.12)',
    },
  } },
  plugins: []
};
export default config;
