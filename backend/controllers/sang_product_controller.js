/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：商品控制器（列表、详情、搜索、首页推荐）
 */
const sang_pool = require('../config/sang_db');

// 解析分页参数
function sang_pageParams(sang_req) {
  const sang_page = Math.max(parseInt(sang_req.query.page, 10) || 1, 1);
  const sang_size = Math.min(Math.max(parseInt(sang_req.query.size, 10) || 10, 1), 50);
  return { sang_page, sang_size, sang_offset: (sang_page - 1) * sang_size };
}

// 商品列表：GET /api/sang_product/list?page=1&size=10&categoryId=1&sort=sales
async function sang_list(sang_req, sang_res) {
  await sang_queryProducts(sang_req, sang_res, sang_req.query.keyword);
}

// 列表查询内部实现（列表与搜索共用）
async function sang_queryProducts(sang_req, sang_res, sang_keyword_raw) {
  const { sang_page, sang_size, sang_offset } = sang_pageParams(sang_req);
  const sang_category_id = parseInt(sang_req.query.categoryId, 10) || 0;
  const sang_keyword = (sang_keyword_raw || '').trim();
  const sang_sort_map = {
    sales: 'p.sales DESC',
    priceAsc: 'p.price ASC',
    priceDesc: 'p.price DESC',
    newest: 'p.id DESC'
  };
  const sang_order_by = sang_sort_map[sang_req.query.sort] || 'p.is_hot DESC, p.sales DESC';

  let sang_where = 'WHERE p.status = 1';
  const sang_params = [];
  if (sang_category_id > 0) {
    sang_where += ' AND p.category_id = ?';
    sang_params.push(sang_category_id);
  }
  if (sang_keyword) {
    sang_where +=
      ' AND (p.name LIKE ? OR p.subtitle LIKE ? OR p.tags LIKE ? OR p.category_id IN (SELECT id FROM sang_categories WHERE name LIKE ?))';
    const sang_like = `%${sang_keyword}%`;
    sang_params.push(sang_like, sang_like, sang_like, sang_like);
  }

  try {
    const [sang_count] = await sang_pool.query(
      `SELECT COUNT(*) AS total FROM sang_products p ${sang_where}`,
      sang_params
    );
    const [sang_rows] = await sang_pool.query(
      `SELECT p.id, p.category_id, c.name AS category_name, p.name, p.subtitle, p.price, p.original_price,
              p.cover, p.tags, p.stock, p.sales, p.is_hot
       FROM sang_products p LEFT JOIN sang_categories c ON c.id = p.category_id
       ${sang_where} ORDER BY ${sang_order_by} LIMIT ? OFFSET ?`,
      sang_params.concat([sang_size, sang_offset])
    );

    sang_res.sangJson(0, '查询成功', {
      total: sang_count[0].total,
      page: sang_page,
      size: sang_size,
      list: sang_rows
    });
  } catch (sang_err) {
    console.error('[商品列表失败]', sang_err.message);
    sang_res.sangJson(1, '商品列表查询失败');
  }
}

// 商品详情：GET /api/sang_product/detail?id=1
async function sang_detail(sang_req, sang_res) {
  const sang_id = parseInt(sang_req.query.id, 10);
  if (!sang_id) {
    sang_res.sangJson(1, '缺少商品 id 参数');
    return;
  }

  try {
    const [sang_rows] = await sang_pool.query(
      `SELECT p.*, c.name AS category_name FROM sang_products p
       LEFT JOIN sang_categories c ON c.id = p.category_id
       WHERE p.id = ? AND p.status = 1`,
      [sang_id]
    );
    if (sang_rows.length === 0) {
      sang_res.sangJson(1, '商品不存在或已下架');
      return;
    }

    const sang_product = sang_rows[0];
    sang_product.images = sang_product.images ? sang_product.images.split(',') : [sang_product.cover];
    sang_product.tags = sang_product.tags ? sang_product.tags.split(',') : [];

    const [sang_reviews] = await sang_pool.query(
      'SELECT id, nickname, rating, content, created_at FROM sang_reviews WHERE product_id = ? ORDER BY created_at DESC LIMIT 10',
      [sang_id]
    );
    const [sang_related] = await sang_pool.query(
      `SELECT id, name, price, cover, sales FROM sang_products
       WHERE category_id = ? AND id <> ? AND status = 1 ORDER BY sales DESC LIMIT 4`,
      [sang_product.category_id, sang_id]
    );

    sang_res.sangJson(0, '查询成功', {
      product: sang_product,
      reviews: sang_reviews,
      related: sang_related
    });
  } catch (sang_err) {
    console.error('[商品详情失败]', sang_err.message);
    sang_res.sangJson(1, '商品详情查询失败');
  }
}

// 商品搜索：GET /api/sang_product/search?kw=手机&page=1&size=10
async function sang_search(sang_req, sang_res) {
  const sang_kw = (sang_req.query.kw || '').trim();
  if (!sang_kw) {
    sang_res.sangJson(1, '请输入搜索关键词');
    return;
  }
  await sang_queryProducts(sang_req, sang_res, sang_kw);
}

// 首页推荐商品：GET /api/sang_product/hot
async function sang_hot(sang_req, sang_res) {
  try {
    const [sang_rows] = await sang_pool.query(
      `SELECT p.id, p.name, p.subtitle, p.price, p.cover, p.tags, p.sales
       FROM sang_products p WHERE p.status = 1 AND p.is_hot = 1 ORDER BY p.sales DESC LIMIT 6`
    );
    sang_res.sangJson(0, '查询成功', { list: sang_rows });
  } catch (sang_err) {
    console.error('[推荐商品失败]', sang_err.message);
    sang_res.sangJson(1, '推荐商品查询失败');
  }
}

module.exports = { sang_list, sang_detail, sang_search, sang_hot };
