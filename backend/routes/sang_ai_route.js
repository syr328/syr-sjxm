/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：AI 客服路由，统一挂在 /api/sang_ai 下
 */
const express = require('express');
const { sang_chat, sang_summary } = require('../controllers/sang_ai_controller');

const sang_router = express.Router();

sang_router.post('/chat', sang_chat);
sang_router.get('/summary', sang_summary);

module.exports = sang_router;
