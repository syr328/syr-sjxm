/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：分类路由，统一挂在 /api/sang_category 下
 */
const express = require('express');
const { sang_list } = require('../controllers/sang_category_controller');

const sang_router = express.Router();

sang_router.get('/list', sang_list);

module.exports = sang_router;
