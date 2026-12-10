/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：后台管理公共脚本（管理员登录态、接口封装、布局、提示、工具）
 */
(function (sang_win) {
  'use strict';

  const sang_admin_token_key = 'sang_admin_token';
  const sang_admin_user_key = 'sang_admin_user';

  function sang_getToken() {
    return localStorage.getItem(sang_admin_token_key) || '';
  }

  function sang_getUser() {
    try {
      return JSON.parse(localStorage.getItem(sang_admin_user_key) || 'null');
    } catch (sang_err) {
      return null;
    }
  }

  function sang_setLogin(sang_token, sang_user) {
    localStorage.setItem(sang_admin_token_key, sang_token);
    localStorage.setItem(sang_admin_user_key, JSON.stringify(sang_user || {}));
  }

  function sang_clearLogin() {
    localStorage.removeItem(sang_admin_token_key);
    localStorage.removeItem(sang_admin_user_key);
  }

  // 接口请求：自动携带管理员 token，401 跳登录页
  async function sang_api(sang_path, sang_options = {}) {
    const sang_headers = { 'Content-Type': 'application/json' };
    if (sang_options.auth !== false && sang_getToken()) {
      sang_headers.Authorization = 'Bearer ' + sang_getToken();
    }
    let sang_response;
    try {
      sang_response = await fetch(sang_path, {
        method: sang_options.method || 'GET',
        headers: sang_headers,
        body: sang_options.body ? JSON.stringify(sang_options.body) : undefined
      });
    } catch (sang_err) {
      console.error('[后台请求失败]', sang_path, sang_err);
      throw new Error('网络异常，请确认后端服务已启动');
    }

    const sang_result = await sang_response.json().catch(() => ({}));
    console.log('[后台接口响应]', sang_path, sang_result);

    if (sang_response.status === 401) {
      sang_clearLogin();
      location.href = 'login.html';
      throw new Error(sang_result.msg || '登录已过期');
    }
    if (sang_result.code !== 0) {
      throw new Error(sang_result.msg || '请求失败');
    }
    return sang_result.data;
  }

  function sang_toast(sang_msg) {
    let sang_el = document.querySelector('.sang_admin_toast');
    if (!sang_el) {
      sang_el = document.createElement('div');
      sang_el.className = 'sang_admin_toast';
      document.body.appendChild(sang_el);
    }
    sang_el.textContent = sang_msg;
    sang_el.classList.add('sang_admin_toast--show');
    clearTimeout(sang_el.sang_timer);
    sang_el.sang_timer = setTimeout(() => sang_el.classList.remove('sang_admin_toast--show'), 2200);
  }

  function sang_escape(sang_str) {
    return String(sang_str == null ? '' : sang_str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sang_money(sang_num) {
    return Number(sang_num || 0).toFixed(2);
  }

  function sang_query(sang_name) {
    return new URLSearchParams(location.search).get(sang_name);
  }

  // 渲染后台布局（侧边导航 + 顶栏用户信息）
  function sang_mountLayout(sang_active, sang_title) {
    if (!sang_getToken()) {
      location.href = 'login.html';
      return false;
    }

    const sang_navs = [
      { key: 'dashboard', href: 'dashboard.html', icon: 'ri-dashboard-3-line', text: '仪表盘' },
      { key: 'products', href: 'products.html', icon: 'ri-smartphone-line', text: '商品管理' },
      { key: 'categories', href: 'categories.html', icon: 'ri-apps-2-line', text: '分类管理' },
      { key: 'users', href: 'users.html', icon: 'ri-group-line', text: '用户管理' }
    ];

    const sang_aside = document.getElementById('sang_admin_aside');
    if (sang_aside) {
      sang_aside.innerHTML =
        `<div class="sang_admin_logo"><i class="ri-honor-of-kings-fill"></i><div class="sang_admin_logo_text">华为商城<span>后台管理系统</span></div></div>` +
        sang_navs
          .map(
            (sang_nav) =>
              `<a class="sang_admin_nav${sang_nav.key === sang_active ? ' sang_admin_nav--active' : ''}" href="${sang_nav.href}">
                <i class="${sang_nav.icon}"></i><span>${sang_nav.text}</span>
              </a>`
          )
          .join('') +
        '<div class="sang_admin_gap"></div>' +
        `<a class="sang_admin_nav" href="../index.html" target="_blank"><i class="ri-external-link-line"></i><span>返回前台</span></a>` +
        `<a class="sang_admin_nav" href="javascript:;" id="sang_admin_logout"><i class="ri-logout-box-r-line"></i><span>退出登录</span></a>`;
      document.getElementById('sang_admin_logout').addEventListener('click', () => {
        if (confirm('确定退出后台登录吗？')) {
          sang_clearLogin();
          location.href = 'login.html';
        }
      });
    }

    const sang_title_el = document.getElementById('sang_admin_title');
    if (sang_title_el && sang_title) {
      sang_title_el.textContent = sang_title;
    }

    const sang_user = sang_getUser() || {};
    const sang_user_box = document.getElementById('sang_admin_user');
    if (sang_user_box) {
      sang_user_box.innerHTML =
        `<span>${sang_escape(sang_user.nickname || sang_user.username || '管理员')}</span>` +
        `<img src="../${sang_escape(sang_user.avatar || 'images/avatar/sang_avatar.jpg')}" alt="管理员头像">`;
    }
    return true;
  }

  sang_win.sangAdmin = {
    api: sang_api,
    getToken: sang_getToken,
    getUser: sang_getUser,
    setLogin: sang_setLogin,
    clearLogin: sang_clearLogin,
    toast: sang_toast,
    escape: sang_escape,
    money: sang_money,
    query: sang_query,
    mountLayout: sang_mountLayout
  };
})(window);
