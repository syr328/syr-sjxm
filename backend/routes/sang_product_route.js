/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：商品路由，统一挂在 /api/sang_product 下
 */
const express = require('express');
const { sang_list, sang_detail, sang_search, sang_hot } = require('../controllers/sang_product_controller');

const sang_router = express.Router();

sang_router.get('/list', sang_list);
sang_router.get('/detail', sang_detail);
sang_router.get('/search', sang_search);
sang_router.get('/hot', sang_hot);

module.exports = sang_router;
