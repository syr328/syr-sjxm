/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：AI 导购客服页逻辑（多轮对话、快捷提问、商品推荐卡片）
 */
(function () {
  'use strict';

  const sang_list = document.getElementById('sang_chat_list');
  const sang_input = document.getElementById('sang_chat_input');
  const sang_send = document.getElementById('sang_chat_send');
  const sang_history = [];
  let sang_busy = false;

  function sang_scrollBottom() {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }

  function sang_appendUser(sang_text) {
    const sang_el = document.createElement('div');
    sang_el.className = 'sang_msg sang_msg--user';
    sang_el.innerHTML = `<div class="sang_msg_bubble">${sang.escape(sang_text)}</div>`;
    sang_list.appendChild(sang_el);
    sang_scrollBottom();
  }

  function sang_appendTyping() {
    const sang_el = document.createElement('div');
    sang_el.className = 'sang_msg';
    sang_el.id = 'sang_typing_msg';
    sang_el.innerHTML = `<span class="sang_msg_avatar"><i class="ri-robot-2-line"></i></span>
      <div class="sang_msg_bubble"><span class="sang_typing"><span></span><span></span><span></span></span></div>`;
    sang_list.appendChild(sang_el);
    sang_scrollBottom();
    return sang_el;
  }

  function sang_appendAi(sang_text, sang_recommendations) {
    const sang_el = document.createElement('div');
    sang_el.className = 'sang_msg';
    let sang_goods = '';
    if (Array.isArray(sang_recommendations) && sang_recommendations.length > 0) {
      sang_goods =
        '<div class="sang_msg_goods">' +
        sang_recommendations
          .map(
            (sang_p) => `<a href="detail.html?id=${sang_p.id}">
              <img src="${sang.escape(sang_p.cover)}" alt="${sang.escape(sang_p.name)}">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${sang.escape(sang_p.name)}</span>
              <span style="color:#cf0a2c;font-weight:700;">¥${sang.money(sang_p.price)}</span>
            </a>`
          )
          .join('') +
        '</div>';
    }
    sang_el.innerHTML = `<span class="sang_msg_avatar"><i class="ri-robot-2-line"></i></span>
      <div class="sang_msg_bubble">${sang.escape(sang_text)}${sang_goods}</div>`;
    sang_list.appendChild(sang_el);
    sang_scrollBottom();
  }

  async function sang_ask(sang_text) {
    sang_text = (sang_text || '').trim();
    if (!sang_text || sang_busy) {
      return;
    }
    sang_busy = true;
    sang_send.disabled = true;
    sang_input.value = '';
    sang_appendUser(sang_text);
    const sang_typing = sang_appendTyping();

    try {
      const sang_data = await sang.api('/api/sang_ai/chat', {
        method: 'POST',
        body: { message: sang_text, history: sang_history.slice(-6) }
      });
      sang_typing.remove();
      sang_appendAi(sang_data.answer, sang_data.recommendations);
      sang_history.push({ role: 'user', content: sang_text });
      sang_history.push({ role: 'assistant', content: sang_data.answer });
      console.log('[AI 客服回复]', sang_data.model, sang_data.knowledge);
    } catch (sang_err) {
      console.error('[AI 客服失败]', sang_err);
      sang_typing.remove();
      sang_appendAi('抱歉，我暂时无法回答这个问题，请稍后再试。');
    } finally {
      sang_busy = false;
      sang_send.disabled = false;
      sang_input.focus();
    }
  }

  sang_send.addEventListener('click', () => sang_ask(sang_input.value));

  sang_input.addEventListener('keydown', (sang_event) => {
    if (sang_event.key === 'Enter') {
      sang_event.preventDefault();
      sang_ask(sang_input.value);
    }
  });

  document.getElementById('sang_quick').addEventListener('click', (sang_event) => {
    const sang_target = sang_event.target.closest('[data-q]');
    if (sang_target) {
      sang_ask(sang_target.dataset.q);
    }
  });

  sang.mountTabbar('chat');
})();
