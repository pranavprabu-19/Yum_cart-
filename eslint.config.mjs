import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      "prisma/seed-*.ts",
      "verify-*.ts",
      "test-gemini.js",
      "check-env.js",
      "reset-wallet.ts",
      "topup-wallet.ts"
    ]
  }
];

export default eslintConfig;
