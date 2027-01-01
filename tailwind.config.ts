import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        light: {
          bg: "#FFFFFF",
          surface: "#F7F7F5",
          text: "#111111",
          muted: "#6B6B6B",
          border: "#E6E6E4",
        },
        ws: {
          canvas: "#191919",
          sidebar: "#202020",
          card: "#242424",
          elevated: "#262626",
          hover: "#2F2F2F",
          border: "rgba(255, 255, 255, 0.08)",
          "border-strong": "rgba(255, 255, 255, 0.14)",
          text: "#EBEBEB",
          secondary: "#9B9A97",
          muted: "#6E6E6E",
          accent: "#2383E2",
          "accent-hover": "#1B72C7",
          code: "#2E2E2E",
          "code-text": "#EB5757",
        },
      },
    },
  },
  plugins: [],
};

export default config;
