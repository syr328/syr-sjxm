/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：订单路由，统一挂在 /api/sang_order 下（需登录）
 */
const express = require('express');
const { sang_list, sang_create } = require('../controllers/sang_order_controller');
const { sang_auth } = require('../middlewares/sang_auth');

const sang_router = express.Router();

sang_router.get('/list', sang_auth, sang_list);
sang_router.post('/create', sang_auth, sang_create);

module.exports = sang_router;
