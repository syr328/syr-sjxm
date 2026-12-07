/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：后台管理控制器（商品/分类/用户 CRUD + 仪表盘统计）
 */
const sang_pool = require('../config/sang_db');

function sang_pageParams(sang_req) {
  const sang_page = Math.max(parseInt(sang_req.query.page, 10) || 1, 1);
  const sang_size = Math.min(Math.max(parseInt(sang_req.query.size, 10) || 8, 1), 50);
  return { sang_page, sang_size, sang_offset: (sang_page - 1) * sang_size };
}

// ---------------- 商品管理 ----------------

// 商品列表（含搜索、分页）：GET /api/sang_admin/product/list?page=1&size=8&kw=
async function sang_productList(sang_req, sang_res) {
  const { sang_page, sang_size, sang_offset } = sang_pageParams(sang_req);
  const sang_kw = (sang_req.query.kw || '').trim();
  let sang_where = 'WHERE 1 = 1';
  const sang_params = [];
  if (sang_kw) {
    sang_where += ' AND (p.name LIKE ? OR p.subtitle LIKE ?)';
    sang_params.push(`%${sang_kw}%`, `%${sang_kw}%`);
  }

  try {
    const [sang_count] = await sang_pool.query(
      `SELECT COUNT(*) AS total FROM sang_products p ${sang_where}`,
      sang_params
    );
    const [sang_rows] = await sang_pool.query(
      `SELECT p.id, p.category_id, c.name AS category_name, p.name, p.subtitle, p.price, p.original_price,
              p.cover, p.images, p.specs, p.description, p.tags, p.stock, p.sales, p.is_hot, p.status, p.created_at
       FROM sang_products p LEFT JOIN sang_categories c ON c.id = p.category_id
       ${sang_where} ORDER BY p.id DESC LIMIT ? OFFSET ?`,
      sang_params.concat([sang_size, sang_offset])
    );
    sang_res.sangJson(0, '查询成功', { total: sang_count[0].total, page: sang_page, size: sang_size, list: sang_rows });
  } catch (sang_err) {
    console.error('[后台商品列表失败]', sang_err.message);
    sang_res.sangJson(1, '商品列表查询失败');
  }
}

