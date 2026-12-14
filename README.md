<!--
  姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-->

# 华为商城 App

- 学号：24006380212
- 姓名：桑英锐

以华为商城 App 为原型（项目类别：模仿），使用原生 HTML / CSS / JavaScript 与 Node.js + Express + MySQL 实现的电商项目。

## 项目概况

- 选题：自拟题目，移动端，全栈（真实 Node.js + Express + MySQL 后端）
- 前台 11 个页面：首页、分类列表、商品详情、搜索、购物车、登录、注册、我的、AI 客服、项目门户、数据库测试页
- 后台 3 个管理实体：商品、分类、用户，均支持增删改查、搜索与分页，另含 ECharts 数据仪表盘
- 前台 13 个接口，后端共 27 个接口，统一以 `/api/` 为前缀，统一返回 `{ code, msg, data }`
- AI 功能：AI 导购客服（知识库检索增强 + 商品推荐）、商品评价摘要
- 数据库 6 张表：`sang_users`、`sang_categories`、`sang_products`、`sang_reviews`、`sang_orders`、`sang_knowledge`，每张表均插入不少于 8 条测试数据

## 技术架构

| 层次 | 技术 | 说明 |
| --- | --- | --- |
| 前端 | 原生 HTML / CSS / JavaScript（ES6+） | 不使用框架与 CDN，移动端自适应布局；交互与轮播、tab、弹窗等均为原生实现 |
| 后端 | Node.js + Express（RESTful + MVC） | 入口 `backend/sang_server.js`，端口 8212，`routes` / `controllers` / `models` / `services` 分层 |
| 数据库 | MySQL 8.0 | 连接池 `backend/config/sang_db.js`，全部使用参数化查询 |
| 鉴权 | JWT + bcrypt + SVG 验证码 | 登录签发 token，中间件 `middlewares/sang_auth.js` 校验，密码加盐哈希存储 |
| AI | 硅基流动 SiliconFlow · DeepSeek-V4.1-Flash | `services/sang_llm.js` 调用，知识库检索增强（RAG） |
| 可视化 | ECharts | 后台仪表盘订单趋势、订单状态、热销商品、分类分布 |

## 项目发布

- GitHub 仓库：<https://github.com/syr328/syr-sjxm>
- 本地访问地址：<http://localhost:8212>

## 目录结构

```
24006380212-桑英锐/
├── frontend/              前端（原生 HTML / CSS / JavaScript）
│   ├── index.html         商城首页（轮播、分类、推荐商品）
│   ├── portal.html        项目门户（项目信息 + 全部页面导航）
│   ├── css/               样式
│   ├── js/                脚本
│   ├── fonts/             iconfont 图标文件
│   └── images/            图片资源
├── backend/               后端（Node.js + Express）
│   ├── sang_server.js     服务入口，端口 8212
│   ├── config/            配置（数据库连接池）
│   ├── routes/            路由
│   ├── controllers/       控制器
│   ├── models/            数据模型
│   └── .env               数据库凭据（不提交到仓库）
├── AGENTS.md              项目开发规范
└── README.md              项目说明
```

## 运行方式

方式一：双击根目录下的 `start.bat`，自动检测并安装依赖后启动后端服务。

方式二：手动启动。

1. 安装后端依赖（在 `backend/` 目录下）：

```bash
cnpm i
```

2. 按 `backend/.env.example` 创建 `backend/.env`，填写数据库凭据。

3. 启动服务：

```bash
node sang_server.js
```

4. 浏览器访问：<http://localhost:8212>，数据库连接测试页：<http://localhost:8212/database.html>

后端通过 `express.static` 托管 `frontend/` 目录，页面与接口同端口（8212）访问，接口统一以 `/api/` 为前缀。

## 数据库初始化

在项目根目录执行：

```bash
node backend/sql/sang_run_sql.js
```

该脚本会创建 `sang_huawei_mall` 数据库、6 张数据表并插入测试数据。完整 SQL 见 `backend/sang_database.md`。

## 页面清单

| 页面 | 说明 |
| --- | --- |
| frontend/index.html | 商城首页（轮播、分类、热销、猜你喜欢），根路径默认进入 |
| frontend/portal.html | 项目门户，全部页面导航入口 |
| frontend/list.html | 商品分类列表（筛选、排序、分页） |
| frontend/detail.html | 商品详情（AI 评价摘要、评价、相关推荐） |
| frontend/search.html | 商品搜索（历史、热门词、结果） |
| frontend/cart.html | 购物车与提交订单 |
| frontend/login.html | 用户登录（图形验证码） |
| frontend/register.html | 用户注册 |
| frontend/profile.html | 我的（高保真模仿华为商城 App 截图） |
| frontend/ai-chat.html | AI 导购客服（知识库 + 商品推荐） |
| frontend/admin/login.html | 后台登录 |
| frontend/admin/dashboard.html | 后台仪表盘（ECharts 图表） |
| frontend/admin/products.html | 后台商品管理 |
| frontend/admin/categories.html | 后台分类管理 |
| frontend/admin/users.html | 后台用户管理 |
| frontend/database.html | 数据库连接测试 |

## 测试账号

| 角色 | 账号 | 密码 |
| --- | --- | --- |
| 普通用户 | sangyingrui | 123456 |
| 管理员 | sangadmin | 123456 |

## AI 功能

AI 导购客服与商品评价摘要接入硅基流动大模型（默认模型 `deepseek-ai/DeepSeek-V4.1-Flash`），配置位于 `backend/.env`：

```
LLM_BASE_URL=https://api.siliconflow.cn/v1
LLM_API_KEY=你的 API Key
LLM_MODEL=deepseek-ai/DeepSeek-V4.1-Flash
```

接口文档见 `backend/sang_interface.md`。
