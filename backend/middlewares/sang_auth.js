/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：登录鉴权中间件（JWT 校验，未登录返回 401，非管理员返回 403）
 */
const jwt = require('jsonwebtoken');

// 从请求头中解析 token
function sang_getToken(sang_req) {
  const sang_auth = sang_req.headers.authorization || '';
  if (sang_auth.startsWith('Bearer ')) {
    return sang_auth.slice(7);
  }
  return sang_req.headers.token || '';
}

// 普通用户鉴权
function sang_auth(sang_req, sang_res, sang_next) {
  const sang_token = sang_getToken(sang_req);
  if (!sang_token) {
    sang_res.status(401).json({ code: 401, msg: '未登录，请先登录', data: {} });
    return;
  }
  try {
    sang_req.sang_user = jwt.verify(sang_token, process.env.JWT_SECRET);
    sang_next();
  } catch (sang_err) {
    sang_res.status(401).json({ code: 401, msg: '登录状态已失效，请重新登录', data: {} });
  }
}

// 管理员鉴权（必须先通过 sang_auth）
function sang_admin_auth(sang_req, sang_res, sang_next) {
  if (!sang_req.sang_user || Number(sang_req.sang_user.role) !== 1) {
    sang_res.status(403).json({ code: 403, msg: '无管理员权限', data: {} });
    return;
  }
  sang_next();
}

module.exports = { sang_auth, sang_admin_auth };
