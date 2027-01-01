import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { ink: '#14201C', paper: '#FAF7F0', accent: { DEFAULT: '#0B6B4F', dark: '#084C38', soft: '#E3EFE9' } },
    fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], display: ['Fraunces', 'Georgia', 'serif'] },
    boxShadow: { card: '0 1px 2px rgba(20,32,28,.05), 0 8px 24px -12px rgba(20,32,28,.12)' }
  } },
  plugins: []
};
export default config;
