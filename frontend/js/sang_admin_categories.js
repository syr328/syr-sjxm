/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：后台分类管理逻辑（列表、搜索、分页、新增、编辑、删除）
 */
(function () {
  'use strict';

  if (!sangAdmin.mountLayout('categories', '分类管理')) {
    return;
  }

  const sang_state = { page: 1, size: 8, kw: '', total: 0, list: [] };
  const sang_body = document.getElementById('sang_table_body');

  function sang_render() {
    if (sang_state.list.length === 0) {
      sang_body.innerHTML = '<tr><td colspan="8"><div class="sang_admin_empty">暂无分类数据</div></td></tr>';
    } else {
      sang_body.innerHTML = sang_state.list
        .map(
          (sang_c) => `<tr>
            <td>${sang_c.id}</td>
            <td><i class="${sangAdmin.escape(sang_c.icon || 'ri-apps-line')}" style="font-size:20px;"></i></td>
            <td style="font-weight:600;">${sangAdmin.escape(sang_c.name)}</td>
            <td>${sang_c.product_count}</td>
            <td>${sang_c.sort_order}</td>
            <td>${Number(sang_c.status) === 1 ? '<span class="sang_admin_tag sang_admin_tag--on">显示</span>' : '<span class="sang_admin_tag sang_admin_tag--off">隐藏</span>'}</td>
            <td>${sangAdmin.escape(sang_c.created_at || '')}</td>
            <td>
              <div class="sang_admin_actions">
                <button class="sang_admin_btn sang_admin_btn--ghost sang_admin_btn--sm" data-act="edit" data-id="${sang_c.id}" type="button">编辑</button>
                <button class="sang_admin_btn sang_admin_btn--danger sang_admin_btn--sm" data-act="del" data-id="${sang_c.id}" type="button">删除</button>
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
    sang_body.innerHTML = '<tr><td colspan="8"><div class="sang_admin_empty">加载中…</div></td></tr>';
    try {
      const sang_data = await sangAdmin.api(
        `/api/sang_admin/category/list?page=${sang_state.page}&size=${sang_state.size}&kw=${encodeURIComponent(sang_state.kw)}`
      );
      sang_state.list = sang_data.list;
      sang_state.total = sang_data.total;
      sang_state.page = sang_data.page;
      sang_render();
    } catch (sang_err) {
      console.error('[分类列表加载失败]', sang_err);
      sangAdmin.toast(sang_err.message);
    }
  }

  function sang_openModal(sang_category) {
    document.getElementById('sang_modal').classList.add('sang_admin_modal--show');
    document.getElementById('sang_modal_title').textContent = sang_category ? '编辑分类' : '新增分类';
    document.getElementById('sang_edit_id').value = sang_category ? sang_category.id : '';
    document.getElementById('sang_form_name').value = sang_category ? sang_category.name : '';
    document.getElementById('sang_form_icon').value = sang_category ? sang_category.icon || 'ri-apps-line' : 'ri-apps-line';
    document.getElementById('sang_form_sort').value = sang_category ? sang_category.sort_order : 99;
    document.getElementById('sang_form_status').value = sang_category ? String(sang_category.status) : '1';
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
    const sang_category = sang_state.list.find((sang_c) => Number(sang_c.id) === sang_id);
    if (!sang_category) {
      return;
    }

    if (sang_btn.dataset.act === 'edit') {
      sang_openModal(sang_category);
      return;
    }

    if (!confirm(`确定删除分类「${sang_category.name}」吗？`)) {
      return;
    }
    try {
      await sangAdmin.api('/api/sang_admin/category/' + sang_id, { method: 'DELETE' });
      sangAdmin.toast('删除分类成功');
      sang_load();
    } catch (sang_err) {
      console.error('[删除分类失败]', sang_err);
      sangAdmin.toast(sang_err.message);
    }
  });

  document.getElementById('sang_category_form').addEventListener('submit', async (sang_event) => {
    sang_event.preventDefault();
    const sang_id = document.getElementById('sang_edit_id').value;
    const sang_payload = {
      name: document.getElementById('sang_form_name').value.trim(),
      icon: document.getElementById('sang_form_icon').value.trim() || 'ri-apps-line',
      sort_order: Number(document.getElementById('sang_form_sort').value) || 0,
      status: document.getElementById('sang_form_status').value === '1' ? 1 : 0
    };
    if (!sang_payload.name) {
      sangAdmin.toast('请填写分类名称');
      return;
    }

    const sang_save_btn = document.getElementById('sang_save_btn');
    sang_save_btn.disabled = true;
    try {
      if (sang_id) {
        await sangAdmin.api('/api/sang_admin/category/' + sang_id, { method: 'PUT', body: sang_payload });
        sangAdmin.toast('修改分类成功');
      } else {
        await sangAdmin.api('/api/sang_admin/category', { method: 'POST', body: sang_payload });
        sangAdmin.toast('新增分类成功');
      }
      sang_closeModal();
      sang_load();
    } catch (sang_err) {
      console.error('[保存分类失败]', sang_err);
      sangAdmin.toast(sang_err.message);
    } finally {
      sang_save_btn.disabled = false;
    }
  });

  sang_load();
})();
