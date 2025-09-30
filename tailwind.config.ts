import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0b0f1a',
        card: '#0e1422',
        accent: '#6ee7ff',
      },
    },
  },
  plugins: [],
} satisfies Config;

