// CoupleSync Theme Configuration

export const colors = {
  // Primary brand colors
  primary: "#FF69B4",
  primaryLight: "#FF8DC7",
  primaryDark: "#E55A9B",
  
  // Secondary colors
  secondary: "#4DD0E1",
  secondaryLight: "#7DE1E8",
  secondaryDark: "#3BB8C9",
  
  // Accent
  accent: "#FFD700",
  
  // Semantic colors
  success: "#22c55e",
  warning: "#f59e0b",
  error: "#ef4444",
  info: "#3b82f6",
  
  // Neutral colors
  white: "#ffffff",
  black: "#000000",
  gray50: "#f9fafb",
  gray100: "#f3f4f6",
  gray200: "#e5e7eb",
  gray300: "#d1d5db",
  gray400: "#9ca3af",
  gray500: "#6b7280",
  gray600: "#4b5563",
  gray700: "#374151",
  gray800: "#1f2937",
  gray900: "#111827",
};

export const spacing = {
  xs: "0.25rem",
  sm: "0.5rem",
  md: "1rem",
  lg: "1.5rem",
  xl: "2rem",
  "2xl": "3rem",
  "3xl": "4rem",
};

export const typography = {
  fontFamily: {
    sans: "var(--font-geist-sans), system-ui, sans-serif",
    mono: "var(--font-geist-mono), monospace",
  },
  fontSize: {
    xs: "0.75rem",
    sm: "0.875rem",
    base: "1rem",
    lg: "1.125rem",
    xl: "1.25rem",
    "2xl": "1.5rem",
    "3xl": "1.875rem",
    "4xl": "2.25rem",
    "5xl": "3rem",
  },
  fontWeight: {
    normal: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
  },
};

export const borderRadius = {
  sm: "0.25rem",
  md: "0.5rem",
  lg: "0.75rem",
  xl: "1rem",
  "2xl": "1.5rem",
  full: "9999px",
};

export const shadows = {
  sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
  md: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
  lg: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
  xl: "0 20px 25px -5px rgb(0 0 0 / 0.1)",
  glow: "0 0 20px rgba(255, 105, 180, 0.4)",
};

export const animations = {
  heartbeat: "heartbeat 1.5s ease-in-out infinite",
  pulseGlow: "pulse-glow 2s ease-in-out infinite",
  slideUp: "slide-up 0.3s ease-out",
  fadeIn: "fade-in 0.3s ease-out",
  bounce: "bounce 1s infinite",
};

export const zIndex = {
  dropdown: 1000,
  modal: 1050,
  tooltip: 1100,
  toast: 1200,
  installModal: 1300,
};
