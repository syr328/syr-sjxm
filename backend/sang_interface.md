<!--
  姓名：桑英锐 | 学号：24006380212 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# 接口文档

统一响应格式：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

`code = 0` 表示成功，非 `0` 表示失败。

---

## POST /api/sang_database/test-connection

- HTTP 方法：POST
- 功能：使用前端提交的用户名与密码测试 MySQL 数据库连接（主机取自 `.env` 的 `DB_HOST`）
- 请求头：`Content-Type: application/json`

请求参数（请求体）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| user | string | 是 | 数据库用户名 |
| password | string | 是 | 数据库密码 |

请求示例：

```json
{ "user": "root", "password": "root" }
```

成功响应示例（HTTP 200）：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": { "host": "localhost", "user": "root", "version": "8.0.40" }
}
```

失败响应示例（HTTP 200，业务失败）：

```json
{ "code": 1, "msg": "数据库连接失败：用户名或密码错误，数据库拒绝访问", "data": {} }
```

参数缺失响应示例：

```json
{ "code": 1, "msg": "请填写数据库用户名和密码", "data": {} }
```

修改时间：2026-11-30 14:33

---

## GET /api/sang_user/captcha

- HTTP 方法：GET
- 功能：生成图形验证码（SVG），验证码 5 分钟过期，校验后立即失效
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "验证码获取成功",
  "data": { "captchaId": "sangcap_1796623091845_lzc608", "svg": "<svg ...></svg>" }
}
```

- 修改时间：2026-12-07 14:10

---

## POST /api/sang_user/register

- HTTP 方法：POST
- 功能：用户注册，密码使用 bcrypt 加密存储
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| username | string | 是 | 3-20 位字母、数字或下划线 |
| password | string | 是 | 至少 6 位 |
| nickname | string | 否 | 昵称，默认同用户名 |
| phone | string | 否 | 11 位手机号 |
| captchaId | string | 是 | 验证码 ID |
| captcha | string | 是 | 用户输入的验证码 |

请求示例：

```json
{ "username": "sangtest01", "password": "123456", "nickname": "测试用户", "phone": "13800001111", "captchaId": "sangcap_xxx", "captcha": "a1b2" }
```

响应示例：

```json
{ "code": 0, "msg": "注册成功，请登录", "data": { "id": 9, "username": "sangtest01" } }
```

- 修改时间：2026-12-07 14:10

---

## POST /api/sang_user/login

- HTTP 方法：POST
- 功能：用户登录，返回 JWT（有效期 7 天）
- 请求参数：

```json
{ "username": "sangyingrui", "password": "123456", "captchaId": "sangcap_xxx", "captcha": "a1b2" }
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "id": 2, "username": "sangyingrui", "nickname": "斯辰", "avatar": "images/avatar/sang_avatar.jpg", "points": 520, "member_level": "V3等级", "role": 0 }
  }
}
```

- 修改时间：2026-12-07 14:10

---

## GET /api/sang_user/info

- HTTP 方法：GET
- 功能：获取当前登录用户信息与订单数量（需登录，请求头 `Authorization: Bearer <token>`）
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "user": { "id": 2, "username": "sangyingrui", "nickname": "斯辰", "phone": "13800000002", "avatar": "images/avatar/sang_avatar.jpg", "points": 520, "member_level": "V3等级", "created_at": "2026-12-01T06:00:00.000Z" },
    "orderCount": { "waitPay": 0, "waitReceive": 1, "waitReview": 1, "total": 4 }
  }
}
```

- 修改时间：2026-12-07 14:10

---

## GET /api/sang_category/list

- HTTP 方法：GET
- 功能：获取启用中的商品分类（按排序值升序）
- 响应示例：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": { "list": [ { "id": 1, "name": "手机", "icon": "ri-smartphone-line", "sort_order": 1 } ] }
}
```

- 修改时间：2026-12-07 14:10

---

## GET /api/sang_product/list

- HTTP 方法：GET
- 功能：商品列表（分类筛选、排序、分页）
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页数量，默认 10，最大 50 |
| categoryId | number | 否 | 分类 ID |
| sort | string | 否 | sales / priceAsc / priceDesc / newest |
| keyword | string | 否 | 关键词（名称、副标题、标签、分类名） |

请求示例：`GET /api/sang_product/list?page=1&size=10&categoryId=1&sort=sales`

