/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：订单控制器（查看当前登录用户订单、提交订单）
 */
const sang_pool = require('../config/sang_db');

// 生成订单号：SANG + 年月日时分秒 + 4 位随机数
function sang_makeOrderNo() {
  const sang_now = new Date();
  const sang_pad = (sang_n) => String(sang_n).padStart(2, '0');
  const sang_date =
    sang_now.getFullYear() +
    sang_pad(sang_now.getMonth() + 1) +
    sang_now.getDate() +
    sang_pad(sang_now.getHours()) +
    sang_pad(sang_now.getMinutes()) +
    sang_pad(sang_now.getSeconds());
  return 'SANG' + sang_date + String(Math.floor(Math.random() * 9000) + 1000);
}

// 我的订单：GET /api/sang_order/list
async function sang_list(sang_req, sang_res) {
  try {
    const [sang_rows] = await sang_pool.query(
      `SELECT id, order_no, total_amount, status, created_at
       FROM sang_orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`,
      [sang_req.sang_user.id]
    );
    sang_res.sangJson(0, '查询成功', { list: sang_rows });
  } catch (sang_err) {
    console.error('[订单列表失败]', sang_err.message);
    sang_res.sangJson(1, '订单查询失败');
  }
}

// 提交订单：POST /api/sang_order/create
// 请求体：{ items: [{ id: 1, count: 2 }] }
async function sang_create(sang_req, sang_res) {
  const sang_items = Array.isArray(sang_req.body.items) ? sang_req.body.items : [];
  if (sang_items.length === 0) {
    sang_res.sangJson(1, '购物车为空，无法提交订单');
    return;
  }

  // 过滤非法项并汇总数量
  const sang_count_map = new Map();
  sang_items.forEach((sang_item) => {
    const sang_id = parseInt(sang_item.id, 10);
    const sang_count = Math.max(parseInt(sang_item.count, 10) || 1, 1);
    if (sang_id > 0) {
      sang_count_map.set(sang_id, (sang_count_map.get(sang_id) || 0) + sang_count);
    }
  });
  const sang_ids = Array.from(sang_count_map.keys());
  if (sang_ids.length === 0) {
    sang_res.sangJson(1, '订单商品信息有误');
    return;
  }

  try {
    const [sang_products] = await sang_pool.query(
      'SELECT id, price FROM sang_products WHERE status = 1 AND id IN (?)',
      [sang_ids]
    );
    if (sang_products.length !== sang_ids.length) {
      sang_res.sangJson(1, '部分商品已下架，请刷新后重试');
      return;
    }

    // 服务端按数据库价格计算总价，避免前端篡改
    const sang_total = sang_products.reduce(
      (sang_sum, sang_p) => sang_sum + Number(sang_p.price) * sang_count_map.get(sang_p.id),
      0
    );

    let sang_order_no = sang_makeOrderNo();
    let sang_retry = 0;
    // 订单号极小概率重复，重复时重新生成
    while (sang_retry < 3) {
      const [sang_exist] = await sang_pool.query('SELECT id FROM sang_orders WHERE order_no = ?', [sang_order_no]);
      if (sang_exist.length === 0) {
        break;
      }
      sang_order_no = sang_makeOrderNo();
      sang_retry += 1;
    }

    const [sang_result] = await sang_pool.query(
      "INSERT INTO sang_orders (order_no, user_id, total_amount, status) VALUES (?, ?, ?, '待付款')",
      [sang_order_no, sang_req.sang_user.id, sang_total.toFixed(2)]
    );

    sang_res.sangJson(0, '下单成功', {
      id: sang_result.insertId,
      order_no: sang_order_no,
      total_amount: Number(sang_total.toFixed(2))
    });
  } catch (sang_err) {
    console.error('[提交订单失败]', sang_err.message);
    sang_res.sangJson(1, '提交订单失败，请稍后重试');
  }
}

module.exports = { sang_list, sang_create };
