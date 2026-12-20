import { defineConfig, mergeConfig } from 'vite'
import appConfig from './vite.config.js'

// Build the same app with static page imports for a performance comparison.
export default mergeConfig(appConfig, defineConfig({
  plugins: [{
    name: 'static-page-imports-for-comparison',
    enforce: 'pre',
    transform(source, id) {
      if (!id.replaceAll('\\\\', '/').endsWith('/src/App.jsx')) return
      const baseline = source
        .replace('import { lazy, Suspense } from "react";', 'import { Suspense } from "react";')
        .replace(/const (\w+) = lazy\(\(\) => import\("([^\"]+)"\)\);/g, 'import $1 from "$2";')
      return { code: baseline, map: null }
    },
  }],
}))
