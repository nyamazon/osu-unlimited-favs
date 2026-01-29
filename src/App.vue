<script setup>
  import { computed } from 'vue';
  import { state, dbOperations } from './store.js';

  const favorites = computed(() => state.favorites);

  async function handleDelete(id) {
    await dbOperations.removeBeatmap(id);
  }

  function openBeatmap(id) {
    window.open(`https://osu.ppy.sh/beatmapsets/${id}`, '_blank');
  }
</script>

<template>
  <div class="page-extra__beatmapsets js-audio--group" style="margin-bottom: 20px">
    <div
      v-for="beatmap in favorites"
      :key="beatmap.id"
      class="beatmapset-panel beatmapset-panel--size-extra js-audio--player"
      :data-audio-url="beatmap.audioUrl"
    >
      <a
        class="beatmapset-panel__cover-container"
        :href="`https://osu.ppy.sh/beatmapsets/${beatmap.id}`"
        @click.prevent="openBeatmap(beatmap.id)"
      >
        <div class="beatmapset-panel__cover-col beatmapset-panel__cover-col--play">
          <div
            class="beatmapset-cover beatmapset-cover--full"
            :style="{ '--bg': `url(${beatmap.cover})` }"
          ></div>
        </div>
        <div class="beatmapset-panel__cover-col beatmapset-panel__cover-col--info">
          <div
            class="beatmapset-cover beatmapset-cover--full"
            :style="{ '--bg': `url(${beatmap.cover})` }"
          ></div>
        </div>
      </a>

      <div class="beatmapset-panel__content">
        <div class="beatmapset-panel__play-container">
          <button class="beatmapset-panel__play js-audio--play" type="button">
            <span class="play-button"></span>
          </button>
          <div class="beatmapset-panel__play-progress">
            <div class="circular-progress circular-progress--beatmapset-panel" title="0 / 1">
              <div class="circular-progress__label">1</div>
              <div class="circular-progress__slice">
                <div class="circular-progress__circle"></div>
                <div class="circular-progress__circle circular-progress__circle--fill"></div>
              </div>
            </div>
          </div>
          <div class="beatmapset-panel__play-icons"></div>
        </div>

        <div class="beatmapset-panel__info">
          <div class="beatmapset-panel__info-row beatmapset-panel__info-row--title">
            <a
              class="beatmapset-panel__main-link u-ellipsis-overflow"
              :href="`https://osu.ppy.sh/beatmapsets/${beatmap.id}`"
              @click.prevent="openBeatmap(beatmap.id)"
            >
              {{ beatmap.title }}
            </a>
            <div class="beatmapset-panel__badge-container"></div>
          </div>
          <div class="beatmapset-panel__info-row beatmapset-panel__info-row--artist">
            <a
              class="beatmapset-panel__main-link u-ellipsis-overflow"
              :href="`https://osu.ppy.sh/beatmapsets/${beatmap.id}`"
              @click.prevent="openBeatmap(beatmap.id)"
            >
              by {{ beatmap.artist }}
            </a>
            <div class="beatmapset-panel__badge-container"></div>
          </div>
          <div class="beatmapset-panel__info-row beatmapset-panel__info-row--source">
            <div class="u-ellipsis-overflow"></div>
          </div>
          <div class="beatmapset-panel__info-row beatmapset-panel__info-row--mapper">
            <div class="u-ellipsis-overflow">
              谱师：
              <span class="beatmapset-panel__mapper-link">{{ beatmap.creator }}</span>
            </div>
          </div>
        </div>

        <div class="beatmapset-panel__menu-container">
          <div class="beatmapset-panel__menu">
            <button
              class="beatmapset-panel__menu-item"
              @click.stop="handleDelete(beatmap.id)"
              title="取消收藏"
              type="button"
            >
              <span class="fas fa-heart"></span>
            </button>
          </div>
        </div>
      </div>

      <button class="beatmapset-panel__mobile-expand" type="button">
        <span class="fas fa-angle-down"></span>
      </button>
    </div>

    <div
      v-if="favorites.length === 0"
      style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: hsl(var(--hsl-b3))"
    >
      <p>还没有收藏任何铺面</p>
      <p style="font-size: 12px; margin-top: 8px; opacity: 0.6">在铺面列表页点击星星图标即可收藏</p>
    </div>
  </div>
</template>

<style scoped>
  /* 确保封面正确显示 */
  .beatmapset-cover {
    background-image: var(--bg);
    background-size: cover;
    background-position: center;
  }
</style>
