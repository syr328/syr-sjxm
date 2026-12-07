/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：商品列表页逻辑（分类切换、排序、分页加载）
 */
(function () {
  'use strict';

  const { api, escape, goodsCard, mountTabbar, query, toast } = window.sang;

  const sang_state = {
    categoryId: Number(query('categoryId')) || 0,
    sort: 'default',
    page: 1,
    size: 10,
    total: 0,
    loading: false
  };

  const sang_chips = document.getElementById('sang_chips');
  const sang_grid = document.getElementById('sang_list');
  const sang_count = document.getElementById('sang_list_count');
  const sang_more = document.getElementById('sang_loadmore');
  const sang_more_btn = document.getElementById('sang_more_btn');
  const sang_title = document.getElementById('sang_list_title');

  async function sang_loadCategories() {
    try {
      const sang_data = await api('/api/sang_category/list', { auth: false });
      const sang_all = `<button class="sang_chip${sang_state.categoryId === 0 ? ' sang_chip--active' : ''}" data-id="0">全部</button>`;
      const sang_items = sang_data.list
        .map(
          (sang_c) =>
            `<button class="sang_chip${sang_state.categoryId === sang_c.id ? ' sang_chip--active' : ''}" data-id="${sang_c.id}">${escape(sang_c.name)}</button>`
        )
        .join('');
      sang_chips.innerHTML = sang_all + sang_items;

      const sang_current = sang_data.list.find((sang_c) => sang_c.id === sang_state.categoryId);
      if (sang_current) {
        sang_title.textContent = sang_current.name;
      }
    } catch (sang_err) {
      console.error('[分类加载失败]', sang_err);
    }
  }

  async function sang_loadProducts(sang_append) {
    if (sang_state.loading) {
      return;
    }
    sang_state.loading = true;

    try {
      const sang_url = `/api/sang_product/list?page=${sang_state.page}&size=${sang_state.size}&categoryId=${sang_state.categoryId}&sort=${sang_state.sort}`;
      const sang_data = await api(sang_url, { auth: false });
      sang_state.total = sang_data.total;

      const sang_html = sang_data.list.map(goodsCard).join('');
      if (sang_append) {
        sang_grid.insertAdjacentHTML('beforeend', sang_html);
      } else {
        sang_grid.innerHTML = sang_html;
      }

      sang_count.textContent = `共 ${sang_data.total} 件商品`;
      if (sang_data.list.length === 0 && !sang_append) {
        sang_grid.innerHTML = '<div class="sang_empty"><i class="ri-inbox-line"></i>该分类下暂无商品</div>';
      }

      const sang_loaded = sang_state.page * sang_state.size;
      sang_more.style.display = sang_loaded < sang_state.total ? 'flex' : 'none';
    } catch (sang_err) {
      console.error('[商品列表加载失败]', sang_err);
      toast(sang_err.message);
    } finally {
      sang_state.loading = false;
    }
  }

  sang_chips.addEventListener('click', (sang_e) => {
    const sang_btn = sang_e.target.closest('.sang_chip');
    if (!sang_btn) {
      return;
    }
    sang_state.categoryId = Number(sang_btn.dataset.id);
    sang_state.page = 1;
    Array.from(sang_chips.children).forEach((sang_c) => sang_c.classList.remove('sang_chip--active'));
    sang_btn.classList.add('sang_chip--active');
    const sang_text = sang_btn.textContent;
    sang_title.textContent = sang_text === '全部' ? '全部商品' : sang_text;
    sang_loadProducts(false);
  });

  document.getElementById('sang_sort').addEventListener('click', (sang_e) => {
    const sang_btn = sang_e.target.closest('button');
    if (!sang_btn) {
      return;
    }
    sang_state.sort = sang_btn.dataset.sort;
    sang_state.page = 1;
    Array.from(sang_e.currentTarget.children).forEach((sang_b) => sang_b.classList.remove('sang_sort--active'));
    sang_btn.classList.add('sang_sort--active');
    sang_loadProducts(false);
  });

  sang_more_btn.addEventListener('click', () => {
    sang_state.page += 1;
    sang_loadProducts(true);
  });

  mountTabbar('list');
  sang_loadCategories();
  sang_loadProducts(false);
})();
