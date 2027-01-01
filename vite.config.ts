import path from 'node:path'
import vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'
import { defineConfig } from 'vite'
import VueDevTools from 'vite-plugin-vue-devtools'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const isProd = mode === 'production'

  return {
    // 書体などの場所は CSS から見た相対にする。WordPress が下の階層にあっても、テーマのフォルダ名が違っても読める
    base: isProd ? './' : '/',
    publicDir: 'public',

    resolve: {
      alias: {
        '~/': `${path.resolve(__dirname, 'src')}/`,
        '@/': `${path.resolve(__dirname, 'src')}/`,
      },
    },

    server: {
      host: true,
      strictPort: true,
      port: 5173,
      cors: true,
      // HMRのためにオリジンを設定
      origin: 'http://localhost:5173',
    },

    plugins: [
      vue(),
      UnoCSS(), // Automatically reads uno.config.ts
      VueDevTools(),
    ],

    build: {
      // 出力先を 'dist' に設定
      outDir: 'dist',
      // WordPress.org は隠しフォルダを受け付けないので、既定の dist/.vite/ には置かない。library/vite.php が読む
      manifest: 'manifest.json',
      target: 'es2018',
      sourcemap: !isProd,
      minify: 'esbuild',
      cssMinify: 'esbuild',
      reportCompressedSize: false,
      brotliSize: false,
      assetsInlineMaxSize: 4 * 1024,
      rollupOptions: {
        checks: {
          pluginTimings: false,
        },
        input: {
          main: 'src/main.ts',
        },
        output: {
          // library/vite.php が manifest.json を読むのでハッシュは維持
          entryFileNames: `assets/[name]-[hash].js`,
          chunkFileNames: `assets/[name]-[hash]-chunk.js`,
          assetFileNames: `assets/[name]-[hash].[ext]`,
        },
      },
    },

    esbuild: {
      treeShaking: true,
      legalComments: 'none',
    },

    optimizeDeps: {
      include: ['vue', 'vue-router'],
    },

    // UnoCSSをメインで使うため、SCSSの設定は削除
    // css: {
    //   preprocessorOptions: {
    //     scss: {
    //       // ...
    //     },
    //   },
    // },
  }
})
