/** Campus Connect look: orange + black on white, Poppins type (see docs/reference). */
export const colors = {
  orange: "#F47B20",
  orangeDark: "#D9600A",
  orangeSoft: "#FFF1E6",
  black: "#141414",
  white: "#FFFFFF",
  bg: "#FFFFFF",
  surface: "#F5F5F6",
  border: "#ECECEC",
  text: "#161616",
  muted: "#6B6B6B",
  placeholder: "#9C9C9C",
  error: "#C62828",
  success: "#1E8E3E",
  overlay: "rgba(0,0,0,0.45)",
} as const;

/** Category tag colours (from the Events mockup). */
export const tagColors: Record<string, string> = {
  technology: "#F47B20",
  tech: "#F47B20",
  sports: "#1E8E3E",
  culture: "#7B3FE4",
  academic: "#1565C0",
  education: "#1565C0",
  career: "#00897B",
  social: "#D81B60",
  politics: "#B71C1C",
  entertainment: "#8E24AA",
  arts: "#8E24AA",
  opinion: "#37474F",
  science: "#00838F",
  lifestyle: "#EF6C00",
  campus: "#F47B20",
  scholarship: "#F47B20",
  internship: "#1565C0",
  job: "#1E8E3E",
};

export const fonts = {
  regular: "Poppins_400Regular",
  medium: "Poppins_500Medium",
  semibold: "Poppins_600SemiBold",
  bold: "Poppins_700Bold",
} as const;

export const radius = { pill: 999, card: 16, tile: 12 } as const;

/** Horizontal page padding used by every screen. */
export const gutter = 20;
