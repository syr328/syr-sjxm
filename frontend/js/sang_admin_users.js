/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：后台用户管理逻辑（列表、搜索、分页、编辑、删除）
 */
(function () {
  'use strict';

  if (!sangAdmin.mountLayout('users', '用户管理')) {
    return;
  }

  const sang_state = { page: 1, size: 8, kw: '', total: 0, list: [] };
  const sang_body = document.getElementById('sang_table_body');

  function sang_render() {
    if (sang_state.list.length === 0) {
      sang_body.innerHTML = '<tr><td colspan="11"><div class="sang_admin_empty">暂无用户数据</div></td></tr>';
    } else {
      sang_body.innerHTML = sang_state.list
        .map(
          (sang_u) => `<tr>
            <td>${sang_u.id}</td>
            <td><img class="sang_admin_thumb" style="border-radius:50%;" src="../${sangAdmin.escape(sang_u.avatar || 'images/avatar/sang_avatar.jpg')}" alt="头像"></td>
            <td style="font-weight:600;">${sangAdmin.escape(sang_u.username)}</td>
            <td>${sangAdmin.escape(sang_u.nickname)}</td>
            <td>${sangAdmin.escape(sang_u.phone || '-')}</td>
            <td>${sang_u.points}</td>
            <td>${sangAdmin.escape(sang_u.member_level || 'V0等级')}</td>
            <td>${Number(sang_u.role) === 1 ? '<span class="sang_admin_tag sang_admin_tag--on">管理员</span>' : '<span class="sang_admin_tag">用户</span>'}</td>
            <td>${Number(sang_u.status) === 1 ? '<span class="sang_admin_tag sang_admin_tag--on">正常</span>' : '<span class="sang_admin_tag sang_admin_tag--off">禁用</span>'}</td>
            <td>${sangAdmin.escape(sang_u.created_at || '')}</td>
            <td>
              <div class="sang_admin_actions">
                <button class="sang_admin_btn sang_admin_btn--ghost sang_admin_btn--sm" data-act="edit" data-id="${sang_u.id}" type="button">编辑</button>
                <button class="sang_admin_btn sang_admin_btn--danger sang_admin_btn--sm" data-act="del" data-id="${sang_u.id}" type="button">删除</button>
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
    sang_body.innerHTML = '<tr><td colspan="11"><div class="sang_admin_empty">加载中…</div></td></tr>';
    try {
      const sang_data = await sangAdmin.api(
        `/api/sang_admin/user/list?page=${sang_state.page}&size=${sang_state.size}&kw=${encodeURIComponent(sang_state.kw)}`
      );
      sang_state.list = sang_data.list;
      sang_state.total = sang_data.total;
      sang_state.page = sang_data.page;
      sang_render();
    } catch (sang_err) {
      console.error('[用户列表加载失败]', sang_err);
      sangAdmin.toast(sang_err.message);
    }
  }

  function sang_openModal(sang_user) {
    document.getElementById('sang_modal').classList.add('sang_admin_modal--show');
    document.getElementById('sang_edit_id').value = sang_user.id;
    document.getElementById('sang_form_nickname').value = sang_user.nickname || '';
    document.getElementById('sang_form_phone').value = sang_user.phone || '';
    document.getElementById('sang_form_points').value = sang_user.points || 0;
    document.getElementById('sang_form_level').value = sang_user.member_level || 'V0等级';
    document.getElementById('sang_form_status').value = String(sang_user.status);
  }

  function sang_closeModal() {
    document.getElementById('sang_modal').classList.remove('sang_admin_modal--show');
  }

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
    const sang_user = sang_state.list.find((sang_u) => Number(sang_u.id) === sang_id);
    if (!sang_user) {
      return;
    }

    if (sang_btn.dataset.act === 'edit') {
      sang_openModal(sang_user);
      return;
    }

    if (!confirm(`确定删除用户「${sang_user.nickname || sang_user.username}」吗？`)) {
      return;
    }
    try {
      await sangAdmin.api('/api/sang_admin/user/' + sang_id, { method: 'DELETE' });
      sangAdmin.toast('删除用户成功');
      sang_load();
    } catch (sang_err) {
      console.error('[删除用户失败]', sang_err);
      sangAdmin.toast(sang_err.message);
    }
  });

  document.getElementById('sang_user_form').addEventListener('submit', async (sang_event) => {
    sang_event.preventDefault();
    const sang_id = document.getElementById('sang_edit_id').value;
    const sang_payload = {
      nickname: document.getElementById('sang_form_nickname').value.trim(),
      phone: document.getElementById('sang_form_phone').value.trim(),
      points: Number(document.getElementById('sang_form_points').value) || 0,
      member_level: document.getElementById('sang_form_level').value,
      status: document.getElementById('sang_form_status').value === '1' ? 1 : 0
    };
    if (!sang_payload.nickname) {
      sangAdmin.toast('请填写昵称');
      return;
    }

    const sang_save_btn = document.getElementById('sang_save_btn');
    sang_save_btn.disabled = true;
    try {
      await sangAdmin.api('/api/sang_admin/user/' + sang_id, { method: 'PUT', body: sang_payload });
      sangAdmin.toast('修改用户成功');
      sang_closeModal();
      sang_load();
    } catch (sang_err) {
      console.error('[保存用户失败]', sang_err);
      sangAdmin.toast(sang_err.message);
    } finally {
      sang_save_btn.disabled = false;
    }
  });

  sang_load();
})();
