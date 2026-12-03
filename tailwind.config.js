const { DEFAULT_RUNTIME_WEBPACK } = require('next/dist/shared/lib/constants');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./app/**/*.{js,jsx}",
    "./src/**/*.{js,jsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "0.9375rem", // 15px at the default text size
      // rem rather than em, so a container with its own text size (e.g. text-sm) keeps the page width
      screens: { sm: "40rem", md: "48rem", lg: "60rem", xl: "75rem" },
    },
    extend: {
      colors: {
        primary: "#1c1c22",
        // primary: "#F5F5DC",
        accent: {
          // DEFAULT: "#00ff99",
          DEFAULT: "#00CED1",
          hover: "#00B4B7",
        },
      },

      keyframes: {
        draw: {
          '0%': { strokeDashoffset: '245' },
          '100%': { strokeDashoffset: '0' }
        },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        draw: 'draw 2s ease-in-out forwards',
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
    // In em (16px each at the default text size), so a visitor who sets a larger browser text size
    // gets the layout of a smaller window instead of text overflowing a layout sized in px.
    // Later entries win over earlier ones.
    screens: {
      sm: "40em", // 640px
      md: "48em", // 768px
      lg: "60em", // 960px
      // phones held sideways
      sideways: { raw: "(min-width: 40em) and (max-width: 59.9375em) and (max-height: 30em)" },
      xl: "75em", // 1200px
      // desktop windows too short for the full-size hero plus the chapter line (< 960px tall)
      "xl-short": { raw: "(min-width: 75em) and (max-height: 59.9375em)" },
      // laptop windows such as 1440x789: the résumé sidebar gets compact so it fits on the first screen (< 840px)
      "xl-snug": { raw: "(min-width: 75em) and (max-height: 52.4375em)" },
      // even shorter: the chapter line moves below the fold instead of being cut by it (< 750px)
      "xl-tiny": { raw: "(min-width: 75em) and (max-height: 46.8125em)" },
      // small laptop windows (e.g. 1366x768 with a bookmarks bar): a smaller hero so it is not clipped (< 640px)
      "xl-mini": { raw: "(min-width: 75em) and (max-height: 39.9375em)" },
    },
    fontFamily: {
      primary: "var(--font-jetbrainsMono)",
    },
  },
  plugins: [require("tailwindcss-animate")],
};
