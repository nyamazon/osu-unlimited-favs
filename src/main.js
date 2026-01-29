import { createApp } from 'vue';
import './style.css';
import App from './App.vue';
import { state, dbOperations } from './store.js';

// 提取铺面信息
function extractBeatmapInfo(panel) {
  try {
    const id =
      panel.getAttribute('data-beatmapset-id') ||
      panel.querySelector('a')?.href?.match(/beatmapsets\/(\d+)/)?.[1];

    if (!id) return null;

    // 音频预览 URL
    const audioUrl = panel.getAttribute('data-audio-url') || '';

    // 从 .beatmapset-cover 的 --bg CSS 变量提取封面
    const coverEl = panel.querySelector('.beatmapset-cover');
    let cover = '';
    if (coverEl) {
      const bgStyle = coverEl.style.getPropertyValue('--bg');
      cover = bgStyle?.match(/url\(["']?(.+?)["']?\)/)?.[1] || '';
    }

    // 标题
    const titleEl = panel.querySelector(
      '.beatmapset-panel__info-row--title .beatmapset-panel__main-link'
    );
    const title = titleEl?.textContent?.trim() || '未知标题';

    // 艺术家 (需要去掉 "by " 前缀)
    const artistEl = panel.querySelector(
      '.beatmapset-panel__info-row--artist .beatmapset-panel__main-link'
    );
    let artist = artistEl?.textContent?.trim() || '未知艺术家';
    artist = artist.replace(/^by\s+/, '');

    // 创建者
    const creatorEl = panel.querySelector(
      '.beatmapset-panel__info-row--mapper .beatmapset-panel__mapper-link'
    );
    const creator = creatorEl?.textContent?.trim() || '未知创建者';

    return {
      id: parseInt(id),
      title,
      artist,
      creator,
      cover,
      audioUrl,
      tags: `${title} ${artist} ${creator}`.toLowerCase(),
    };
  } catch (error) {
    console.error('提取铺面信息失败:', error);
    return null;
  }
}

// 注入收藏图标
async function injectFavoriteIcon(panel) {
  // 避免重复注入
  if (panel.querySelector('.osu-fav-icon')) return;

  // 只在铺面列表页注入,个人主页不注入
  if (window.location.pathname.startsWith('/users/')) return;

  const beatmapInfo = extractBeatmapInfo(panel);
  if (!beatmapInfo) return;

  // 检查收藏状态
  const isFavorited = await dbOperations.isFavorited(beatmapInfo.id);

  const iconContainer = document.createElement('button');
  iconContainer.className = 'beatmapset-panel__menu-item osu-fav-icon';

  // 空心星星 SVG
  const starOutline = `<path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" fill="none" stroke="currentColor" stroke-width="2"/>`;
  // 实心星星 SVG
  const starFilled = `<path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" stroke="currentColor" stroke-width="2"/>`;

  iconContainer.innerHTML = `
    <svg viewBox="0 0 24 24" width="13" height="13" fill="${isFavorited ? '#FFD700' : 'currentColor'}">
      ${isFavorited ? starFilled : starOutline}
    </svg>
  `;
  iconContainer.title = isFavorited ? '取消收藏' : '添加收藏';

  iconContainer.addEventListener('click', async (e) => {
    e.stopPropagation();
    e.preventDefault();

    const currentStatus = await dbOperations.isFavorited(beatmapInfo.id);

    if (currentStatus) {
      await dbOperations.removeBeatmap(beatmapInfo.id);
      iconContainer.querySelector('svg').setAttribute('fill', 'currentColor');
      iconContainer.querySelector('svg').innerHTML = starOutline;
      iconContainer.title = '添加收藏';
    } else {
      await dbOperations.addBeatmap(beatmapInfo);
      iconContainer.querySelector('svg').setAttribute('fill', '#FFD700');
      iconContainer.querySelector('svg').innerHTML = starFilled;
      iconContainer.title = '取消收藏';
    }
  });

  // 插入图标
  const menuContainer = panel.querySelector('.beatmapset-panel__menu');
  if (menuContainer) {
    menuContainer.insertBefore(iconContainer, menuContainer.firstChild);
  } else {
    const infoContainer = panel.querySelector('.beatmapset-panel__info');
    if (infoContainer) {
      infoContainer.appendChild(iconContainer);
    } else {
      panel.appendChild(iconContainer);
    }
  }
}

// 监听页面变化
function observeBeatmapPanels() {
  document.querySelectorAll('.beatmapset-panel').forEach(injectFavoriteIcon);

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === 1) {
          if (node.classList?.contains('beatmapset-panel')) {
            injectFavoriteIcon(node);
          }
          node.querySelectorAll?.('.beatmapset-panel').forEach(injectFavoriteIcon);
        }
      });
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
}

