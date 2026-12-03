// scripts/admin-server.js
// DAEWOO 产品与分类管理控制台 (SOP 自动化服务)
// 原生 Node.js 实现，零外部依赖，严格遵循 PRODUCT_UPDATE_WORKFLOW.md

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = path.resolve(__dirname, '..');
const PRODUCTS_JSON_PATH = path.join(ROOT_DIR, 'data/products.json');
const APP_JS_PATH = path.join(ROOT_DIR, 'js/app.js');
const PRODUCT_CENTER_HTML_PATH = path.join(ROOT_DIR, 'product-center.html');
const DEPLOY_SCRIPT_PATH = path.join(ROOT_DIR, 'deploy-oss.sh');

const OSSUTIL_BIN = '/Users/sin/bin/ossutil';
const OSS_MEDIA_BUCKET = 'oss://tgripon';
const OSS_MEDIA_BASE_URL = 'https://oss.tgripon.com';
const UPLOAD_TEMP_DIR = path.join(os.tmpdir(), 'daewoo-media-uploads');
if (!fs.existsSync(UPLOAD_TEMP_DIR)) {
  fs.mkdirSync(UPLOAD_TEMP_DIR, { recursive: true });
}

const ALL_PAGES = [
  'index.html',
  'product-center.html',
  'product.html',
  'video-center.html',
  'news.html',
  'about.html',
  'contact.html'
];

const DEFAULT_CATEGORIES = [
  { key: 'humidifier', zh: '加湿器', ko: '가습기', en: 'Humidifier', descZh: '纯净无雾加湿与空气改善，告别干燥，保持健康温润生活。', descKo: '자연 증발 가습과 실내 공기 케어로 건조함을 개선합니다.', descEn: 'Pure evaporative humidification and clean air comfort for modern homes.' },
  { key: 'vacuum', zh: '吸尘器', ko: '청소기', en: 'Vacuum Cleaner', descZh: '强劲吸力与轻量化设计，清洁每个生活角落。', descKo: '강력한 흡입력과 가벼운 디자인으로 공간 구석구석을 깨끗하게.', descEn: 'Powerful suction and ergonomic design to effortlessly clean every corner.' },
  { key: 'iron', zh: '挂烫机', ko: '스팀다리미', en: 'Garment Steamer', descZh: '强劲蒸汽抚平褶皱，快速除菌护理日常衣物。', descKo: '강력한 스팀으로 주름을 펴고 섬유를 깔끔하게 케어합니다.', descEn: 'High-temperature steam to remove wrinkles and refresh fabrics with ease.' },
  { key: 'cooker', zh: '电蒸锅·电煮锅', ko: '멀티쿠커·전기찜기', en: 'Multi-Cooker & Steamer', descZh: '多功能健康烹饪，多档调温锁住原汁原味。', descKo: '다양한 요리를 스마트하고 건강하게 조리하는 멀티쿠커.', descEn: 'Multi-functional smart cooking solutions for healthy and delicious meals.' },
  { key: 'kettle', zh: '电热水壶', ko: '전기포트', en: 'Electric Kettle', descZh: '精准温控与快速沸水，尽享安心饮水体验。', descKo: '정밀한 온도 조절과 빠른 가열로 안심하고 즐기는 온수 케어.', descEn: 'Rapid boiling and precision temperature control for safe, daily hydration.' },
  { key: 'juicer', zh: '破壁料理·果蔬', ko: '믹서기·원액기', en: 'Blender & Juicer', descZh: '细腻破壁萃取鲜活营养，口感丝滑健康相伴。', descKo: '부드러운 블렌딩으로 영양소를 지키는 웰빙 푸드 메이커.', descEn: 'Ultra-fine blending and nutrient extraction for fresh, wholesome beverages.' }
];

// 生成版本号 YYYYMMDDHHmmss
function generateVersion() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

// 读取当前全站版本号
function getCurrentVersion() {
  try {
    const idxHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
    const m = idxHtml.match(/\?v=([a-zA-Z0-9_-]+)/);
    return m ? m[1] : generateVersion();
  } catch (e) {
    return generateVersion();
  }
}

