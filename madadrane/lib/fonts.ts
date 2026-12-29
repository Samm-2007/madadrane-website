import localFont from "next/font/local";

/**
 * Morabba Font Configuration
 * A beautiful Persian/Arabic font with multiple weights
 * 
 * Weight mapping:
 * - 100: UltraLight
 * - 300: Light
 * - 400: Regular
 * - 500: Medium
 * - 600: SemiBold
 * - 700: Bold
 * - 800: ExtraBold
 * - 850: Heavy
 * - 900: Black
 */
export const morabba = localFont({
  src: [
    {
      path: "../public/morabaa/Morabba-UltraLight.otf",
      weight: "100",
      style: "normal",
    },
    {
      path: "../public/morabaa/Morabba-Light.otf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../public/morabaa/Morabba-Regular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/morabaa/Morabba-Medium.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/morabaa/Morabba-SemiBold.otf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../public/morabaa/Morabba-Bold.otf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../public/morabaa/Morabba-ExtraBold.otf",
      weight: "800",
      style: "normal",
    },
    {
      path: "../public/morabaa/Morabba-Heavy.otf",
      weight: "850",
      style: "normal",
    },
    {
      path: "../public/morabaa/Morabba-Black.otf",
      weight: "900",
      style: "normal",
    },
  ],
  variable: "--font-morabba",
  display: "swap",
  preload: true,
  fallback: ["Tahoma", "Arial", "sans-serif"],
});

// Export font class name for direct usage
export const morabbaClassName = morabba.className;
export const morabbaVariable = morabba.variable;

