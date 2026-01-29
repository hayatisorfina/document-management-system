/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6366F1', // Indigo-500
          hover: '#4F46E5',   // Indigo-600
        },
      },
      spacing: {
        'indent-1': '24px',
        'indent-2': '48px',
        'indent-3': '72px',
      },
    },
  },
  plugins: [],
}
