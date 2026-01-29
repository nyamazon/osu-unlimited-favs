import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import monkey, { cdn } from 'vite-plugin-monkey';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    monkey({
      entry: 'src/main.js',
      userscript: {
        name: 'osu-unlimited-favs',
        namespace: 'osu-unlimited-favs',
        version: '1.0.0',
        description: '为osu!提供无限收藏功能',
        author: 'Neko Reset',
        icon: 'https://osu.ppy.sh/favicon.ico',
        match: ['https://osu.ppy.sh/*'],
        grant: ['none'],
      },
      build: {
        externalGlobals: {
          vue: cdn.jsdelivr('Vue', 'dist/vue.global.prod.js'),
        },
      },
    }),
  ],
});
