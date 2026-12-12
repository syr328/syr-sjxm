/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：后台管理路由，统一挂在 /api/sang_admin 下（除登录外均需管理员 token）
 */
const express = require('express');
const { sang_adminLogin, sang_adminRegister } = require('../controllers/sang_user_controller');
const {
  sang_productList,
  sang_productCreate,
  sang_productUpdate,
  sang_productDelete,
  sang_categoryList,
  sang_categoryCreate,
  sang_categoryUpdate,
  sang_categoryDelete,
  sang_userList,
  sang_userUpdate,
  sang_userDelete,
  sang_statOverview
} = require('../controllers/sang_admin_controller');
const { sang_auth, sang_admin_auth } = require('../middlewares/sang_auth');

const sang_router = express.Router();

// 管理员登录 / 注册（均不需要 token）
sang_router.post('/login', sang_adminLogin);
sang_router.post('/register', sang_adminRegister);

// 以下接口均需管理员权限
sang_router.use(sang_auth, sang_admin_auth);

sang_router.get('/product/list', sang_productList);
sang_router.post('/product', sang_productCreate);
sang_router.put('/product/:id', sang_productUpdate);
sang_router.delete('/product/:id', sang_productDelete);

sang_router.get('/category/list', sang_categoryList);
sang_router.post('/category', sang_categoryCreate);
sang_router.put('/category/:id', sang_categoryUpdate);
sang_router.delete('/category/:id', sang_categoryDelete);

sang_router.get('/user/list', sang_userList);
sang_router.put('/user/:id', sang_userUpdate);
sang_router.delete('/user/:id', sang_userDelete);

sang_router.get('/stat/overview', sang_statOverview);

module.exports = sang_router;
