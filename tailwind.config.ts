import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0b1120',
        card: '#111827',
        accent: '#7c3aed'
      }
    }
  },
  plugins: []
};

export default config;