- 响应示例：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "total": 12, "page": 1, "size": 10,
    "list": [ { "id": 1, "name": "HUAWEI Mate 60 Pro", "subtitle": "超可靠玄武架构｜卫星通话", "price": "6999.00", "original_price": "7499.00", "cover": "images/products/sang_mate60pro.jpg", "sales": 3860, "is_hot": 1 } ]
  }
}
```

- 修改时间：2026-12-07 14:10

---

## GET /api/sang_product/detail

- HTTP 方法：GET
- 功能：商品详情，含评价列表与相关推荐
- 请求参数：`id`（number，必填），示例 `GET /api/sang_product/detail?id=1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "product": { "id": 1, "name": "HUAWEI Mate 60 Pro", "price": "6999.00", "images": ["images/products/sang_mate60pro.jpg"], "tags": ["旗舰", "卫星通话", "鸿蒙"] },
    "reviews": [ { "id": 1, "nickname": "斯辰", "rating": 5, "content": "拍照效果非常出色…", "created_at": "2026-12-01T06:00:00.000Z" } ],
    "related": [ { "id": 2, "name": "HUAWEI P60 Pro", "price": "5988.00", "cover": "images/products/sang_p60pro.jpg" } ]
  }
}
```

- 修改时间：2026-12-07 14:10

---

## GET /api/sang_product/search

- HTTP 方法：GET
- 功能：按关键词搜索商品（名称、副标题、标签、分类名）
- 请求参数：`kw`（string，必填）、`page`、`size`
- 请求示例：`GET /api/sang_product/search?kw=手机&page=1&size=30`
- 响应示例：与 `/api/sang_product/list` 相同
- 修改时间：2026-12-07 14:10

---

## GET /api/sang_product/hot

- HTTP 方法：GET
- 功能：首页热销推荐商品（is_hot=1，按销量排序，最多 6 条）
- 响应示例：

```json
{ "code": 0, "msg": "查询成功", "data": { "list": [ { "id": 1, "name": "HUAWEI Mate 60 Pro", "price": "6999.00", "cover": "images/products/sang_mate60pro.jpg", "sales": 3860 } ] } }
```

- 修改时间：2026-12-07 14:10

---

## GET /api/sang_order/list

- HTTP 方法：GET
- 功能：当前登录用户的订单列表（需登录）
- 响应示例：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": { "list": [ { "id": 1, "order_no": "SANG20261201001", "total_amount": "6999.00", "status": "已完成", "created_at": "2026-12-01T05:57:56.000Z" } ] }
}
```

- 修改时间：2026-12-07 14:10

---

## POST /api/sang_order/create

- HTTP 方法：POST
- 功能：提交订单（需登录），服务端按数据库价格计算总价并生成订单号
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| items | array | 是 | 商品数组，元素为 `{ id, count }` |

请求示例：

```json
{ "items": [ { "id": 9, "count": 1 }, { "id": 10, "count": 2 } ] }
```

- 响应示例：

```json
{ "code": 0, "msg": "下单成功", "data": { "id": 10, "order_no": "SANG20261271405363349", "total_amount": 1897 } }
```

- 修改时间：2026-12-07 14:10

---

## POST /api/sang_ai/chat

- HTTP 方法：POST
- 功能：AI 导购客服，检索知识库 + 推荐商品后调用大模型回答
- 请求参数：

```json
{ "message": "退换货政策是怎样的？", "history": [ { "role": "user", "content": "你好" }, { "role": "assistant", "content": "你好，我是小华" } ] }
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "回答成功",
  "data": {
    "answer": "支持 7 天无理由退货……",
    "model": "deepseek-ai/DeepSeek-V4.1-Flash",
    "knowledge": ["退换货政策"],
    "recommendations": [ { "id": 1, "name": "HUAWEI Mate 60 Pro", "price": "6999.00", "cover": "images/products/sang_mate60pro.jpg" } ]
  }
}
```

- 修改时间：2026-12-07 14:10

---

## GET /api/sang_ai/summary

- HTTP 方法：GET
- 功能：基于商品评价调用大模型生成优缺点摘要（按商品缓存）
- 请求参数：`productId`（number，必填），示例 `GET /api/sang_ai/summary?productId=1`
- 响应示例：

```json
{ "code": 0, "msg": "生成成功", "data": { "summary": "优点：拍照出色、续航扎实、系统流畅；顾虑：机身略重。", "reviewCount": 8 } }
```

- 修改时间：2026-12-07 14:10

---

## POST /api/sang_admin/login

- HTTP 方法：POST
- 功能：管理员登录（role=1），成功后返回 JWT
- 请求参数：`username`、`password`、`captchaId`、`captcha`
- 请求示例：

```json
{ "username": "sangadmin", "password": "123456", "captchaId": "sangcap_xxx", "captcha": "a1b2" }
```

- 响应示例：

```json
{ "code": 0, "msg": "登录成功", "data": { "token": "eyJhbGciOi...", "user": { "id": 1, "username": "sangadmin", "nickname": "商城管理员", "avatar": "images/avatar/sang_avatar.jpg", "role": 1 } } }
```

- 修改时间：2026-12-07 14:10

---

## GET /api/sang_admin/stat/overview

- HTTP 方法：GET
- 功能：后台仪表盘统计（需管理员 token）
- 响应示例：

```json
{
  "code": 0,
  "msg": "统计成功",
  "data": {
    "totals": { "product_count": 12, "category_count": 8, "user_count": 8, "order_count": 9, "sales_amount": "35580.00" },
    "categoryDist": [ { "name": "手机", "value": 4 } ],
    "topProducts": [ { "name": "HUAWEI FreeBuds SE 2", "sales": 9800 } ],
    "statusDist": [ { "name": "已完成", "value": 4 } ],
    "recentOrders": [ { "day": "12-01", "value": 1 } ]
  }
}
```

