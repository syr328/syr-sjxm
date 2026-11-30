<!--
  姓名：桑英锐 | 学号：24006380212 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# 华为商城 App

- 学号：24006380212
- 姓名：桑英锐

以华为商城 App 为原型（项目类别：模仿），使用原生 HTML / CSS / JavaScript 与 Node.js + Express + MySQL 实现的电商项目。

## 目录结构

```
24006380212-桑英锐/
├── frontend/              前端（原生 HTML / CSS / JavaScript）
│   ├── index.html         项目首页（项目信息 + 页面导航）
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
└── readme.md              项目说明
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
