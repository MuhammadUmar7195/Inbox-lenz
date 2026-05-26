import { Bricolage_Grotesque, Figtree } from "next/font/google";

export const fontDisplay = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const fontBody = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});
