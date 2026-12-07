/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：AI 导购客服控制器（知识库检索 + 商品推荐 + 大模型回答）与商品评价摘要
 */
const sang_pool = require('../config/sang_db');
const { sang_chatCompletion } = require('../services/sang_llm');

// 评价摘要缓存（避免重复消耗模型额度）
const sang_summary_cache = new Map();

// 从知识库中按关键词命中数检索最相关的条目
function sang_pickKnowledge(sang_message, sang_knowledge) {
  const sang_text = sang_message.toLowerCase();
  return sang_knowledge
    .map((sang_item) => {
      let sang_score = 0;
      String(sang_item.keywords || '')
        .split(',')
        .filter(Boolean)
        .forEach((sang_kw) => {
          if (sang_kw && sang_text.includes(sang_kw.toLowerCase())) {
            sang_score += 2;
          }
        });
      // 分类名命中加 1 分
      if (sang_item.category && sang_text.includes(sang_item.category)) {
        sang_score += 1;
      }
      return { sang_item, sang_score };
    })
    .filter((sang_x) => sang_x.sang_score > 0)
    .sort((sang_a, sang_b) => sang_b.sang_score - sang_a.sang_score)
    .slice(0, 3)
    .map((sang_x) => sang_x.sang_item);
}

// 按用户问题推荐商品（分类词 + 商品名/标签命中，按销量排序）
async function sang_pickProducts(sang_message) {
  const sang_text = String(sang_message || '');
  const [sang_categories] = await sang_pool.query('SELECT id, name FROM sang_categories WHERE status = 1');
  const sang_hit_ids = sang_categories
    .filter((sang_c) => sang_text.includes(sang_c.name) || sang_text.includes(sang_c.name.slice(0, 2)))
    .map((sang_c) => sang_c.id);

  let sang_sql = `SELECT id, name, subtitle, price, cover, tags, sales FROM sang_products WHERE status = 1`;
  const sang_params = [];

  if (sang_hit_ids.length > 0) {
    sang_sql += ` AND category_id IN (${sang_hit_ids.map(() => '?').join(',')})`;
    sang_params.push(...sang_hit_ids);
  } else if (sang_text.includes('拍') || sang_text.includes('影像')) {
    sang_sql += ` AND (tags LIKE '%影像%' OR tags LIKE '%长焦%' OR name LIKE '%Pro%')`;
  } else if (sang_text.includes('轻') || sang_text.includes('学生')) {
    sang_sql += ` AND (tags LIKE '%轻薄%' OR tags LIKE '%学生%')`;
  } else if (sang_text.includes('续航')) {
    sang_sql += ` AND (tags LIKE '%长续航%' OR tags LIKE '%续航%')`;
  }
  sang_sql += ' ORDER BY sales DESC LIMIT 3';

  const [sang_rows] = await sang_pool.query(sang_sql, sang_params);
  if (sang_rows.length > 0) {
    return sang_rows;
  }

  const [sang_hot] = await sang_pool.query(
    'SELECT id, name, subtitle, price, cover, tags, sales FROM sang_products WHERE status = 1 ORDER BY sales DESC LIMIT 3'
  );
  return sang_hot;
}

