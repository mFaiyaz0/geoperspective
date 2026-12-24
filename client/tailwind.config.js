/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'rgb(var(--paper) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        raised: 'rgb(var(--raised) / <alpha-value>)',
        cream: 'rgb(var(--cream) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        faint: 'rgb(var(--faint) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        'accent-ink': 'rgb(var(--accent-ink) / <alpha-value>)',
        'accent-soft': 'rgb(var(--accent-soft) / <alpha-value>)',
        cyan: '#1AA1DF',
        emerald: '#2E7D32',
        amber: '#CD2529',
        crimson: '#B71C1C',
        sand: '#9B9292',
        orange: '#B71C1C',
      },
      fontFamily: {
        display: ['"Besley"', 'Georgia', 'serif'],
        serif: ['"Besley"', 'Georgia', 'serif'],
        sans: ['"Source Sans 3"', '"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
        condensed: ['"Oswald"', '"Arial Narrow"', 'sans-serif'],
        article: ['"PT Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '0px',
        md: '0px',
        lg: '0px',
      },
      keyframes: {
        ticker: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        pulsedash: { to: { strokeDashoffset: '-28' } },
        blink: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.25' } },
      },
      animation: {
        ticker: 'ticker 55s linear infinite',
        pulsedash: 'pulsedash 1.3s linear infinite',
        blink: 'blink 2.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
