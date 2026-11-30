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
