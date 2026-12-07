/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：注册页逻辑（图形验证码、表单校验、注册提交）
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

  document.getElementById('sang_captcha_img').addEventListener('click', sang_loadCaptcha);

  document.getElementById('sang_register_form').addEventListener('submit', async (sang_event) => {
    sang_event.preventDefault();
    const sang_btn = document.getElementById('sang_register_btn');
    const sang_username = document.getElementById('sang_username').value.trim();
    const sang_nickname = document.getElementById('sang_nickname').value.trim();
    const sang_phone = document.getElementById('sang_phone').value.trim();
    const sang_password = document.getElementById('sang_password').value;
    const sang_password2 = document.getElementById('sang_password2').value;
    const sang_captcha = document.getElementById('sang_captcha').value.trim();

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(sang_username)) {
      sang.toast('用户名需为 3-20 位字母、数字或下划线');
      return;
    }
    if (sang_password.length < 6) {
      sang.toast('密码长度不能少于 6 位');
      return;
    }
    if (sang_password !== sang_password2) {
      sang.toast('两次输入的密码不一致');
      return;
    }
    if (sang_phone && !/^1[3-9]\d{9}$/.test(sang_phone)) {
      sang.toast('手机号格式不正确');
      return;
    }
    if (!sang_captcha) {
      sang.toast('请输入图形验证码');
      return;
    }

    sang_btn.disabled = true;
    sang_btn.textContent = '注册中…';
    try {
      await sang.api('/api/sang_user/register', {
        method: 'POST',
        auth: false,
        body: {
          username: sang_username,
          nickname: sang_nickname,
          phone: sang_phone,
          password: sang_password,
          captchaId: sang_captcha_id,
          captcha: sang_captcha
        }
      });
      sang.toast('注册成功，正在跳转登录');
      setTimeout(() => {
        location.href = 'login.html';
      }, 800);
    } catch (sang_err) {
      console.error('[注册失败]', sang_err);
      sang.toast(sang_err.message);
      document.getElementById('sang_captcha').value = '';
      sang_loadCaptcha();
    } finally {
      sang_btn.disabled = false;
      sang_btn.textContent = '注册';
    }
  });

  sang_loadCaptcha();
})();