// 全站 7 个主要 HTML 页面全自动递增版本号 (击穿缓存)
function bumpAllPagesVersion() {
  const newV = generateVersion();
  ALL_PAGES.forEach(page => {
    const filePath = path.join(ROOT_DIR, page);
    if (!fs.existsSync(filePath)) return;
    let html = fs.readFileSync(filePath, 'utf-8');
    // 替换所有已有的 ?v=xxx
    html = html.replace(/(href|src)=["']([^"']*?\?v=)[^"']*["']/g, `$1="$2${newV}"`);
    // 确保 style.css, app.js, product-detail.js 都带有版本号
    html = html.replace(/(href=["']css\/style\.css)(?!(\?v=))["']/g, `$1?v=${newV}"`);
    html = html.replace(/(src=["']js\/app\.js)(?!(\?v=))["']/g, `$1?v=${newV}"`);
    html = html.replace(/(src=["']js\/product-detail\.js)(?!(\?v=))["']/g, `$1?v=${newV}"`);
    fs.writeFileSync(filePath, html, 'utf-8');
  });
  return newV;
}

// 获取全部产品
function getProducts() {
  try {
    const raw = fs.readFileSync(PRODUCTS_JSON_PATH, 'utf-8');
    const data = JSON.parse(raw);
    return data.products || [];
  } catch (e) {
    console.error('读取 products.json 失败:', e);
    return [];
  }
}

// HTML 属性与文本安全转义
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// 从 js/app.js 对应语言区块中安全读取字典值
function extractI18nValue(appJs, lang, dictKey) {
  const startMatch = appJs.match(new RegExp(`\\b${lang}:\\s*\\{`));
  if (!startMatch) return '';
  const startIdx = startMatch.index;
  const nextLang = lang === 'zh' ? 'ko' : (lang === 'ko' ? 'en' : null);
  let endIdx = appJs.length;
  if (nextLang) {
    const nextMatch = appJs.slice(startIdx + 10).match(new RegExp(`\\b${nextLang}:\\s*\\{`));
    if (nextMatch) endIdx = startIdx + 10 + nextMatch.index;
  }
  const block = appJs.slice(startIdx, endIdx);
  const escapedKey = dictKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const valMatch = block.match(new RegExp(`"${escapedKey}"\\s*:\\s*("(?:\\\\.|[^"\\\\])*")`));
  if (!valMatch) return '';
  try {
    return JSON.parse(valMatch[1]);
  } catch (e) {
    return '';
  }
}

// 清理 js/app.js 中某型号的产品卡片词条
function cleanAppJsProductEntries(appJs, modelKey) {
  const escapedKey = modelKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regCategory = new RegExp(`\\s*"productCenter\\.cards\\.${escapedKey}\\.category":\\s*"(?:\\\\.|[^"\\\\])*",?`, 'g');
  const regTitle = new RegExp(`\\s*"productCenter\\.cards\\.${escapedKey}\\.title":\\s*"(?:\\\\.|[^"\\\\])*",?`, 'g');
  return appJs.replace(regCategory, '').replace(regTitle, '');
}

// 获取分类列表（默认分类 + 动态解析 product-center.html 并从 js/app.js 读取三语）
function getCategories() {
  const cats = [...DEFAULT_CATEGORIES];
  const catKeys = new Set(cats.map(c => c.key));

  try {
    const pcHtml = fs.readFileSync(PRODUCT_CENTER_HTML_PATH, 'utf-8');
    const appJs = fs.existsSync(APP_JS_PATH) ? fs.readFileSync(APP_JS_PATH, 'utf-8') : '';
    const sectionRegex = /<section\s+id="([^"]+)"\s+class="product-section">/g;
    let match;
    while ((match = sectionRegex.exec(pcHtml)) !== null) {
      const key = match[1];
      if (!catKeys.has(key)) {
        catKeys.add(key);
        const after = pcHtml.slice(match.index, match.index + 800);
        const titleMatch = after.match(/<h2[^>]*class="product-section__title"[^>]*>([^<]+)<\/h2>/);
        const fallbackZh = titleMatch ? titleMatch[1].trim() : key;
        const zh = extractI18nValue(appJs, 'zh', `panel.product.${key}`) || fallbackZh;
        const ko = extractI18nValue(appJs, 'ko', `panel.product.${key}`) || zh;
        const en = extractI18nValue(appJs, 'en', `panel.product.${key}`) || key;
        cats.push({
          key,
          zh,
          ko,
          en,
          descZh: extractI18nValue(appJs, 'zh', `productCenter.${key}.description`),
          descKo: extractI18nValue(appJs, 'ko', `productCenter.${key}.description`),
          descEn: extractI18nValue(appJs, 'en', `productCenter.${key}.description`)
        });
      }
    }
  } catch (e) {
    console.error('解析分类列表异常:', e);
  }
  return cats;
}

// 添加新分类 (严格遵循 SOP: Step 3 & Step 5)
function addCategory({ key, zh, ko, en, descZh, descKo, descEn }) {
  if (!key || !zh) throw new Error('分类 key 和中文名称不能为空');
  const safeKey = key.toLowerCase().replace(/[^a-z0-9_-]/g, '');

  // 1. 注入 js/app.js 三语字典 (使用 JSON.stringify 严格转义，防止引号/换行符破坏语法)
  let appJs = fs.readFileSync(APP_JS_PATH, 'utf-8');
  const zhInjectAnchor = '// [AUTO_INJECT_ZH]';
  const koInjectAnchor = '// [AUTO_INJECT_KO]';
  const enInjectAnchor = '// [AUTO_INJECT_EN]';

  if (!appJs.includes(`"panel.product.${safeKey}"`)) {
    const zhEntry = `      "panel.product.${safeKey}": ${JSON.stringify(zh)},\n      "productCenter.${safeKey}.description": ${JSON.stringify(descZh || '')},\n      ${zhInjectAnchor}`;
    const koEntry = `      "panel.product.${safeKey}": ${JSON.stringify(ko || zh)},\n      "productCenter.${safeKey}.description": ${JSON.stringify(descKo || descZh || '')},\n      ${koInjectAnchor}`;
    const enEntry = `      "panel.product.${safeKey}": ${JSON.stringify(en || safeKey)},\n      "productCenter.${safeKey}.description": ${JSON.stringify(descEn || descZh || '')},\n      ${enInjectAnchor}`;

    appJs = appJs.replace(zhInjectAnchor, zhEntry);
    appJs = appJs.replace(koInjectAnchor, koEntry);
    appJs = appJs.replace(enInjectAnchor, enEntry);
    fs.writeFileSync(APP_JS_PATH, appJs, 'utf-8');
  }

  // 2. 更新 product-center.html: 侧边栏导航 + 新增专区
  let pcHtml = fs.readFileSync(PRODUCT_CENTER_HTML_PATH, 'utf-8');
  const safeZhHtml = escapeHtml(zh);
  const safeDescZhHtml = escapeHtml(descZh || '');

  // 2.1 侧边栏导航
  const sidebarNavTarget = /(<nav\s+class="product-center__nav"[^>]*>\s*<ul>[\s\S]*?)(<\/ul>)/;
  if (pcHtml.match(sidebarNavTarget) && !pcHtml.includes(`href="#${safeKey}"`)) {
    const newSidebarLi = `            <li><a href="#${safeKey}" data-i18n="panel.product.${safeKey}">${safeZhHtml}</a></li>\n          `;
    pcHtml = pcHtml.replace(sidebarNavTarget, `$1${newSidebarLi}$2`);
  }

  // 2.2 主区域专区结构
  if (!pcHtml.includes(`id="${safeKey}"`)) {
    const newSection = `
      <!-- 分类: ${safeZhHtml} -->
      <section id="${safeKey}" class="product-section">
        <header class="product-section__header">
          <p class="product-section__eyebrow" data-i18n="productCenter.collection">产品系列</p>
          <h2 class="product-section__title" data-i18n="panel.product.${safeKey}">${safeZhHtml}</h2>
          <p class="product-section__description" data-i18n="productCenter.${safeKey}.description">
            ${safeDescZhHtml}
          </p>
        </header>
        <div class="product-feature-grid">
          <!-- 产品卡片将在此自动注入 -->
        </div>
      </section>
    `;
    // 插入到 .product-center__content 闭合前（优先锚点，其次精准定位 .product-service 之前的双 </div>）
    const sectionAnchor = '<!-- [AUTO_INJECT_CATEGORY_SECTION] -->';
    const contentEndTarget = /(<\/section>\s*)(<\/div>\s*<\/div>\s*<section\s+class="product-service")/;
    if (pcHtml.includes(sectionAnchor)) {
      pcHtml = pcHtml.replace(sectionAnchor, `${newSection.trim()}\n\n      ${sectionAnchor}`);
    } else if (pcHtml.match(contentEndTarget)) {
      pcHtml = pcHtml.replace(contentEndTarget, `$1${newSection}\n      ${sectionAnchor}\n    $2`);
    } else {
      pcHtml = pcHtml.replace('</main>', `${newSection}\n</main>`);
    }
  }
  fs.writeFileSync(PRODUCT_CENTER_HTML_PATH, pcHtml, 'utf-8');

  // 3. 全站 7 个主要页面同步 Mega-Menu
  ALL_PAGES.forEach(page => {
    const pagePath = path.join(ROOT_DIR, page);
    if (!fs.existsSync(pagePath)) return;
    let pageHtml = fs.readFileSync(pagePath, 'utf-8');

    // 定位产品下拉菜单: <section class="mega-board__column..." data-panel="product"> ... <ul> ... </ul>
    const megaNavRegex = /(<section[^>]*data-panel="product"[^>]*>[\s\S]*?<ul>[\s\S]*?)(<\/ul>)/;
    const megaMatch = pageHtml.match(megaNavRegex);
    if (megaMatch && !megaMatch[0].includes(`href="#${safeKey}"`) && !megaMatch[0].includes(`product-center.html#${safeKey}`)) {
      const linkHref = page === 'product-center.html' ? `#${safeKey}` : `product-center.html#${safeKey}`;
      const newMegaLi = `              <li><a href="${linkHref}" data-i18n="panel.product.${safeKey}">${zh}</a></li>\n            `;
      pageHtml = pageHtml.replace(megaNavRegex, `$1${newMegaLi}$2`);
      fs.writeFileSync(pagePath, pageHtml, 'utf-8');
    }
  });

  // 4. 全站自动递增版本号
  const newV = bumpAllPagesVersion();
  return { success: true, key: safeKey, version: newV };
}

// 安全查找并替换单张产品卡片（逐卡片匹配，杜绝跨标签吞噬其他专区）
function safeReplaceProductCard(html, productId, newCardHtml) {
  const articleRegex = /<article\b[^>]*class="[^"]*product-feature-card[^"]*"[\s\S]*?<\/article>/gi;
  let match;
  while ((match = articleRegex.exec(html)) !== null) {
    const cardBlock = match[0];
    if (cardBlock.includes(`product.html?id=${productId}`)) {
      let startIndex = match.index;
      let endIndex = startIndex + cardBlock.length;

      // 检查卡片前面是否有紧邻的产品注释行，如果有，一并囊括
      const prefix = html.slice(0, startIndex);
      const commentMatch = prefix.match(/([ \t]*<!--[^\n]*-->[ \t]*\r?\n)[ \t]*$/);
      if (commentMatch) {
        startIndex -= commentMatch[0].length;
      }

      return html.slice(0, startIndex) + `\n${newCardHtml.trim()}\n` + html.slice(endIndex);
    }
  }
  return null;
}

// 安全删除单张产品卡片
function safeRemoveProductCard(html, productId) {
  const articleRegex = /<article\b[^>]*class="[^"]*product-feature-card[^"]*"[\s\S]*?<\/article>/gi;
  let match;
  while ((match = articleRegex.exec(html)) !== null) {
    const cardBlock = match[0];
    if (cardBlock.includes(`product.html?id=${productId}`)) {
      let startIndex = match.index;
      let endIndex = startIndex + cardBlock.length;

      const prefix = html.slice(0, startIndex);
      const commentMatch = prefix.match(/([ \t]*<!--[^\n]*-->[ \t]*\r?\n)[ \t]*$/);
      if (commentMatch) {
        startIndex -= commentMatch[0].length;
      }

      return html.slice(0, startIndex) + html.slice(endIndex);
    }
  }
  return html;
}

// 添加或更新产品 (严格遵循 SOP: Step 2, 3, 4, 6)
function addProduct(payload) {
  const { model, categoryKey, coverUrl, thumbnails, videoUrl, gallery, zh, ko, en } = payload;
  if (!model || !categoryKey || !coverUrl || !zh?.title) {
    throw new Error('产品型号、分类、封面图和中文标题为必填项');
  }

  const modelKey = model.toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const productId = `product-${modelKey}`;

  // 1. 增量更新 data/products.json (确保保留所有老产品)
  const productsRaw = fs.readFileSync(PRODUCTS_JSON_PATH, 'utf-8');
  const productsData = JSON.parse(productsRaw);
  const existingList = productsData.products || [];

  // 清洗顶部缩略图列表 (支持多张缩略图；留空则用封面主图兜底)
  const rawThumbnails = Array.isArray(thumbnails)
    ? thumbnails.map(u => String(u || '').trim()).filter(Boolean)
    : [];
  const finalThumbnails = rawThumbnails.length > 0 ? rawThumbnails : [coverUrl];

  // 清洗视频链接 (可选，支持 mp4/webm/mov 等)
  const cleanVideoUrl = typeof videoUrl === 'string' ? videoUrl.trim() : '';

  // 清洗 gallery 列表 (优先使用切片长图，若无切片才用封面图兜底)
  const rawGallery = Array.isArray(gallery) ? gallery.filter(Boolean) : [];
  const allGallery = rawGallery.length > 0 ? rawGallery : [coverUrl];

  const newProduct = {
    id: productId,
    slug: modelKey,
    locale: "zh",
    backLink: {
      href: `product-center.html#${categoryKey}`,
      label: "返回产品中心"
    },
    hero: {
      eyebrow: zh.category || "生活电器",
      title: zh.title,
      description: zh.summary || ""
    },
    summary: {
      cover: {
        src: coverUrl,
        alt: zh.title
      },
      details: [
        { label: "产品编号", value: model.toUpperCase() },
        { label: "官方售价", value: "待定" },
        { label: "上市时间", value: new Date().toISOString().slice(0, 7) },
        { label: "产品类别", value: zh.category || "" }
      ],
      note: "数据来源：大宇家电官方网站，若有更新请以官方公告为准。"
    },
    media: {
      thumbnails: finalThumbnails.map((imgUrl, i) => ({
        src: imgUrl,
        alt: i === 0 ? `${zh.title} 主视图` : `${zh.title} 缩略图 ${i + 1}`
      })),
      gallery: allGallery.map((imgUrl, i) => ({
        href: imgUrl,
        src: imgUrl,
        alt: `${zh.title} 功能介绍图 ${i + 1}`
      }))
    },
    ...(cleanVideoUrl ? { video: { url: cleanVideoUrl, title: zh.title } } : {}),
    service: {
      title: "需要更多帮助？",
      description: "联系我们的顾问团队，获取选型建议、使用指导与售后支持安排。",
      primaryCta: {
        label: "联系顾问",
        href: "mailto:support@daewoo.com"
      },
      secondaryCta: {
        label: "预约服务中心",
        href: "contact.html"
      }
    },
    translations: {
      ko: {
        backLink: {
          label: "제품 센터로 돌아가기"
        },
        hero: {
          eyebrow: ko?.category || zh.category,
          title: ko?.title || zh.title,
          description: ko?.summary || zh.summary || ""
        },
        summary: {
          details: [
            { label: "제품 모델명", value: model.toUpperCase() },
            { label: "공식 출시가", value: "미정" },
            { label: "출시 일정", value: new Date().toISOString().slice(0, 7) },
            { label: "제품 카테고리", value: ko?.category || zh.category }
          ],
          note: "자료 출처: DAEWOO 공식 웹사이트. 상세 정보는 공식 공지를 참고해 주시기 바랍니다."
        },
        service: {
          title: "도움이 필요하신가요?",
          description: "전문 상담팀에 문의하여 제품 추천, 규격 확인 및 서비스 센터 예약을 안내받으세요.",
          primaryCta: { label: "전문 상담원 문의" },
          secondaryCta: { label: "서비스 센터 예약" }
        }
      },
      en: {
        backLink: {
          label: "Back to Product Center"
        },
        hero: {
          eyebrow: en?.category || zh.category,
          title: en?.title || zh.title,
          description: en?.summary || zh.summary || ""
        },
        summary: {
          details: [
            { label: "Model No.", value: model.toUpperCase() },
            { label: "Official Price", value: "TBD" },
            { label: "Release Date", value: new Date().toISOString().slice(0, 7) },
            { label: "Category", value: en?.category || zh.category }
          ],
          note: "Source: DAEWOO Official Website. For updates, please refer to official announcements."
        },
        service: {
          title: "Need More Help?",
          description: "Connect with our advisory team for sizing guidance, operational instructions, and service center bookings.",
          primaryCta: { label: "Contact Advisor" },
          secondaryCta: { label: "Book Service Center" }
        }
      }
    }
  };

  // 严格增量合并：若已存在则原地替换更新（保留历史顺序与上市时间），若不存在则作为新品置顶
  const existingIndex = existingList.findIndex(p => p.id === productId);
  if (existingIndex !== -1) {
    const oldItem = existingList[existingIndex];
    const oldRelease = oldItem.summary?.details?.find(d => d.label === '上市时间')?.value;
    if (oldRelease) {
      const d = newProduct.summary.details.find(item => item.label === '上市时间');
      if (d) d.value = oldRelease;
    }
    existingList[existingIndex] = newProduct;
    productsData.products = existingList;
  } else {
    existingList.unshift(newProduct);
    productsData.products = existingList;
  }
  fs.writeFileSync(PRODUCTS_JSON_PATH, JSON.stringify(productsData, null, 2), 'utf-8');

  // 2. 注入 js/app.js 三语字典 (Step 3: 绝不遗漏，使用 JSON.stringify 严格转义)
  let appJs = fs.readFileSync(APP_JS_PATH, 'utf-8');
  const zhInjectAnchor = '// [AUTO_INJECT_ZH]';
  const koInjectAnchor = '// [AUTO_INJECT_KO]';
  const enInjectAnchor = '// [AUTO_INJECT_EN]';

  // 先清理可能已存在的旧词条（避免重复累加）
  appJs = cleanAppJsProductEntries(appJs, modelKey);

  const zhEntries = `      "productCenter.cards.${modelKey}.category": ${JSON.stringify(zh.category || '')},\n      "productCenter.cards.${modelKey}.title": ${JSON.stringify(zh.title)},\n      ${zhInjectAnchor}`;
  const koEntries = `      "productCenter.cards.${modelKey}.category": ${JSON.stringify(ko?.category || zh.category || '')},\n      "productCenter.cards.${modelKey}.title": ${JSON.stringify(ko?.title || zh.title)},\n      ${koInjectAnchor}`;
  const enEntries = `      "productCenter.cards.${modelKey}.category": ${JSON.stringify(en?.category || zh.category || '')},\n      "productCenter.cards.${modelKey}.title": ${JSON.stringify(en?.title || zh.title)},\n      ${enInjectAnchor}`;

  appJs = appJs.replace(zhInjectAnchor, zhEntries);
  appJs = appJs.replace(koInjectAnchor, koEntries);
  appJs = appJs.replace(enInjectAnchor, enEntries);
  fs.writeFileSync(APP_JS_PATH, appJs, 'utf-8');

  // 3. 更新 product-center.html (Step 4 & 避坑指南：防裁切、内联样式兜底、支持同分类原位更新与跨分类移动)
  let pcHtml = fs.readFileSync(PRODUCT_CENTER_HTML_PATH, 'utf-8');
  const safeTitleHtml = escapeHtml(zh.title);
  const safeCategoryHtml = escapeHtml(zh.category || '');
  const safeCoverAttr = escapeHtml(coverUrl);

  const newCardHtml = `
          <!-- 产品: ${safeTitleHtml} (SOP规范: 内联样式防裁切兜底) -->
          <article class="product-feature-card">
            <header class="product-feature-card__header">
              <span class="product-feature-card__category" data-i18n="productCenter.cards.${modelKey}.category">${safeCategoryHtml}</span>
              <h3 class="product-feature-card__title" data-i18n="productCenter.cards.${modelKey}.title">${safeTitleHtml}</h3>
            </header>
            <div class="product-feature-card__image product-feature-card__image--contain">
              <img src="${safeCoverAttr}" alt="${safeTitleHtml}" loading="lazy" style="object-fit: contain; box-sizing: border-box; padding: 14px; background: #ffffff;" />
            </div>
            <p class="product-feature-card__price" data-i18n="productCenter.cards.priceTbd">价格待定</p>
            <a class="product-feature-card__link" href="product.html?id=${productId}" data-i18n="productCenter.cards.viewDetails">查看详情</a>
          </article>`;

  // 判断现有卡片是否已经在目标分类 section 内：同分类原位替换，跨分类则移除旧卡再插入新分类顶部
  const escapedCatKey = categoryKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const targetSectionRegex = new RegExp(`<section[^>]*id="${escapedCatKey}"[^>]*>[\\s\\S]*?<\\/section>`);
  const targetSectionMatch = pcHtml.match(targetSectionRegex);
  const isInTargetSection = Boolean(targetSectionMatch && targetSectionMatch[0].includes(`product.html?id=${productId}`));

  if (isInTargetSection) {
    const replacedHtml = safeReplaceProductCard(pcHtml, productId, newCardHtml);
    if (replacedHtml !== null) {
      pcHtml = replacedHtml;
    }
  } else {
    // 若存在旧卡片（其他分类），先安全移除，再插入新分类顶部
    pcHtml = safeRemoveProductCard(pcHtml, productId);
    const sectionTarget = new RegExp(`(<section[^>]*id="${escapedCatKey}"[^>]*>[\\s\\S]*?<div\\s+class="product-feature-grid">)`);
    if (pcHtml.match(sectionTarget)) {
      pcHtml = pcHtml.replace(sectionTarget, `$1\n${newCardHtml.trim()}`);
    } else {
      pcHtml = pcHtml.replace(/(<div\s+class="product-feature-grid">)/, `$1\n${newCardHtml.trim()}`);
    }
  }
  fs.writeFileSync(PRODUCT_CENTER_HTML_PATH, pcHtml, 'utf-8');

  // 4. 全站自动递增版本号 (Step 6)
  const newV = bumpAllPagesVersion();

  return { success: true, id: productId, version: newV };
}

// 下架删除产品
function deleteProduct(productId) {
  if (!productId) throw new Error('产品 ID 不能为空');

  // 1. 从 data/products.json 移除
  const productsRaw = fs.readFileSync(PRODUCTS_JSON_PATH, 'utf-8');
  const productsData = JSON.parse(productsRaw);
  const removedItem = (productsData.products || []).find(p => p.id === productId);
  productsData.products = (productsData.products || []).filter(p => p.id !== productId);
  fs.writeFileSync(PRODUCTS_JSON_PATH, JSON.stringify(productsData, null, 2), 'utf-8');

  // 2. 从 product-center.html 原位安全移除卡片
  let pcHtml = fs.readFileSync(PRODUCT_CENTER_HTML_PATH, 'utf-8');
  pcHtml = safeRemoveProductCard(pcHtml, productId);
  fs.writeFileSync(PRODUCT_CENTER_HTML_PATH, pcHtml, 'utf-8');

  // 3. 同步清理 js/app.js 残余卡片词条
  const modelKey = (removedItem?.slug || productId.replace(/^product-/, '')).toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (modelKey && fs.existsSync(APP_JS_PATH)) {
    let appJs = fs.readFileSync(APP_JS_PATH, 'utf-8');
    const cleanedAppJs = cleanAppJsProductEntries(appJs, modelKey);
    if (cleanedAppJs !== appJs) {
      fs.writeFileSync(APP_JS_PATH, cleanedAppJs, 'utf-8');
    }
  }

  // 4. 全站递增版本号
  const newV = bumpAllPagesVersion();
  return { success: true, version: newV };
}

// 静态文件 MIME 表
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

// 创建原生 HTTP 服务
const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;
  const method = req.method.toUpperCase();

  // 跨域支持 (CORS)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API 路由
  if (pathname.startsWith('/api/')) {
    // 1. GET /api/status
    if (pathname === '/api/status' && method === 'GET') {
      try {
        const products = getProducts();
        const categories = getCategories();
        const version = getCurrentVersion();
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ products, categories, version }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }

    // 2. POST /api/categories
    if (pathname === '/api/categories' && method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const payload = JSON.parse(body);
          const result = addCategory(payload);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify(result));
        } catch (err) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    // 3. POST /api/products
    if (pathname === '/api/products' && method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const payload = JSON.parse(body);
          const result = addProduct(payload);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify(result));
        } catch (err) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    // 4. DELETE /api/products/:id
    if (pathname.startsWith('/api/products/') && method === 'DELETE') {
      const id = pathname.slice('/api/products/'.length);
      try {
        const result = deleteProduct(id);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }

    // 5. POST /api/deploy (执行 deploy-oss.sh 流式返回)
    if (pathname === '/api/deploy' && method === 'POST') {
      res.writeHead(200, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked'
      });

      res.write(`[INFO] 正在触发 deploy-oss.sh 同步至阿里云 OSS...\n`);
      const child = spawn('bash', [DEPLOY_SCRIPT_PATH], { cwd: ROOT_DIR });

      child.stdout.on('data', data => {
        res.write(data);
      });

      child.stderr.on('data', data => {
        res.write(data);
      });

      child.on('close', code => {
        res.write(`\n[INFO] 部署进程结束，退出码: ${code}\n`);
        if (code === 0) {
          res.write(`🎉 同步成功！线上站点已更新生效。\n`);
        } else {
          res.write(`⚠️ 同步退出码异常，请检查 ossutil 配置。\n`);
        }
        res.end();
      });

      child.on('error', err => {
        res.write(`\n[ERROR] 脚本执行启动失败: ${err.message}\n`);
        res.end();
      });
      return;
    }

    // 6. POST /api/upload-file (接收单个文件二进制流并保持原文件名落盘)
    if (pathname === '/api/upload-file' && method === 'POST') {
      const batchId = parsedUrl.searchParams.get('batchId') || String(Date.now());
      const rawFilename = parsedUrl.searchParams.get('filename');
      if (!rawFilename) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: '缺少文件名参数 (filename)' }));
        return;
      }
      const safeFilename = path.basename(decodeURIComponent(rawFilename));
      const batchDir = path.join(UPLOAD_TEMP_DIR, batchId);
      fs.mkdirSync(batchDir, { recursive: true });

      const targetPath = path.join(batchDir, safeFilename);
      const writeStream = fs.createWriteStream(targetPath);

      req.pipe(writeStream);

      writeStream.on('finish', () => {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, filename: safeFilename }));
      });

      writeStream.on('error', err => {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: '临时文件写入失败: ' + err.message }));
      });
      return;
    }

    // 7. POST /api/upload-complete (调用 ossutil 批量推送至 oss://tgripon，保序返回 URL 列表)
    if (pathname === '/api/upload-complete' && method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const { batchId, targetDir } = JSON.parse(body);
          if (!batchId || !targetDir) {
            res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ error: '缺少 batchId 或 targetDir 参数' }));
            return;
          }

          const cleanDir = targetDir.replace(/^\/+|\/+$/g, '');
          const batchDir = path.join(UPLOAD_TEMP_DIR, batchId);

          if (!fs.existsSync(batchDir)) {
            res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ error: '未找到上传批次临时目录' }));
            return;
          }

          const files = fs.readdirSync(batchDir).filter(f => !f.startsWith('.'));
          if (files.length === 0) {
            res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ error: '批次中无任何待上传文件' }));
            return;
          }

          // 执行 ossutil cp -r -u <batchDir>/ oss://tgripon/<cleanDir>/
          const ossTarget = `${OSS_MEDIA_BUCKET}/${cleanDir}/`;
          const args = ['cp', '-r', '-u', `${batchDir}/`, ossTarget];
          const child = spawn(OSSUTIL_BIN, args);

          let outputLog = '';
          child.stdout.on('data', d => { outputLog += d; });
          child.stderr.on('data', d => { outputLog += d; });

          child.on('close', code => {
            // 清理本地临时批次文件
            fs.rmSync(batchDir, { recursive: true, force: true });

            if (code !== 0) {
              res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
              res.end(JSON.stringify({ error: 'ossutil 上传执行失败', detail: outputLog }));
              return;
            }

            // 自然数值保序排序: 00_cover, 01, 02 ... 10 ... 20
            files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

            const urls = files.map(f => `${OSS_MEDIA_BASE_URL}/${cleanDir}/${f}`);

            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({
              success: true,
              targetDir: cleanDir,
              count: urls.length,
              urls,
              files
            }));
          });

          child.on('error', err => {
            fs.rmSync(batchDir, { recursive: true, force: true });
            res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ error: '启动 ossutil 异常: ' + err.message }));
          });

        } catch (err) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    // 8. POST /api/download-images (从网络批量抓取图片保存到用户指定的本地文件夹)
    if (pathname === '/api/download-images' && method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { targetDir, urls, addIndexPrefix } = JSON.parse(body);
          if (!targetDir || !Array.isArray(urls) || urls.length === 0) {
            res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ error: '缺少本地保存目录或图片 URL 列表' }));
            return;
          }

          // 确保本地目录存在
          const resolvedDir = path.resolve(targetDir);
          fs.mkdirSync(resolvedDir, { recursive: true });

          const pad = n => String(n).padStart(2, '0');

          // 构建并发任务 (并发度 5，保序写入)
          const tasks = urls.map((rawUrl, i) => async () => {
            const trimmed = rawUrl.trim();
            if (!trimmed) return null;

            const urlObj = new URL(trimmed);
            let baseName = path.basename(urlObj.pathname);
            if (!baseName.includes('.')) baseName += '.jpg';

            let filename = baseName;
            if (addIndexPrefix) {
              const hasPrefix = /^\d{2}_/.test(baseName);
              if (!hasPrefix) {
                filename = `${pad(i + 1)}_${baseName}`;
              }
            }

            const targetFilePath = path.join(resolvedDir, filename);

            const fetchRes = await fetch(trimmed, {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Referer': urlObj.origin
              }
            });

            if (!fetchRes.ok) {
              throw new Error(`下载失败 [HTTP ${fetchRes.status}]: ${trimmed}`);
            }

            const buffer = Buffer.from(await fetchRes.arrayBuffer());
            fs.writeFileSync(targetFilePath, buffer);
            return { filename, path: targetFilePath, size: buffer.length };
          });

          // 分批并发执行 (每批 5 个)
          const concurrency = 5;
          const savedFiles = [];
          for (let i = 0; i < tasks.length; i += concurrency) {
            const batch = tasks.slice(i, i + concurrency);
            const results = await Promise.all(batch.map(fn => fn()));
            savedFiles.push(...results.filter(Boolean));
          }

          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({
            success: true,
            targetDir: resolvedDir,
            count: savedFiles.length,
            savedFiles
          }));
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    // 9. POST /api/open-folder (在 macOS 访达中打开目录)
    if (pathname === '/api/open-folder' && method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const { dir } = JSON.parse(body);
          if (!dir || !fs.existsSync(dir)) {
            res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ error: '目录不存在' }));
            return;
          }
          spawn('open', [dir]);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: true }));
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    // 10. POST /api/choose-directory (调用 macOS 原生访达弹窗选择本地目录)
    if (pathname === '/api/choose-directory' && method === 'POST') {
      const lang = parsedUrl.searchParams.get('lang') || 'zh';
      const promptMap = {
        zh: '请选择图片保存的本地目录:',
        en: 'Select a local folder to save images:',
        ko: '이미지를 저장할 로컬 폴더를 선택하세요:'
      };
      const promptText = promptMap[lang] || promptMap.zh;
      const script = `POSIX path of (choose folder with prompt "${promptText}")`;
      const child = spawn('osascript', ['-e', script]);

      let output = '';
      child.stdout.on('data', d => { output += d; });

      child.on('close', code => {
        if (code === 0) {
          const selectedDir = output.trim().replace(/\/$/, '');
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: true, dir: selectedDir }));
        } else {
          // 用户点击取消或关闭弹窗
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: false, canceled: true }));
        }
      });

      child.on('error', err => {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: '调用系统目录选择器失败: ' + err.message }));
      });
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
    return;
  }

  // 静态文件托管
  let filePath = '';
  if (pathname === '/' || pathname === '/admin' || pathname === '/admin.html') {
    filePath = path.join(ROOT_DIR, 'scripts/admin.html');
  } else {
    filePath = path.join(ROOT_DIR, decodeURIComponent(pathname.replace(/^\/+/, '')));
  }

  // 安全检查：防止路径穿越
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('File Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`====================================================`);
  console.log(`🚀 DAEWOO 产品与分类管理控制台已启动！`);
  console.log(`📌 控制台地址:   http://localhost:${PORT}`);
  console.log(`🌐 站点预览地址: http://localhost:${PORT}/product-center.html`);
  console.log(`====================================================`);
});

