/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：硅基流动大模型调用封装（主模型失败时按 .env 配置自动回退）
 */

// 调用对话补全接口
async function sang_chatCompletion(sang_messages, sang_options = {}) {
  const sang_models = [process.env.LLM_MODEL]
    .concat((process.env.LLM_FALLBACK_MODELS || '').split(','))
    .filter(Boolean);

  let sang_last_error = null;

  for (const sang_model of sang_models) {
    const sang_controller = new AbortController();
    const sang_timer = setTimeout(() => sang_controller.abort(), 45000);

    try {
      const sang_response = await fetch(`${process.env.LLM_BASE_URL}/chat/completions`, {
        method: 'POST',
        signal: sang_controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.LLM_API_KEY}`
        },
        body: JSON.stringify({
          model: sang_model,
          messages: sang_messages,
          temperature: sang_options.temperature ?? 0.6,
          max_tokens: sang_options.maxTokens ?? 600
        })
      });

      if (!sang_response.ok) {
        const sang_text = await sang_response.text();
        console.error(`[LLM ${sang_model}] 状态码 ${sang_response.status}`, sang_text.slice(0, 200));
        sang_last_error = new Error(`模型 ${sang_model} 调用失败`);
        continue;
      }

      const sang_result = await sang_response.json();
      const sang_content = sang_result.choices?.[0]?.message?.content;
      if (!sang_content) {
        sang_last_error = new Error('模型返回内容为空');
        continue;
      }

      console.log(`[LLM 调用成功] 模型：${sang_model}`);
      return { model: sang_model, content: sang_content };
    } catch (sang_err) {
      console.error(`[LLM ${sang_model}] 请求异常`, sang_err.message);
      sang_last_error = sang_err;
    } finally {
      clearTimeout(sang_timer);
    }
  }

  throw sang_last_error || new Error('大模型服务暂不可用');
}

module.exports = { sang_chatCompletion };
