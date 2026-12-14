<!--
  姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-->

# 数据库说明（sang_huawei_mall）

本文件包含创建数据库、建表与全部测试数据的完整 SQL，可直接在新机器上重建数据库。

- 数据库类型：MySQL 8
- 数据库名：`sang_huawei_mall`
- 字符集：`utf8mb4`
- 连接配置：`backend/.env` 中的 `DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`
- 测试账号密码：普通用户 `sangyingrui / 123456`，管理员 `sangadmin / 123456`（数据库中存储 bcrypt 密文）

## 完整 SQL

```sql-- ============================================================
-- 姓名：桑英锐 | 学号：24006380212 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-- 文件说明：华为商城 App 数据库初始化脚本（按执行顺序，可完整重建数据库）
-- 执行方式：node backend/sql/sang_run_sql.js
-- ============================================================

CREATE DATABASE IF NOT EXISTS sang_huawei_mall DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE sang_huawei_mall;

-- 1. 用户表
DROP TABLE IF EXISTS sang_users;
CREATE TABLE sang_users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
  username VARCHAR(32) NOT NULL UNIQUE COMMENT '登录用户名',
  password VARCHAR(255) NOT NULL COMMENT 'bcrypt 加密密码',
  nickname VARCHAR(32) NOT NULL COMMENT '昵称',
  phone VARCHAR(20) DEFAULT '' COMMENT '手机号',
  avatar VARCHAR(255) DEFAULT 'images/avatar/sang_avatar.jpg' COMMENT '头像',
  points INT DEFAULT 0 COMMENT '积分',
  member_level VARCHAR(20) DEFAULT 'V0等级' COMMENT '会员等级',
  role TINYINT DEFAULT 0 COMMENT '0-普通用户 1-管理员',
  status TINYINT DEFAULT 1 COMMENT '1-正常 0-禁用',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 2. 商品分类表
DROP TABLE IF EXISTS sang_categories;
CREATE TABLE sang_categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '分类ID',
  name VARCHAR(32) NOT NULL COMMENT '分类名称',
  icon VARCHAR(64) DEFAULT '' COMMENT '图标类名（remixicon）',
  sort_order INT DEFAULT 0 COMMENT '排序值（越小越靠前）',
  status TINYINT DEFAULT 1 COMMENT '1-启用 0-停用',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品分类表';

-- 3. 商品表
DROP TABLE IF EXISTS sang_products;
CREATE TABLE sang_products (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '商品ID',
  category_id INT UNSIGNED NOT NULL COMMENT '所属分类ID',
  name VARCHAR(64) NOT NULL COMMENT '商品名称',
  subtitle VARCHAR(120) DEFAULT '' COMMENT '卖点副标题',
  price DECIMAL(10,2) NOT NULL COMMENT '售价',
  original_price DECIMAL(10,2) DEFAULT NULL COMMENT '原价',
  cover VARCHAR(255) NOT NULL COMMENT '封面图（本地路径）',
  images TEXT COMMENT '轮播图，逗号分隔',
  specs VARCHAR(255) DEFAULT '' COMMENT '规格摘要',
  description TEXT COMMENT '商品描述',
  tags VARCHAR(120) DEFAULT '' COMMENT '标签，逗号分隔',
  stock INT DEFAULT 100 COMMENT '库存',
  sales INT DEFAULT 0 COMMENT '销量',
  is_hot TINYINT DEFAULT 0 COMMENT '1-首页推荐',
  status TINYINT DEFAULT 1 COMMENT '1-上架 0-下架',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '上架时间',
  KEY idx_sang_category (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品表';

-- 4. 商品评价表
DROP TABLE IF EXISTS sang_reviews;
CREATE TABLE sang_reviews (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '评价ID',
  product_id INT UNSIGNED NOT NULL COMMENT '商品ID',
  nickname VARCHAR(32) NOT NULL COMMENT '评价人昵称',
  rating TINYINT DEFAULT 5 COMMENT '评分（1-5）',
  content VARCHAR(500) NOT NULL COMMENT '评价内容',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '评价时间',
  KEY idx_sang_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品评价表';

-- 5. 订单表
DROP TABLE IF EXISTS sang_orders;
CREATE TABLE sang_orders (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '订单ID',
  order_no VARCHAR(32) NOT NULL UNIQUE COMMENT '订单号',
  user_id INT UNSIGNED NOT NULL COMMENT '下单用户ID',
  total_amount DECIMAL(10,2) NOT NULL COMMENT '订单金额',
  status VARCHAR(20) DEFAULT '待付款' COMMENT '待付款/待收货/待评价/已完成',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '下单时间',
  KEY idx_sang_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

-- 6. AI 客服知识库表
DROP TABLE IF EXISTS sang_knowledge;
CREATE TABLE sang_knowledge (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '知识ID',
  category VARCHAR(32) NOT NULL COMMENT '知识分类',
  question VARCHAR(120) NOT NULL COMMENT '标准问题',
  answer TEXT NOT NULL COMMENT '标准答案',
  keywords VARCHAR(120) DEFAULT '' COMMENT '检索关键词，逗号分隔',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI客服知识库表';

-- ============================================================
-- 测试数据（密码统一为 123456 的 bcrypt 密文）
-- ============================================================

INSERT INTO sang_users (username, password, nickname, phone, points, member_level, role) VALUES
('sangadmin', '$2b$10$L4KQhSkbJXxMN6OjPt5DPO7JHKtkzhmcufulQgRGN7MWJUr0OJvLW', '商城管理员', '13800000001', 0, 'V5等级', 1),
('sangyingrui', '$2b$10$L4KQhSkbJXxMN6OjPt5DPO7JHKtkzhmcufulQgRGN7MWJUr0OJvLW', '斯辰', '13800000002', 520, 'V3等级', 0),
('sangmengqi', '$2b$10$L4KQhSkbJXxMN6OjPt5DPO7JHKtkzhmcufulQgRGN7MWJUr0OJvLW', '梦琪', '13800000003', 120, 'V1等级', 0),
('sangzixuan', '$2b$10$L4KQhSkbJXxMN6OjPt5DPO7JHKtkzhmcufulQgRGN7MWJUr0OJvLW', '子轩', '13800000004', 880, 'V4等级', 0),
('sangyiran', '$2b$10$L4KQhSkbJXxMN6OjPt5DPO7JHKtkzhmcufulQgRGN7MWJUr0OJvLW', '依然', '13800000005', 60, 'V0等级', 0),
('sanghaoran', '$2b$10$L4KQhSkbJXxMN6OjPt5DPO7JHKtkzhmcufulQgRGN7MWJUr0OJvLW', '浩然', '13800000006', 300, 'V2等级', 0),
('sangqingyu', '$2b$10$L4KQhSkbJXxMN6OjPt5DPO7JHKtkzhmcufulQgRGN7MWJUr0OJvLW', '清语', '13800000007', 1500, 'V5等级', 0),
('sangmingze', '$2b$10$L4KQhSkbJXxMN6OjPt5DPO7JHKtkzhmcufulQgRGN7MWJUr0OJvLW', '明泽', '13800000008', 45, 'V0等级', 0);

INSERT INTO sang_categories (name, icon, sort_order) VALUES
('手机', 'ri-smartphone-line', 1),
('笔记本', 'ri-macbook-line', 2),
('平板', 'ri-tablet-line', 3),
('穿戴', 'ri-time-line', 4),
('音频', 'ri-headphone-line', 5),
('智慧屏', 'ri-tv-2-line', 6),
('智能家居', 'ri-home-wifi-line', 7),
('智能配件', 'ri-plug-line', 8);

INSERT INTO sang_products (category_id, name, subtitle, price, original_price, cover, images, specs, description, tags, stock, sales, is_hot) VALUES
(1, 'HUAWEI Mate 60 Pro', '超可靠玄武架构｜卫星通话', 6999.00, 7499.00, 'images/products/sang_mate60pro.jpg', 'images/products/sang_mate60pro.jpg', '12GB+512GB 雅川青', 'HUAWEI Mate 60 Pro 搭载玄武架构与昆仑玻璃，支持卫星通话与灵犀通信。超光变摄像头带来全焦段影像体验，鸿蒙智能系统流畅省电，是高端商务人士的旗舰之选。', '旗舰,卫星通话,鸿蒙', 200, 3860, 1),
(1, 'HUAWEI P60 Pro', '超聚光夜视长焦｜洛可可白', 5988.00, 6988.00, 'images/products/sang_p60pro.jpg', 'images/products/sang_p60pro.jpg', '8GB+256GB 洛可可白', 'HUAWEI P60 Pro 采用超聚光 XMAGE 影像系统，暗光拍摄依然通透。四曲昆仑玻璃机身握持舒适，支持双向北斗卫星消息。', '影像,长焦,北斗', 180, 2540, 1),
(1, 'HUAWEI nova 12', '6000万前置人像｜轻薄直屏', 2999.00, 3299.00, 'images/products/sang_nova12.jpg', 'images/products/sang_nova12.jpg', '8GB+256GB 樱语粉', 'HUAWEI nova 12 主打前置人像拍摄，6000 万超广角镜头配合达芬奇人像引擎，自拍自然通透。机身轻薄，直屏设计更适合年轻用户日常使用。', '轻薄,自拍,年轻', 260, 5120, 0),
(1, 'HUAWEI Mate X5', '折叠旗舰｜超轻薄四曲折叠', 12999.00, 13999.00, 'images/products/sang_matex5.jpg', 'images/products/sang_matex5.jpg', '12GB+512GB 羽砂黑', 'HUAWEI Mate X5 采用超轻薄四曲折叠设计，展开后 7.85 英寸大屏带来沉浸体验。玄武钢化昆仑玻璃抗跌落能力显著提升，支持卫星通话。', '折叠屏,大屏,商务', 80, 960, 1),
(2, 'HUAWEI MateBook X Pro', '980克超轻薄｜3.1K原色全面屏', 11199.00, 11999.00, 'images/products/sang_matebookxpro.jpg', 'images/products/sang_matebookxpro.jpg', 'i7 16GB+1TB 砚黑', 'HUAWEI MateBook X Pro 机身仅约 980 克，3.1K 原色全面屏色彩精准。支持超级终端多设备协同，是移动办公的高效伙伴。', '轻薄本,办公,高色域', 90, 640, 1),
(2, 'HUAWEI MateBook 14', '2.5K高刷触控屏｜学生轻薄本', 5299.00, 5799.00, 'images/products/sang_matebook14.jpg', 'images/products/sang_matebook14.jpg', 'i5 16GB+512GB 深空灰', 'HUAWEI MateBook 14 配备 2.5K 高刷触控屏，支持手写笔与多屏协同，性能与便携兼顾，适合学生与职场新人。', '学生本,触控屏,多屏协同', 150, 1280, 0),
(4, 'HUAWEI WATCH GT 4', '八天长续航｜专业健康管理', 1488.00, 1688.00, 'images/products/sang_watchgt4.jpg', 'images/products/sang_watchgt4.jpg', '46mm 曜石黑', 'HUAWEI WATCH GT 4 支持 TruSeen 5.5+ 心率监测与科学睡眠，八天长续航，百余种运动模式，日常通勤与运动都好用。', '长续航,健康监测,运动', 220, 4210, 1),
(4, 'HUAWEI WATCH Ultimate', '百米深潜｜双向北斗卫星消息', 5999.00, 6499.00, 'images/products/sang_watchultimate.jpg', 'images/products/sang_watchultimate.jpg', '48mm 驰骋山地', 'HUAWEI WATCH Ultimate 采用液态金属表壳与蓝宝石表镜，支持百米潜水与双向北斗卫星消息，面向专业户外探险人群。', '户外,潜水,卫星消息', 60, 380, 0),
(5, 'HUAWEI FreeBuds Pro 3', '星闪连接｜智慧动态降噪', 1499.00, 1699.00, 'images/products/sang_freebudspro3.jpg', 'images/products/sang_freebudspro3.jpg', '雅川青', 'HUAWEI FreeBuds Pro 3 采用星闪连接技术，传输更稳定，智慧动态降噪 3.0 带来更纯净的聆听体验，支持双设备切换。', '降噪,星闪,无线耳机', 300, 6800, 1),
(5, 'HUAWEI FreeBuds SE 2', '轻巧舒适｜40小时长续航', 199.00, 249.00, 'images/products/sang_freebudsse2.jpg', 'images/products/sang_freebudsse2.jpg', '陶瓷白', 'HUAWEI FreeBuds SE 2 单耳仅约 3.8 克，佩戴轻盈舒适，配合充电盒可达 40 小时续航，适合日常通勤与网课使用。', '入门,长续航,轻巧', 400, 9800, 0),
(3, 'HUAWEI MatePad Pro 13.2', '13.2英寸柔性OLED｜星闪手写笔', 5199.00, 5699.00, 'images/products/sang_matepadpro.jpg', 'images/products/sang_matepadpro.jpg', '12GB+256GB 曜金黑', 'HUAWEI MatePad Pro 13.2 配备 13.2 英寸柔性 OLED 护眼大屏，配合星闪手写笔与键盘，可满足绘画、办公与学习多场景需求。', 'OLED,手写笔,生产力', 110, 720, 1),
(3, 'HUAWEI MatePad 11.5', '120Hz高刷｜学习与娱乐兼得', 1699.00, 1899.00, 'images/products/sang_matepad115.jpg', 'images/products/sang_matepad115.jpg', '8GB+128GB 晶钻白', 'HUAWEI MatePad 11.5 采用 120Hz 高刷全面屏，四扬声器带来沉浸音效，支持多屏协同与教育中心，适合家庭学习娱乐。', '高刷,学习,影音', 180, 2350, 0);

INSERT INTO sang_reviews (product_id, nickname, rating, content) VALUES
(1, '斯辰', 5, '拍照效果非常出色，夜景也清晰，信号比之前的手机强很多。'),
(1, '子轩', 5, '续航扎实，一天重度使用还能剩百分之三十，卫星通话很有安全感。'),
(1, '梦琪', 4, '整机质感很好，就是机身稍微重一点，女士单手持握略累。'),
(1, '依然', 5, '鸿蒙系统很流畅，和家人手机传文件特别方便。'),
(1, '浩然', 5, '玄武架构手感扎实，昆仑玻璃确实抗摔，已经被我摔过两次了。'),
(1, '清语', 4, '屏幕素质优秀，护眼模式晚上看很舒服，就是充电头要单独买。'),
(1, '明泽', 5, '长焦拍演唱会效果惊喜，远距离也很清晰，推荐购买。'),
(1, '晓峰', 3, '整体不错，但我这台拍照偶尔偏色，客服已经安排检测，服务态度好。'),
(2, '梦琪', 5, '洛可可白颜值很高，暗光拍摄确实强，夜市拍照没压力。'),
(2, '依然', 4, '手感轻薄，续航中规中矩，日常使用完全够用。'),
(3, '子轩', 5, '自拍特别自然，前置镜头是这个价位段最强的。'),
(3, '清语', 4, '轻薄好看，适合女生，玩游戏的话建议选更高的配置。'),
(4, '浩然', 5, '折叠大屏看文档和视频很爽，铰链手感扎实。'),
(4, '明泽', 4, '轻薄程度超出预期，就是价格偏高，建议等促销。'),
(5, '晓峰', 5, '屏幕色彩非常准，做设计调色很方便，重量控制得也好。'),
(5, '斯辰', 5, '多屏协同办公效率翻倍，手机文件直接拖拽到电脑。'),
(6, '依然', 4, '学生党强推，触控屏记笔记很方便，价格合适。'),
(7, '清语', 5, '续航真的能撑八天，心率和睡眠监测数据很详细。'),
(8, '浩然', 5, '户外运动很可靠，潜水的时候也能正常记录数据。'),
(9, '梦琪', 5, '降噪效果明显，地铁上几乎听不到噪音，佩戴也舒适。'),
(9, '明泽', 4, '音质不错，星闪连接稳定，就是耳机盒稍大不好装口袋。'),
(10, '子轩', 5, '一百多的价格，续航和音质都够用，性价比很高。'),
(11, '晓峰', 5, 'OLED 大屏画质细腻，手写笔延迟很低，画画很跟手。'),
(12, '依然', 4, '性价比高，给孩子上网课用，护眼模式很好。');

INSERT INTO sang_orders (order_no, user_id, total_amount, status, created_at) VALUES
('SANG20261201001', 2, 6999.00, '已完成', DATE_SUB(NOW(), INTERVAL 6 DAY)),
('SANG20261205002', 2, 1499.00, '待收货', DATE_SUB(NOW(), INTERVAL 4 DAY)),
('SANG20261206003', 2, 199.00, '待评价', DATE_SUB(NOW(), INTERVAL 2 DAY)),
('SANG20261203004', 3, 2999.00, '已完成', DATE_SUB(NOW(), INTERVAL 5 DAY)),
('SANG20261207005', 4, 11199.00, '待付款', DATE_SUB(NOW(), INTERVAL 1 DAY)),
('SANG20261202006', 5, 1488.00, '待收货', DATE_SUB(NOW(), INTERVAL 3 DAY)),
('SANG20261204007', 6, 5199.00, '已完成', DATE_SUB(NOW(), INTERVAL 2 DAY)),
('SANG20261207008', 7, 5999.00, '已完成', NOW()),
('SANG20261206009', 8, 1699.00, '待发货', DATE_SUB(NOW(), INTERVAL 1 DAY));

INSERT INTO sang_knowledge (category, question, answer, keywords) VALUES
('配送', '发货时间与物流说明', '现货商品下单后 24 小时内发出，偏远地区顺延 1-2 天。可在「我的-我的订单」中查看物流进度，默认使用顺丰或京东物流。', '发货,物流,多久,快递,配送'),
('配送', '支持哪些配送地区', '目前支持全国大陆地区配送（港澳台及海外暂不支持）。部分大件商品（如智慧屏）需提前预约上门安装。', '地区,范围,配送,送货'),
('售后', '退换货政策', '支持 7 天无理由退货（商品需保持完好、配件齐全），15 天内出现质量问题可换货。手机激活后不支持无理由退货，请在开机前确认外观。', '退货,换货,退换,7天,无理由'),
('售后', '保修与维修', '华为手机、平板、笔记本等整机自购买之日起提供 1 年保修，主要部件按国家三包政策执行。可前往线下服务门店或在线申请寄修。', '保修,维修,三包,坏了,修'),
('支付', '支付方式与分期', '支持微信支付、支付宝、银联以及华为钱包。部分商品支持 3/6/12 期免息分期，具体以商品详情页展示为准。', '支付,付款,分期,免息,微信,支付宝'),
('发票', '如何开具发票', '下单时可在结算页填写发票信息，支持电子普通发票与增值税专用发票。电子发票将在订单完成后 1-3 个工作日发送至预留邮箱。', '发票,开票,增值税,报销'),
('会员', '积分与会员等级规则', '购物、评价、签到均可获得积分，100 积分可抵 1 元。会员等级分为 V0-V5，等级越高可享受越多专属权益与优先客服服务。', '积分,会员,等级,V0,V1,V2,V3,V4,V5,权益'),
('活动', '优惠券与促销活动', '优惠券可在「我的-优惠券」中查看，注意使用门槛与有效期。每周五为会员日，部分商品享受额外折扣与赠品。', '优惠券,优惠,促销,活动,折扣,会员日'),
('服务', '以旧换新说明', '支持手机、平板等品类以旧换新，在线估价后可抵扣新机款项。旧机需寄回检测，检测完成后 1-3 个工作日完成抵扣。', '以旧换新,回收,旧机,抵扣'),
('服务', '门店与体验店', '全国拥有数千家华为体验店与服务门店，可在商城首页「服务店查询」中按城市查找，支持现场体验、贴膜、维修等服务。', '门店,体验店,线下,地址,服务店'),
('商品', '手机选购建议', '注重影像选择 P 系列或 Mate 系列，追求轻薄与自拍选择 nova 系列，需要大屏办公可选择折叠屏 Mate X 系列。', '推荐,选购,手机,买哪个,怎么选'),
('商品', '笔记本选购建议', '追求极致轻薄与高色域屏幕选择 MateBook X Pro，学生与日常办公选择 MateBook 14 更具性价比。', '推荐,选购,笔记本,电脑,学生');
```

## 执行方式

1. 启动 MySQL 服务；
2. 配置 `backend/.env`；
3. 在项目根目录执行 `node backend/sql/sang_run_sql.js`，或直接将上方 SQL 在 MySQL 客户端中执行。
