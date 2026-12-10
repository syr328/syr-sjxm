/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：移动端公共脚本（接口请求封装、登录态、购物车、轻提示、底部导航）
 */
(function (sang_win) {
  'use strict';

  const sang_token_key = 'sang_token';
  const sang_user_key = 'sang_user';
  const sang_cart_key = 'sang_cart';

  // ---------- 登录态 ----------
  function sang_getToken() {
    return localStorage.getItem(sang_token_key) || '';
  }

  function sang_getUser() {
    try {
      return JSON.parse(localStorage.getItem(sang_user_key) || 'null');
    } catch (sang_err) {
      return null;
    }
  }

  function sang_setLogin(sang_token, sang_user) {
    localStorage.setItem(sang_token_key, sang_token);
    localStorage.setItem(sang_user_key, JSON.stringify(sang_user || {}));
  }

  function sang_clearLogin() {
    localStorage.removeItem(sang_token_key);
    localStorage.removeItem(sang_user_key);
  }

  // ---------- 接口请求 ----------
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
      console.error('[网络请求失败]', sang_path, sang_err);
      throw new Error('网络异常，请确认后端服务已启动');
    }

    const sang_result = await sang_response.json().catch(() => ({}));
    console.log('[接口响应]', sang_path, sang_result);

    if (sang_response.status === 401) {
      sang_clearLogin();
      const sang_back = encodeURIComponent(location.pathname.split('/').pop() + location.search);
      location.href = 'login.html?redirect=' + sang_back;
      throw new Error(sang_result.msg || '请先登录');
    }
    if (sang_result.code !== 0) {
      throw new Error(sang_result.msg || '请求失败');
    }
    return sang_result.data;
  }

  // ---------- 轻提示 ----------
  function sang_toast(sang_msg) {
    let sang_el = document.querySelector('.sang_toast');
    if (!sang_el) {
      sang_el = document.createElement('div');
      sang_el.className = 'sang_toast';
      document.body.appendChild(sang_el);
    }
    sang_el.textContent = sang_msg;
    sang_el.classList.add('sang_toast--show');
    clearTimeout(sang_el.sang_timer);
    sang_el.sang_timer = setTimeout(() => sang_el.classList.remove('sang_toast--show'), 2200);
  }

  // ---------- 工具 ----------
  function sang_money(sang_num) {
    return Number(sang_num || 0).toFixed(2);
  }

  function sang_escape(sang_str) {
    return String(sang_str == null ? '' : sang_str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sang_query(sang_name) {
    return new URLSearchParams(location.search).get(sang_name);
  }

  // ---------- 购物车（localStorage） ----------
  function sang_getCart() {
    try {
      const sang_cart = JSON.parse(localStorage.getItem(sang_cart_key) || '[]');
      return Array.isArray(sang_cart) ? sang_cart : [];
    } catch (sang_err) {
      return [];
    }
  }

  function sang_setCart(sang_cart) {
    localStorage.setItem(sang_cart_key, JSON.stringify(sang_cart));
  }

  function sang_addCart(sang_product, sang_count = 1) {
    const sang_cart = sang_getCart();
    const sang_item = sang_cart.find((sang_x) => Number(sang_x.id) === Number(sang_product.id));
    if (sang_item) {
      sang_item.count += sang_count;
    } else {
      sang_cart.push({
        id: sang_product.id,
        name: sang_product.name,
        price: sang_product.price,
        cover: sang_product.cover,
        count: sang_count
      });
    }
    sang_setCart(sang_cart);
    sang_toast('已加入购物车');
  }

  function sang_cartCount() {
    return sang_getCart().reduce((sang_sum, sang_x) => sang_sum + Number(sang_x.count || 0), 0);
  }

  // ---------- 底部导航 ----------
  const sang_tab_items = [
    { key: 'home', href: 'index.html', icon: 'ri-home-2-line', text: '首页' },
    { key: 'list', href: 'list.html', icon: 'ri-apps-2-line', text: '分类' },
    { key: 'chat', href: 'ai-chat.html', icon: 'ri-robot-2-line', text: 'AI客服' },
    { key: 'cart', href: 'cart.html', icon: 'ri-shopping-cart-2-line', text: '购物车' },
    { key: 'profile', href: 'profile.html', icon: 'ri-user-3-line', text: '我的' }
  ];

  function sang_mountTabbar(sang_active) {
    const sang_bar = document.getElementById('sang_tabbar');
    if (!sang_bar) {
      return;
    }
    const sang_count = sang_cartCount();
    sang_bar.className = 'sang_tabbar';
    sang_bar.innerHTML = sang_tab_items
      .map((sang_item) => {
        const sang_active_cls = sang_item.key === sang_active ? ' sang_tab--active' : '';
        const sang_badge =
          sang_item.key === 'cart' && sang_count > 0
            ? `<span style="position:absolute;margin-left:22px;margin-top:-4px;min-width:15px;height:15px;padding:0 4px;border-radius:99px;background:#cf0a2c;color:#fff;font-size:9px;line-height:15px;text-align:center;">${sang_count}</span>`
            : '';
        return `<a class="sang_tab${sang_active_cls}" href="${sang_item.href}">
          <i class="${sang_item.icon}"></i><span>${sang_item.text}</span>${sang_badge}
        </a>`;
      })
      .join('');
  }

  // ---------- 商品卡片模板 ----------
  function sang_goodsCard(sang_p) {
    const sang_origin = sang_p.original_price
      ? `<span class="sang_price_del">¥${sang_money(sang_p.original_price)}</span>`
      : '';
    return `<a class="sang_goods" href="detail.html?id=${sang_p.id}">
      <img class="sang_goods_img" src="${sang_p.cover}" alt="${sang_escape(sang_p.name)}" loading="lazy">
      <div class="sang_goods_info">
        <span class="sang_goods_name">${sang_escape(sang_p.name)}</span>
        <span class="sang_goods_sub">${sang_escape(sang_p.subtitle || '')}</span>
        <span class="sang_price"><em>¥</em><strong>${sang_money(sang_p.price)}</strong>${sang_origin}</span>
      </div>
    </a>`;
  }

  sang_win.sang = {
    api: sang_api,
    getToken: sang_getToken,
    getUser: sang_getUser,
    setLogin: sang_setLogin,
    clearLogin: sang_clearLogin,
    toast: sang_toast,
    money: sang_money,
    escape: sang_escape,
    query: sang_query,
    getCart: sang_getCart,
    setCart: sang_setCart,
    addCart: sang_addCart,
    cartCount: sang_cartCount,
    mountTabbar: sang_mountTabbar,
    goodsCard: sang_goodsCard
  };
})(window);