// 新增商品：POST /api/sang_admin/product
async function sang_productCreate(sang_req, sang_res) {
  const sang_b = sang_req.body;
  if (!sang_b.name || !sang_b.price || !sang_b.category_id || !sang_b.cover) {
    sang_res.sangJson(1, '商品名称、分类、售价、封面图为必填项');
    return;
  }
  try {
    const [sang_result] = await sang_pool.query(
      `INSERT INTO sang_products (category_id, name, subtitle, price, original_price, cover, images, specs, description, tags, stock, sales, is_hot, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sang_b.category_id,
        sang_b.name,
        sang_b.subtitle || '',
        sang_b.price,
        sang_b.original_price || null,
        sang_b.cover,
        sang_b.images || sang_b.cover,
        sang_b.specs || '',
        sang_b.description || '',
        sang_b.tags || '',
        sang_b.stock ?? 100,
        sang_b.sales ?? 0,
        sang_b.is_hot ? 1 : 0,
        sang_b.status === 0 ? 0 : 1
      ]
    );
    sang_res.sangJson(0, '新增商品成功', { id: sang_result.insertId });
  } catch (sang_err) {
    console.error('[新增商品失败]', sang_err.message);
    sang_res.sangJson(1, '新增商品失败');
  }
}

// 修改商品：PUT /api/sang_admin/product/:id
async function sang_productUpdate(sang_req, sang_res) {
  const sang_id = parseInt(sang_req.params.id, 10);
  const sang_b = sang_req.body;
  if (!sang_id || !sang_b.name || !sang_b.price || !sang_b.category_id) {
    sang_res.sangJson(1, '参数不完整');
    return;
  }
  try {
    const [sang_result] = await sang_pool.query(
      `UPDATE sang_products SET category_id = ?, name = ?, subtitle = ?, price = ?, original_price = ?,
        cover = ?, images = ?, specs = ?, description = ?, tags = ?, stock = ?, sales = ?, is_hot = ?, status = ?
       WHERE id = ?`,
      [
        sang_b.category_id,
        sang_b.name,
        sang_b.subtitle || '',
        sang_b.price,
        sang_b.original_price || null,
        sang_b.cover,
        sang_b.images || sang_b.cover,
        sang_b.specs || '',
        sang_b.description || '',
        sang_b.tags || '',
        sang_b.stock ?? 100,
        sang_b.sales ?? 0,
        sang_b.is_hot ? 1 : 0,
        sang_b.status === 0 ? 0 : 1,
        sang_id
      ]
    );
    if (sang_result.affectedRows === 0) {
      sang_res.sangJson(1, '商品不存在');
      return;
    }
    sang_res.sangJson(0, '修改商品成功', { id: sang_id });
  } catch (sang_err) {
    console.error('[修改商品失败]', sang_err.message);
    sang_res.sangJson(1, '修改商品失败');
  }
}

// 删除商品：DELETE /api/sang_admin/product/:id
async function sang_productDelete(sang_req, sang_res) {
  const sang_id = parseInt(sang_req.params.id, 10);
  try {
    const [sang_result] = await sang_pool.query('DELETE FROM sang_products WHERE id = ?', [sang_id]);
    if (sang_result.affectedRows === 0) {
      sang_res.sangJson(1, '商品不存在');
      return;
    }
    await sang_pool.query('DELETE FROM sang_reviews WHERE product_id = ?', [sang_id]);
    sang_res.sangJson(0, '删除商品成功', { id: sang_id });
  } catch (sang_err) {
    console.error('[删除商品失败]', sang_err.message);
    sang_res.sangJson(1, '删除商品失败');
  }
}

// ---------------- 分类管理 ----------------

// 分类列表：GET /api/sang_admin/category/list?page=1&size=8&kw=
async function sang_categoryList(sang_req, sang_res) {
  const { sang_page, sang_size, sang_offset } = sang_pageParams(sang_req);
  const sang_kw = (sang_req.query.kw || '').trim();
  let sang_where = 'WHERE 1 = 1';
  const sang_params = [];
  if (sang_kw) {
    sang_where += ' AND c.name LIKE ?';
    sang_params.push(`%${sang_kw}%`);
  }

  try {
    const [sang_count] = await sang_pool.query(
      `SELECT COUNT(*) AS total FROM sang_categories c ${sang_where}`,
      sang_params
    );
    const [sang_rows] = await sang_pool.query(
      `SELECT c.id, c.name, c.icon, c.sort_order, c.status, c.created_at,
              (SELECT COUNT(*) FROM sang_products p WHERE p.category_id = c.id) AS product_count
       FROM sang_categories c ${sang_where} ORDER BY c.sort_order ASC, c.id ASC LIMIT ? OFFSET ?`,
      sang_params.concat([sang_size, sang_offset])
    );
    sang_res.sangJson(0, '查询成功', { total: sang_count[0].total, page: sang_page, size: sang_size, list: sang_rows });
  } catch (sang_err) {
    console.error('[后台分类列表失败]', sang_err.message);
    sang_res.sangJson(1, '分类列表查询失败');
  }
}

// 新增分类：POST /api/sang_admin/category
async function sang_categoryCreate(sang_req, sang_res) {
  const sang_b = sang_req.body;
  if (!sang_b.name) {
    sang_res.sangJson(1, '分类名称不能为空');
    return;
  }
  try {
    const [sang_result] = await sang_pool.query(
      'INSERT INTO sang_categories (name, icon, sort_order, status) VALUES (?, ?, ?, ?)',
      [sang_b.name, sang_b.icon || 'ri-apps-line', sang_b.sort_order ?? 99, sang_b.status === 0 ? 0 : 1]
    );
    sang_res.sangJson(0, '新增分类成功', { id: sang_result.insertId });
  } catch (sang_err) {
    console.error('[新增分类失败]', sang_err.message);
    sang_res.sangJson(1, '新增分类失败');
  }
}

// 修改分类：PUT /api/sang_admin/category/:id
async function sang_categoryUpdate(sang_req, sang_res) {
  const sang_id = parseInt(sang_req.params.id, 10);
  const sang_b = sang_req.body;
  if (!sang_id || !sang_b.name) {
    sang_res.sangJson(1, '参数不完整');
    return;
  }
  try {
    const [sang_result] = await sang_pool.query(
      'UPDATE sang_categories SET name = ?, icon = ?, sort_order = ?, status = ? WHERE id = ?',
      [sang_b.name, sang_b.icon || 'ri-apps-line', sang_b.sort_order ?? 99, sang_b.status === 0 ? 0 : 1, sang_id]
    );
    if (sang_result.affectedRows === 0) {
      sang_res.sangJson(1, '分类不存在');
      return;
    }
    sang_res.sangJson(0, '修改分类成功', { id: sang_id });
  } catch (sang_err) {
    console.error('[修改分类失败]', sang_err.message);
    sang_res.sangJson(1, '修改分类失败');
  }
}

// 删除分类：DELETE /api/sang_admin/category/:id
async function sang_categoryDelete(sang_req, sang_res) {
  const sang_id = parseInt(sang_req.params.id, 10);
  try {
    const [sang_used] = await sang_pool.query('SELECT COUNT(*) AS total FROM sang_products WHERE category_id = ?', [sang_id]);
    if (sang_used[0].total > 0) {
      sang_res.sangJson(1, `该分类下还有 ${sang_used[0].total} 个商品，无法删除`);
      return;
    }
    const [sang_result] = await sang_pool.query('DELETE FROM sang_categories WHERE id = ?', [sang_id]);
    if (sang_result.affectedRows === 0) {
      sang_res.sangJson(1, '分类不存在');
      return;
    }
    sang_res.sangJson(0, '删除分类成功', { id: sang_id });
  } catch (sang_err) {
    console.error('[删除分类失败]', sang_err.message);
    sang_res.sangJson(1, '删除分类失败');
  }
}

// ---------------- 用户管理 ----------------

// 用户列表：GET /api/sang_admin/user/list?page=1&size=8&kw=
async function sang_userList(sang_req, sang_res) {
  const { sang_page, sang_size, sang_offset } = sang_pageParams(sang_req);
  const sang_kw = (sang_req.query.kw || '').trim();
  let sang_where = 'WHERE 1 = 1';
  const sang_params = [];
  if (sang_kw) {
    sang_where += ' AND (username LIKE ? OR nickname LIKE ? OR phone LIKE ?)';
    sang_params.push(`%${sang_kw}%`, `%${sang_kw}%`, `%${sang_kw}%`);
  }

  try {
    const [sang_count] = await sang_pool.query(
      `SELECT COUNT(*) AS total FROM sang_users ${sang_where}`,
      sang_params
    );
    const [sang_rows] = await sang_pool.query(
      `SELECT id, username, nickname, phone, avatar, points, member_level, role, status, created_at
       FROM sang_users ${sang_where} ORDER BY id ASC LIMIT ? OFFSET ?`,
      sang_params.concat([sang_size, sang_offset])
    );
    sang_res.sangJson(0, '查询成功', { total: sang_count[0].total, page: sang_page, size: sang_size, list: sang_rows });
  } catch (sang_err) {
    console.error('[后台用户列表失败]', sang_err.message);
    sang_res.sangJson(1, '用户列表查询失败');
  }
}

// 修改用户：PUT /api/sang_admin/user/:id
async function sang_userUpdate(sang_req, sang_res) {
  const sang_id = parseInt(sang_req.params.id, 10);
  const sang_b = sang_req.body;
  if (!sang_id || !sang_b.nickname) {
    sang_res.sangJson(1, '参数不完整');
    return;
  }
  try {
    const [sang_result] = await sang_pool.query(
      'UPDATE sang_users SET nickname = ?, phone = ?, points = ?, member_level = ?, status = ? WHERE id = ?',
      [sang_b.nickname, sang_b.phone || '', sang_b.points ?? 0, sang_b.member_level || 'V0等级', sang_b.status === 0 ? 0 : 1, sang_id]
    );
    if (sang_result.affectedRows === 0) {
      sang_res.sangJson(1, '用户不存在');
      return;
    }
    sang_res.sangJson(0, '修改用户成功', { id: sang_id });
  } catch (sang_err) {
    console.error('[修改用户失败]', sang_err.message);
    sang_res.sangJson(1, '修改用户失败');
  }
}

// 删除用户：DELETE /api/sang_admin/user/:id
async function sang_userDelete(sang_req, sang_res) {
  const sang_id = parseInt(sang_req.params.id, 10);
  if (sang_id === Number(sang_req.sang_user.id)) {
    sang_res.sangJson(1, '不能删除当前登录账号');
    return;
  }
  try {
    const [sang_rows] = await sang_pool.query('SELECT role FROM sang_users WHERE id = ?', [sang_id]);
    if (sang_rows.length === 0) {
      sang_res.sangJson(1, '用户不存在');
      return;
    }
    if (Number(sang_rows[0].role) === 1) {
      sang_res.sangJson(1, '不能删除管理员账号');
      return;
    }
    await sang_pool.query('DELETE FROM sang_users WHERE id = ?', [sang_id]);
    sang_res.sangJson(0, '删除用户成功', { id: sang_id });
  } catch (sang_err) {
    console.error('[删除用户失败]', sang_err.message);
    sang_res.sangJson(1, '删除用户失败');
  }
}

// ---------------- 仪表盘统计 ----------------

// 统计数据：GET /api/sang_admin/stat/overview
async function sang_statOverview(sang_req, sang_res) {
  try {
    const [[sang_totals]] = await sang_pool.query(
      `SELECT
         (SELECT COUNT(*) FROM sang_products) AS product_count,
         (SELECT COUNT(*) FROM sang_categories) AS category_count,
         (SELECT COUNT(*) FROM sang_users) AS user_count,
         (SELECT COUNT(*) FROM sang_orders) AS order_count,
         (SELECT IFNULL(SUM(total_amount), 0) FROM sang_orders) AS sales_amount`
    );

    const [sang_category_dist] = await sang_pool.query(
      `SELECT c.name, COUNT(p.id) AS value FROM sang_categories c
       LEFT JOIN sang_products p ON p.category_id = c.id
       GROUP BY c.id, c.name ORDER BY c.sort_order ASC`
    );

    const [sang_top_products] = await sang_pool.query(
      'SELECT name, sales FROM sang_products ORDER BY sales DESC LIMIT 5'
    );

    const [sang_status_dist] = await sang_pool.query(
      'SELECT status AS name, COUNT(*) AS value FROM sang_orders GROUP BY status'
    );

    const [sang_recent] = await sang_pool.query(
      `SELECT DATE_FORMAT(created_at, '%m-%d') AS day, COUNT(*) AS value
       FROM sang_orders WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
       GROUP BY DATE(created_at), DATE_FORMAT(created_at, '%m-%d')
       ORDER BY DATE(created_at) ASC`
    );

    // 补全最近 7 天没有订单的日期
    const sang_days = [];
    const sang_recent_map = new Map(sang_recent.map((sang_r) => [sang_r.day, sang_r.value]));
    for (let sang_i = 6; sang_i >= 0; sang_i--) {
      const sang_d = new Date();
      sang_d.setDate(sang_d.getDate() - sang_i);
      const sang_key = `${String(sang_d.getMonth() + 1).padStart(2, '0')}-${String(sang_d.getDate()).padStart(2, '0')}`;
      sang_days.push({ day: sang_key, value: sang_recent_map.get(sang_key) || 0 });
    }

    sang_res.sangJson(0, '统计成功', {
      totals: sang_totals,
      categoryDist: sang_category_dist,
      topProducts: sang_top_products,
      statusDist: sang_status_dist,
      recentOrders: sang_days
    });
  } catch (sang_err) {
    console.error('[统计数据失败]', sang_err.message);
    sang_res.sangJson(1, '统计数据查询失败');
  }
}

module.exports = {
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
};
