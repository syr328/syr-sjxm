/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：用户控制器（图形验证码、注册、登录、个人信息、管理员登录）
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const svgCaptcha = require('svg-captcha');
const sang_pool = require('../config/sang_db');

// 图形验证码暂存（服务重启后失效，5 分钟过期）
const sang_captcha_store = new Map();

// 生成图形验证码：GET /api/sang_user/captcha
function sang_captcha(sang_req, sang_res) {
  const sang_cap = svgCaptcha.create({
    size: 4,
    noise: 2,
    color: true,
    background: '#f6f6f6',
    ignoreChars: '0oO1ilI'
  });
  const sang_id = `sangcap_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  sang_captcha_store.set(sang_id, { text: sang_cap.text.toLowerCase(), expire: Date.now() + 5 * 60 * 1000 });
  console.log('[验证码已生成]', sang_id, sang_cap.text);

  // 清理过期验证码
  for (const [sang_key, sang_val] of sang_captcha_store) {
    if (sang_val.expire < Date.now()) {
      sang_captcha_store.delete(sang_key);
    }
  }

  sang_res.sangJson(0, '验证码获取成功', { captchaId: sang_id, svg: sang_cap.data });
}

// 校验图形验证码（校验后立即失效）
function sang_verifyCaptcha(sang_id, sang_code) {
  const sang_item = sang_captcha_store.get(sang_id);
  if (!sang_item || sang_item.expire < Date.now()) {
    return false;
  }
  sang_captcha_store.delete(sang_id);
  return String(sang_code || '').toLowerCase() === sang_item.text;
}

// 生成登录 token
function sang_signToken(sang_user) {
  return jwt.sign(
    { id: sang_user.id, username: sang_user.username, role: sang_user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// 注册：POST /api/sang_user/register
async function sang_register(sang_req, sang_res) {
  const { username, password, nickname, phone, captchaId, captcha } = sang_req.body;

  if (!sang_verifyCaptcha(captchaId, captcha)) {
    sang_res.sangJson(1, '图形验证码错误或已过期');
    return;
  }
  const sang_username = String(username || '').trim();
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(sang_username)) {
    sang_res.sangJson(1, '用户名需为 3-20 位字母、数字或下划线');
    return;
  }
  if (!password || String(password).length < 6) {
    sang_res.sangJson(1, '密码长度不能少于 6 位');
    return;
  }
  if (phone && !/^1[3-9]\d{9}$/.test(String(phone))) {
    sang_res.sangJson(1, '手机号格式不正确');
    return;
  }

  try {
    const sang_hash = await bcrypt.hash(String(password), 10);
    const [sang_result] = await sang_pool.query(
      'INSERT INTO sang_users (username, password, nickname, phone, points, member_level) VALUES (?, ?, ?, ?, 0, ?)',
      [sang_username, sang_hash, String(nickname || sang_username).slice(0, 32), String(phone || ''), 'V0等级']
    );
    console.log('[注册成功]', sang_username);
    sang_res.sangJson(0, '注册成功，请登录', { id: sang_result.insertId, username: sang_username });
  } catch (sang_err) {
    if (sang_err.code === 'ER_DUP_ENTRY') {
      sang_res.sangJson(1, '该用户名已被注册');
      return;
    }
    console.error('[注册失败]', sang_err.message);
    sang_res.sangJson(1, '注册失败，请稍后重试');
  }
}

// 登录：POST /api/sang_user/login
async function sang_login(sang_req, sang_res) {
  const { username, password, captchaId, captcha } = sang_req.body;

  if (!sang_verifyCaptcha(captchaId, captcha)) {
    sang_res.sangJson(1, '图形验证码错误或已过期');
    return;
  }

  try {
    const [sang_rows] = await sang_pool.query(
      'SELECT id, username, password, nickname, avatar, points, member_level, role, status FROM sang_users WHERE username = ?',
      [String(username || '').trim()]
    );
    if (sang_rows.length === 0) {
      sang_res.sangJson(1, '用户名或密码错误');
      return;
    }

    const sang_user = sang_rows[0];
    if (!sang_user.status) {
      sang_res.sangJson(1, '该账号已被禁用，请联系客服');
      return;
    }
    const sang_ok = await bcrypt.compare(String(password || ''), sang_user.password);
    if (!sang_ok) {
      sang_res.sangJson(1, '用户名或密码错误');
      return;
    }

    const sang_token = sang_signToken(sang_user);
    console.log('[登录成功]', sang_user.username);
    sang_res.sangJson(0, '登录成功', {
      token: sang_token,
      user: {
        id: sang_user.id,
        username: sang_user.username,
        nickname: sang_user.nickname,
        avatar: sang_user.avatar,
        points: sang_user.points,
        member_level: sang_user.member_level,
        role: sang_user.role
      }
    });
  } catch (sang_err) {
    console.error('[登录失败]', sang_err.message);
    sang_res.sangJson(1, '登录失败，请稍后重试');
  }
}

// 管理员登录：POST /api/sang_admin/login
async function sang_adminLogin(sang_req, sang_res) {
  const { username, password, captchaId, captcha } = sang_req.body;

  if (!sang_verifyCaptcha(captchaId, captcha)) {
    sang_res.sangJson(1, '图形验证码错误或已过期');
    return;
  }

  try {
    const [sang_rows] = await sang_pool.query(
      'SELECT id, username, password, nickname, avatar, points, member_level, role, status FROM sang_users WHERE username = ? AND role = 1',
      [String(username || '').trim()]
    );
    if (sang_rows.length === 0) {
      sang_res.sangJson(1, '管理员账号不存在');
      return;
    }

    const sang_user = sang_rows[0];
    if (!sang_user.status) {
      sang_res.sangJson(1, '该管理员账号已被禁用');
      return;
    }
    const sang_ok = await bcrypt.compare(String(password || ''), sang_user.password);
    if (!sang_ok) {
      sang_res.sangJson(1, '用户名或密码错误');
      return;
    }

    const sang_token = sang_signToken(sang_user);
    console.log('[管理员登录成功]', sang_user.username);
    sang_res.sangJson(0, '登录成功', {
      token: sang_token,
      user: {
        id: sang_user.id,
        username: sang_user.username,
        nickname: sang_user.nickname,
        avatar: sang_user.avatar,
        role: sang_user.role
      }
    });
  } catch (sang_err) {
    console.error('[管理员登录失败]', sang_err.message);
    sang_res.sangJson(1, '登录失败，请稍后重试');
  }
}

// 管理员注册：POST /api/sang_admin/register（需管理员注册码，注册后即可登录后台）
async function sang_adminRegister(sang_req, sang_res) {
  const { username, password, nickname, phone, inviteCode, captchaId, captcha } = sang_req.body;

  if (!sang_verifyCaptcha(captchaId, captcha)) {
    sang_res.sangJson(1, '图形验证码错误或已过期');
    return;
  }
  if (String(inviteCode || '').trim().toUpperCase() !== 'SANG-ADMIN-2026') {
    sang_res.sangJson(1, '管理员注册码不正确');
    return;
  }
  const sang_username = String(username || '').trim();
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(sang_username)) {
    sang_res.sangJson(1, '管理员账号需为 3-20 位字母、数字或下划线');
    return;
  }
  if (!password || String(password).length < 6) {
    sang_res.sangJson(1, '密码长度不能少于 6 位');
    return;
  }
  if (phone && !/^1[3-9]\d{9}$/.test(String(phone))) {
    sang_res.sangJson(1, '手机号格式不正确');
    return;
  }

  try {
    const [sang_exists] = await sang_pool.query('SELECT id FROM sang_users WHERE username = ?', [sang_username]);
    if (sang_exists.length > 0) {
      sang_res.sangJson(1, '该账号已被注册');
      return;
    }
    const sang_hash = await bcrypt.hash(String(password), 10);
    const [sang_result] = await sang_pool.query(
      'INSERT INTO sang_users (username, password, nickname, phone, points, member_level, role, status) VALUES (?, ?, ?, ?, 0, ?, 1, 1)',
      [sang_username, sang_hash, String(nickname || sang_username).slice(0, 32), String(phone || ''), 'V0等级']
    );
    console.log('[管理员注册成功]', sang_username);
    sang_res.sangJson(0, '注册成功，请登录后台', { id: sang_result.insertId, username: sang_username });
  } catch (sang_err) {
    console.error('[管理员注册失败]', sang_err.message);
    sang_res.sangJson(1, '注册失败，请稍后重试');
  }
}

// 当前登录用户信息：GET /api/sang_user/info
async function sang_info(sang_req, sang_res) {
  try {
    const [sang_rows] = await sang_pool.query(
      'SELECT id, username, nickname, phone, avatar, points, member_level, created_at FROM sang_users WHERE id = ?',
      [sang_req.sang_user.id]
    );
    if (sang_rows.length === 0) {
      sang_res.status(401).json({ code: 401, msg: '用户不存在', data: {} });
      return;
    }

    const [sang_order_counts] = await sang_pool.query(
      `SELECT
         SUM(status = '待付款') AS wait_pay,
         SUM(status = '待收货') AS wait_receive,
         SUM(status = '待评价') AS wait_review,
         COUNT(*) AS total
       FROM sang_orders WHERE user_id = ?`,
      [sang_req.sang_user.id]
    );

    sang_res.sangJson(0, '查询成功', {
      user: sang_rows[0],
      orderCount: {
        waitPay: Number(sang_order_counts[0].wait_pay) || 0,
        waitReceive: Number(sang_order_counts[0].wait_receive) || 0,
        waitReview: Number(sang_order_counts[0].wait_review) || 0,
        total: Number(sang_order_counts[0].total) || 0
      }
    });
  } catch (sang_err) {
    console.error('[用户信息失败]', sang_err.message);
    sang_res.sangJson(1, '用户信息查询失败');
  }
}

module.exports = {
  sang_captcha,
  sang_register,
  sang_login,
  sang_adminLogin,
  sang_adminRegister,
  sang_info
};
