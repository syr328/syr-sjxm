/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：商品详情页逻辑（详情渲染、AI 评价摘要、加入购物车）
 */
(function () {
  'use strict';

  const { api, escape, money, query, toast, addCart } = window.sang;

  const sang_id = Number(query('id'));
  const sang_box = document.getElementById('sang_detail');
  let sang_product = null;

  function sang_stars(sang_rating) {
    const sang_full = '★'.repeat(Math.max(0, Math.min(5, Number(sang_rating) || 0)));
    return `<span class="sang_stars">${sang_full}</span>`;
  }

  function sang_render(sang_data) {
    sang_product = sang_data.product;
    const sang_p = sang_product;

    sang_box.innerHTML = `
      <div class="sang_detail_hero"><img src="${sang_p.cover}" alt="${escape(sang_p.name)}"></div>
      <div class="sang_detail_body">
        <div class="sang_detail_price">
          <div class="sang_price"><em>¥</em><strong>${money(sang_p.price)}</strong>
            ${sang_p.original_price ? `<span class="sang_price_del">¥${money(sang_p.original_price)}</span>` : ''}
          </div>
          <div style="margin-top:6px;font-size:12px;color:#8b909a;">已售 ${sang_p.sales} 件 · 库存 ${sang_p.stock} 件</div>
        </div>

        <div class="sang_detail_title">
          <h1>${escape(sang_p.name)}</h1>
          <div style="font-size:13px;color:#8b909a;">${escape(sang_p.subtitle || '')}</div>
          <div class="sang_tags">${(sang_p.tags || []).map((sang_t) => `<span class="sang_tag">${escape(sang_t)}</span>`).join('')}</div>
          <div style="margin-top:4px;font-size:12px;color:#6a6f79;">规格：${escape(sang_p.specs || '标准版')}</div>
        </div>

        <div class="sang_ai_block" id="sang_ai_summary">
          <div class="sang_ai_head"><i class="ri-sparkling-line"></i>AI 评价摘要</div>
          <div class="sang_ai_text" id="sang_ai_text">正在阅读 ${sang_data.reviews.length} 条用户评价…</div>
        </div>

        <div class="sang_section" style="margin:0;padding:14px;">
          <div class="sang_section_head"><h3>商品介绍</h3></div>
          <p style="font-size:13px;line-height:1.9;color:#4d525c;">${escape(sang_p.description || '暂无商品介绍')}</p>
        </div>

        <div class="sang_section" style="margin:0;padding:14px;">
          <div class="sang_section_head"><h3>用户评价（${sang_data.reviews.length}）</h3></div>
          ${
            sang_data.reviews.length === 0
              ? '<div class="sang_empty" style="padding:20px 0;">暂无评价</div>'
              : sang_data.reviews
                  .map(
                    (sang_r) => `<div class="sang_review">
                      <div class="sang_review_head"><strong>${escape(sang_r.nickname)}</strong>${sang_stars(sang_r.rating)}
                        <span style="margin-left:auto;">${String(sang_r.created_at).slice(0, 10)}</span></div>
                      <div style="font-size:13px;line-height:1.7;">${escape(sang_r.content)}</div>
                    </div>`
                  )
                  .join('')
          }
        </div>

        ${
          sang_data.related.length
            ? `<div class="sang_section" style="margin:0 0 68px;padding:14px;">
                 <div class="sang_section_head"><h3>相关推荐</h3></div>
                 <div class="sang_goods_grid">${sang_data.related
                   .map(
                     (sang_r) => `<a class="sang_goods" href="detail.html?id=${sang_r.id}">
                       <img class="sang_goods_img" src="${sang_r.cover}" alt="${escape(sang_r.name)}">
                       <div class="sang_goods_info"><span class="sang_goods_name">${escape(sang_r.name)}</span>
                       <span class="sang_price"><em>¥</em><strong>${money(sang_r.price)}</strong></span></div>
                     </a>`
                   )
                   .join('')}</div>
               </div>`
            : ''
        }
      </div>`;

    sang_loadSummary();
  }

  // AI 评价摘要
  async function sang_loadSummary() {
    const sang_text = document.getElementById('sang_ai_text');
    try {
      const sang_data = await api(`/api/sang_ai/summary?productId=${sang_id}`, { auth: false });
      console.log('[AI 评价摘要]', sang_data);
      sang_text.textContent = sang_data.summary;
    } catch (sang_err) {
      console.error('[评价摘要失败]', sang_err);
      sang_text.textContent = 'AI 摘要生成失败，可稍后重试。';
    }
  }

  async function sang_load() {
    if (!sang_id) {
      sang_box.innerHTML = '<div class="sang_empty">商品不存在</div>';
      return;
    }
    try {
      const sang_data = await api(`/api/sang_product/detail?id=${sang_id}`, { auth: false });
      sang_render(sang_data);
    } catch (sang_err) {
      console.error('[商品详情加载失败]', sang_err);
      sang_box.innerHTML = '<div class="sang_empty"><i class="ri-error-warning-line"></i>商品加载失败</div>';
      toast(sang_err.message);
    }
  }

  document.getElementById('sang_add_cart').addEventListener('click', () => {
    if (sang_product) {
      addCart(sang_product, 1);
    }
  });

  document.getElementById('sang_buy_now').addEventListener('click', () => {
    if (sang_product) {
      addCart(sang_product, 1);
      location.href = 'cart.html';
    }
  });

  sang_load();
})();