// AI 导购问答：POST /api/sang_ai/chat
async function sang_chat(sang_req, sang_res) {
  const sang_message = String(sang_req.body.message || '').trim();
  if (!sang_message) {
    sang_res.sangJson(1, '请输入您想咨询的问题');
    return;
  }

  try {
    const [sang_knowledge] = await sang_pool.query(
      'SELECT id, category, question, answer, keywords FROM sang_knowledge'
    );
    const sang_picked_knowledge = sang_pickKnowledge(sang_message, sang_knowledge);
    const sang_products = await sang_pickProducts(sang_message);

    const sang_knowledge_text = sang_picked_knowledge
      .map((sang_k) => `【${sang_k.category}】${sang_k.question}：${sang_k.answer}`)
      .join('\n');
    const sang_product_text = sang_products
      .map((sang_p) => `${sang_p.name}（${sang_p.subtitle}），售价 ${sang_p.price} 元，销量 ${sang_p.sales}`)
      .join('\n');

    const sang_system = [
      '你是华为商城 App 的 AI 导购客服「小华」，用简体中文、亲切简洁地回答用户。',
      '回答要求：1) 优先使用下方【知识库】中的信息，不要编造政策；2) 推荐商品只能从【在售商品】中选择；3) 回答控制在 150 字以内，可分点。',
      sang_knowledge_text ? `\n【知识库】\n${sang_knowledge_text}` : '',
      sang_product_text ? `\n【在售商品】\n${sang_product_text}` : ''
    ]
      .filter(Boolean)
      .join('');

    // 只保留最近 6 轮对话，控制 token 消耗
    const sang_history = Array.isArray(sang_req.body.history) ? sang_req.body.history.slice(-6) : [];
    const sang_messages = [{ role: 'system', content: sang_system }]
      .concat(
        sang_history
          .filter((sang_h) => sang_h && (sang_h.role === 'user' || sang_h.role === 'assistant') && sang_h.content)
          .map((sang_h) => ({ role: sang_h.role, content: String(sang_h.content).slice(0, 500) }))
      )
      .concat([{ role: 'user', content: sang_message }]);

    const sang_reply = await sang_chatCompletion(sang_messages, { maxTokens: 500, temperature: 0.5 });

    sang_res.sangJson(0, '回答成功', {
      answer: sang_reply.content,
      model: sang_reply.model,
      knowledge: sang_picked_knowledge.map((sang_k) => sang_k.question),
      recommendations: sang_products
    });
  } catch (sang_err) {
    console.error('[AI 客服失败]', sang_err.message);
    sang_res.sangJson(1, 'AI 客服暂时繁忙，请稍后再试');
  }
}

// 商品评价摘要：GET /api/sang_ai/summary?productId=1
async function sang_summary(sang_req, sang_res) {
  const sang_product_id = parseInt(sang_req.query.productId, 10);
  if (!sang_product_id) {
    sang_res.sangJson(1, '缺少商品 id 参数');
    return;
  }
  if (sang_summary_cache.has(sang_product_id)) {
    sang_res.sangJson(0, '查询成功（缓存）', sang_summary_cache.get(sang_product_id));
    return;
  }

  try {
    const [sang_rows] = await sang_pool.query(
      'SELECT nickname, rating, content FROM sang_reviews WHERE product_id = ? LIMIT 20',
      [sang_product_id]
    );
    if (sang_rows.length === 0) {
      sang_res.sangJson(0, '暂无评价', { summary: '该商品暂无用户评价。', reviewCount: 0 });
      return;
    }

    const sang_reviews_text = sang_rows
      .map((sang_r) => `${sang_r.nickname}（${sang_r.rating}星）：${sang_r.content}`)
      .join('\n');

    const sang_reply = await sang_chatCompletion(
      [
        {
          role: 'system',
          content:
            '你是电商评价分析助手。请根据用户评价，用 60 字以内中文总结出「优点」和「顾虑」，格式为：优点：…；顾虑：…。不要编造评价中没有的内容。'
        },
        { role: 'user', content: sang_reviews_text }
      ],
      { maxTokens: 200, temperature: 0.3 }
    );

    const sang_data = {
      summary: sang_reply.content.replace(/\n/g, ' '),
      reviewCount: sang_rows.length
    };
    sang_summary_cache.set(sang_product_id, sang_data);
    sang_res.sangJson(0, '生成成功', sang_data);
  } catch (sang_err) {
    console.error('[评价摘要失败]', sang_err.message);
    sang_res.sangJson(1, '评价摘要生成失败，请稍后再试');
  }
}

module.exports = { sang_chat, sang_summary };
