// scripts/admin-i18n.js
// DAEWOO SOP 自动化管理工作台 - 三语 (zh / en / ko) 展示层国际化词典与工具

(function (global) {
  const STORAGE_KEY = "daewoo_admin_lang";
  const SUPPORTED_LANGS = ["zh", "en", "ko"];

  const HTML_LANG_MAP = {
    zh: "zh-CN",
    en: "en",
    ko: "ko"
  };

  const DICT = {
    zh: {
      "page.title": "DAEWOO 产品管理工作台 - SOP 自动化控制台",
      "topbar.badge": "SOP 自动化管理工作台",
      "topbar.localPreview": "👁️ 本地预览",
      "topbar.onlineSite": "🌐 线上站点",

      "stats.productCount": "已上线产品总数",
      "stats.categoryCount": "品类专区总数",
      "stats.version": "当前全站资源版本号",
      "stats.versionUnset": "未设置",

      "tabs.addProduct": "📦 发布新产品",
      "tabs.categories": "📑 品类专区管理",
      "tabs.productsList": "📋 产品清单 ({count})",
      "tabs.productsListDefault": "📋 产品清单",
      "tabs.deploy": "🚀 一键发布线上",

      "panel.add.title": "发布新产品 (遵循 SOP 标准流程)",
      "panel.add.desc": "保存后将全自动写入 products.json、注入 app.js 三语字典、生成防裁切卡片并递增资源版本号",
      "panel.add.newCategoryBtn": "+ 新建分类",

      "edit.bannerTitle": "当前正在编辑商品:",
      "edit.bannerDesc": "修改切片长图、封面或文案后点击下方保存，将原位更新全站并刷新资源版本号",
      "edit.cancelBtn": "✕ 退出编辑模式 (返回新建)",

      "form.modelLabel": "产品型号",
      "form.modelPlaceholder": "例如: L11, X25, EK01MAX-M",
      "form.idPreviewPrefix": "生成唯一 ID:",
      "form.categoryLabel": "所属分类",

      "doc.title": "智能识别文档/HTML并一键下载切片到本地",
      "doc.badge": "本地素材抓取",
      "doc.inputLabel": "直接粘贴包含图片的原始文本或 HTML 片段",
      "doc.inputPlaceholder": "例如粘贴: 2.Steam Iron HI-032 <div style='text-align:center;'><img src='http://www.daewoolife.com/...jpg'>...</div>",
      "doc.dirLabel": "下载到本地电脑目录",
      "doc.dirPlaceholder": "例如: /Users/sin/Desktop/Deawoo/products_media/HI-032",
      "doc.chooseDirBtn": "📁 选择目录...",
      "doc.choosingDirBtn": "⏳ 选取中...",
      "doc.addIndexPrefix": "自动追加序号 (01_原文件名.jpg)",
      "doc.statusEmpty": "尚未粘贴内容（支持识别任意 img 标签与直链图片）",
      "doc.statusNone": "尚未检测到图片链接，请粘贴包含 <code>&lt;img src=...&gt;</code> 或图片直链的内容",
      "doc.statusFound": "✅ <strong>已智能识别提取出 {count} 张图片</strong> (首张: <code>{first}</code>)",
      "doc.startDownloadBtn": "🚀 批量下载这批图片到本地",
      "doc.openFolderBtn": "📂 在访达 (Finder) 中打开文件夹",

      "upload.title": "批量上传本地图片至阿里云 OSS (保持本地原名)",
      "upload.badge": "直传 oss://tgripon",
      "upload.dirLabel": "OSS 存放子目录",
      "upload.dirPlaceholder": "例如: product-web/Humidifier_X25",
      "upload.fileLabel": "选择本地图片 (全选 00_cover.png ~ 20.png)",
      "upload.noFile": "尚未选择文件",
      "upload.filesReadyMore": "<strong>已就绪 {count} 个本地文件:</strong> <code>{samples} ...等共 {count} 个文件</code> (将按此原始顺序上传)",
      "upload.filesReady": "<strong>已就绪 {count} 个本地文件:</strong> <code>{samples} (共 {count} 个文件)</code> (将按此原始顺序上传)",
      "upload.startBtn": "🚀 开始批量上传到 OSS",
      "upload.successBanner": "🎉 批量上传成功！图片已按原名与自然顺序就绪",
      "upload.applyBtn": "⚡ 一键填入下方表单 (自动识别封面与长图)",
      "upload.copyBtn": "📋 复制全部链接",

      "media.coverLabel": "封面主图 URL (00_cover.png)",
      "media.coverHelp": "必须为阿里云 OSS 上的高清白底或透明背景图片",
      "media.thumbnailsLabel": "顶部产品缩略图 URLs (可选，支持多张轮播图)",
      "media.thumbnailsPlaceholder": "每行一个缩略图链接（留空则默认仅展示封面主图），例如:\nhttps://oss.tgripon.com/video/product/S31/S31_1.jpg\nhttps://oss.tgripon.com/video/product/S31/S31_2.jpg",
      "media.thumbnailsHelp": "对应详情页主图下方的多张可切换缩略图；文件名含 thumb 上传后可自动归类至此",
      "media.videoLabel": "产品介绍视频 URL (可选，支持 .mp4)",
      "media.videoPlaceholder": "https://oss.tgripon.com/video/xxx.mp4",
      "media.videoHelp": "填入后详情页主图右下角将自动显示播放按钮，点击即可弹窗播放视频",
      "media.galleryLabel": "详情切片长图 URLs (按顺序多行粘贴)",
      "media.galleryPlaceholder": "每行一个图片链接，例如:\nhttps://oss.tgripon.com/product-web/Vacuum_Cleaner_L11/01.jpg\nhttps://oss.tgripon.com/product-web/Vacuum_Cleaner_L11/02.jpg",
      "media.galleryHelp": "系统会自动过滤空行并生成有序图集切片流",

      "i18nSection.title": "三语本地化文案录入",
      "i18nSection.copyZhBtn": "⚡ 一键将中文复制到韩文与英文 (快速占位)",

      "form.resetBtn": "重置表单",
      "form.submitAdd": "💾 保存并全自动生成代码 (SOP)",
      "form.submitEdit": "💾 保存修改并同步更新全站 (SOP)",
      "form.submittingAdd": "⏳ 正在执行 SOP 自动化写入...",
      "form.submittingEdit": "⏳ 正在执行原位更新与 SOP 同步...",

      "panel.categories.title": "品类专区管理 (全站 7 页面导航联动)",
      "panel.categories.desc": "支持新增一级品类，自动在 product-center 建立专区并同步更新所有页面的 Mega-Menu 下拉菜单",
      "panel.categories.addBtn": "+ 添加新的分类",
      "table.cat.key": "标识 (Key)",
      "table.cat.zh": "中文名称",
      "table.cat.ko": "한국어",
      "table.cat.en": "English",
      "table.cat.anchor": "专区锚点",

      "panel.products.title": "已收录产品清单",
      "panel.products.desc": "包含当前线上全部产品，支持直接预览详情或移除下架",
      "table.prod.thumb": "缩略图",
      "table.prod.id": "型号 / ID",
      "table.prod.name": "产品名称",
      "table.prod.category": "所属分类",
      "table.prod.actions": "操作",
      "table.prod.preview": "👁️ 预览",
      "table.prod.edit": "✏️ 编辑",
      "table.prod.delete": "下架",

      "panel.deploy.title": "一键增量发布到阿里云 OSS",
      "panel.deploy.desc": "自动调用 ./deploy-oss.sh，将最新 HTML、CSS、JS 及 products.json 秒级推送到线上站点",
      "panel.deploy.runBtn": "🚀 开始一键发布",
      "panel.deploy.runningBtn": "🚀 正在部署推送中...",
      "panel.deploy.defaultLog": "等待触发部署命令... 点击右上角“开始一键发布”后将在此实时输出日志。",
      "panel.deploy.startLog": "==========================================\n启动增量部署至阿里云 OSS (oss://daewoo)...\n==========================================\n",
      "panel.deploy.errorLog": "\n[Error] 部署执行异常: {msg}",

      "modal.cat.title": "+ 添加新的产品分类",
      "modal.cat.keyLabel": "分类标识 Key (小写英文)",
      "modal.cat.keyPlaceholder": "例如: purifier, heater, washer",
      "modal.cat.keyHelp": "用于页面锚点 ID (如 #purifier) 与字典键名",
      "modal.cat.zhLabel": "中文分类名",
      "modal.cat.zhPlaceholder": "空气净化器",
      "modal.cat.descZhLabel": "中文品类介绍描述",
      "modal.cat.descZhPlaceholder": "高效过滤与空气焕新，保持室内健康呼吸。",
      "modal.cat.cancelBtn": "取消",
      "modal.cat.saveBtn": "保存并全站同步分类",
      "modal.cat.savingBtn": "正在同步全站导航与专区...",

      "toast.connectError": "无法连接本地 admin 服务，请确保服务已启动",
      "toast.pasteImagesFirst": "请先在上方输入框粘贴包含图片链接的内容",
      "toast.specifyLocalDir": "请指定具体的本地保存路径，如 /Users/sin/Desktop/Deawoo/products_media/HI-032",
      "toast.downloading": "⏳ 正在并发抓取 {count} 张原图并写入本地磁盘...",
      "toast.downloadFail": "下载失败",
      "toast.downloadSuccessProgress": "🎉 成功！全部 {count} 张图片已保存在: {dir}",
      "toast.downloadSuccess": "✅ 成功将 {count} 张图片下载到本地！",
      "toast.downloadErrorProgress": "❌ 下载异常: {msg}",
      "toast.downloadError": "下载出错: {msg}",
      "toast.openFolderError": "打开文件夹失败: {msg}",
      "toast.dirSelected": "已选定目录: {dir}",
      "toast.chooseDirError": "调起目录选择器失败: {msg}",
      "toast.selectFilesFirst": "请先点击选择本地图片文件",
      "toast.specifyOssDir": "请填写具体的 OSS 存放子目录，如 product-web/Kettle_F30",
      "toast.uploadingFile": "⏳ 正在传输 ({current}/{total}): {name} ...",
      "toast.uploadFileFail": "文件 [{name}] 传输失败: {msg}",
      "toast.uploadingOss": "🚀 本地文件已全部就绪，正在调用 ossutil 高并发推送至阿里云 OSS (oss://tgripon/{dir})...",
      "toast.ossSyncFail": "OSS 同步失败",
      "toast.uploadCompleteProgress": "✅ 恭喜！全部 {count} 张图片已成功上传至 oss.tgripon.com！",
      "toast.uploadComplete": "🎉 成功上传 {count} 张图片至 OSS！",
      "toast.uploadError": "上传异常: {msg}",
      "toast.uploadErrorProgress": "❌ 出错: {msg}",
      "toast.noUrls": "无可用的图片 URL",
      "toast.appliedUrls": "已成功填入：1 张封面图，{count} 张切片长图！",
      "toast.copiedAllUrls": "已将全部图片链接复制到剪贴板！",
      "toast.copiedUrls": "已复制到剪贴板！",
      "toast.fillZhTitleFirst": "请先填写中文标题",
      "toast.copiedZhToAll": "已复制中文内容至韩语与英语 (可按需微调)",
      "toast.productNotFound": "未找到该商品数据: {id}",
      "toast.productLoaded": "已成功载入 [{title}]，可直接修改切片长图或文案！",
      "toast.productUpdated": "✅ 产品 {model} 已成功更新并同步全站！",
      "toast.productCreated": "✅ 产品 {model} 已成功发布并注入全站！",
      "toast.saveFail": "保存失败",
      "toast.networkError": "网络请求异常: {msg}",
      "toast.categoryCreated": "✅ 新分类「{name}」已全站 7 页面无缝接入！",
      "toast.categoryFail": "创建分类失败",
      "toast.confirmDelete": "确定要从产品中心下架移除产品 [{id}] 吗？",
      "toast.productDeleted": "产品 {id} 已下架",
      "toast.deleteFail": "下架失败",
      "toast.requestFail": "请求失败: {msg}",
      "toast.deployDone": "🎉 线上部署已完成！",
      "toast.deployAborted": "部署中断"
    },

    en: {
      "page.title": "DAEWOO Product Admin Console - SOP Automation Workbench",
      "topbar.badge": "SOP Automation Workbench",
      "topbar.localPreview": "👁️ Local Preview",
      "topbar.onlineSite": "🌐 Live Site",

      "stats.productCount": "Published Products",
      "stats.categoryCount": "Product Categories",
      "stats.version": "Current Site Asset Version",
      "stats.versionUnset": "Not Set",

      "tabs.addProduct": "📦 Publish Product",
      "tabs.categories": "📑 Categories",
      "tabs.productsList": "📋 Product List ({count})",
      "tabs.productsListDefault": "📋 Product List",
      "tabs.deploy": "🚀 One-Click Deploy",

      "panel.add.title": "Publish New Product (SOP Automated Workflow)",
      "panel.add.desc": "Automatically updates products.json, injects trilingual keys into app.js, generates cards, and bumps asset versions.",
      "panel.add.newCategoryBtn": "+ New Category",

      "edit.bannerTitle": "Currently Editing Product:",
      "edit.bannerDesc": "Modify detail slices, cover image, or copy, then click Save below to update in-place and bump asset version.",
      "edit.cancelBtn": "✕ Exit Edit Mode (Back to New)",

      "form.modelLabel": "Product Model",
      "form.modelPlaceholder": "e.g. L11, X25, EK01MAX-M",
      "form.idPreviewPrefix": "Generated ID:",
      "form.categoryLabel": "Category",

      "doc.title": "Extract Images from Doc/HTML & Batch Download Locally",
      "doc.badge": "Local Asset Grabber",
      "doc.inputLabel": "Paste raw text or HTML snippet containing image URLs",
      "doc.inputPlaceholder": "e.g. 2.Steam Iron HI-032 <div style='text-align:center;'><img src='http://www.daewoolife.com/...jpg'>...</div>",
      "doc.dirLabel": "Local Save Directory",
      "doc.dirPlaceholder": "e.g. /Users/sin/Desktop/Deawoo/products_media/HI-032",
      "doc.chooseDirBtn": "📁 Choose Folder...",
      "doc.choosingDirBtn": "⏳ Choosing...",
      "doc.addIndexPrefix": "Auto-prefix sequence (01_filename.jpg)",
      "doc.statusEmpty": "No content pasted yet (supports any img tags and direct image URLs)",
      "doc.statusNone": "No image URLs detected. Paste content containing <code>&lt;img src=...&gt;</code> or direct image links.",
      "doc.statusFound": "✅ <strong>Detected {count} image(s)</strong> (First: <code>{first}</code>)",
      "doc.startDownloadBtn": "🚀 Batch Download Images Locally",
      "doc.openFolderBtn": "📂 Open in Finder",

      "upload.title": "Batch Upload Local Images to Aliyun OSS (Keep Filenames)",
      "upload.badge": "Direct to oss://tgripon",
      "upload.dirLabel": "OSS Target Subdirectory",
      "upload.dirPlaceholder": "e.g. product-web/Humidifier_X25",
      "upload.fileLabel": "Select Local Images (00_cover.png ~ 20.png)",
      "upload.noFile": "No files selected",
      "upload.filesReadyMore": "<strong>{count} local file(s) ready:</strong> <code>{samples} ... ({count} total)</code> (uploads in natural order)",
      "upload.filesReady": "<strong>{count} local file(s) ready:</strong> <code>{samples} ({count} total)</code> (uploads in natural order)",
      "upload.startBtn": "🚀 Start Batch Upload to OSS",
      "upload.successBanner": "🎉 Batch upload succeeded! Images are ready in natural order.",
      "upload.applyBtn": "⚡ Auto-Fill Form Below (Cover & Gallery)",
      "upload.copyBtn": "📋 Copy All URLs",

      "media.coverLabel": "Cover Image URL (00_cover.png)",
      "media.coverHelp": "Must be a high-res white or transparent background image hosted on Aliyun OSS",
      "media.thumbnailsLabel": "Top Product Thumbnails URLs (Optional, multiple gallery views)",
      "media.thumbnailsPlaceholder": "One thumbnail URL per line (defaults to cover image if left blank), e.g.:\nhttps://oss.tgripon.com/video/product/S31/S31_1.jpg\nhttps://oss.tgripon.com/video/product/S31/S31_2.jpg",
      "media.thumbnailsHelp": "Displayed as switchable thumbnails below the main product image; uploaded files containing 'thumb' auto-fill here",
      "media.videoLabel": "Product Video URL (Optional, supports .mp4)",
      "media.videoPlaceholder": "https://oss.tgripon.com/video/xxx.mp4",
      "media.videoHelp": "Displays a clickable play button on the main product image when provided",
      "media.galleryLabel": "Detail Slice Image URLs (One URL per line)",
      "media.galleryPlaceholder": "One image URL per line, e.g.:\nhttps://oss.tgripon.com/product-web/Vacuum_Cleaner_L11/01.jpg\nhttps://oss.tgripon.com/product-web/Vacuum_Cleaner_L11/02.jpg",
      "media.galleryHelp": "Blank lines are filtered automatically to generate an ordered detail image stream",

      "i18nSection.title": "Trilingual Product Copy",
      "i18nSection.copyZhBtn": "⚡ Copy Chinese to Korean & English (Placeholder)",

      "form.resetBtn": "Reset Form",
      "form.submitAdd": "💾 Save & Auto-Generate Site Code (SOP)",
      "form.submitEdit": "💾 Save Changes & Sync Site (SOP)",
      "form.submittingAdd": "⏳ Executing SOP automated write...",
      "form.submittingEdit": "⏳ Updating in-place & syncing SOP...",

      "panel.categories.title": "Category Management (Synced Across All 7 Pages)",
      "panel.categories.desc": "Add top-level categories to automatically create product-center sections and update Mega-Menu navigation site-wide.",
      "panel.categories.addBtn": "+ Add Category",
      "table.cat.key": "Key",
      "table.cat.zh": "Chinese",
      "table.cat.ko": "Korean",
      "table.cat.en": "English",
      "table.cat.anchor": "Section Anchor",

      "panel.products.title": "Published Products",
      "panel.products.desc": "All products currently listed on the site. Preview details, edit, or unpublish directly.",
      "table.prod.thumb": "Thumbnail",
      "table.prod.id": "Model / ID",
      "table.prod.name": "Product Name",
      "table.prod.category": "Category",
      "table.prod.actions": "Actions",
      "table.prod.preview": "👁️ Preview",
      "table.prod.edit": "✏️ Edit",
      "table.prod.delete": "Remove",

      "panel.deploy.title": "One-Click Incremental Deploy to Aliyun OSS",
      "panel.deploy.desc": "Runs ./deploy-oss.sh to push the latest HTML, CSS, JS, and products.json to production in seconds.",
      "panel.deploy.runBtn": "🚀 Start Deploy",
      "panel.deploy.runningBtn": "🚀 Deploying...",
      "panel.deploy.defaultLog": "Waiting for deploy trigger... Click \"Start Deploy\" above to stream live logs here.",
      "panel.deploy.startLog": "==========================================\nStarting incremental deploy to Aliyun OSS (oss://daewoo)...\n==========================================\n",
      "panel.deploy.errorLog": "\n[Error] Deployment failed: {msg}",

      "modal.cat.title": "+ Add New Product Category",
      "modal.cat.keyLabel": "Category Key (lowercase English)",
      "modal.cat.keyPlaceholder": "e.g. purifier, heater, washer",
      "modal.cat.keyHelp": "Used for page anchor ID (e.g. #purifier) and i18n dictionary key",
      "modal.cat.zhLabel": "Chinese Category Name",
      "modal.cat.zhPlaceholder": "空气净化器",
      "modal.cat.descZhLabel": "Chinese Description",
      "modal.cat.descZhPlaceholder": "高效过滤与空气焕新，保持室内健康呼吸。",
      "modal.cat.cancelBtn": "Cancel",
      "modal.cat.saveBtn": "Save & Sync Site-Wide",
      "modal.cat.savingBtn": "Syncing navigation & sections...",

      "toast.connectError": "Cannot connect to local admin server. Make sure it is running.",
      "toast.pasteImagesFirst": "Please paste text or HTML containing image URLs first.",
      "toast.specifyLocalDir": "Please specify a concrete local folder path, e.g. /Users/sin/Desktop/Deawoo/products_media/HI-032",
      "toast.downloading": "⏳ Downloading {count} image(s) concurrently to local disk...",
      "toast.downloadFail": "Download failed",
      "toast.downloadSuccessProgress": "🎉 Done! All {count} image(s) saved to: {dir}",
      "toast.downloadSuccess": "✅ Downloaded {count} image(s) locally!",
      "toast.downloadErrorProgress": "❌ Download error: {msg}",
      "toast.downloadError": "Download error: {msg}",
      "toast.openFolderError": "Failed to open folder: {msg}",
      "toast.dirSelected": "Selected folder: {dir}",
      "toast.chooseDirError": "Failed to open folder picker: {msg}",
      "toast.selectFilesFirst": "Please select local image files first.",
      "toast.specifyOssDir": "Please enter a specific OSS subdirectory, e.g. product-web/Kettle_F30",
      "toast.uploadingFile": "⏳ Transferring ({current}/{total}): {name} ...",
      "toast.uploadFileFail": "Failed to transfer [{name}]: {msg}",
      "toast.uploadingOss": "🚀 Files staged. Pushing concurrently to Aliyun OSS (oss://tgripon/{dir}) via ossutil...",
      "toast.ossSyncFail": "OSS sync failed",
      "toast.uploadCompleteProgress": "✅ Done! All {count} image(s) uploaded to oss.tgripon.com!",
      "toast.uploadComplete": "🎉 Uploaded {count} image(s) to OSS!",
      "toast.uploadError": "Upload error: {msg}",
      "toast.uploadErrorProgress": "❌ Error: {msg}",
      "toast.noUrls": "No image URLs available",
      "toast.appliedUrls": "Filled: 1 cover image and {count} detail slice(s)!",
      "toast.copiedAllUrls": "All image URLs copied to clipboard!",
      "toast.copiedUrls": "Copied to clipboard!",
      "toast.fillZhTitleFirst": "Please enter the Chinese title first.",
      "toast.copiedZhToAll": "Copied Chinese text to Korean & English (edit as needed).",
      "toast.productNotFound": "Product not found: {id}",
      "toast.productLoaded": "Loaded [{title}] for editing!",
      "toast.productUpdated": "✅ Product {model} updated and synced site-wide!",
      "toast.productCreated": "✅ Product {model} published and synced site-wide!",
      "toast.saveFail": "Save failed",
      "toast.networkError": "Network error: {msg}",
      "toast.categoryCreated": "✅ Category \"{name}\" synced across all 7 pages!",
      "toast.categoryFail": "Failed to create category",
      "toast.confirmDelete": "Are you sure you want to remove product [{id}] from the product center?",
      "toast.productDeleted": "Product {id} removed",
      "toast.deleteFail": "Remove failed",
      "toast.requestFail": "Request failed: {msg}",
      "toast.deployDone": "🎉 Production deployment complete!",
      "toast.deployAborted": "Deployment interrupted"
    },

    ko: {
      "page.title": "DAEWOO 제품 관리 워크벤치 - SOP 자동화 콘솔",
      "topbar.badge": "SOP 자동화 관리 워크벤치",
      "topbar.localPreview": "👁️ 로컬 미리보기",
      "topbar.onlineSite": "🌐 라이브 사이트",

      "stats.productCount": "등록된 제품 수",
      "stats.categoryCount": "카테고리 섹션 수",
      "stats.version": "현재 사이트 리소스 버전",
      "stats.versionUnset": "미설정",

      "tabs.addProduct": "📦 신제품 등록",
      "tabs.categories": "📑 카테고리 관리",
      "tabs.productsList": "📋 제품 목록 ({count})",
      "tabs.productsListDefault": "📋 제품 목록",
      "tabs.deploy": "🚀 원클릭 배포",

      "panel.add.title": "신제품 등록 (SOP 표준 자동화)",
      "panel.add.desc": "저장 시 products.json 자동 기록, app.js 3개 국어 사전 반영, 제품 카드 생성 및 리소스 버전 자동 갱신이 실행됩니다.",
      "panel.add.newCategoryBtn": "+ 새 카테고리",

      "edit.bannerTitle": "현재 편집 중인 제품:",
      "edit.bannerDesc": "상세 이미지, 대표 이미지 또는 문구를 수정한 뒤 아래 저장 버튼을 누르면 전체 사이트에 즉시 반영됩니다.",
      "edit.cancelBtn": "✕ 편집 모드 종료 (신규 등록으로)",

      "form.modelLabel": "제품 모델명",
      "form.modelPlaceholder": "예: L11, X25, EK01MAX-M",
      "form.idPreviewPrefix": "생성된 고유 ID:",
      "form.categoryLabel": "카테고리",

      "doc.title": "문서/HTML 이미지 자동 추출 및 로컬 일괄 다운로드",
      "doc.badge": "로컬 에셋 추출",
      "doc.inputLabel": "이미지가 포함된 원본 텍스트 또는 HTML 코드를 붙여넣으세요",
      "doc.inputPlaceholder": "예: 2.Steam Iron HI-032 <div style='text-align:center;'><img src='http://www.daewoolife.com/...jpg'>...</div>",
      "doc.dirLabel": "로컬 저장 폴더 경로",
      "doc.dirPlaceholder": "예: /Users/sin/Desktop/Deawoo/products_media/HI-032",
      "doc.chooseDirBtn": "📁 폴더 선택...",
      "doc.choosingDirBtn": "⏳ 선택 중...",
      "doc.addIndexPrefix": "순번 자동 접두사 추가 (01_원본파일명.jpg)",
      "doc.statusEmpty": "아직 붙여넣은 내용이 없습니다 (img 태그 및 이미지 직링크 자동 인식)",
      "doc.statusNone": "이미지 링크를 찾지 못했습니다. <code>&lt;img src=...&gt;</code> 또는 이미지 URL을 붙여넣어 주세요.",
      "doc.statusFound": "✅ <strong>총 {count}개의 이미지를 인식했습니다</strong> (첫 번째: <code>{first}</code>)",
      "doc.startDownloadBtn": "🚀 이미지 로컬 일괄 다운로드",
      "doc.openFolderBtn": "📂 Finder에서 폴더 열기",

      "upload.title": "로컬 이미지 알리윤 OSS 일괄 업로드 (원본 파일명 유지)",
      "upload.badge": "직접 전송 oss://tgripon",
      "upload.dirLabel": "OSS 저장 하위 경로",
      "upload.dirPlaceholder": "예: product-web/Humidifier_X25",
      "upload.fileLabel": "로컬 이미지 선택 (00_cover.png ~ 20.png 전체 선택)",
      "upload.noFile": "선택된 파일 없음",
      "upload.filesReadyMore": "<strong>로컬 파일 {count}개 준비 완료:</strong> <code>{samples} ... 외 총 {count}개</code> (원본 순서대로 업로드)",
      "upload.filesReady": "<strong>로컬 파일 {count}개 준비 완료:</strong> <code>{samples} (총 {count}개)</code> (원본 순서대로 업로드)",
      "upload.startBtn": "🚀 OSS 일괄 업로드 시작",
      "upload.successBanner": "🎉 일괄 업로드 완료! 파일명과 순서대로 준비되었습니다.",
      "upload.applyBtn": "⚡ 아래 폼에 자동 입력 (대표/상세 자동 분류)",
      "upload.copyBtn": "📋 전체 링크 복사",

      "media.coverLabel": "대표 이미지 URL (00_cover.png)",
      "media.coverHelp": "알리윤 OSS에 업로드된 고화질 흰색/투명 배경 이미지를 사용해 주세요",
      "media.thumbnailsLabel": "상단 제품 썸네일 URLs (선택, 여러 장 전환 지원)",
      "media.thumbnailsPlaceholder": "한 줄에 하나의 썸네일 URL 입력 (비워두면 대표 이미지 1장으로 자동 설정), 예:\nhttps://oss.tgripon.com/video/product/S31/S31_1.jpg\nhttps://oss.tgripon.com/video/product/S31/S31_2.jpg",
      "media.thumbnailsHelp": "상세페이지 메인 이미지 하단에 전환 가능한 여러 썸네일로 표시됩니다 (파일명에 thumb 포함 시 자동 분류)",
      "media.videoLabel": "제품 소개 영상 URL (선택, .mp4 지원)",
      "media.videoPlaceholder": "https://oss.tgripon.com/video/xxx.mp4",
      "media.videoHelp": "입력 시 상세페이지 메인 이미지 우측 하단에 재생 버튼이 자동으로 표시됩니다",
      "media.galleryLabel": "상세페이지 분할 이미지 URL (줄바꿈으로 순서대로 입력)",
      "media.galleryPlaceholder": "한 줄에 하나의 이미지 URL 입력, 예:\nhttps://oss.tgripon.com/product-web/Vacuum_Cleaner_L11/01.jpg\nhttps://oss.tgripon.com/product-web/Vacuum_Cleaner_L11/02.jpg",
      "media.galleryHelp": "빈 줄은 자동으로 제거되며 순서대로 상세 갤러리가 생성됩니다",

      "i18nSection.title": "3개 국어 제품 문구 입력",
      "i18nSection.copyZhBtn": "⚡ 중국어 내용을 한국어/영어로 일괄 복사 (임시 채우기)",

      "form.resetBtn": "초기화",
      "form.submitAdd": "💾 저장 및 전체 코드 자동 생성 (SOP)",
      "form.submitEdit": "💾 수정 저장 및 사이트 동기화 (SOP)",
      "form.submittingAdd": "⏳ SOP 자동화 기록 실행 중...",
      "form.submittingEdit": "⏳ 제자리 수정 및 SOP 동기화 중...",

      "panel.categories.title": "카테고리 섹션 관리 (전체 7개 페이지 내비게이션 연동)",
      "panel.categories.desc": "새 카테고리를 추가하면 product-center 섹션과 전체 페이지의 Mega-Menu 드롭다운이 자동 동기화됩니다.",
      "panel.categories.addBtn": "+ 새 카테고리 추가",
      "table.cat.key": "식별자 (Key)",
      "table.cat.zh": "중국어명",
      "table.cat.ko": "한국어",
      "table.cat.en": "English",
      "table.cat.anchor": "섹션 앵커",

      "panel.products.title": "등록된 제품 목록",
      "panel.products.desc": "현재 라이브 사이트의 전체 제품입니다. 상세 미리보기, 편집 또는 삭제가 가능합니다.",
      "table.prod.thumb": "썸네일",
      "table.prod.id": "모델 / ID",
      "table.prod.name": "제품명",
      "table.prod.category": "카테고리",
      "table.prod.actions": "작업",
      "table.prod.preview": "👁️ 미리보기",
      "table.prod.edit": "✏️ 편집",
      "table.prod.delete": "삭제",

      "panel.deploy.title": "알리윤 OSS 원클릭 증분 배포",
      "panel.deploy.desc": "./deploy-oss.sh를 자동 실행하여 최신 HTML, CSS, JS 및 products.json을 라이브 사이트에 즉시 배포합니다.",
      "panel.deploy.runBtn": "🚀 원클릭 배포 시작",
      "panel.deploy.runningBtn": "🚀 배포 진행 중...",
      "panel.deploy.defaultLog": "배포 명령 대기 중... 우측 상단의 '원클릭 배포 시작' 버튼을 누르면 실시간 로그가 표시됩니다.",
      "panel.deploy.startLog": "==========================================\n알리윤 OSS (oss://daewoo) 증분 배포를 시작합니다...\n==========================================\n",
      "panel.deploy.errorLog": "\n[Error] 배포 실행 오류: {msg}",

      "modal.cat.title": "+ 새 제품 카테고리 추가",
      "modal.cat.keyLabel": "카테고리 Key (영문 소문자)",
      "modal.cat.keyPlaceholder": "예: purifier, heater, washer",
      "modal.cat.keyHelp": "페이지 앵커 ID (예: #purifier) 및 다국어 사전 키로 사용됩니다",
      "modal.cat.zhLabel": "중국어 카테고리명",
      "modal.cat.zhPlaceholder": "空气净化器",
      "modal.cat.descZhLabel": "중국어 카테고리 설명",
      "modal.cat.descZhPlaceholder": "高效过滤与空气焕新，保持室内健康呼吸。",
      "modal.cat.cancelBtn": "취소",
      "modal.cat.saveBtn": "저장 및 전체 사이트 동기화",
      "modal.cat.savingBtn": "전체 내비게이션 및 섹션 동기화 중...",

      "toast.connectError": "로컬 admin 서버에 연결할 수 없습니다. 서버 실행 여부를 확인해 주세요.",
      "toast.pasteImagesFirst": "먼저 이미지 링크가 포함된 내용을 상단 입력창에 붙여넣어 주세요.",
      "toast.specifyLocalDir": "구체적인 로컬 저장 경로를 지정해 주세요. 예: /Users/sin/Desktop/Deawoo/products_media/HI-032",
      "toast.downloading": "⏳ {count}개의 원본 이미지를 병렬 다운로드하여 로컬에 저장 중...",
      "toast.downloadFail": "다운로드 실패",
      "toast.downloadSuccessProgress": "🎉 완료! 총 {count}개의 이미지가 저장되었습니다: {dir}",
      "toast.downloadSuccess": "✅ {count}개의 이미지를 로컬에 다운로드했습니다!",
      "toast.downloadErrorProgress": "❌ 다운로드 오류: {msg}",
      "toast.downloadError": "다운로드 오류: {msg}",
      "toast.openFolderError": "폴더 열기 실패: {msg}",
      "toast.dirSelected": "선택된 폴더: {dir}",
      "toast.chooseDirError": "폴더 선택창 호출 실패: {msg}",
      "toast.selectFilesFirst": "먼저 로컬 이미지 파일을 선택해 주세요.",
      "toast.specifyOssDir": "구체적인 OSS 하위 경로를 입력해 주세요. 예: product-web/Kettle_F30",
      "toast.uploadingFile": "⏳ 전송 중 ({current}/{total}): {name} ...",
      "toast.uploadFileFail": "파일 [{name}] 전송 실패: {msg}",
      "toast.uploadingOss": "🚀 로컬 파일 준비 완료. ossutil로 알리윤 OSS (oss://tgripon/{dir})에 병렬 업로드 중...",
      "toast.ossSyncFail": "OSS 동기화 실패",
      "toast.uploadCompleteProgress": "✅ 완료! 총 {count}개의 이미지가 oss.tgripon.com에 업로드되었습니다!",
      "toast.uploadComplete": "🎉 {count}개의 이미지를 OSS에 업로드했습니다!",
      "toast.uploadError": "업로드 오류: {msg}",
      "toast.uploadErrorProgress": "❌ 오류: {msg}",
      "toast.noUrls": "사용 가능한 이미지 URL이 없습니다",
      "toast.appliedUrls": "자동 입력 완료: 대표 이미지 1장, 상세 이미지 {count}장!",
      "toast.copiedAllUrls": "모든 이미지 링크를 클립보드에 복사했습니다!",
      "toast.copiedUrls": "클립보드에 복사했습니다!",
      "toast.fillZhTitleFirst": "먼저 중국어 제품명을 입력해 주세요.",
      "toast.copiedZhToAll": "중국어 내용을 한국어와 영어로 복사했습니다 (필요시 수정하세요).",
      "toast.productNotFound": "제품 데이터를 찾을 수 없습니다: {id}",
      "toast.productLoaded": "[{title}] 데이터를 불러왔습니다. 수정 후 저장할 수 있습니다!",
      "toast.productUpdated": "✅ 제품 {model} 수정 및 전체 사이트 동기화가 완료되었습니다!",
      "toast.productCreated": "✅ 제품 {model} 등록 및 전체 사이트 반영이 완료되었습니다!",
      "toast.saveFail": "저장 실패",
      "toast.networkError": "네트워크 요청 오류: {msg}",
      "toast.categoryCreated": "✅ 새 카테고리 \"{name}\"이(가) 전체 7개 페이지에 반영되었습니다!",
      "toast.categoryFail": "카테고리 생성 실패",
      "toast.confirmDelete": "제품 센터에서 [{id}] 제품을 삭제하시겠습니까?",
      "toast.productDeleted": "제품 {id}이(가) 삭제되었습니다",
      "toast.deleteFail": "삭제 실패",
      "toast.requestFail": "요청 실패: {msg}",
      "toast.deployDone": "🎉 라이브 배포가 완료되었습니다!",
      "toast.deployAborted": "배포가 중단되었습니다"
    }
  };

  function getAdminLang() {
    try {
      const saved = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (_) {}
    return "zh";
  }

  let currentLang = getAdminLang();

  function t(key, params) {
    const langDict = DICT[currentLang] || DICT.zh;
    let str = Object.prototype.hasOwnProperty.call(langDict, key)
      ? langDict[key]
      : (DICT.zh[key] || key);
    if (params && typeof params === "object") {
      Object.keys(params).forEach(k => {
        str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(params[k]));
      });
    }
    return str;
  }

  function applyAdminI18n() {
    document.documentElement.lang = HTML_LANG_MAP[currentLang] || "zh-CN";
    document.title = t("page.title");

    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key) el.setAttribute("placeholder", t(key));
    });

    document.querySelectorAll(".ui-lang-btn").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-ui-lang") === currentLang);
    });
  }

  function setAdminLang(lang) {
    if (!SUPPORTED_LANGS.includes(lang)) return;
    currentLang = lang;
    try {
      if (global.localStorage) global.localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}
    applyAdminI18n();
    if (typeof global.onAdminLangChange === "function") {
      global.onAdminLangChange(lang);
    }
  }

  global.AdminI18n = {
    getLang: () => currentLang,
    setLang: setAdminLang,
    t,
    apply: applyAdminI18n
  };
  global.t = t;
  global.setAdminLang = setAdminLang;
})(window);

