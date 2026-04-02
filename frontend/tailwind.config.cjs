module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: '#020817',
        accent: '#ff5a3c',
        accent2: '#ff8a5b'
      },
      boxShadow: {
        glow: '0 10px 30px rgba(255,90,60,0.12), 0 2px 6px rgba(255,90,60,0.06)'
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', ' -apple-system', 'Segoe UI', 'Roboto']
      }
    }
  },
  plugins: []
}
