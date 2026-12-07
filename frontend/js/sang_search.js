/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：搜索页逻辑（搜索历史、热门关键词、结果渲染）
 */
(function () {
  'use strict';

  const sang_history_key = 'sang_search_history';
  const sang_hot_words = ['Mate 60 Pro', 'P60 Pro', '笔记本', '耳机', '手表', '平板'];

  const sang_kw_input = document.getElementById('sang_kw');
  const sang_btn = document.getElementById('sang_do_search');
  const sang_panel = document.getElementById('sang_search_panel');
  const sang_result_panel = document.getElementById('sang_result_panel');
  const sang_result = document.getElementById('sang_result');
  const sang_result_count = document.getElementById('sang_result_count');
  const sang_history_box = document.getElementById('sang_history');
  const sang_hot_box = document.getElementById('sang_hot_words');

  // ---------- 搜索历史 ----------
  function sang_getHistory() {
    try {
      const sang_list = JSON.parse(localStorage.getItem(sang_history_key) || '[]');
      return Array.isArray(sang_list) ? sang_list : [];
    } catch (sang_err) {
      return [];
    }
  }

  function sang_addHistory(sang_kw) {
    let sang_list = sang_getHistory().filter((sang_x) => sang_x !== sang_kw);
    sang_list.unshift(sang_kw);
    sang_list = sang_list.slice(0, 8);
    localStorage.setItem(sang_history_key, JSON.stringify(sang_list));
  }

  function sang_renderHistory() {
    const sang_list = sang_getHistory();
    if (sang_list.length === 0) {
      sang_history_box.innerHTML = '<span style="font-size:12px;color:#b0b3ba;">暂无搜索历史</span>';
      return;
    }
    sang_history_box.innerHTML = sang_list
      .map(
        (sang_x) =>
          `<button class="sang_chip" type="button" data-kw="${sang.escape(sang_x)}">${sang.escape(sang_x)}</button>`
      )
      .join('');
  }

  function sang_renderHot() {
    sang_hot_box.innerHTML = sang_hot_words
      .map(
        (sang_x) =>
          `<button class="sang_chip" type="button" data-kw="${sang.escape(sang_x)}"><i class="ri-fire-line" style="color:#cf0a2c;margin-right:3px;"></i>${sang.escape(sang_x)}</button>`
      )
      .join('');
  }

  // ---------- 执行搜索 ----------
  async function sang_doSearch(sang_kw) {
    sang_kw = (sang_kw || '').trim();
    if (!sang_kw) {
      sang.toast('请输入搜索关键词');
      return;
    }
    sang_kw_input.value = sang_kw;
    sang_addHistory(sang_kw);
    sang_renderHistory();

    sang_panel.style.display = 'none';
    sang_result_panel.style.display = 'block';
    sang_result_count.textContent = '搜索中…';
    sang_result.innerHTML = '<div class="sang_empty" style="grid-column:1/-1;"><i class="ri-loader-4-line"></i><p>正在搜索</p></div>';

    try {
      const sang_data = await sang.api('/api/sang_product/search?kw=' + encodeURIComponent(sang_kw) + '&size=30');
      sang_result_count.textContent = `“${sang_kw}” 共找到 ${sang_data.total} 件商品`;
      if (!sang_data.list || sang_data.list.length === 0) {
        sang_result.innerHTML =
          '<div class="sang_empty" style="grid-column:1/-1;"><i class="ri-search-eye-line"></i><p>没有找到相关商品，换个关键词试试</p></div>';
        return;
      }
      sang_result.innerHTML = sang_data.list.map(sang.goodsCard).join('');
    } catch (sang_err) {
      console.error('[搜索失败]', sang_err);
      sang_result_count.textContent = '';
      sang_result.innerHTML = `<div class="sang_empty" style="grid-column:1/-1;"><i class="ri-error-warning-line"></i><p>${sang.escape(sang_err.message)}</p></div>`;
    }
  }

  // ---------- 事件绑定 ----------
  sang_btn.addEventListener('click', () => sang_doSearch(sang_kw_input.value));

  sang_kw_input.addEventListener('keydown', (sang_event) => {
    if (sang_event.key === 'Enter') {
      sang_event.preventDefault();
      sang_doSearch(sang_kw_input.value);
    }
  });

  document.getElementById('sang_search_panel').addEventListener('click', (sang_event) => {
    const sang_target = sang_event.target.closest('[data-kw]');
    if (sang_target) {
      sang_doSearch(sang_target.dataset.kw);
    }
  });

  document.getElementById('sang_clear_history').addEventListener('click', () => {
    localStorage.removeItem(sang_history_key);
    sang_renderHistory();
    sang.toast('已清空搜索历史');
  });

  // ---------- 初始化 ----------
  sang_renderHistory();
  sang_renderHot();
  sang.mountTabbar('');

  const sang_initial_kw = sang.query('kw');
  if (sang_initial_kw) {
    sang_doSearch(sang_initial_kw);
  }
})();
