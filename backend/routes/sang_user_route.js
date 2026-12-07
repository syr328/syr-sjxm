/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：用户路由，统一挂在 /api/sang_user 下
 */
const express = require('express');
const { sang_captcha, sang_register, sang_login, sang_info } = require('../controllers/sang_user_controller');
const { sang_auth } = require('../middlewares/sang_auth');

const sang_router = express.Router();

sang_router.get('/captcha', sang_captcha);
sang_router.post('/register', sang_register);
sang_router.post('/login', sang_login);
sang_router.get('/info', sang_auth, sang_info);

module.exports = sang_router;
