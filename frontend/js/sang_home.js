/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：首页逻辑（轮播动画、分类金刚区、热销与推荐商品）
 */
(function () {
  'use strict';

  const { api, escape, goodsCard, mountTabbar, toast } = window.sang;

  // ---------- 轮播 ----------
  const sang_track = document.getElementById('sang_swiper_track');
  const sang_dots_box = document.getElementById('sang_swiper_dots');
  const sang_total = sang_track ? sang_track.children.length : 0;
  let sang_index = 0;
  let sang_timer = null;

  function sang_goTo(sang_i) {
    if (!sang_track || sang_total === 0) {
      return;
    }
    sang_index = (sang_i + sang_total) % sang_total;
    sang_track.style.transform = `translateX(-${sang_index * 100}%)`;
    Array.from(sang_dots_box.children).forEach((sang_dot, sang_d_idx) => {
      sang_dot.className = 'sang_swiper_dot' + (sang_d_idx === sang_index ? ' sang_swiper_dot--active' : '');
    });
  }

  function sang_initSwiper() {
    if (!sang_track || sang_total === 0) {
      return;
    }
    for (let sang_i = 0; sang_i < sang_total; sang_i++) {
      const sang_dot = document.createElement('span');
      sang_dot.className = 'sang_swiper_dot' + (sang_i === 0 ? ' sang_swiper_dot--active' : '');
      sang_dot.addEventListener('click', () => sang_goTo(sang_i));
      sang_dots_box.appendChild(sang_dot);
    }

    sang_timer = setInterval(() => sang_goTo(sang_index + 1), 4200);

    // 触摸滑动切换
    let sang_start_x = 0;
    sang_track.addEventListener('touchstart', (sang_e) => {
      sang_start_x = sang_e.touches[0].clientX;
      clearInterval(sang_timer);
    }, { passive: true });
    sang_track.addEventListener('touchend', (sang_e) => {
      const sang_end_x = sang_e.changedTouches[0].clientX;
      const sang_diff = sang_end_x - sang_start_x;
      if (Math.abs(sang_diff) > 40) {
        sang_goTo(sang_index + (sang_diff < 0 ? 1 : -1));
      }
      sang_timer = setInterval(() => sang_goTo(sang_index + 1), 4200);
    });
  }

  // ---------- 分类 ----------
  async function sang_loadCategories() {
    const sang_box = document.getElementById('sang_cats');
    try {
      const sang_data = await api('/api/sang_category/list', { auth: false });
      sang_box.innerHTML = sang_data.list
        .map(
          (sang_c) => `<a class="sang_cats_item" href="list.html?categoryId=${sang_c.id}">
            <span class="sang_cats_icon"><i class="${escape(sang_c.icon || 'ri-apps-2-line')}"></i></span>
            <span>${escape(sang_c.name)}</span>
          </a>`
        )
        .join('');
    } catch (sang_err) {
      console.error('[首页分类加载失败]', sang_err);
      toast(sang_err.message);
    }
  }

  // ---------- 商品 ----------
  async function sang_loadHot() {
    const sang_box = document.getElementById('sang_hot');
    try {
      const sang_data = await api('/api/sang_product/hot', { auth: false });
      sang_box.innerHTML = sang_data.list.slice(0, 4).map(goodsCard).join('');
    } catch (sang_err) {
      console.error('[热销商品加载失败]', sang_err);
      sang_box.innerHTML = '<div class="sang_empty">商品加载失败，请稍后重试</div>';
    }
  }

  async function sang_loadAll() {
    const sang_box = document.getElementById('sang_all');
    try {
      const sang_data = await api('/api/sang_product/list?page=1&size=6&sort=sales', { auth: false });
      sang_box.innerHTML = sang_data.list.map(goodsCard).join('');
    } catch (sang_err) {
      console.error('[推荐商品加载失败]', sang_err);
      sang_box.innerHTML = '<div class="sang_empty">商品加载失败，请稍后重试</div>';
    }
  }

  sang_initSwiper();
  mountTabbar('home');
  sang_loadCategories();
  sang_loadHot();
  sang_loadAll();
})();
