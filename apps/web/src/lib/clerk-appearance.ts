import { dark } from "@clerk/themes";

export const clerkAppearance = {
  variables: {
    colorPrimary: "#2563eb",
    colorText: "rgb(15 23 42)",
    colorTextSecondary: "rgb(100 116 139)",
    colorBackground: "rgb(255 255 255)",
    colorInputBackground: "rgb(250 250 252)",
    colorInputText: "rgb(15 23 42)",
    borderRadius: "0.75rem",
    fontFamily: "var(--font-body), system-ui, sans-serif",
  },
  elements: {
    card: "shadow-card border border-gray-200",
    headerTitle: "font-display font-bold tracking-tight",
    formButtonPrimary: "bg-brand-600 hover:bg-brand-500 shadow-md shadow-brand-600/20",
  },
};

export const clerkAppearanceDark = {
  baseTheme: dark,
  ...clerkAppearance,
  variables: {
    ...clerkAppearance.variables,
    colorText: "rgb(250 250 250)",
    colorTextSecondary: "rgb(161 161 170)",
    colorBackground: "rgb(24 24 27)",
    colorInputBackground: "rgb(39 39 42)",
    colorInputText: "rgb(250 250 250)",
  },
  elements: {
    ...clerkAppearance.elements,
    card: "shadow-card-dark border border-zinc-700 bg-zinc-900",
  },
};
