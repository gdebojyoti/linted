import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import tailwindCanonicalSpacing from "./eslint-rules/tailwind-canonical-spacing.mjs";

// Import style: "./" for files in the same folder or below it, "@/" for
// everything else. Climbing up with "../" is never allowed.
//
// ESLint lets a later config block replace a rule's options rather than add
// to them, so every block below that sets no-restricted-imports includes
// this pattern again.
const noParentImports = {
  regex: "(^|/)\\.\\.(/|$)",
  message: 'Use "@/..." instead of "../". Relative imports are only for the same folder or below.',
};

const useResumeStore = "Go through a ResumeStore (lib/storage/) instead.";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{ts,tsx,mts}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [noParentImports] }],
    },
  },
  // Import boundaries between the app and resume Themes.
  //
  // The app (components/) and each Theme (themes/) must stay independent:
  // changing the app's look must never change how a Resume renders, and a
  // Theme must never leak into the rest of the site. These rules block
  // imports across that line. Only the preview pane, which shows a Theme,
  // Export, which draws a Theme's PDF, and components/editor/theme/, which
  // loads a Theme (the Layout tab reads its Zones), may import Theme code.
  //
  // This only covers imports. Keeping CSS variables apart (app tokens in
  // app/globals.css, Theme variables prefixed per Theme and scoped to its
  // page) is still a naming convention.
  {
    files: ["themes/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            noParentImports,
            {
              group: ["@/components/**"],
              message: "Themes must not use app components. Keep the Theme self-contained.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["components/**/*.{ts,tsx}"],
    ignores: ["components/editor/pdf/**", "components/editor/theme/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            noParentImports,
            {
              group: ["@/themes/**"],
              message:
                "App components must not use Theme code. Only the Resume's PDF (components/editor/pdf/) and components/editor/theme/ may.",
            },
          ],
        },
      ],
    },
  },
  // Only the localStorage Resume store may touch localStorage (ADR 0002), so
  // swapping it for IndexedDB later changes one file. The Editor Settings
  // store is the one other exception: they stay in localStorage (ADR 0008).
  {
    files: ["**/*.{ts,tsx}"],
    ignores: ["lib/storage/local-storage-resume-store.ts", "lib/storage/editor-settings-store.ts"],
    rules: {
      "no-restricted-globals": ["error", { name: "localStorage", message: useResumeStore }],
      "no-restricted-properties": [
        "error",
        { object: "window", property: "localStorage", message: useResumeStore },
        { object: "globalThis", property: "localStorage", message: useResumeStore },
      ],
    },
  },
  // Our own rules, kept in eslint-rules/ rather than installed as packages.
  // tailwind-canonical-spacing fails on a bracketed size that has a Tailwind
  // scale class, e.g. "h-[34px]" where "h-8.5" is the same.
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { linted: { rules: { "tailwind-canonical-spacing": tailwindCanonicalSpacing } } },
    rules: { "linted/tailwind-canonical-spacing": "error" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
