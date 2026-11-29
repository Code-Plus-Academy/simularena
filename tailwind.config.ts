import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/context/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './bio/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          light: '#FBFBFA',
          dark: '#0E1117',
        },
        surface: {
          light: '#FFFFFF',
          dark: '#161B22',
          subtleDark: '#21262D',
        },
        border: {
          light: '#EAEAEA',
          dark: '#30363D',
        },
        accent: {
          blue: '#1F6C9F',
          blueMuted: '#E1F3FE',
          red: '#9F2F2D',
          redMuted: '#FDEBEC',
          green: '#2E7D32',
          greenMuted: '#EDF3EC',
          amber: '#B45309',
          amberMuted: '#FEF3C7',
          copper: '#D97706',
          cyan: '#0284C7',
        },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Helvetica Neue', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
