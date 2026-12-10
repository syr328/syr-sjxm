/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：「我的」页面逻辑（用户信息、订单弹窗、积分/优惠券/服务等小功能）
 */
(function () {
  'use strict';

  if (!sang.getToken()) {
    location.href = 'login.html?redirect=' + encodeURIComponent('profile.html');
    return;
  }

  const sang_status_map = {
    待付款: '待付款',
    待收货: '待收货',
    待评价: '待评价',
    已发货: '待收货',
    已完成: '已完成'
  };

  let sang_user_info = {};

  // ---------- 通用信息弹窗 ----------
  function sang_openInfo(sang_title, sang_html) {
    document.getElementById('sang_info_title').textContent = sang_title;
    document.getElementById('sang_info_body').innerHTML = sang_html;
    document.getElementById('sang_info_modal').classList.add('sang_modal--show');
  }

  function sang_closeInfo() {
    document.getElementById('sang_info_modal').classList.remove('sang_modal--show');
  }

  document.getElementById('sang_info_close').addEventListener('click', sang_closeInfo);
  document.getElementById('sang_info_modal').addEventListener('click', (sang_event) => {
    if (sang_event.target.id === 'sang_info_modal') {
      sang_closeInfo();
    }
  });

  // ---------- 本地小数据 ----------
  const sang_coupon_data = [
    { id: 'c1', amount: '¥50', desc: '满 1000 元可用 · 全场通用' },
    { id: 'c2', amount: '¥20', desc: '满 299 元可用 · 手机品类' }
  ];

  function sang_readLocal(sang_key, sang_default) {
    try {
      const sang_value = JSON.parse(localStorage.getItem(sang_key) || 'null');
      return sang_value == null ? sang_default : sang_value;
    } catch (sang_err) {
      return sang_default;
    }
  }

  function sang_writeLocal(sang_key, sang_value) {
    localStorage.setItem(sang_key, JSON.stringify(sang_value));
  }

  // ---------- 用户信息 ----------
  function sang_renderUser(sang_data) {
    const sang_user = sang_data.user;
    sang_user_info = sang_user;
    document.getElementById('sang_nickname').textContent = sang_user.nickname || sang_user.username;
    document.getElementById('sang_level').textContent = sang_user.member_level || 'V0等级';
    document.getElementById('sang_points').textContent = sang_user.points || 0;
    if (sang_user.avatar) {
      document.getElementById('sang_avatar').src = sang_user.avatar;
    }

    // 待评价红点
    if (sang_data.orderCount.waitReview > 0) {
      const sang_label = document.getElementById('sang_review_label');
      const sang_badge = document.createElement('em');
      sang_badge.className = 'sang_order_badge';
      sang_badge.textContent = sang_data.orderCount.waitReview;
      sang_label.parentElement.appendChild(sang_badge);
    }
    // 本地缓存最新用户信息
    sang.setLogin(sang.getToken(), {
      ...sang.getUser(),
      ...sang_user
    });
  }

  // ---------- 订单 ----------
  function sang_renderOrders(sang_list, sang_title) {
    const sang_body = document.getElementById('sang_order_body');
    document.getElementById('sang_order_title').textContent = sang_title;
    if (!sang_list || sang_list.length === 0) {
      sang_body.innerHTML =
        '<div class="sang_empty" style="padding:30px 0;"><i class="ri-file-list-3-line"></i><p>暂无相关订单</p></div>';
      return;
    }
    sang_body.innerHTML = sang_list
      .map(
        (sang_order) => `<div class="sang_order_item">
          <div>
            <div style="font-weight:600;">${sang.escape(sang_order.order_no)}</div>
            <span>${sang.escape(sang_order.created_at || '')}</span>
          </div>
          <div style="text-align:right;">
            <div style="color:#cf0a2c;font-weight:700;">¥${sang.money(sang_order.total_amount)}</div>
            <span>${sang.escape(sang_order.status)}</span>
          </div>
        </div>`
      )
      .join('');
  }

  async function sang_openOrders(sang_filter) {
    const sang_modal = document.getElementById('sang_order_modal');
    sang_modal.classList.add('sang_modal--show');
    document.getElementById('sang_order_title').textContent = sang_filter ? sang_filter + '订单' : '全部订单';
    document.getElementById('sang_order_body').innerHTML =
      '<div class="sang_empty" style="padding:30px 0;"><i class="ri-loader-4-line"></i><p>加载中</p></div>';
    try {
      const sang_data = await sang.api('/api/sang_order/list');
      let sang_list = sang_data.list || [];
      if (sang_filter) {
        sang_list = sang_list.filter((sang_order) => sang_status_map[sang_order.status] === sang_filter);
      }
      sang_renderOrders(sang_list, document.getElementById('sang_order_title').textContent);
    } catch (sang_err) {
      console.error('[订单加载失败]', sang_err);
      document.getElementById('sang_order_body').innerHTML =
        `<div class="sang_empty" style="padding:30px 0;"><i class="ri-error-warning-line"></i><p>${sang.escape(sang_err.message)}</p></div>`;
    }
  }

  document.getElementById('sang_order_modal').addEventListener('click', (sang_event) => {
    if (sang_event.target.id === 'sang_order_modal') {
      document.getElementById('sang_order_modal').classList.remove('sang_modal--show');
    }
  });

  document.getElementById('sang_all_orders').addEventListener('click', () => sang_openOrders(''));

  document.querySelectorAll('.sang_order_grid a').forEach((sang_el) => {
    sang_el.addEventListener('click', () => {
      const sang_type = sang_el.dataset.order;
      if (['待付款', '待收货', '待评价'].includes(sang_type)) {
        sang_openOrders(sang_type);
        return;
      }
      if (sang_type === '售后退款') {
        sang_openInfo(
          '售后退款',
          `<p class="sang_info_tip" style="margin-top:0;">暂无可申请的售后订单。签收后 7 天内支持无理由退货，15 天内支持换货。</p>
           <div class="sang_info_actions"><a class="sang_info_btn" style="display:inline-flex;align-items:center;" href="ai-chat.html">咨询售后客服</a></div>`
        );
      } else if (sang_type === '回收单') {
        sang_openInfo(
          '回收单',
          `<p class="sang_info_tip" style="margin-top:0;">暂无回收单。旧机可参与以旧换新，回收成功后可获得购机补贴。</p>
           <div class="sang_info_actions">
             <a class="sang_info_btn" style="display:inline-flex;align-items:center;" href="list.html">去挑选新机</a>
             <button class="sang_info_btn sang_info_btn--ghost" type="button" data-act="book" data-name="旧机回收">预约回收</button>
           </div>`
        );
      } else if (sang_type === '购车订单') {
        sang_openInfo(
          '购车订单',
          `<p class="sang_info_tip" style="margin-top:0;">暂无购车订单。华为商城已支持问界、智界等车型的在线预约试驾。</p>
           <div class="sang_info_actions"><a class="sang_info_btn" style="display:inline-flex;align-items:center;" href="index.html">去商城看看</a></div>`
        );
      }
    });
  });

  // ---------- 四宫格：积分 / 优惠券 / 代金券 / 优购码 ----------
  function sang_openStat(sang_key) {
    if (sang_key === 'points') {
      const sang_points = Number(sang_user_info.points || 0);
      sang_openInfo(
        '我的积分',
        `<div class="sang_info_list" style="border-top:none;margin-top:0;">
           <div><span style="color:#23262b;">当前积分</span><span>${sang_points} 分</span></div>
           <div><span style="color:#23262b;">可抵扣金额</span><span>¥${(sang_points / 100).toFixed(2)}</span></div>
         </div>
         <p class="sang_info_tip">积分规则：每消费 1 元得 1 积分，100 积分可在结算时抵扣 1 元，积分自获得起 12 个月内有效。</p>
         <div class="sang_info_list">
           <div><span style="color:#23262b;">2026-12-01 购物获得</span><span>+120</span></div>
           <div><span style="color:#23262b;">2026-11-20 评价晒单</span><span>+50</span></div>
           <div><span style="color:#23262b;">2026-11-11 双十一活动</span><span>+200</span></div>
         </div>`
      );
    } else if (sang_key === 'coupon') {
      const sang_claimed = sang_readLocal('sang_coupons', []);
      const sang_list = sang_coupon_data
        .map((sang_coupon) => {
          const sang_has = sang_claimed.includes(sang_coupon.id);
          return `<div class="sang_coupon">
            <div class="sang_coupon_left"><b>${sang_coupon.amount}</b><p>${sang_coupon.desc}</p></div>
            <button class="sang_coupon_btn" type="button" data-act="claim-coupon" data-id="${sang_coupon.id}" ${sang_has ? 'disabled' : ''}>${sang_has ? '已领取' : '领取'}</button>
          </div>`;
        })
        .join('');
      sang_openInfo('优惠券', `${sang_list}<p class="sang_info_tip">领取后可在结算时选择使用，有效期至 2026-12-31。</p>`);
    } else if (sang_key === 'voucher') {
      sang_openInfo(
        '代金券',
        `<div class="sang_info_list" style="border-top:none;margin-top:0;">
           <div><span style="color:#23262b;">账户余额</span><span>¥0.00</span></div>
         </div>
         <p class="sang_info_tip">代金券由退款、活动奖励或客服补偿发放，可在下单时直接抵扣现金，不支持提现。</p>
         <div class="sang_info_actions"><a class="sang_info_btn" style="display:inline-flex;align-items:center;" href="list.html">去下单</a></div>`
      );
    } else if (sang_key === 'code') {
      sang_openInfo(
        '优购码兑换',
        `<p class="sang_info_tip" style="margin-top:0;">输入包装盒或活动页面上的优购码，即可兑换专属优惠。</p>
         <input id="sang_code_input" class="sang_feedback_text" style="min-height:44px;padding:0 12px;" maxlength="16" placeholder="请输入 6-16 位优购码">
         <div class="sang_info_actions"><button class="sang_info_btn" type="button" data-act="redeem-code">立即兑换</button></div>`
      );
    }
  }

  document.querySelectorAll('.sang_stat[data-stat]').forEach((sang_el) => {
    sang_el.addEventListener('click', () => sang_openStat(sang_el.dataset.stat));
  });

  // ---------- 常用服务 ----------
  const sang_service_info = {
    售后: {
      title: '官方售后',
      html: `<p class="sang_info_tip" style="margin-top:0;">华为官方售后支持 7 天无理由退货、15 天换货、一年保修，全国 2000+ 服务网点可预约检测。</p>
        <div class="sang_info_actions"><a class="sang_info_btn" style="display:inline-flex;align-items:center;" href="ai-chat.html">联系在线客服</a></div>`
    },
    商店: {
      title: '服务商店',
      html: `<p class="sang_info_tip" style="margin-top:0;">服务商店提供碎屏保、延长保修、电池焕新等原厂服务，可在购买新机时一并下单。</p>
        <div class="sang_info_actions"><a class="sang_info_btn" style="display:inline-flex;align-items:center;" href="list.html">去服务商店</a></div>`
    },
    焕新: {
      title: '保值焕新',
      html: `<p class="sang_info_tip" style="margin-top:0;">旧机估值后可抵扣新机款，支持上门回收与门店回收，回收成功后补贴自动发放至账户。</p>
        <div class="sang_info_actions"><button class="sang_info_btn" type="button" data-act="book" data-name="保值焕新">预约估价</button></div>`
    },
    维修: {
      title: '我要维修',
      html: `<p class="sang_info_tip" style="margin-top:0;">支持寄修与到店维修，寄修免运费，维修进度可随时查询。</p>
        <div class="sang_info_actions"><button class="sang_info_btn" type="button" data-act="book" data-name="维修申请">提交维修申请</button></div>`
    },
    价保: {
      title: '价保申请',
      html: `<p class="sang_info_tip" style="margin-top:0;">商品签收后 15 天内若发生降价，可提交价保申请，审核通过后差价将原路退回。</p>
        <div class="sang_info_actions"><button class="sang_info_btn" type="button" data-act="book" data-name="价保申请">申请价保</button></div>`
    }
  };

  document.querySelectorAll('.sang_service_grid a[data-service]').forEach((sang_el) => {
    sang_el.addEventListener('click', () => {
      const sang_info = sang_service_info[sang_el.dataset.service];
      if (sang_info) {
        sang_openInfo(sang_info.title, sang_info.html);
      }
    });
  });

  // ---------- 列表与调研 ----------
  function sang_openAction(sang_action) {
    if (sang_action === 'survey') {
      sang_openInfo(
        '用户体验调研',
        `<p class="sang_info_tip" style="margin-top:0;">您对华为商城 App 的整体体验满意吗？</p>
         <button class="sang_survey_opt" type="button" data-act="survey-opt" data-val="非常满意">非常满意</button>
         <button class="sang_survey_opt" type="button" data-act="survey-opt" data-val="一般">一般</button>
         <button class="sang_survey_opt" type="button" data-act="survey-opt" data-val="不太满意">不太满意</button>`
      );
    } else if (sang_action === 'feedback') {
      sang_openInfo(
        '问题和建议',
        `<textarea id="sang_feedback_text" class="sang_feedback_text" maxlength="300" placeholder="请描述您遇到的问题或建议，我们会尽快处理"></textarea>
         <div class="sang_info_actions"><button class="sang_info_btn" type="button" data-act="feedback-submit">提交反馈</button></div>`
      );
    } else if (sang_action === 'notice') {
      sang_openInfo(
        '商城公告',
        `<div class="sang_notice_item"><b>华为商城 App 1.0.0 正式上线</b><span>2026-12-01 · 全新移动端体验，支持商品浏览、下单与 AI 导购。</span></div>
         <div class="sang_notice_item"><b>双十二大促预告</b><span>2026-11-28 · 12 月 12 日全场手机至高优惠 800 元，敬请期待。</span></div>
         <div class="sang_notice_item"><b>以旧换新补贴升级</b><span>2026-11-20 · 旧机回收额外补贴 5%，支持上门取件。</span></div>`
      );
    } else if (sang_action === 'settings') {
      sang_openInfo(
        '设置',
        `<div class="sang_setting_row" style="padding-top:0;">
           <span style="color:#23262b;font-size:13px;">清除购物车缓存</span>
           <button class="sang_info_btn sang_info_btn--ghost" type="button" data-act="clear-cart">清除</button>
         </div>
         <div class="sang_setting_row">
           <span style="color:#23262b;font-size:13px;">清除搜索历史</span>
           <button class="sang_info_btn sang_info_btn--ghost" type="button" data-act="clear-search">清除</button>
         </div>
         <div class="sang_setting_row">
           <span style="color:#23262b;font-size:13px;">关于版本</span>
           <span>v1.0.0</span>
         </div>`
      );
    }
  }

  document.querySelectorAll('[data-action]').forEach((sang_el) => {
    sang_el.addEventListener('click', () => sang_openAction(sang_el.dataset.action));
  });

  // ---------- 弹窗内按钮事件（事件委托） ----------
  document.getElementById('sang_info_body').addEventListener('click', (sang_event) => {
    const sang_btn = sang_event.target.closest('[data-act]');
    if (!sang_btn) {
      return;
    }
    const sang_act = sang_btn.dataset.act;

    if (sang_act === 'claim-coupon') {
      const sang_claimed = sang_readLocal('sang_coupons', []);
      if (!sang_claimed.includes(sang_btn.dataset.id)) {
        sang_claimed.push(sang_btn.dataset.id);
        sang_writeLocal('sang_coupons', sang_claimed);
      }
      sang_btn.disabled = true;
      sang_btn.textContent = '已领取';
      sang.toast('领取成功，可在结算时使用');
    } else if (sang_act === 'redeem-code') {
      const sang_input = document.getElementById('sang_code_input');
      const sang_code = (sang_input.value || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{6,16}$/.test(sang_code)) {
        sang.toast('优购码格式不正确，请检查后重试');
        return;
      }
      const sang_codes = sang_readLocal('sang_codes', []);
      if (sang_codes.includes(sang_code)) {
        sang.toast('该优购码已兑换过了');
        return;
      }
      sang_codes.push(sang_code);
      sang_writeLocal('sang_codes', sang_codes);
      sang_openInfo(
        '兑换成功',
        `<p class="sang_info_tip" style="margin-top:0;">优购码 <b style="color:#cf0a2c;">${sang.escape(sang_code)}</b> 兑换成功，专属优惠已发放至您的账户。</p>
         <div class="sang_info_actions"><a class="sang_info_btn" style="display:inline-flex;align-items:center;" href="list.html">去使用</a></div>`
      );
    } else if (sang_act === 'book') {
      const sang_name = sang_btn.dataset.name;
      const sang_books = sang_readLocal('sang_bookings', []);
      sang_books.push({ name: sang_name, time: new Date().toLocaleString('zh-CN') });
      sang_writeLocal('sang_bookings', sang_books);
      sang.toast(`${sang_name}已提交，客服将在 24 小时内联系您`);
      sang_closeInfo();
    } else if (sang_act === 'survey-opt') {
      sang_writeLocal('sang_survey', { value: sang_btn.dataset.val, time: new Date().toLocaleString('zh-CN') });
      sang.toast('感谢您的评价！');
      sang_closeInfo();
    } else if (sang_act === 'feedback-submit') {
      const sang_text = (document.getElementById('sang_feedback_text').value || '').trim();
      if (!sang_text) {
        sang.toast('请先填写反馈内容');
        return;
      }
      const sang_feedbacks = sang_readLocal('sang_feedback', []);
      sang_feedbacks.unshift({ text: sang_text, time: new Date().toLocaleString('zh-CN') });
      sang_writeLocal('sang_feedback', sang_feedbacks);
      sang.toast('感谢您的反馈，我们会尽快处理');
      sang_closeInfo();
    } else if (sang_act === 'clear-cart') {
      localStorage.removeItem('sang_cart');
      sang.toast('购物车缓存已清除');
    } else if (sang_act === 'clear-search') {
      localStorage.removeItem('sang_search_history');
      sang.toast('搜索历史已清除');
    } else if (sang_act === 'scan-search') {
      const sang_kw = (document.getElementById('sang_scan_kw').value || '').trim();
      if (!sang_kw) {
        sang.toast('请输入商品名称或型号');
        return;
      }
      location.href = 'search.html?kw=' + encodeURIComponent(sang_kw);
    }
  });

  // ---------- 顶部：扫一扫 / 消息 ----------
  document.getElementById('sang_scan').addEventListener('click', () => {
    sang_openInfo(
      '扫一扫',
      `<p class="sang_info_tip" style="margin-top:0;">浏览器环境无法直接调用摄像头，您可以输入商品名称或型号快速查找。</p>
       <input id="sang_scan_kw" class="sang_feedback_text" style="min-height:44px;padding:0 12px;" placeholder="如 Mate 60 Pro">
       <div class="sang_info_actions"><button class="sang_info_btn" type="button" data-act="scan-search">搜索商品</button></div>`
    );
  });

  document.getElementById('sang_mail').addEventListener('click', () => {
    localStorage.setItem('sang_mail_read', '1');
    document.getElementById('sang_mail_badge').style.display = 'none';
    sang_openInfo(
      '消息中心',
      `<div class="sang_msg_row"><i class="ri-truck-line"></i><div><b>订单消息</b><p>您的订单已发货，预计 2 天内送达，请注意查收。</p></div></div>
       <div class="sang_msg_row"><i class="ri-gift-line"></i><div><b>活动通知</b><p>双十二大促开启，全场手机至高优惠 800 元。</p></div></div>
       <div class="sang_msg_row" style="border-bottom:none;"><i class="ri-notification-3-line"></i><div><b>系统消息</b><p>华为商城 App 1.0.0 已上线，欢迎体验全新界面。</p></div></div>`
    );
  });

  if (localStorage.getItem('sang_mail_read') === '1') {
    document.getElementById('sang_mail_badge').style.display = 'none';
  }

  // ---------- 退出登录 ----------
  document.getElementById('sang_logout').addEventListener('click', () => {
    if (confirm('确定退出登录吗？')) {
      sang.clearLogin();
      location.href = 'login.html';
    }
  });

  async function sang_init() {
    try {
      const sang_data = await sang.api('/api/sang_user/info');
      sang_renderUser(sang_data);
    } catch (sang_err) {
      console.error('[用户信息加载失败]', sang_err);
      sang.toast(sang_err.message);
    }
  }

  sang.mountTabbar('profile');
  sang_init();
})();
