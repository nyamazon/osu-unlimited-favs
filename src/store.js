import { reactive } from 'vue';
import Dexie from 'dexie';

// 数据库
export const db = new Dexie('OsuUnlimitedFav');
db.version(1).stores({
  beatmaps: 'id, title, artist, creator, cover, audioUrl, bpm, tags',
});

// 全局状态
export const state = reactive({
  isSidebarOpen: false,
  refreshTrigger: 0,
  favorites: [],
});

// 数据库操作
export const dbOperations = {
  async addBeatmap(beatmap) {
    try {
      await db.beatmaps.add(beatmap);
      state.refreshTrigger++;
      await this.loadFavorites();
      return true;
    } catch (error) {
      console.error('添加收藏失败:', error);
      return false;
    }
  },

  async removeBeatmap(id) {
    try {
      await db.beatmaps.delete(id);
      state.refreshTrigger++;
      await this.loadFavorites();
      return true;
    } catch (error) {
      console.error('删除收藏失败:', error);
      return false;
    }
  },

  async isFavorited(id) {
    try {
      const beatmap = await db.beatmaps.get(id);
      return !!beatmap;
    } catch (error) {
      console.error('检查收藏状态失败:', error);
      return false;
    }
  },

  async getAllBeatmaps() {
    try {
      return await db.beatmaps.toArray();
    } catch (error) {
      console.error('获取收藏列表失败:', error);
      return [];
    }
  },

  async searchBeatmaps(keyword) {
    try {
      const lowerKeyword = keyword.toLowerCase();
      return await db.beatmaps
        .filter(
          (beatmap) =>
            beatmap.title.toLowerCase().includes(lowerKeyword) ||
            beatmap.artist.toLowerCase().includes(lowerKeyword) ||
            beatmap.creator.toLowerCase().includes(lowerKeyword)
        )
        .toArray();
    } catch (error) {
      console.error('搜索收藏失败:', error);
      return [];
    }
  },

  async loadFavorites() {
    state.favorites = await this.getAllBeatmaps();
  },
};

dbOperations.loadFavorites();
