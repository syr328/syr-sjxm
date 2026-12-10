/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：登录页逻辑（图形验证码刷新、登录提交、登录后回跳）
 */
(function () {
  'use strict';

  let sang_captcha_id = '';

  async function sang_loadCaptcha() {
    const sang_box = document.getElementById('sang_captcha_img');
    sang_box.innerHTML = '<i class="ri-loader-4-line" style="color:#b0b3ba;"></i>';
    try {
      const sang_data = await sang.api('/api/sang_user/captcha', { auth: false });
      sang_captcha_id = sang_data.captchaId;
      sang_box.innerHTML = sang_data.svg;
    } catch (sang_err) {
      console.error('[验证码加载失败]', sang_err);
      sang_box.innerHTML = '<span style="font-size:12px;color:#8b909a;">点击重试</span>';
    }
  }

  function sang_redirectAfterLogin() {
    const sang_back = sang.query('redirect');
    if (sang_back && /^[a-zA-Z0-9_\-]+\.html/.test(sang_back)) {
      location.href = sang_back;
    } else {
      location.href = 'index.html';
    }
  }

  document.getElementById('sang_captcha_img').addEventListener('click', sang_loadCaptcha);

  document.getElementById('sang_login_form').addEventListener('submit', async (sang_event) => {
    sang_event.preventDefault();
    const sang_btn = document.getElementById('sang_login_btn');
    const sang_username = document.getElementById('sang_username').value.trim();
    const sang_password = document.getElementById('sang_password').value;
    const sang_captcha = document.getElementById('sang_captcha').value.trim();

    if (!sang_username || !sang_password) {
      sang.toast('请输入用户名和密码');
      return;
    }
    if (!sang_captcha) {
      sang.toast('请输入图形验证码');
      return;
    }

    sang_btn.disabled = true;
    sang_btn.textContent = '登录中…';
    try {
      const sang_data = await sang.api('/api/sang_user/login', {
        method: 'POST',
        auth: false,
        body: {
          username: sang_username,
          password: sang_password,
          captchaId: sang_captcha_id,
          captcha: sang_captcha
        }
      });
      sang.setLogin(sang_data.token, sang_data.user);
      sang.toast('登录成功');
      setTimeout(sang_redirectAfterLogin, 400);
    } catch (sang_err) {
      console.error('[登录失败]', sang_err);
      sang.toast(sang_err.message);
      document.getElementById('sang_captcha').value = '';
      sang_loadCaptcha();
    } finally {
      sang_btn.disabled = false;
      sang_btn.textContent = '登录';
    }
  });

  sang_loadCaptcha();
})();
