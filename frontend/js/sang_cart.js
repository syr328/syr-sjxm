/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：购物车页逻辑（勾选、数量调整、删除、提交订单）
 */
(function () {
  'use strict';

  const sang_list_box = document.getElementById('sang_cart_list');
  const sang_total_box = document.getElementById('sang_cart_total');
  const sang_submit_btn = document.getElementById('sang_cart_submit');
  const sang_manage_btn = document.getElementById('sang_cart_manage');
  const sang_bar = document.getElementById('sang_cart_bar');

  // 勾选状态放在内存里，默认全选
  let sang_checked = {};
  let sang_managing = false;

  function sang_syncChecked() {
    sang.getCart().forEach((sang_item) => {
      if (sang_checked[sang_item.id] === undefined) {
        sang_checked[sang_item.id] = true;
      }
    });
    // 清理已删除项
    Object.keys(sang_checked).forEach((sang_id) => {
      if (!sang.getCart().some((sang_x) => Number(sang_x.id) === Number(sang_id))) {
        delete sang_checked[sang_id];
      }
    });
  }

  function sang_selectedTotal() {
    return sang.getCart()
      .filter((sang_item) => sang_checked[sang_item.id])
      .reduce((sang_sum, sang_item) => sang_sum + Number(sang_item.price) * Number(sang_item.count), 0);
  }

  function sang_render() {
    sang_syncChecked();
    const sang_cart = sang.getCart();

    if (sang_cart.length === 0) {
      sang_list_box.innerHTML =
        '<div class="sang_empty"><i class="ri-shopping-cart-2-line"></i><p>购物车还是空的</p><a class="sang_btn sang_btn--ghost" href="list.html" style="margin-top:14px;">去逛逛</a></div>';
      sang_total_box.textContent = '0.00';
      sang_bar.style.display = 'none';
      return;
    }

    sang_bar.style.display = 'flex';
    sang_list_box.innerHTML =
      '<div style="padding:10px 14px 0;font-size:12px;color:#8b909a;">共 ' + sang.cartCount() + ' 件商品</div>' +
      sang_cart
        .map((sang_item) => {
          const sang_on = sang_checked[sang_item.id] ? ' sang_cart_check--on' : '';
          const sang_icon = sang_checked[sang_item.id] ? '<i class="ri-check-line"></i>' : '';
          return `<div class="sang_cart_item" data-id="${sang_item.id}">
            <span class="sang_cart_check${sang_on}" data-act="check" role="button">${sang_icon}</span>
            <img src="${sang.escape(sang_item.cover)}" alt="${sang.escape(sang_item.name)}">
            <div style="flex:1;min-width:0;">
              <a href="detail.html?id=${sang_item.id}" style="font-size:13px;color:#23262b;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${sang.escape(sang_item.name)}</a>
              <div class="sang_price" style="margin-top:6px;"><em>¥</em><strong>${sang.money(sang_item.price)}</strong></div>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px;">
                <div class="sang_qty">
                  <button type="button" data-act="minus">-</button>
                  <span>${sang_item.count}</span>
                  <button type="button" data-act="plus">+</button>
                </div>
                <button type="button" data-act="del" style="border:none;background:none;color:#8b909a;font-size:12px;">
                  <i class="ri-delete-bin-line"></i> 删除
                </button>
              </div>
            </div>
          </div>`;
        })
        .join('');

    sang_total_box.textContent = sang.money(sang_selectedTotal());
  }

  function sang_updateCart(sang_cart) {
    sang.setCart(sang_cart);
    sang_render();
    sang.mountTabbar('cart');
  }

  sang_list_box.addEventListener('click', (sang_event) => {
    const sang_item_el = sang_event.target.closest('.sang_cart_item');
    if (!sang_item_el) {
      return;
    }
    const sang_id = Number(sang_item_el.dataset.id);
    const sang_cart = sang.getCart();
    const sang_item = sang_cart.find((sang_x) => Number(sang_x.id) === sang_id);
    if (!sang_item) {
      return;
    }
    const sang_act = sang_event.target.closest('[data-act]');
    if (!sang_act) {
      return;
    }

    if (sang_act.dataset.act === 'check') {
      sang_checked[sang_id] = !sang_checked[sang_id];
      sang_render();
    } else if (sang_act.dataset.act === 'plus') {
      sang_item.count += 1;
      sang_updateCart(sang_cart);
    } else if (sang_act.dataset.act === 'minus') {
      sang_item.count = Math.max(1, sang_item.count - 1);
      sang_updateCart(sang_cart);
    } else if (sang_act.dataset.act === 'del') {
      const sang_new = sang_cart.filter((sang_x) => Number(sang_x.id) !== sang_id);
      sang_updateCart(sang_new);
      sang.toast('已删除商品');
    }
  });

  sang_manage_btn.addEventListener('click', () => {
    sang_managing = !sang_managing;
    sang_manage_btn.textContent = sang_managing ? '完成' : '管理';
    if (sang_managing) {
      const sang_cart = sang.getCart();
      if (sang_cart.length === 0) {
        sang_managing = false;
        sang_manage_btn.textContent = '管理';
        return;
      }
      if (confirm('确定清空购物车吗？')) {
        sang_updateCart([]);
        sang_managing = false;
        sang_manage_btn.textContent = '管理';
        sang.toast('购物车已清空');
      }
    }
  });

  sang_submit_btn.addEventListener('click', async () => {
    const sang_cart = sang.getCart();
    const sang_items = sang_cart
      .filter((sang_item) => sang_checked[sang_item.id])
      .map((sang_item) => ({ id: sang_item.id, count: sang_item.count }));

    if (sang_items.length === 0) {
      sang.toast('请先勾选商品');
      return;
    }
    if (!sang.getToken()) {
      sang.toast('请先登录');
      setTimeout(() => {
        location.href = 'login.html?redirect=' + encodeURIComponent('cart.html');
      }, 600);
      return;
    }

    sang_submit_btn.disabled = true;
    sang_submit_btn.textContent = '提交中…';
    try {
      const sang_data = await sang.api('/api/sang_order/create', {
        method: 'POST',
        body: { items: sang_items }
      });
      const sang_left = sang_cart.filter((sang_item) => !sang_checked[sang_item.id]);
      sang_updateCart(sang_left);
      alert('下单成功！\n订单号：' + sang_data.order_no + '\n金额：¥' + sang.money(sang_data.total_amount));
      location.href = 'profile.html';
    } catch (sang_err) {
      console.error('[提交订单失败]', sang_err);
      sang.toast(sang_err.message);
    } finally {
      sang_submit_btn.disabled = false;
      sang_submit_btn.textContent = '提交订单';
    }
  });

  sang_render();
  sang.mountTabbar('cart');
})();
