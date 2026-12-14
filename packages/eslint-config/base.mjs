import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    ignores: [
      "node_modules/**",
      "**/node_modules/**",
      "dist/**",
      "**/dist/**",
      ".next/**",
      "**/.next/**",
      ".expo/**",
      "**/.expo/**",
      "android/**",
      "**/android/**",
      "ios/**",
      "**/ios/**",
      "coverage/**",
      "**/coverage/**",
      "**/vitest.integration.config.ts",
      "packages/db/generated/**",
      "**/vitest.config.ts",
      "**/*.config.js",
      "**/*.config.cjs",
      "**/*.config.mjs",
      "**/scripts/**/*.mjs",
    ],
  },
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: process.cwd(),
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-misused-promises": ["error", { checksVoidReturn: false }],
    },
  },
);
