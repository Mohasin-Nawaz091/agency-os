import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: {
          DEFAULT: '#FFFFFF',
          subtle: '#FAFAFA',
          muted: '#F4F4F5',
        },
        ink: {
          DEFAULT: '#09090B',
          secondary: '#52525B',
          muted: '#71717A',
        },
        line: {
          DEFAULT: '#E4E4E7',
          subtle: '#F4F4F5',
          strong: '#D4D4D8',
        },
        accent: {
          DEFAULT: '#1D4ED8',
          hover: '#1E40AF',
          subtle: '#EFF6FF',
          border: '#BFDBFE',
        },
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(9, 9, 11, 0.04)',
        card: '0 1px 3px 0 rgba(9, 9, 11, 0.05), 0 1px 2px -1px rgba(9, 9, 11, 0.03)',
      },
    },
  },
  plugins: [],
};

export default config;
