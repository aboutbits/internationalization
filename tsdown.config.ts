import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts'],
  format: 'esm',
  platform: 'neutral',
  target: 'es2025',
  dts: true,
  tsconfig: 'tsconfig.json',
})
