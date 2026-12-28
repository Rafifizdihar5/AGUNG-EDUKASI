import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        laut: "#0B2A55",
        langit: { DEFAULT: "#1A5FE8", dark: "#1450C4" },
        sub: "#3F5577",
        mute: "#56698C",
        awan: "#F4F8FF",
        embun: "#DCEBFF",
        telaga: "#22B8E8",
      },
      fontFamily: {
        sans: ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Nunito', 'ui-rounded', '"SF Pro Rounded"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
