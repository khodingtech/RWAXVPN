import { defineConfig } from 'electron-vite';

export default defineConfig({
  main: {
    entry: 'src/main.ts',
    vite: {
      build: {
        outDir: 'dist',
        rollupOptions: {
          output: {
            format: 'cjs'
          }
        }
      }
    }
  },
  preload: {
    entry: 'src/preload.ts',
    vite: {
      build: {
        outDir: 'dist',
        rollupOptions: {
          output: {
            format: 'cjs'
          }
        }
      }
    }
  },
  renderer: {
    root: 'src/renderer',
    build: {
      outDir: '../dist/renderer',
      assetsDir: 'assets'
    },
    plugins: [
      {
        name: 'vite-plugin-react',
        vite: {
          plugin: 'react'
        }
      }
    ]
  }
});
