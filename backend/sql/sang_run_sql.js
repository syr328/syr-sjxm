/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：执行数据库初始化 SQL 脚本（不指定 database，脚本内自行 CREATE DATABASE）
 */
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

(async () => {
  const sang_sql = fs.readFileSync(path.join(__dirname, 'sang_huawei_mall.sql'), 'utf8');
  const sang_conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true
  });

  try {
    await sang_conn.query(sang_sql);
    const [sang_tables] = await sang_conn.query(
      'SELECT table_name AS name, table_rows AS rows_count FROM information_schema.tables WHERE table_schema = ? ORDER BY table_name',
      [process.env.DB_NAME]
    );
    console.table(sang_tables);
    console.log('[数据库初始化完成]', process.env.DB_NAME);
  } catch (sang_err) {
    console.error('[数据库初始化失败]', sang_err.message);
    process.exitCode = 1;
  } finally {
    await sang_conn.end();
  }
})();
