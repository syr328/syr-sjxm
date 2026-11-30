/**
 * 姓名：桑英锐 | 学号：24006380212 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：首页 Canvas 背景动画（红色粒子网络，支持鼠标交互与自适应尺寸）
 */
(function () {
  'use strict';

  const sang_canvas = document.querySelector('.sang_canvas');
  if (!sang_canvas) {
    return;
  }
  const sang_ctx = sang_canvas.getContext('2d');

  // 粒子配色（华为红、浅红、白色）
  const sang_palette = [
    { r: 230, g: 0, b: 45 },
    { r: 255, g: 90, b: 120 },
    { r: 255, g: 255, b: 255 }
  ];

  const sang_link_distance = 140; // 粒子连线最大距离
  const sang_pointer_distance = 170; // 鼠标连线最大距离
  const sang_pointer = { x: -1000, y: -1000, active: false };

  let sang_width = 0;
  let sang_height = 0;
  let sang_particles = [];
  let sang_frame_id = null;

  // 生成区间随机数
  function sang_random(sang_min, sang_max) {
    return Math.random() * (sang_max - sang_min) + sang_min;
  }

  // 创建一个粒子
  function sang_createParticle() {
    return {
      x: Math.random() * sang_width,
      y: Math.random() * sang_height,
      vx: sang_random(-0.3, 0.3),
      vy: sang_random(-0.3, 0.3),
      radius: sang_random(0.8, 2.2),
      alpha: sang_random(0.25, 0.85),
      color: sang_palette[Math.floor(Math.random() * sang_palette.length)]
    };
  }

  // 按屏幕面积初始化粒子数量
  function sang_initParticles() {
    const sang_count = Math.min(120, Math.max(36, Math.round((sang_width * sang_height) / 16000)));
    sang_particles = Array.from({ length: sang_count }, sang_createParticle);
  }

  // 适配窗口尺寸与像素比
  function sang_resize() {
    const sang_dpr = Math.min(window.devicePixelRatio || 1, 2);
    sang_width = window.innerWidth;
    sang_height = window.innerHeight;
    sang_canvas.width = Math.floor(sang_width * sang_dpr);
    sang_canvas.height = Math.floor(sang_height * sang_dpr);
    sang_ctx.setTransform(sang_dpr, 0, 0, sang_dpr, 0, 0);
    sang_initParticles();
  }

  // 更新粒子位置（碰壁反弹）
  function sang_updateParticles() {
    sang_particles.forEach(function (sang_p) {
      sang_p.x += sang_p.vx;
      sang_p.y += sang_p.vy;

      if (sang_p.x < 0 || sang_p.x > sang_width) {
        sang_p.vx *= -1;
        sang_p.x = Math.min(Math.max(sang_p.x, 0), sang_width);
      }
      if (sang_p.y < 0 || sang_p.y > sang_height) {
        sang_p.vy *= -1;
        sang_p.y = Math.min(Math.max(sang_p.y, 0), sang_height);
      }

      // 鼠标轻微排斥，让粒子有“呼吸感”
      if (sang_pointer.active) {
        const sang_dx = sang_p.x - sang_pointer.x;
        const sang_dy = sang_p.y - sang_pointer.y;
        const sang_dist = Math.hypot(sang_dx, sang_dy);
        if (sang_dist < sang_pointer_distance && sang_dist > 0.01) {
          const sang_force = (1 - sang_dist / sang_pointer_distance) * 0.16;
          sang_p.x += (sang_dx / sang_dist) * sang_force;
          sang_p.y += (sang_dy / sang_dist) * sang_force;
        }
      }
    });
  }

  // 绘制粒子
  function sang_drawParticles() {
    sang_particles.forEach(function (sang_p) {
      const sang_color = sang_p.color;
      sang_ctx.beginPath();
      sang_ctx.arc(sang_p.x, sang_p.y, sang_p.radius, 0, Math.PI * 2);
      sang_ctx.fillStyle = `rgba(${sang_color.r}, ${sang_color.g}, ${sang_color.b}, ${sang_p.alpha})`;
      sang_ctx.shadowBlur = 12;
      sang_ctx.shadowColor = `rgba(${sang_color.r}, ${sang_color.g}, ${sang_color.b}, 0.55)`;
      sang_ctx.fill();
      sang_ctx.shadowBlur = 0;
    });
  }

  // 绘制粒子之间的连线
  function sang_drawLinks() {
    for (let sang_i = 0; sang_i < sang_particles.length; sang_i++) {
      const sang_a = sang_particles[sang_i];
      for (let sang_j = sang_i + 1; sang_j < sang_particles.length; sang_j++) {
        const sang_b = sang_particles[sang_j];
        const sang_dist = Math.hypot(sang_a.x - sang_b.x, sang_a.y - sang_b.y);
        if (sang_dist < sang_link_distance) {
          const sang_alpha = (1 - sang_dist / sang_link_distance) * 0.32;
          sang_ctx.beginPath();
          sang_ctx.moveTo(sang_a.x, sang_a.y);
          sang_ctx.lineTo(sang_b.x, sang_b.y);
          sang_ctx.strokeStyle = `rgba(230, 0, 45, ${sang_alpha})`;
          sang_ctx.lineWidth = 0.8;
          sang_ctx.stroke();
        }
      }
    }
  }

  // 绘制鼠标与粒子之间的连线
  function sang_drawPointerLinks() {
    if (!sang_pointer.active) {
      return;
    }
    sang_particles.forEach(function (sang_p) {
      const sang_dist = Math.hypot(sang_p.x - sang_pointer.x, sang_p.y - sang_pointer.y);
      if (sang_dist < sang_pointer_distance) {
        const sang_alpha = (1 - sang_dist / sang_pointer_distance) * 0.45;
        sang_ctx.beginPath();
        sang_ctx.moveTo(sang_p.x, sang_p.y);
        sang_ctx.lineTo(sang_pointer.x, sang_pointer.y);
        sang_ctx.strokeStyle = `rgba(255, 90, 120, ${sang_alpha})`;
        sang_ctx.lineWidth = 0.9;
        sang_ctx.stroke();
      }
    });
  }

  // 单帧渲染
  function sang_drawFrame() {
    sang_ctx.clearRect(0, 0, sang_width, sang_height);
    sang_updateParticles();
    sang_drawLinks();
    sang_drawPointerLinks();
    sang_drawParticles();
    sang_frame_id = window.requestAnimationFrame(sang_drawFrame);
  }

  function sang_start() {
    if (sang_frame_id === null) {
      sang_frame_id = window.requestAnimationFrame(sang_drawFrame);
    }
  }

  function sang_stop() {
    if (sang_frame_id !== null) {
      window.cancelAnimationFrame(sang_frame_id);
      sang_frame_id = null;
    }
  }

  // 事件绑定
  window.addEventListener('resize', sang_resize);
  window.addEventListener('pointermove', function (sang_event) {
    sang_pointer.x = sang_event.clientX;
    sang_pointer.y = sang_event.clientY;
    sang_pointer.active = true;
  });
  window.addEventListener('pointerleave', function () {
    sang_pointer.active = false;
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      sang_stop();
    } else {
      sang_start();
    }
  });

  sang_resize();
  sang_start();

  console.log('[华为商城 App] 首页 Canvas 背景动画已启动，粒子数量：', sang_particles.length);
})();
