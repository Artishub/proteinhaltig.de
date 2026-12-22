import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "node_modules/**", "public/**", "next-env.d.ts"] },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      // Reading localStorage or the URL once after hydration is intentional in a few client components.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
];

export default config;
