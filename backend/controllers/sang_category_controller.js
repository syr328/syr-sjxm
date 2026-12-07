/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：分类控制器
 */
const sang_pool = require('../config/sang_db');

// 分类列表：GET /api/sang_category/list
async function sang_list(sang_req, sang_res) {
  try {
    const [sang_rows] = await sang_pool.query(
      `SELECT id, name, icon, sort_order FROM sang_categories
       WHERE status = 1 ORDER BY sort_order ASC, id ASC`
    );
    sang_res.sangJson(0, '查询成功', { list: sang_rows });
  } catch (sang_err) {
    console.error('[分类列表失败]', sang_err.message);
    sang_res.sangJson(1, '分类列表查询失败');
  }
}

module.exports = { sang_list };
