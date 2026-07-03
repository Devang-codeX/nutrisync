import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        nutrisync: {
          green: {
            50: '#ECFDF5',
            400: '#34D399',
            700: '#065F46',
            900: '#022C22',
          },
        },
        wellness: {
          blue: {
            200: '#BFDBFE',
            400: '#60A5FA',
            600: '#2563EB',
          },
        },
        energy: {
          orange: {
            400: '#FBBF24',
            600: '#D97706',
          },
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
