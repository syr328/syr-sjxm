/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：后端服务入口，负责 Express 初始化、跨域、静态资源托管与统一错误处理
 */
const path = require('path');
const express = require('express');
const cors = require('cors');

// 读取 backend/.env 中的数据库凭据（凭据不写入代码）
require('dotenv').config({ path: path.join(__dirname, '.env') });

const sang_app = express();
const SANG_PORT = 8212;

// 支持所有跨域访问
sang_app.use(cors());
sang_app.use(express.json());
sang_app.use(express.urlencoded({ extended: true }));

// 统一 JSON 响应格式：{ code, msg, data }
sang_app.use((sang_req, sang_res, sang_next) => {
  sang_res.sangJson = (sang_code, sang_msg, sang_data = {}) =>
    sang_res.json({ code: sang_code, msg: sang_msg, data: sang_data });
  sang_next();
});

// 访问根路径时直接进入移动端商城首页（项目门户可通过 /portal.html 访问）
sang_app.get('/', (sang_req, sang_res) => {
  sang_res.redirect('/index.html');
});

// 托管前端静态页面
sang_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 业务接口路由（统一 /api 前缀）
sang_app.use('/api/sang_database', require('./routes/sang_database_route'));
sang_app.use('/api/sang_product', require('./routes/sang_product_route'));
sang_app.use('/api/sang_category', require('./routes/sang_category_route'));
sang_app.use('/api/sang_user', require('./routes/sang_user_route'));
sang_app.use('/api/sang_order', require('./routes/sang_order_route'));
sang_app.use('/api/sang_ai', require('./routes/sang_ai_route'));
sang_app.use('/api/sang_admin', require('./routes/sang_admin_route'));

// 统一 404 处理
sang_app.use((sang_req, sang_res) => {
  console.error(`[404] ${sang_req.method} ${sang_req.originalUrl}`);
  sang_res.status(404).json({ code: 404, msg: '请求的接口或资源不存在', data: {} });
});

// 全局错误处理
sang_app.use((sang_err, sang_req, sang_res, sang_next) => {
  console.error('[ERROR]', sang_err);
  sang_res.status(500).json({ code: 500, msg: '服务器内部错误', data: {} });
});

sang_app.listen(SANG_PORT, () => {
  console.log(`[华为商城 App] 服务已启动：http://localhost:${SANG_PORT}`);
});
