/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：后台商品管理逻辑（列表、搜索、分页、新增、编辑、删除）
 */
(function () {
  'use strict';

  if (!sangAdmin.mountLayout('products', '商品管理')) {
    return;
  }

  const sang_state = { page: 1, size: 8, kw: '', total: 0, list: [], categories: [] };
  const sang_body = document.getElementById('sang_table_body');

  async function sang_loadCategories() {
    const sang_data = await sangAdmin.api('/api/sang_category/list', { auth: false });
    sang_state.categories = sang_data.list || [];
    document.getElementById('sang_form_category').innerHTML = sang_state.categories
      .map((sang_c) => `<option value="${sang_c.id}">${sangAdmin.escape(sang_c.name)}</option>`)
      .join('');
  }

  function sang_render() {
    if (sang_state.list.length === 0) {
      sang_body.innerHTML = '<tr><td colspan="10"><div class="sang_admin_empty">暂无商品数据</div></td></tr>';
    } else {
      sang_body.innerHTML = sang_state.list
        .map(
          (sang_p) => `<tr>
            <td>${sang_p.id}</td>
            <td><img class="sang_admin_thumb" src="../${sangAdmin.escape(sang_p.cover)}" alt="封面"></td>
            <td>
              <div style="font-weight:600;">${sangAdmin.escape(sang_p.name)}</div>
              <div style="font-size:11px;color:#8b909a;">${sangAdmin.escape(sang_p.subtitle || '')}</div>
            </td>
            <td>${sangAdmin.escape(sang_p.category_name || '-')}</td>
            <td>¥${sangAdmin.money(sang_p.price)}</td>
            <td>${sang_p.stock}</td>
            <td>${sang_p.sales}</td>
            <td>${Number(sang_p.is_hot) === 1 ? '<span class="sang_admin_tag sang_admin_tag--on">是</span>' : '<span class="sang_admin_tag">否</span>'}</td>
            <td>${Number(sang_p.status) === 1 ? '<span class="sang_admin_tag sang_admin_tag--on">上架</span>' : '<span class="sang_admin_tag sang_admin_tag--off">下架</span>'}</td>
            <td>
              <div class="sang_admin_actions">
                <button class="sang_admin_btn sang_admin_btn--ghost sang_admin_btn--sm" data-act="edit" data-id="${sang_p.id}" type="button">编辑</button>
                <button class="sang_admin_btn sang_admin_btn--danger sang_admin_btn--sm" data-act="del" data-id="${sang_p.id}" type="button">删除</button>
              </div>
            </td>
          </tr>`
        )
        .join('');
    }

    const sang_max_page = Math.max(Math.ceil(sang_state.total / sang_state.size), 1);
    document.getElementById('sang_page_info').textContent =
      `第 ${sang_state.page} / ${sang_max_page} 页，共 ${sang_state.total} 条`;
    document.getElementById('sang_prev_btn').disabled = sang_state.page <= 1;
    document.getElementById('sang_next_btn').disabled = sang_state.page >= sang_max_page;
  }

  async function sang_load() {
    sang_body.innerHTML = '<tr><td colspan="10"><div class="sang_admin_empty">加载中…</div></td></tr>';
    try {
      const sang_data = await sangAdmin.api(
        `/api/sang_admin/product/list?page=${sang_state.page}&size=${sang_state.size}&kw=${encodeURIComponent(sang_state.kw)}`
      );
      sang_state.list = sang_data.list;
      sang_state.total = sang_data.total;
      sang_state.page = sang_data.page;
      sang_render();
    } catch (sang_err) {
      console.error('[商品列表加载失败]', sang_err);
      sangAdmin.toast(sang_err.message);
    }
  }

  function sang_openModal(sang_product) {
    document.getElementById('sang_modal').classList.add('sang_admin_modal--show');
    document.getElementById('sang_modal_title').textContent = sang_product ? '编辑商品' : '新增商品';
    document.getElementById('sang_edit_id').value = sang_product ? sang_product.id : '';
    document.getElementById('sang_form_name').value = sang_product ? sang_product.name : '';
    document.getElementById('sang_form_category').value = sang_product ? sang_product.category_id : sang_state.categories[0]?.id || '';
    document.getElementById('sang_form_price').value = sang_product ? sang_product.price : '';
    document.getElementById('sang_form_original').value = sang_product && sang_product.original_price ? sang_product.original_price : '';
    document.getElementById('sang_form_subtitle').value = sang_product ? sang_product.subtitle || '' : '';
    document.getElementById('sang_form_cover').value = sang_product ? sang_product.cover : '';
    document.getElementById('sang_form_stock').value = sang_product ? sang_product.stock : 100;
    document.getElementById('sang_form_sales').value = sang_product ? sang_product.sales : 0;
    document.getElementById('sang_form_tags').value = sang_product ? sang_product.tags || '' : '';
    document.getElementById('sang_form_specs').value = sang_product ? sang_product.specs || '' : '';
    document.getElementById('sang_form_description').value = sang_product ? sang_product.description || '' : '';
    document.getElementById('sang_form_hot').value = sang_product ? String(sang_product.is_hot) : '0';
    document.getElementById('sang_form_status').value = sang_product ? String(sang_product.status) : '1';
  }

  function sang_closeModal() {
    document.getElementById('sang_modal').classList.remove('sang_admin_modal--show');
  }

  document.getElementById('sang_add_btn').addEventListener('click', () => sang_openModal(null));
  document.getElementById('sang_cancel_btn').addEventListener('click', sang_closeModal);

  document.getElementById('sang_search_btn').addEventListener('click', () => {
    sang_state.kw = document.getElementById('sang_kw').value.trim();
    sang_state.page = 1;
    sang_load();
  });
  document.getElementById('sang_kw').addEventListener('keydown', (sang_event) => {
    if (sang_event.key === 'Enter') {
      sang_state.kw = sang_event.target.value.trim();
      sang_state.page = 1;
      sang_load();
    }
  });
  document.getElementById('sang_reset_btn').addEventListener('click', () => {
    document.getElementById('sang_kw').value = '';
    sang_state.kw = '';
    sang_state.page = 1;
    sang_load();
  });

  document.getElementById('sang_prev_btn').addEventListener('click', () => {
    if (sang_state.page > 1) {
      sang_state.page -= 1;
      sang_load();
    }
  });
  document.getElementById('sang_next_btn').addEventListener('click', () => {
    sang_state.page += 1;
    sang_load();
  });

  sang_body.addEventListener('click', async (sang_event) => {
    const sang_btn = sang_event.target.closest('[data-act]');
    if (!sang_btn) {
      return;
    }
    const sang_id = Number(sang_btn.dataset.id);
    const sang_product = sang_state.list.find((sang_p) => Number(sang_p.id) === sang_id);
    if (!sang_product) {
      return;
    }

    if (sang_btn.dataset.act === 'edit') {
      sang_openModal(sang_product);
      return;
    }

    if (!confirm(`确定删除商品「${sang_product.name}」吗？该操作不可恢复。`)) {
      return;
    }
    try {
      await sangAdmin.api('/api/sang_admin/product/' + sang_id, { method: 'DELETE' });
      sangAdmin.toast('删除商品成功');
      sang_load();
    } catch (sang_err) {
      console.error('[删除商品失败]', sang_err);
      sangAdmin.toast(sang_err.message);
    }
  });

  document.getElementById('sang_product_form').addEventListener('submit', async (sang_event) => {
    sang_event.preventDefault();
    const sang_id = document.getElementById('sang_edit_id').value;
    const sang_payload = {
      name: document.getElementById('sang_form_name').value.trim(),
      category_id: Number(document.getElementById('sang_form_category').value),
      price: Number(document.getElementById('sang_form_price').value),
      original_price: document.getElementById('sang_form_original').value || null,
      subtitle: document.getElementById('sang_form_subtitle').value.trim(),
      cover: document.getElementById('sang_form_cover').value.trim(),
      stock: Number(document.getElementById('sang_form_stock').value) || 0,
      sales: Number(document.getElementById('sang_form_sales').value) || 0,
      tags: document.getElementById('sang_form_tags').value.trim(),
      specs: document.getElementById('sang_form_specs').value.trim(),
      description: document.getElementById('sang_form_description').value.trim(),
      is_hot: document.getElementById('sang_form_hot').value === '1',
      status: document.getElementById('sang_form_status').value === '1' ? 1 : 0
    };

    if (!sang_payload.name || !sang_payload.category_id || !sang_payload.price || !sang_payload.cover) {
      sangAdmin.toast('请填写名称、分类、售价和封面图');
      return;
    }

    const sang_save_btn = document.getElementById('sang_save_btn');
    sang_save_btn.disabled = true;
    try {
      if (sang_id) {
        await sangAdmin.api('/api/sang_admin/product/' + sang_id, { method: 'PUT', body: sang_payload });
        sangAdmin.toast('修改商品成功');
      } else {
        await sangAdmin.api('/api/sang_admin/product', { method: 'POST', body: sang_payload });
        sangAdmin.toast('新增商品成功');
      }
      sang_closeModal();
      sang_load();
    } catch (sang_err) {
      console.error('[保存商品失败]', sang_err);
      sangAdmin.toast(sang_err.message);
    } finally {
      sang_save_btn.disabled = false;
    }
  });

  (async function sang_init() {
    try {
      await sang_loadCategories();
      await sang_load();
    } catch (sang_err) {
      console.error('[初始化失败]', sang_err);
      sangAdmin.toast(sang_err.message);
    }
  })();
})();
