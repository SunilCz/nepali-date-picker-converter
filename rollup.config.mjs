import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import postcss from "rollup-plugin-postcss";
import typescript from "@rollup/plugin-typescript";

const plugins = [
  resolve(),
  commonjs(),
  typescript({
    compilerOptions: {
      module: "ESNext",
    }
  }),
  postcss({
    extract: true,
    minimize: true,
  }),
];

export default [
  // 1. Core Bundle (React-free): UMD for <script>, ESM + CJS for
  //    "nepali-date-picker-converter/core" (safe in Next.js Server Components / SSR)
  {
    input: "src/core.ts",
    output: [
      {
        file: "dist/bundle.umd.js",
        format: "umd",
        name: "NepaliDatePickerConverter",
        sourcemap: true,
        exports: "named",
      },
      {
        file: "dist/core.mjs",
        format: "es",
        sourcemap: true,
      },
      {
        file: "dist/core.cjs",
        format: "cjs",
        sourcemap: true,
        exports: "named",
      },
    ],
    plugins,
  },
  // 2. React Bundle (requires React 18+): UMD, ESM and CJS (package "main")
  {
    input: "src/index.ts",
    external: ["react", "react-dom", "react-dom/client"],
    output: [
      {
        file: "dist/bundle.react.umd.js",
        format: "umd",
        name: "NepaliDatePickerConverter",
        sourcemap: true,
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
          // React 18 UMD exposes createRoot on the ReactDOM global
          "react-dom/client": "ReactDOM",
        },
        exports: "named",
      },
      {
        file: "dist/index.mjs",
        format: "es",
        sourcemap: true,
      },
      {
        file: "dist/index.js",
        format: "cjs",
        sourcemap: true,
        exports: "named",
      }
    ],
    plugins,
  },
];