- 修改时间：2026-12-07 14:10

---

## 后台商品管理

| 接口路径 | HTTP 方法 | 请求参数 | 响应格式 | 修改时间 |
| --- | --- | --- | --- | --- |
| /api/sang_admin/product/list | GET | `page`、`size`、`kw` 示例：`?page=1&size=8&kw=Mate` | `{ "code": 0, "msg": "查询成功", "data": { "total": 12, "page": 1, "size": 8, "list": [] } }` | 2026-12-07 14:10 |
| /api/sang_admin/product | POST | 请求体示例：`{ "category_id": 1, "name": "HUAWEI nova 13", "subtitle": "轻薄自拍", "price": 2699, "original_price": 2999, "cover": "images/products/sang_nova12.jpg", "stock": 100, "sales": 0, "tags": "轻薄,自拍", "specs": "8GB+256GB", "description": "商品描述", "is_hot": true, "status": 1 }` | `{ "code": 0, "msg": "新增商品成功", "data": { "id": 13 } }` | 2026-12-07 14:10 |
| /api/sang_admin/product/:id | PUT | 请求体同新增商品 | `{ "code": 0, "msg": "修改商品成功", "data": { "id": 13 } }` | 2026-12-07 14:10 |
| /api/sang_admin/product/:id | DELETE | 路径参数 `id` | `{ "code": 0, "msg": "删除商品成功", "data": { "id": 13 } }` | 2026-12-07 14:10 |

## 后台分类管理

| 接口路径 | HTTP 方法 | 请求参数 | 响应格式 | 修改时间 |
| --- | --- | --- | --- | --- |
| /api/sang_admin/category/list | GET | `page`、`size`、`kw` 示例：`?page=1&size=8&kw=手机` | `{ "code": 0, "msg": "查询成功", "data": { "total": 8, "page": 1, "size": 8, "list": [] } }` | 2026-12-07 14:10 |
| /api/sang_admin/category | POST | 请求体示例：`{ "name": "路由器", "icon": "ri-router-line", "sort_order": 9, "status": 1 }` | `{ "code": 0, "msg": "新增分类成功", "data": { "id": 9 } }` | 2026-12-07 14:10 |
| /api/sang_admin/category/:id | PUT | 请求体同新增分类 | `{ "code": 0, "msg": "修改分类成功", "data": { "id": 9 } }` | 2026-12-07 14:10 |
| /api/sang_admin/category/:id | DELETE | 路径参数 `id`；分类下有商品时返回失败 | `{ "code": 1, "msg": "该分类下还有 4 个商品，无法删除", "data": {} }` | 2026-12-07 14:10 |

## 后台用户管理

| 接口路径 | HTTP 方法 | 请求参数 | 响应格式 | 修改时间 |
| --- | --- | --- | --- | --- |
| /api/sang_admin/user/list | GET | `page`、`size`、`kw` 示例：`?page=1&size=8&kw=斯辰` | `{ "code": 0, "msg": "查询成功", "data": { "total": 8, "page": 1, "size": 8, "list": [] } }` | 2026-12-07 14:10 |
| /api/sang_admin/user/:id | PUT | 请求体示例：`{ "nickname": "斯辰", "phone": "13800000002", "points": 600, "member_level": "V3等级", "status": 1 }` | `{ "code": 0, "msg": "修改用户成功", "data": { "id": 2 } }` | 2026-12-07 14:10 |
| /api/sang_admin/user/:id | DELETE | 路径参数 `id`；不能删除自己与管理员 | `{ "code": 0, "msg": "删除用户成功", "data": { "id": 9 } }` | 2026-12-07 14:10 |

## POST /api/sang_admin/register

- HTTP 方法：POST
- 功能：管理员注册（role=1），需管理员注册码与图形验证码，注册成功后可登录后台
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| username | string | 是 | 3-20 位字母、数字或下划线，不可重复 |
| password | string | 是 | 至少 6 位，bcrypt 加密存储 |
| nickname | string | 否 | 昵称，默认同用户名 |
| phone | string | 否 | 11 位手机号 |
| inviteCode | string | 是 | 管理员注册码，固定为 `SANG-ADMIN-2026` |
| captchaId | string | 是 | 验证码 ID |
| captcha | string | 是 | 用户输入的验证码 |

请求示例：

```json
{ "username": "sangadmin02", "password": "123456", "nickname": "运营管理员", "phone": "13800002222", "inviteCode": "SANG-ADMIN-2026", "captchaId": "sangcap_xxx", "captcha": "a1b2" }
```

响应示例（成功）：

```json
{ "code": 0, "msg": "注册成功，请登录后台", "data": { "id": 10, "username": "sangadmin02" } }
```

失败响应示例：

```json
{ "code": 1, "msg": "管理员注册码不正确", "data": {} }
```

- 修改时间：2026-12-10 14:57
