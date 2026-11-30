/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：数据库连接测试控制器
 */
const mysql = require('mysql2/promise');

/**
 * 测试 MySQL 数据库连接
 * 请求体：{ user, password }
 * 响应：{ code, msg, data }
 */
async function sang_testConnection(sang_req, sang_res) {
  const sang_user = (sang_req.body.user || '').trim();
  const sang_password = (sang_req.body.password || '').trim();
  const sang_host = process.env.DB_HOST || 'localhost';

  if (!sang_user || !sang_password) {
    sang_res.sangJson(1, '请填写数据库用户名和密码');
    return;
  }

  let sang_connection = null;
  try {
    sang_connection = await mysql.createConnection({
      host: sang_host,
      port: 3306,
      user: sang_user,
      password: sang_password,
      connectTimeout: 5000
    });

    const [sang_rows] = await sang_connection.query('SELECT VERSION() AS version');
    console.log('[数据库连接成功]', { host: sang_host, user: sang_user });

    sang_res.sangJson(0, '数据库连接成功', {
      host: sang_host,
      user: sang_user,
      version: sang_rows[0].version
    });
  } catch (sang_err) {
    console.error('[数据库连接失败]', sang_err.code, sang_err.message);

    let sang_msg = sang_err.message;
    if (sang_err.code === 'ECONNREFUSED') {
      sang_msg = `无法连接 MySQL 服务（${sang_host}:3306），请确认 MySQL 已启动`;
    } else if (sang_err.code === 'ENOTFOUND') {
      sang_msg = `数据库主机地址无法解析：${sang_host}`;
    } else if (sang_err.code === 'ETIMEDOUT') {
      sang_msg = '连接数据库超时，请检查网络或数据库服务状态';
    } else if (/access denied|authentication|password/i.test(sang_err.message)) {
      sang_msg = '用户名或密码错误，数据库拒绝访问';
    }

    sang_res.sangJson(1, `数据库连接失败：${sang_msg}`, {});
  } finally {
    if (sang_connection) {
      await sang_connection.end().catch(() => {});
    }
  }
}

module.exports = { sang_testConnection };
