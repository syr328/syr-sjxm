/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：后台仪表盘逻辑（统计卡片 + ECharts 图表）
 */
(function () {
  'use strict';

  if (!sangAdmin.mountLayout('dashboard', '仪表盘')) {
    return;
  }

  const sang_red = '#cf0a2c';

  function sang_initTrend(sang_days) {
    const sang_chart = echarts.init(document.getElementById('sang_chart_trend'));
    sang_chart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 40, right: 20, top: 24, bottom: 30 },
      xAxis: {
        type: 'category',
        data: sang_days.map((sang_d) => sang_d.day),
        axisLine: { lineStyle: { color: '#e6e8ec' } },
        axisLabel: { color: '#8b909a' }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: '#f1f2f4' } },
        axisLabel: { color: '#8b909a' }
      },
      series: [
        {
          name: '订单数',
          type: 'line',
          smooth: true,
          symbolSize: 7,
          data: sang_days.map((sang_d) => sang_d.value),
          lineStyle: { width: 3, color: sang_red },
          itemStyle: { color: sang_red },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(207,10,44,.28)' },
              { offset: 1, color: 'rgba(207,10,44,.02)' }
            ])
          }
        }
      ]
    });
    window.addEventListener('resize', () => sang_chart.resize());
  }

  function sang_initStatus(sang_status) {
    const sang_chart = echarts.init(document.getElementById('sang_chart_status'));
    sang_chart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}：{c} 单（{d}%）' },
      legend: { bottom: 0, textStyle: { color: '#8b909a', fontSize: 11 } },
      series: [
        {
          type: 'pie',
          radius: ['42%', '66%'],
          center: ['50%', '44%'],
          avoidLabelOverlap: true,
          itemStyle: { borderColor: '#fff', borderWidth: 2 },
          label: { show: false },
          data: sang_status.map((sang_s) => ({ name: sang_s.name, value: sang_s.value }))
        }
      ],
      color: ['#cf0a2c', '#f5a623', '#2f6bff', '#1a9d55', '#8b5cf6']
    });
    window.addEventListener('resize', () => sang_chart.resize());
  }

  function sang_initTop(sang_tops) {
    const sang_chart = echarts.init(document.getElementById('sang_chart_top'));
    const sang_sorted = sang_tops.slice().reverse();
    sang_chart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: 90, right: 28, top: 16, bottom: 24 },
      xAxis: { type: 'value', splitLine: { lineStyle: { color: '#f1f2f4' } }, axisLabel: { color: '#8b909a' } },
      yAxis: {
        type: 'category',
        data: sang_sorted.map((sang_p) => sang_p.name),
        axisLabel: { color: '#5d626c', fontSize: 11, width: 80, overflow: 'truncate' },
        axisLine: { show: false },
        axisTick: { show: false }
      },
      series: [
        {
          type: 'bar',
          barWidth: 14,
          data: sang_sorted.map((sang_p) => sang_p.sales),
          itemStyle: { color: '#cf0a2c', borderRadius: [0, 7, 7, 0] }
        }
      ]
    });
    window.addEventListener('resize', () => sang_chart.resize());
  }

  function sang_initCategory(sang_categories) {
    const sang_chart = echarts.init(document.getElementById('sang_chart_category'));
    sang_chart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}：{c} 件（{d}%）' },
      legend: { type: 'scroll', bottom: 0, textStyle: { color: '#8b909a', fontSize: 11 } },
      series: [
        {
          type: 'pie',
          radius: '58%',
          center: ['50%', '44%'],
          itemStyle: { borderColor: '#fff', borderWidth: 2 },
          label: { show: false },
          data: sang_categories.map((sang_c) => ({ name: sang_c.name, value: sang_c.value }))
        }
      ]
    });
    window.addEventListener('resize', () => sang_chart.resize());
  }

  async function sang_init() {
    try {
      const sang_data = await sangAdmin.api('/api/sang_admin/stat/overview');
      document.getElementById('sang_stat_product').textContent = sang_data.totals.product_count;
      document.getElementById('sang_stat_category').textContent = sang_data.totals.category_count;
      document.getElementById('sang_stat_user').textContent = sang_data.totals.user_count;
      document.getElementById('sang_stat_order').textContent = sang_data.totals.order_count;
      document.getElementById('sang_stat_amount').textContent = sangAdmin.money(sang_data.totals.sales_amount);

      sang_initTrend(sang_data.recentOrders);
      sang_initStatus(sang_data.statusDist);
      sang_initTop(sang_data.topProducts);
      sang_initCategory(sang_data.categoryDist);
    } catch (sang_err) {
      console.error('[仪表盘加载失败]', sang_err);
      sangAdmin.toast(sang_err.message);
    }
  }

  sang_init();
})();