// 检测是否在个人主页
function isUserProfilePage() {
  const isProfile = /^\/users\/\d+/.test(window.location.pathname);
  console.log('[DEBUG] isUserProfilePage:', isProfile, 'pathname:', window.location.pathname);
  return isProfile;
}

// 在个人面板注入本地收藏
function injectLocalFavoritesSection() {
  console.log('[DEBUG] injectLocalFavoritesSection 开始执行');

  // 查找 beatmaps 内容区域（div.js-sortable--page 元素）
  const beatmapsPage = document.querySelector('div.js-sortable--page[data-page-id="beatmaps"]');
  console.log('[DEBUG] beatmapsPage:', beatmapsPage);

  if (!beatmapsPage) {
    console.log('[DEBUG] 未找到 beatmapsPage，退出');
    return;
  }

  const pageExtra = beatmapsPage.querySelector('.page-extra');
  console.log('[DEBUG] pageExtra:', pageExtra);
  if (!pageExtra) {
    console.log('[DEBUG] 未找到 pageExtra，退出');
    return;
  }

  const existingSection = document.getElementById('local-favorites-section');
  console.log('[DEBUG] existingSection:', existingSection);
  if (existingSection) {
    console.log('[DEBUG] 本地收藏区域已存在，退出');
    return;
  }

  console.log('[DEBUG] 开始创建本地收藏区域');
  const section = document.createElement('div');
  section.id = 'local-favorites-section';
  section.className = 'page-extra';
  section.innerHTML = `
    <h2 class="title title--page-extra-smallsa">
      <span class="title__text">本地收藏</span>
      <span class="title__count">${state.favorites.length}</span>
    </h2>
    <div id="local-favorites-app"></div>
  `;

  // 插入到 page-extra 的下面（作为兄弟元素）
  pageExtra.parentNode.insertBefore(section, pageExtra.nextSibling);
  console.log('[DEBUG] 本地收藏区域已插入 DOM');

  const app = createApp(App);
  app.mount('#local-favorites-app');
}

// 监听路由变化
function setupRouteListener() {
  // 监听 popstate (浏览器前进后退)
  window.addEventListener('popstate', handleRouteChange);

  // 监听 pushState 和 replaceState (SPA 路由切换)
  const originalPushState = history.pushState;
  const originalReplaceState = history.replaceState;

  history.pushState = function (...args) {
    originalPushState.apply(this, args);
    handleRouteChange();
  };

  history.replaceState = function (...args) {
    originalReplaceState.apply(this, args);
    handleRouteChange();
  };
}

// 设置本地收藏区域监听器
function setupLocalFavoritesObserver() {
  console.log('[DEBUG] setupLocalFavoritesObserver 开始执行');

  // 先尝试立即注入
  injectLocalFavoritesSection();

  // 持续监听 beatmaps 内容区域的出现（懒加载情况）
  const observer = new MutationObserver(() => {
    const hasBeatmaps = document.querySelector('div.js-sortable--page[data-page-id="beatmaps"]');
    const hasSection = document.getElementById('local-favorites-section');

    if (hasBeatmaps && !hasSection) {
      console.log('[DEBUG] MutationObserver 检测到 beatmaps 区域出现，开始注入');
      injectLocalFavoritesSection();
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
  console.log('[DEBUG] MutationObserver 已设置');

  return observer;
}

// 处理路由变化
function handleRouteChange() {
  console.log('[DEBUG] handleRouteChange 触发，当前路径:', window.location.pathname);

  // 延迟执行，等待 DOM 更新
  setTimeout(() => {
    if (isUserProfilePage()) {
      console.log('[DEBUG] 检测到个人主页，设置监听器');
      setupLocalFavoritesObserver();
    }
  }, 100);
}

// 初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

function init() {
  observeBeatmapPanels();
  setupRouteListener();

  if (isUserProfilePage()) {
    setupLocalFavoritesObserver();
  }
}
