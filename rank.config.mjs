import {defineConfig} from 'vite'
export default defineConfig({build:{copyPublicDir:false,outDir:'../Rankings/build',assetsInlineLimit:1000000,rollupOptions:{input:'rank-review.html'}}})
