import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        stitch: {
          primary: "#159B65",
          secondary: "#086B49",
          tertiary: "#E68A00",
          neutral: "#252B29",
          surface: "#F4F8F6",
          navy: "#0F2C59",
        },
        kirana: {
          50: "#f0fdf4",
          100: "#dcfce7",
          500: "#159B65",
          600: "#159B65",
          700: "#086B49",
          800: "#086B49",
          900: "#064e35",
        },
        saffron: {
          50: "#fff7ed",
          100: "#ffedd5",
          500: "#E68A00",
          600: "#d97706",
          700: "#b45309",
        }
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
