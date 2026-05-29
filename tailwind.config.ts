import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: {
          bg: "#1a1a2e",
          surface: "#16213e",
          border: "#0f3460",
        },
        accent: {
          primary: "#e94560",
          secondary: "#533483",
          muted: "#a8a8b3",
        },
        coach: {
          balance: "#4fc3f7",
          eye: "#81c784",
          focal: "#ff8a65",
          group: "#ce93d8",
          hierarchy: "#fff176",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;
