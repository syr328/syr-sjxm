/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：数据库相关路由，统一挂在 /api/sang_database 下
 */
const express = require('express');
const { sang_testConnection } = require('../controllers/sang_database_controller');

const sang_router = express.Router();

// POST /api/sang_database/test-connection 测试数据库连接
sang_router.post('/test-connection', sang_testConnection);

module.exports = sang_router;
