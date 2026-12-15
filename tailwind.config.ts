import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#101522", violet: "#7868F6", aqua: "#70E1D1" } } },
  plugins: []
};
export default config;
