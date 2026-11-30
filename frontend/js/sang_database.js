/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：数据库连接测试页面逻辑，调用后端 /api/sang_database/test-connection 接口
 */
(function () {
  'use strict';

  const sang_api_url = '/api/sang_database/test-connection';

  const sang_form = document.getElementById('sang_db_form');
  const sang_user_input = document.getElementById('sang_db_user');
  const sang_password_input = document.getElementById('sang_db_password');
  const sang_submit_btn = document.getElementById('sang_db_submit');
  const sang_status = document.getElementById('sang_db_status');

  // 更新状态提示：type 取 default / loading / success / error
  function sang_set_status(sang_type, sang_title, sang_detail) {
    sang_status.className = 'sang_db_status' + (sang_type === 'default' ? '' : ` sang_db_status--${sang_type}`);
    sang_status.innerHTML = '';

    const sang_title_el = document.createElement('strong');
    sang_title_el.textContent = sang_title;
    sang_status.appendChild(sang_title_el);

    if (sang_detail) {
      const sang_detail_el = document.createElement('span');
      sang_detail_el.className = 'sang_db_detail';
      sang_detail_el.textContent = sang_detail;
      sang_status.appendChild(sang_detail_el);
    }
  }

  // 提交表单，测试数据库连接
  async function sang_handle_submit(sang_event) {
    sang_event.preventDefault();

    const sang_user = sang_user_input.value.trim();
    const sang_password = sang_password_input.value.trim();

    if (!sang_user || !sang_password) {
      sang_set_status('error', '请填写完整的数据库用户名和密码');
      return;
    }

    sang_submit_btn.disabled = true;
    sang_submit_btn.textContent = '连接中…';
    sang_set_status('loading', '正在测试数据库连接…');

    try {
      const sang_response = await fetch(sang_api_url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: sang_user, password: sang_password })
      });
      const sang_result = await sang_response.json();
      console.log('[数据库连接测试] 服务器响应：', sang_result);

      if (sang_result.code === 0) {
        const sang_data = sang_result.data || {};
        sang_set_status(
          'success',
          sang_result.msg,
          `MySQL 版本：${sang_data.version || '未知'}｜主机：${sang_data.host || '未知'}｜用户：${sang_data.user || sang_user}`
        );
      } else {
        sang_set_status('error', sang_result.msg || '数据库连接失败');
      }
    } catch (sang_err) {
      console.error('[数据库连接测试] 请求异常：', sang_err);
      sang_set_status('error', '请求失败，请确认后端服务已启动（端口 8212）', String(sang_err));
    } finally {
      sang_submit_btn.disabled = false;
      sang_submit_btn.textContent = '测试连接';
    }
  }

  sang_form.addEventListener('submit', sang_handle_submit);

  console.log('[华为商城 App] 数据库连接测试页面加载完成，接口地址：', sang_api_url);
})();
