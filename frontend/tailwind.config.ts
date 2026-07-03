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
        background: "var(--background)",
        foreground: "var(--foreground)",
        surface: "#15191c",
        "surface-raised": "#1c2126",
        border: "#2a3038",
        "border-bright": "#3a424c",
        ink: "#e4e7eb",
        muted: "#8b95a1",
        signal: "#ff8a3d",
        "signal-dim": "#bf6a30",
        confirmed: "#5fd97e",
        likely: "#9fd95f",
        possible: "#d9c75f",
        weak: "#d98f5f",
        unverified: "#d96060",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
