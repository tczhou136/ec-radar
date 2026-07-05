import { THEMES, UI_CONSTANTS, PLATFORMS, PLATFORM_SCHEMES, PLATFORM_SEARCH_URLS, ERROR_CODES, FEATURE_FLAGS, ENV_CONFIG } from './config-center/index.js';
import { nativeBridge } from './native-bridge.js';

const ENV = 'dev';
const appConfig = ENV_CONFIG[ENV] || ENV_CONFIG.dev;

const MOCK_PRODUCTS = [
  { id: 1, title: '复古印花连衣裙女夏2024新款收腰显瘦气质长裙', price: 168, platform: 'taobao', sales: 12580, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20vintage%20floral%20dress%20summer%20fashion&image_size=portrait_4_3', desc: '优质面料，精致印花，显瘦版型', url: 'https://item.taobao.com/item.htm?id=6987654321' },
  { id: 2, title: '法式小众碎花连衣裙夏季温柔风初恋裙', price: 199, platform: 'tmall', sales: 8920, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=french%20style%20floral%20dress%20romantic%20summer&image_size=portrait_4_3', desc: '法式浪漫，优雅气质，甜美可人', url: 'https://detail.tmall.com/item.htm?id=6987654322' },
  { id: 3, title: '复古宫廷风连衣裙女夏装新款方领收腰长裙', price: 259, platform: 'jd', sales: 5670, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vintage%20royal%20style%20dress%20elegant%20summer&image_size=portrait_4_3', desc: '宫廷复古，高贵典雅，品质之选', url: 'https://item.jd.com/100000123456.html' },
  { id: 4, title: '雪纺碎花连衣裙夏季薄款宽松显瘦中长款', price: 89, platform: 'pdd', sales: 25680, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chiffon%20floral%20dress%20lightweight%20summer&image_size=portrait_4_3', desc: '轻盈雪纺，透气舒适，超值之选', url: 'https://mobile.yangkeduo.com/goods2.html?goods_id=580820933' },
  { id: 5, title: '改良旗袍连衣裙夏季新款复古中国风裙子', price: 218, platform: 'xiaohongshu', sales: 6340, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20qipao%20dress%20chinese%20style%20elegant&image_size=portrait_4_3', desc: '改良旗袍，古韵今风，优雅大方', url: 'https://www.xiaohongshu.com/item/6987654325' },
  { id: 6, title: '气质高腰阔腿裤女夏季薄款显瘦垂感直筒裤', price: 129, platform: 'taobao', sales: 18920, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20high%20waist%20wide%20leg%20pants%20summer&image_size=portrait_4_3', desc: '高腰显瘦，垂感十足，百搭时尚', url: 'https://item.taobao.com/item.htm?id=6987654326' },
  { id: 7, title: '小香风套装女夏2024新款气质名媛两件套', price: 358, platform: 'tmall', sales: 4520, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chanel%20style%20two%20piece%20set%20elegant%20summer&image_size=portrait_4_3', desc: '小香风设计，名媛气质，精致优雅', url: 'https://detail.tmall.com/item.htm?id=6987654327' },
  { id: 8, title: '纯棉T恤女夏季新款宽松韩版百搭上衣', price: 59, platform: 'pdd', sales: 32150, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cotton%20tshirt%20women%20casual%20summer%20fashion&image_size=portrait_4_3', desc: '纯棉面料，舒适透气，简约百搭', url: 'https://mobile.yangkeduo.com/goods2.html?goods_id=580820938' },
  { id: 9, title: '真丝衬衫女夏季新款气质通勤桑蚕丝上衣', price: 428, platform: 'jd', sales: 2890, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=silk%20blouse%20elegant%20office%20wear%20summer&image_size=portrait_4_3', desc: '真丝面料，顺滑舒适，职场优雅', url: 'https://item.jd.com/100000123459.html' },
  { id: 10, title: '韩版宽松牛仔外套女春秋新款百搭夹克', price: 179, platform: 'douyin', sales: 9870, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=denim%20jacket%20women%20casual%20fashion&image_size=portrait_4_3', desc: '韩版设计，百搭时尚，休闲随性', url: 'https://v.douyin.com/iU8X7fY/' },
  { id: 11, title: '高腰显瘦半身裙女夏季新款a字裙中长款', price: 99, platform: '1688', sales: 15680, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=high%20waist%20a%20line%20skirt%20elegant%20summer&image_size=portrait_4_3', desc: '高腰设计，显瘦显高，优雅大方', url: 'https://detail.1688.com/offer/6987654331.html' },
  { id: 12, title: '仙女网纱半身裙夏季新款高腰显瘦长裙', price: 138, platform: 'kuaishou', sales: 7650, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tulle%20skirt%20fairy%20style%20elegant%20summer&image_size=portrait_4_3', desc: '网纱设计，仙气飘飘，梦幻甜美', url: 'https://www.kuaishou.com/goods/detail/6987654332' },
  { id: 13, title: '轻奢真皮手提包女新款时尚百搭单肩包', price: 399, platform: 'weipinhui', sales: 3420, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=leather%20handbag%20luxury%20fashion%20elegant&image_size=portrait_4_3', desc: '真皮材质，精致工艺，时尚百搭', url: 'https://detail.vip.com/detail-1723155623.html' },
  { id: 14, title: '简约百搭链条包女夏季新款斜挎小方包', price: 159, platform: 'taobao', sales: 12340, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chain%20shoulder%20bag%20minimalist%20fashion&image_size=portrait_4_3', desc: '简约设计，链条装饰，精致小巧', url: 'https://item.taobao.com/item.htm?id=6987654334' },
  { id: 15, title: '复古珍珠项链女气质锁骨链简约百搭饰品', price: 69, platform: 'tmall', sales: 18760, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=pearl%20necklace%20vintage%20elegant%20jewelry&image_size=portrait_4_3', desc: '珍珠设计，优雅气质，百搭饰品', url: 'https://detail.tmall.com/item.htm?id=6987654335' },
  { id: 16, title: '苹果iPhone 16 Pro Max 256GB 原色钛金属', price: 8999, platform: 'jd', sales: 85600, image: '', desc: 'A18 Pro芯片，4800万像素三摄，钛金属设计', url: 'https://item.jd.com/100000123460.html' },
  { id: 17, title: '华为MatePad Pro 13.2英寸平板电脑', price: 4299, platform: 'tmall', sales: 42300, image: '', desc: 'OLED柔性屏，星闪连接，天生会画', url: 'https://detail.tmall.com/item.htm?id=6987654336' },
  { id: 18, title: '联想小新Pro 16 2024轻薄本笔记本电脑', price: 5299, platform: 'jd', sales: 31200, image: '', desc: '锐龙7-8845H，2.5K高刷屏，轻薄长续航', url: 'https://item.jd.com/100000123461.html' },
  { id: 19, title: '索尼WH-1000XM5无线降噪耳机', price: 1999, platform: 'taobao', sales: 68700, image: '', desc: '旗舰级降噪，30小时续航，佩戴舒适', url: 'https://item.taobao.com/item.htm?id=6987654337' },
  { id: 20, title: '小米14 Ultra 徕卡光学旗舰手机', price: 5999, platform: 'pdd', sales: 94500, image: '', desc: '骁龙8Gen3，徕卡光学Summilux镜头', url: 'https://mobile.yangkeduo.com/goods2.html?goods_id=580820939' },
  { id: 21, title: '戴森V15 Detect无绳吸尘器', price: 4290, platform: 'jd', sales: 27600, image: '', desc: '激光探测技术，410AW强劲吸力，整机HEPA过滤', url: 'https://item.jd.com/100000123462.html' },
  { id: 22, title: '苏泊尔球釜电饭煲4L智能预约', price: 399, platform: 'taobao', sales: 158000, image: '', desc: '球釜内胆，IH电磁加热，24小时智能预约', url: 'https://item.taobao.com/item.htm?id=6987654338' },
  { id: 23, title: '兰蔻小黑瓶精华液100ml面部精华', price: 1080, platform: 'tmall', sales: 234000, image: '', desc: '第二代小黑瓶，微生态科技，修护肌肤屏障', url: 'https://detail.tmall.com/item.htm?id=6987654339' },
  { id: 24, title: 'SK-II神仙水230ml护肤精华露', price: 1370, platform: 'weipinhui', sales: 189000, image: '', desc: '90%以上PITERA精华，调节水油平衡', url: 'https://detail.vip.com/detail-1723155624.html' },
  { id: 25, title: '三只松鼠坚果大礼包10袋装零食', price: 69, platform: 'pdd', sales: 520000, image: '', desc: '每日坚果混合装，新鲜烘焙，独立小包装', url: 'https://mobile.yangkeduo.com/goods2.html?goods_id=580820940' },
  { id: 26, title: '飞利浦电动牙刷HX9352钻石亮白', price: 499, platform: 'jd', sales: 97800, image: '', desc: '声波震动技术，5种清洁模式，智能计时', url: 'https://item.jd.com/100000123463.html' },
  { id: 27, title: '九阳破壁机L18-P510家用多功能豆浆机', price: 299, platform: 'taobao', sales: 213000, image: '', desc: '破壁免滤，冷热双用，12小时预约', url: 'https://item.taobao.com/item.htm?id=6987654340' },
  { id: 28, title: 'Nike Air Force 1小白鞋百搭经典板鞋', price: 799, platform: 'douyin', sales: 45600, image: '', desc: '经典AF1，百搭白色，舒适耐穿', url: 'https://v.douyin.com/iU8X7fZ/' },
  { id: 29, title: '海蓝之谜修护精粹水150ml保湿补水', price: 880, platform: 'xiaohongshu', sales: 124000, image: '', desc: '奇迹活肤精萃，深层修护，焕亮肌肤', url: 'https://www.xiaohongshu.com/item/6987654341' },
  { id: 30, title: '苹果AirPods Pro 2无线主动降噪耳机', price: 1399, platform: '1688', sales: 34500, image: '', desc: 'H2芯片，自适应降噪，USB-C充电', url: 'https://detail.1688.com/offer/6987654341.html' }
];

const HOT_RANKING = [
  { rank: 1, title: '复古印花连衣裙', searchCount: 125680, trend: '+12%' },
  { rank: 2, title: '法式小众碎花裙', searchCount: 98540, trend: '+8%' },
  { rank: 3, title: '小香风套装', searchCount: 76320, trend: '+15%' },
  { rank: 4, title: '改良旗袍', searchCount: 65430, trend: '+22%' },
  { rank: 5, title: '气质真丝衬衫', searchCount: 54320, trend: '+5%' },
  { rank: 6, title: '高腰阔腿裤', searchCount: 48760, trend: '-3%' },
  { rank: 7, title: '仙女网纱裙', searchCount: 42340, trend: '+18%' },
  { rank: 8, title: '轻奢真皮女包', searchCount: 38920, trend: '+7%' },
  { rank: 9, title: '珍珠项链', searchCount: 35670, trend: '+25%' },
  { rank: 10, title: '韩版牛仔外套', searchCount: 32450, trend: '-5%' }
];

class App {
  constructor() {
    this.state = {
      lang: this.getStorage('lang', 'zh'),
      theme: this.getStorage('theme', 'pink'),
      fontSize: this.getStorage('fontSize', 'md'),
      favorites: JSON.parse(this.getStorage('favorites', '[]')),
      searchHistory: JSON.parse(this.getStorage('searchHistory', '[]')),
      defaultPlatforms: JSON.parse(this.getStorage('defaultPlatforms', '["taobao","jd","pdd","tmall","1688","douyin","xiaohongshu","kuaishou","weipinhui"]')),
      defaultSort: this.getStorage('defaultSort', 'comprehensive'),
      priceMin: parseInt(this.getStorage('priceMin', '0')),
      priceMax: parseInt(this.getStorage('priceMax', '0')),
      notifyPriceDrop: this.getStorage('notifyPriceDrop', 'true') === 'true',
      notifyNewArrival: this.getStorage('notifyNewArrival', 'false') === 'true',
      notifyPromotion: this.getStorage('notifyPromotion', 'true') === 'true',
      incognitoMode: this.getStorage('incognitoMode', 'false') === 'true',
      dataStatistics: this.getStorage('dataStatistics', 'true') === 'true',
      imageQuality: this.getStorage('imageQuality', 'standard'),
      autoRefresh: this.getStorage('autoRefresh', 'off'),
      soundEffect: this.getStorage('soundEffect', 'false') === 'true'
    };
    this.currentPage = 'home';
    this.currentSearch = '';
    this.currentProduct = null;
    this.currentResults = [];
    this.selectedPlatforms = [...this.state.defaultPlatforms];
    this.apiBase = appConfig.apiBase;
    this.eventListeners = [];
    this.debounceTimers = {};
    this.init();
  }

  getStorage(key, defaultValue) {
    try { return localStorage.getItem(key) || defaultValue; } catch (e) { return defaultValue; }
  }

  setStorage(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  init() {
    nativeBridge.init();
    this.applySettings();
    this.bindEvents();
    if (FEATURE_FLAGS.ranking) this.renderRanking();
    this.navigate('home');
    this.initMeteors();
  }

  addSafeListener(id, event, handler) {
    const el = document.getElementById(id);
    if (el) { el.addEventListener(event, handler); this.eventListeners.push({ el, event, handler }); }
  }

  addSafeListenerToSelector(selector, event, handler) {
    document.querySelectorAll(selector).forEach(el => { el.addEventListener(event, handler); this.eventListeners.push({ el, event, handler }); });
  }

  clearAllListeners() {
    this.eventListeners.forEach(({ el, event, handler }) => el.removeEventListener(event, handler));
    this.eventListeners = [];
  }

  debounce(key, fn, delay = UI_CONSTANTS.debounceDelay) {
    if (this.debounceTimers[key]) clearTimeout(this.debounceTimers[key]);
    return new Promise((resolve) => {
      this.debounceTimers[key] = setTimeout(() => resolve(fn()), delay);
    });
  }

  initMeteors() {
    if (!FEATURE_FLAGS.animation) return;
    let activeMeteors = 0;
    const createMeteor = () => {
      if (activeMeteors >= UI_CONSTANTS.maxMeteors) return;
      activeMeteors++;
      const meteor = document.createElement('div');
      meteor.className = 'meteor';
      meteor.style.left = `${Math.random() * 300 - 200}px`;
      meteor.style.top = `${Math.random() * 300 - 200}px`;
      meteor.style.animationDuration = `${3 + Math.random() * 3}s`;
      document.body.appendChild(meteor);
      setTimeout(() => { meteor.remove(); activeMeteors--; }, 6000);
    };
    createMeteor();
    setInterval(createMeteor, UI_CONSTANTS.meteorInterval + Math.random() * 3000);
  }

  applySettings() {
    this.applyTheme();
    this.applyFontSize();
    this.updateLanguage();
    this.initSettingsUI();
  }

  initSettingsUI() {
    document.querySelectorAll('#defaultPlatforms input').forEach(input => input.checked = this.state.defaultPlatforms.includes(input.value));
    const setValue = (id, value) => { const el = document.getElementById(id); if (el) el.value = value; };
    const setChecked = (id, value) => { const el = document.getElementById(id); if (el) el.checked = value; };
    setValue('defaultSort', this.state.defaultSort);
    setValue('priceMin', this.state.priceMin || '');
    setValue('priceMax', this.state.priceMax || '');
    setChecked('notifyPriceDrop', this.state.notifyPriceDrop);
    setChecked('notifyNewArrival', this.state.notifyNewArrival);
    setChecked('notifyPromotion', this.state.notifyPromotion);
    setChecked('incognitoMode', this.state.incognitoMode);
    setChecked('dataStatistics', this.state.dataStatistics);
    setValue('imageQuality', this.state.imageQuality);
    setValue('autoRefresh', this.state.autoRefresh);
    setChecked('soundEffect', this.state.soundEffect);
    const savedRating = parseInt(this.getStorage('rating', '0'));
    if (savedRating > 0) {
      document.querySelectorAll('.star').forEach((star, index) => star.classList.toggle('active', index < savedRating));
      const ratingLabels = ['one_star', 'two_stars', 'three_stars', 'four_stars', 'five_stars'];
      document.getElementById('ratingLabel').textContent = I18N[this.state.lang][ratingLabels[savedRating - 1]];
    }
    const voteCounts = JSON.parse(this.getStorage('voteCounts', '{"price_history":128,"coupon_alert":96,"share_price":74,"price_comparison":62}'));
    const voteBtnMap = { price_history: 'btnVotePriceHistory', coupon_alert: 'btnVoteCouponAlert', share_price: 'btnVoteSharePrice', price_comparison: 'btnVotePriceComparison' };
    Object.keys(voteBtnMap).forEach(feature => {
      const btn = document.getElementById(voteBtnMap[feature]);
      if (btn) btn.querySelector('.vote-count').textContent = voteCounts[feature] || 0;
    });
    JSON.parse(this.getStorage('votedFeatures', '[]')).forEach(feature => {
      const btnId = voteBtnMap[feature];
      if (btnId) document.getElementById(btnId)?.classList.add('voted');
    });
  }

  applyTheme() {
    const theme = THEMES[this.state.theme];
    const root = document.documentElement;
    root.style.setProperty('--primary', theme.primary);
    root.style.setProperty('--primary-dark', theme.primary_dark);
    root.style.setProperty('--primary-light', theme.primary_light);
    root.style.setProperty('--primary-glow', `${theme.primary}99`);
    root.style.setProperty('--border-glow', `${theme.primary}66`);
    root.style.setProperty('--primary-grad', `linear-gradient(135deg, ${theme.primary}, ${theme.primary_light}, ${theme.primary_dark})`);
    const hex = theme.primary.replace('#', '');
    root.style.setProperty('--border', `rgba(${parseInt(hex.substring(0, 2), 16)}, ${parseInt(hex.substring(2, 4), 16)}, ${parseInt(hex.substring(4, 6), 16)}, 0.12)`);
  }

  applyFontSize() {
    const sizes = { sm: '0.9rem', md: '1rem', lg: '1.1rem' };
    document.documentElement.style.fontSize = sizes[this.state.fontSize];
  }

  i18n(key) {
    const translations = I18N[this.state.lang];
    return translations[key] || key;
  }

  updateLanguage() {
    const translations = I18N[this.state.lang];
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (translations[key]) el.textContent = translations[key];
    });
    if (translations['search_placeholder']) document.getElementById('resultsSearchInput').placeholder = translations['search_placeholder'];
    if (translations['feedback_placeholder']) document.getElementById('feedbackText').placeholder = translations['feedback_placeholder'];
  }

  bindEvents() {
    document.querySelectorAll('.nav-item').forEach(btn => btn.addEventListener('click', (e) => this.navigate(e.currentTarget.dataset.page)));
    const mainLogo = document.getElementById('mainLogo');
    if (mainLogo) {
      mainLogo.addEventListener('click', () => {
        this.logoClickCount = (this.logoClickCount || 0) + 1;
        if (this.logoClickTimer) clearTimeout(this.logoClickTimer);
        this.logoClickTimer = setTimeout(() => this.logoClickCount = 0, 2000);
        if (this.logoClickCount >= 5) { this.logoClickCount = 0; this.toggleRegistration(true); }
      });
    }
    document.getElementById('btnStartCompare').addEventListener('click', () => { this.navigate('results'); setTimeout(() => document.getElementById('resultsSearchInput')?.focus(), 300); });
    document.getElementById('resultsSearchBtn').addEventListener('click', () => this.performSearch());
    document.getElementById('resultsSearchInput').addEventListener('keypress', (e) => { if (e.key === 'Enter') this.performSearch(); });
    this.addSafeListener('btnBack', 'click', () => this.navigate('home'));
    this.addSafeListener('btnBackDetail', 'click', () => this.navigate('results'));
    document.querySelectorAll('.lang-option').forEach(opt => opt.addEventListener('click', (e) => this.changeLanguage(e.currentTarget.dataset.lang)));
    document.querySelectorAll('.theme-option').forEach(opt => opt.addEventListener('click', (e) => this.changeTheme(e.currentTarget.dataset.theme)));
    document.querySelectorAll('.font-option').forEach(opt => opt.addEventListener('click', (e) => this.changeFontSize(e.currentTarget.dataset.size)));
    this.addSafeListener('btnDetailFavorite', 'click', () => this.toggleFavorite());
    this.addSafeListener('btnBuyNow', 'click', () => { if (this.currentProduct) this.openPlatformApp(this.currentProduct); });
    this.addSafeListener('defaultSort', 'change', (e) => { this.state.defaultSort = e.target.value; this.setStorage('defaultSort', e.target.value); });
    this.addSafeListener('priceMin', 'change', (e) => { this.state.priceMin = parseInt(e.target.value) || 0; this.setStorage('priceMin', this.state.priceMin.toString()); });
    this.addSafeListener('priceMax', 'change', (e) => { this.state.priceMax = parseInt(e.target.value) || 0; this.setStorage('priceMax', this.state.priceMax.toString()); });
    document.querySelectorAll('#defaultPlatforms input').forEach(input => input.addEventListener('change', () => {
      const selected = Array.from(document.querySelectorAll('#defaultPlatforms input:checked')).map(i => i.value);
      this.state.defaultPlatforms = selected;
      this.setStorage('defaultPlatforms', JSON.stringify(selected));
    }));
    this.addSafeListener('notifyPriceDrop', 'change', (e) => { this.state.notifyPriceDrop = e.target.checked; this.setStorage('notifyPriceDrop', e.target.checked.toString()); });
    this.addSafeListener('notifyNewArrival', 'change', (e) => { this.state.notifyNewArrival = e.target.checked; this.setStorage('notifyNewArrival', e.target.checked.toString()); });
    this.addSafeListener('notifyPromotion', 'change', (e) => { this.state.notifyPromotion = e.target.checked; this.setStorage('notifyPromotion', e.target.checked.toString()); });
    this.addSafeListener('incognitoMode', 'change', (e) => { this.state.incognitoMode = e.target.checked; this.setStorage('incognitoMode', e.target.checked.toString()); });
    this.addSafeListener('dataStatistics', 'change', (e) => { this.state.dataStatistics = e.target.checked; this.setStorage('dataStatistics', e.target.checked.toString()); });
    this.addSafeListener('imageQuality', 'change', (e) => { this.state.imageQuality = e.target.value; this.setStorage('imageQuality', e.target.value); });
    this.addSafeListener('autoRefresh', 'change', (e) => { this.state.autoRefresh = e.target.value; this.setStorage('autoRefresh', e.target.value); });
    this.addSafeListener('soundEffect', 'change', (e) => { this.state.soundEffect = e.target.checked; this.setStorage('soundEffect', e.target.checked.toString()); });
    this.addSafeListener('btnClearCache', 'click', () => this.clearCache());
    this.addSafeListener('btnExportFavorites', 'click', () => this.exportFavorites());
    this.addSafeListener('btnClearFavorites', 'click', () => this.clearFavorites());
    this.addSafeListener('btnCheckUpdate', 'click', () => this.checkUpdate());
    document.querySelectorAll('.feedback-type-option').forEach(opt => opt.addEventListener('click', (e) => { document.querySelectorAll('.feedback-type-option').forEach(o => o.classList.remove('active')); e.currentTarget.classList.add('active'); }));
    this.addSafeListener('btnSubmitFeedback', 'click', () => this.submitFeedback());
    document.querySelectorAll('.star').forEach(star => {
      star.addEventListener('click', (e) => this.setRating(parseInt(e.currentTarget.dataset.star)));
      star.addEventListener('mouseenter', (e) => this.hoverRating(parseInt(e.currentTarget.dataset.star)));
      star.addEventListener('mouseleave', () => this.clearHoverRating());
    });
    this.addSafeListener('btnVotePriceHistory', 'click', () => this.voteFeature('price_history', 'btnVotePriceHistory'));
    this.addSafeListener('btnVoteCouponAlert', 'click', () => this.voteFeature('coupon_alert', 'btnVoteCouponAlert'));
    this.addSafeListener('btnVoteSharePrice', 'click', () => this.voteFeature('share_price', 'btnVoteSharePrice'));
    this.addSafeListener('btnVotePriceComparison', 'click', () => this.voteFeature('price_comparison', 'btnVotePriceComparison'));
    this.addSafeListener('btnOnlineService', 'click', () => this.startOnlineService());
    this.addSafeListener('btnShowQRCode', 'click', () => this.showQRCode());
    this.addSafeListener('btnCloseQRCode', 'click', () => this.closeQRCode());
    document.querySelectorAll('.settings-section-header').forEach(header => header.addEventListener('click', () => this.toggleSection(header)));
    this.addSafeListener('regCloseBtn', 'click', () => this.toggleRegistration(false));
    this.addSafeListener('regSendCode', 'click', () => this.sendVerificationCode());
    this.addSafeListener('regSubmit', 'click', () => this.submitRegistration());
  }

  toggleRegistration(show) {
    const section = document.getElementById('registrationSection');
    if (section) section.classList.toggle('hidden-section', !show);
  }

  validatePhone(phone) {
    return phone && /^1[3-9]\d{9}$/.test(phone);
  }

  validateCode(code) {
    return code && /^\d{6}$/.test(code);
  }

  sendVerificationCode() {
    const phoneInput = document.getElementById('regPhone');
    const sendBtn = document.getElementById('regSendCode');
    const phone = phoneInput ? phoneInput.value.trim() : '';
    if (!this.validatePhone(phone)) { this.showToast(I18N[this.state.lang].phone_placeholder || '请输入有效的手机号'); return; }
    if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = I18N[this.state.lang].loading || '发送中...'; }
    fetch(`${this.apiBase}/user/send_code`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone })
    })
    .then(res => res.json())
    .then(data => {
      if (data.code === ERROR_CODES.SUCCESS) { this.showToast(I18N[this.state.lang].code_sent || '验证码已发送'); this.startCodeTimer(sendBtn); }
      else { this.showToast(data.msg || (I18N[this.state.lang].server_error || '发送失败')); if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = this.i18n('send_code'); } }
    })
    .catch(() => { this.showToast(I18N[this.state.lang].network_error || '网络错误'); if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = this.i18n('send_code'); } });
  }

  startCodeTimer(btn) {
    let seconds = UI_CONSTANTS.codeResendDelay;
    const updateBtn = () => {
      if (btn && seconds > 0) { btn.textContent = `${seconds}s`; seconds--; setTimeout(updateBtn, 1000); }
      else if (btn) { btn.disabled = false; btn.textContent = this.i18n('send_code'); }
    };
    updateBtn();
  }

  submitRegistration() {
    const phoneInput = document.getElementById('regPhone');
    const codeInput = document.getElementById('regCode');
    const phone = phoneInput ? phoneInput.value.trim() : '';
    const code = codeInput ? codeInput.value.trim() : '';
    if (!this.validatePhone(phone)) { this.showToast(I18N[this.state.lang].phone_placeholder || '请输入有效的手机号'); return; }
    if (!this.validateCode(code)) { this.showToast(I18N[this.state.lang].code_placeholder || '请输入6位验证码'); return; }
    this.showLoading();
    fetch(`${this.apiBase}/user/register`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone, code })
    })
    .then(res => res.json())
    .then(data => {
      this.hideLoading();
      if (data.code === ERROR_CODES.SUCCESS) {
        this.showToast(I18N[this.state.lang].register_success || '注册成功');
        this.setStorage('userId', data.data.user_id);
        this.setStorage('phone', data.data.phone);
        this.toggleRegistration(false);
        if (phoneInput) phoneInput.value = '';
        if (codeInput) codeInput.value = '';
      } else { this.showToast(data.msg || (I18N[this.state.lang].server_error || '注册失败')); }
    })
    .catch(() => { this.hideLoading(); this.showToast(I18N[this.state.lang].network_error || '网络错误'); });
  }

  toggleSection(header) {
    const content = header.nextElementSibling;
    header.classList.toggle('expanded');
    content.classList.toggle('expanded');
  }

  navigate(page) {
    this.currentPage = page;
    document.querySelectorAll('.page').forEach(p => { p.classList.remove('active'); p.style.display = 'none'; });
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const targetPage = document.getElementById(`page-${page}`);
    if (targetPage) { targetPage.style.display = 'block'; targetPage.classList.add('active'); }
    const navBtn = document.querySelector(`.nav-item[data-page="${page}"]`);
    if (navBtn) navBtn.classList.add('active');
    if (page === 'favorites') this.renderFavorites();
    if (page === 'results') this.renderPlatformFilterBar();
  }

  showLoading() { const overlay = document.getElementById('loadingOverlay'); if (overlay) overlay.classList.add('show'); }
  hideLoading() { const overlay = document.getElementById('loadingOverlay'); if (overlay) overlay.classList.remove('show'); }

  renderSearchHistory() {
    const container = document.getElementById('searchHistorySection');
    const trans = I18N[this.state.lang];
    if (this.state.searchHistory.length === 0) { container.innerHTML = ''; return; }
    container.innerHTML = `
      <div class="search-history">
        <div class="search-history-header">
          <span class="search-history-title">${trans.search_history}</span>
          <span class="search-history-clear" id="btnClearHistory">${trans.clear_history}</span>
        </div>
        <div class="search-history-list">
          ${this.state.searchHistory.map(keyword => `
            <div class="history-tag" data-keyword="${this.escapeHtml(keyword)}">
              ${this.escapeHtml(keyword)}
              <span class="remove-icon" data-remove="${this.escapeHtml(keyword)}">×</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    this.addSafeListener('btnClearHistory', 'click', () => this.clearSearchHistory());
    this.addSafeListenerToSelector('.history-tag', 'click', (e) => {
      if (e.target.classList.contains('remove-icon')) return;
      document.getElementById('resultsSearchInput').value = e.currentTarget.dataset.keyword;
      this.performSearch();
    });
    this.addSafeListenerToSelector('.remove-icon', 'click', (e) => { e.stopPropagation(); this.removeFromHistory(e.currentTarget.dataset.remove); });
  }

  removeFromHistory(keyword) {
    this.state.searchHistory = this.state.searchHistory.filter(h => h !== keyword);
    this.setStorage('searchHistory', JSON.stringify(this.state.searchHistory));
    this.renderSearchHistory();
  }

  clearSearchHistory() {
    this.state.searchHistory = [];
    this.setStorage('searchHistory', '[]');
    this.renderSearchHistory();
  }

  renderFavorites() {
    const container = document.getElementById('favoritesList');
    const trans = I18N[this.state.lang];
    if (this.state.favorites.length === 0) { container.innerHTML = `<div style="text-align:center;padding:60px 20px;color:var(--text3)">${trans.no_favorites}</div>`; return; }
    const favProducts = this.state.favorites.map(id => this.findProduct(id)).filter(p => p);
    container.innerHTML = favProducts.map(product => this.createProductCard(product)).join('');
    this.addSafeListenerToSelector('.product-card', 'click', (e) => {
      if (e.target.classList.contains('open-app-btn') || e.target.classList.contains('copy-link-btn')) return;
      this.showDetail(parseInt(e.currentTarget.dataset.id));
    });
    this.addSafeListenerToSelector('.open-app-btn', 'click', (e) => {
      e.stopPropagation();
      const product = this.findProduct(parseInt(e.currentTarget.dataset.productId));
      if (product) this.openPlatformApp(product);
    });
    this.addSafeListenerToSelector('.copy-link-btn', 'click', (e) => {
      e.stopPropagation();
      const product = this.findProduct(parseInt(e.currentTarget.dataset.productId));
      if (product && product.url) {
        navigator.clipboard.writeText(product.url).then(() => this.showToast(I18N[this.state.lang].link_copied || '链接已复制')).catch(() => this.showToast(I18N[this.state.lang].copy_failed || '复制失败'));
      }
    });
  }

  async fetchSearchResults(keyword) {
    this.showLoading();
    try {
      const response = await fetch(`${this.apiBase}/search?q=${encodeURIComponent(keyword)}`);
      const data = await response.json();
      if (data.code === ERROR_CODES.SUCCESS) return data.data || [];
      this.showToast(I18N[this.state.lang].server_error);
      return [];
    } catch {
      this.showToast(I18N[this.state.lang].network_error);
      return [];
    } finally { this.hideLoading(); }
  }

  async performSearch() {
    try {
      const input = document.getElementById('resultsSearchInput');
      if (!input) return;
      const keyword = input.value.trim();
      if (!keyword) { this.showToast(I18N[this.state.lang].enter_keyword); return; }
      this.currentSearch = keyword;
      if (this.selectedPlatforms.length === 0) this.selectedPlatforms = [...Object.keys(PLATFORM_SEARCH_URLS)];
      this.navigate('results');
      await this.debounce('search', async () => {
        const apiResults = await this.fetchSearchResults(keyword);
        this.renderResults(keyword, null, apiResults.length > 0 ? apiResults : null);
        this.addToSearchHistory(keyword);
      });
    } catch (error) { this.showToast(I18N[this.state.lang].search_failed || '搜索失败，请重试'); }
  }

  addToSearchHistory(keyword) {
    if (!keyword) return;
    this.state.searchHistory = this.state.searchHistory.filter(h => h !== keyword);
    this.state.searchHistory.unshift(keyword);
    if (this.state.searchHistory.length > UI_CONSTANTS.searchHistoryLimit) this.state.searchHistory = this.state.searchHistory.slice(0, UI_CONSTANTS.searchHistoryLimit);
    this.setStorage('searchHistory', JSON.stringify(this.state.searchHistory));
  }

  createProductRow(product) {
    const platformName = PLATFORMS[product.platform]?.name || product.platform;
    const icon = PLATFORMS[product.platform]?.icon || '';
    return `
      <div class="product-row" data-id="${product.id}">
        <div class="product-row-info">
          <div class="product-row-title">${this.escapeHtml(product.title)}</div>
          <div class="product-row-meta">
            <span class="product-row-price">¥${product.price}</span>
            <span class="product-row-sales">${this.formatNumber(product.sales)}人付款</span>
          </div>
          <div class="product-row-url">${this.escapeHtml(product.url)}</div>
        </div>
        <button class="open-app-btn" data-product-id="${product.id}">打开APP</button>
      </div>`;
  }

  createPlatformGroup(platform, products) {
    const platformName = PLATFORMS[platform]?.name || platform;
    const icon = PLATFORMS[platform]?.icon || '';
    return `
      <div class="platform-group">
        <div class="platform-group-header">
          ${icon ? `<img src="${icon}" class="platform-group-icon">` : ''}
          <span class="platform-group-name">${platformName}</span>
          <span class="platform-group-count">${products.length}件</span>
        </div>
        <div class="platform-group-content">
          ${products.map(p => this.createProductRow(p)).join('')}
        </div>
      </div>`;
  }

  renderResults(keyword, filterPlatform = null, apiResults = null) {
    let results = apiResults && apiResults.length > 0 ? [...apiResults] : [...MOCK_PRODUCTS];
    const trans = I18N[this.state.lang];
    if (keyword) results = results.filter(p => p.title.includes(keyword) || p.desc.includes(keyword));
    const platformsToFilter = filterPlatform ? [filterPlatform] : this.selectedPlatforms;
    if (platformsToFilter.length > 0) results = results.filter(p => platformsToFilter.includes(p.platform));
    const grouped = results.reduce((acc, p) => { if (!acc[p.platform]) acc[p.platform] = []; acc[p.platform].push(p); return acc; }, {});
    this.currentResults = results;
    this.renderPlatformFilterBar();
    const container = document.getElementById('resultsContainer');
    if (!container) return;
    if (results.length === 0) { container.innerHTML = `<div style="text-align:center;padding:60px 20px;color:var(--text3);font-size:1.1rem">${trans.no_results}</div>`; return; }
    container.innerHTML = platformsToFilter.filter(platform => grouped[platform] && grouped[platform].length > 0).map(platform => this.createPlatformGroup(platform, grouped[platform])).join('');
    this.addSafeListenerToSelector('.product-row', 'click', (e) => { if (e.target.classList.contains('open-app-btn')) return; this.showDetail(parseInt(e.currentTarget.dataset.id)); });
    this.addSafeListenerToSelector('.open-app-btn', 'click', (e) => { e.stopPropagation(); const product = this.findProduct(parseInt(e.currentTarget.dataset.productId)); if (product) this.openPlatformApp(product); });
  }

  renderPlatformFilterBar() {
    const bar = document.getElementById('resultsPlatformFilter');
    if (!bar) return;
    const allPlatforms = Object.keys(PLATFORM_SEARCH_URLS);
    const isAllSelected = this.selectedPlatforms.length === allPlatforms.length;
    const trans = I18N[this.state.lang];
    let html = `<div class="platform-filter-container"><button class="platform-filter-btn ${isAllSelected ? 'active' : ''}" data-platform="all">${trans.all || '全部'}</button>`;
    allPlatforms.forEach(platform => {
      const isSelected = this.selectedPlatforms.includes(platform);
      const platformName = PLATFORMS[platform]?.name || platform;
      const icon = PLATFORMS[platform]?.icon || '';
      const skipIcon = ['taobao', 'pdd', 'tmall'].includes(platform);
      html += `<button class="platform-filter-btn ${isSelected ? 'active' : ''}" data-platform="${platform}">${skipIcon ? '' : `<img src="${icon}" class="platform-filter-icon">`}${platformName}</button>`;
    });
    bar.innerHTML = html + '</div>';
    this.addSafeListenerToSelector('.platform-filter-btn', 'click', (e) => { e.stopPropagation(); this.togglePlatformFilter(e.currentTarget.dataset.platform); });
  }

  togglePlatformFilter(platform) {
    if (platform === 'all') {
      this.selectedPlatforms = this.selectedPlatforms.length === Object.keys(PLATFORM_SEARCH_URLS).length ? [] : [...Object.keys(PLATFORM_SEARCH_URLS)];
    } else {
      const index = this.selectedPlatforms.indexOf(platform);
      if (index > -1) this.selectedPlatforms.splice(index, 1);
      else this.selectedPlatforms.push(platform);
    }
    this.renderResults(this.currentSearch);
  }

  renderPriceSummary(results) {
    const summaryEl = document.getElementById('priceSummary');
    if (!summaryEl || results.length === 0) { if (summaryEl) summaryEl.innerHTML = ''; return; }
    const prices = results.map(p => p.price);
    const totalSales = results.reduce((sum, p) => sum + p.sales, 0);
    const avgPrice = Math.round(prices.reduce((sum, p) => sum + p, 0) / prices.length);
    const trans = I18N[this.state.lang];
    summaryEl.innerHTML = `
      <div class="price-summary">
        <div class="summary-item"><div class="summary-value">¥${avgPrice}</div><div class="summary-label">${trans.avg_price}</div></div>
        <div class="summary-item"><div class="summary-value">¥${Math.min(...prices)}</div><div class="summary-label">${trans.lowest_price}</div></div>
        <div class="summary-item"><div class="summary-value">¥${Math.max(...prices)}</div><div class="summary-label">${trans.highest_price}</div></div>
        <div class="summary-item"><div class="summary-value">${this.formatNumber(totalSales)}</div><div class="summary-label">${trans.sales_volume}</div></div>
      </div>
    `;
  }

  formatNumber(num) {
    return num >= 10000 ? (num / 10000).toFixed(1) + '万' : num.toString();
  }

  escapeHtml(str) {
    if (str === null || str === undefined) return '';
    const div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
  }

  createProductCard(product) {
    const icon = PLATFORMS[product.platform]?.icon || 'assets/icons/taobao.svg';
    const platformName = PLATFORMS[product.platform]?.name || product.platform;
    const trans = I18N[this.state.lang];
    return `
      <div class="product-card" data-id="${product.id}">
        <div class="product-header">
          <div class="product-platform"><img src="${this.escapeHtml(icon)}" alt="${this.escapeHtml(product.platform)}" loading="lazy" onerror="this.style.display='none'"/></div>
          <div class="product-title">${this.escapeHtml(product.title)}</div>
        </div>
        <div class="product-footer">
          <span class="product-price">¥${this.escapeHtml(product.price)}</span>
          <span class="product-sales">${this.formatNumber(product.sales)}${trans.paid_count || '人付款'}</span>
        </div>
        <div class="product-link-row">
          <span class="product-link-text">${this.escapeHtml(product.url)}</span>
          <button class="copy-link-btn" data-product-id="${product.id}">${trans.copy || '复制'}</button>
        </div>
        <button class="open-app-btn" data-product-id="${product.id}">${trans.open_app || '打开'}${platformName}App</button>
      </div>
    `;
  }

  findProduct(id) {
    return this.currentResults.find(p => p.id === id) || MOCK_PRODUCTS.find(p => p.id === id);
  }

  showDetail(id) {
    this.currentProduct = this.findProduct(id);
    if (!this.currentProduct) return;
    this.navigate('detail');
    const product = this.currentProduct;
    const icon = PLATFORMS[product.platform]?.icon || 'assets/icons/taobao.svg';
    const platformName = PLATFORMS[product.platform]?.name || product.platform;
    const isFavorited = this.state.favorites.includes(id);
    const favBtn = document.getElementById('btnDetailFavorite');
    if (favBtn) favBtn.className = `detail-btn secondary ${isFavorited ? 'favorited' : ''}`;
    document.getElementById('detailContent').innerHTML = `
      <div class="detail-image-container">
        <img src="${this.escapeHtml(product.image)}" class="detail-image" onerror="this.style.display='none';this.parentElement.innerHTML='<div class=\\'detail-image-placeholder\\'>📦</div>';">
      </div>
      <div class="detail-info-card">
        <h3 class="detail-title">${this.escapeHtml(product.title)}</h3>
        <div class="detail-platform-row">
          <div class="product-platform"><img src="${this.escapeHtml(icon)}" alt="${this.escapeHtml(product.platform)}"/></div>
          <span class="detail-platform-name">${platformName}</span>
        </div>
        <p class="detail-desc">${this.escapeHtml(product.desc)}</p>
      </div>
      <div class="detail-price-card">
        <div class="detail-price-row"><span class="detail-label">${I18N[this.state.lang].price_low_to_high}</span><span class="product-price">¥${this.escapeHtml(product.price)}</span></div>
        <div class="detail-sales-row"><span class="detail-label">${I18N[this.state.lang].sales}</span><span class="detail-sales-value">${this.formatNumber(product.sales)}${I18N[this.state.lang].paid_count || '人付款'}</span></div>
      </div>
      <div class="detail-link-card">
        <div class="detail-link-label">${I18N[this.state.lang].product_link || '商品链接'}</div>
        <div class="detail-link-row">
          <input type="text" id="detailLink" value="${this.escapeHtml(product.url)}" readonly class="detail-link-input" onclick="this.select()">
          <button id="btnCopyLink" class="detail-copy-btn">${I18N[this.state.lang].copy || '复制'}</button>
        </div>
      </div>
    `;
    this.addSafeListener('btnBuyNow', 'click', () => this.openPlatformApp(product));
    this.addSafeListener('btnCopyLink', 'click', () => {
      const input = document.getElementById('detailLink');
      input.select();
      navigator.clipboard.writeText(product.url).then(() => this.showToast(I18N[this.state.lang].link_copied || '链接已复制')).catch(() => this.showToast(I18N[this.state.lang].copy_failed || '复制失败'));
    });
  }

  toggleFavorite() {
    if (!this.currentProduct) return;
    const id = this.currentProduct.id;
    const index = this.state.favorites.indexOf(id);
    const btn = document.getElementById('btnDetailFavorite');
    const trans = I18N[this.state.lang];
    if (index > -1) { this.state.favorites.splice(index, 1); if (btn) btn.classList.remove('favorited'); this.showToast(trans.remove_favorite); }
    else { this.state.favorites.push(id); if (btn) btn.classList.add('favorited'); this.showToast(trans.add_favorite); }
    this.setStorage('favorites', JSON.stringify(this.state.favorites));
  }

  async openPlatformApp(product) {
    try { await nativeBridge.openPlatformApp(product); } catch { window.open(product.url, '_blank'); }
  }

  async searchOnPlatform(platform, keyword) {
    try { await nativeBridge.searchOnPlatform(platform, keyword); } catch {}
  }

  renderRanking() {
    const container = document.getElementById('rankingList');
    container.innerHTML = HOT_RANKING.map(item => `
      <div class="ranking-item">
        <div class="ranking-num">${item.rank}</div>
        <div class="ranking-info">
          <div class="ranking-title">${item.title}</div>
          <div class="ranking-count">${this.i18n('search')} ${this.formatNumber(item.searchCount)}</div>
        </div>
        <div class="ranking-trend ${item.trend.startsWith('+') ? 'up' : 'down'}">${item.trend}</div>
      </div>
    `).join('');
    this.addSafeListenerToSelector('.ranking-item', 'click', (e) => {
      document.getElementById('resultsSearchInput').value = e.currentTarget.querySelector('.ranking-title').textContent;
      this.performSearch();
    });
  }

  changeLanguage(lang) {
    this.state.lang = lang;
    this.setStorage('lang', lang);
    document.querySelectorAll('.lang-option').forEach(opt => opt.classList.remove('active'));
    document.querySelector(`.lang-option[data-lang="${lang}"]`).classList.add('active');
    this.updateLanguage();
  }

  changeTheme(theme) {
    this.state.theme = theme;
    this.setStorage('theme', theme);
    document.querySelectorAll('.theme-option').forEach(opt => opt.classList.remove('active'));
    document.querySelector(`.theme-option[data-theme="${theme}"]`).classList.add('active');
    this.applyTheme();
  }

  changeFontSize(size) {
    this.state.fontSize = size;
    this.setStorage('fontSize', size);
    document.querySelectorAll('.font-option').forEach(opt => opt.classList.remove('active'));
    document.querySelector(`.font-option[data-size="${size}"]`).classList.add('active');
    this.applyFontSize();
  }

  clearCache() {
    const prefs = ['lang', 'theme', 'fontSize'];
    const saved = {};
    prefs.forEach(k => saved[k] = this.getStorage(k, null));
    localStorage.clear();
    Object.entries(saved).forEach(([k, v]) => { if (v) this.setStorage(k, v); });
    this.state = {
      lang: this.getStorage('lang', 'zh'), theme: this.getStorage('theme', 'pink'), fontSize: this.getStorage('fontSize', 'md'),
      favorites: [], searchHistory: [], defaultPlatforms: ['taobao', 'jd', 'pdd', 'tmall', '1688', 'douyin', 'xiaohongshu', 'kuaishou', 'weipinhui'],
      defaultSort: 'comprehensive', priceMin: 0, priceMax: 0,
      notifyPriceDrop: true, notifyNewArrival: false, notifyPromotion: true,
      incognitoMode: false, dataStatistics: true, imageQuality: 'standard', autoRefresh: 'off', soundEffect: false
    };
    this.applySettings();
    this.showToast(I18N[this.state.lang].cache_cleared);
  }

  exportFavorites() {
    const favProducts = this.state.favorites.map(id => this.findProduct(id)).filter(p => p);
    const blob = new Blob([JSON.stringify(favProducts, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `favorites_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    this.showToast(I18N[this.state.lang].favorites_exported);
  }

  clearFavorites() {
    if (confirm(I18N[this.state.lang].confirm_clear_favorites)) {
      this.state.favorites = [];
      this.setStorage('favorites', '[]');
      this.showToast(I18N[this.state.lang].favorites_cleared);
    }
  }

  async checkUpdate() {
    await nativeBridge.getAppVersion();
    this.showToast(I18N[this.state.lang].no_update);
  }

  submitFeedback() {
    const feedbackText = document.getElementById('feedbackText').value.trim();
    const feedbackType = document.querySelector('.feedback-type-option.active').dataset.type;
    if (!feedbackText) { this.showToast(I18N[this.state.lang].feedback_empty); return; }
    const feedbacks = JSON.parse(this.getStorage('feedbacks', '[]'));
    feedbacks.push({ type: feedbackType, content: feedbackText, timestamp: new Date().toISOString(), lang: this.state.lang });
    this.setStorage('feedbacks', JSON.stringify(feedbacks));
    document.getElementById('feedbackText').value = '';
    this.showToast(I18N[this.state.lang].feedback_submitted);
  }

  setRating(stars) {
    this.state.rating = stars;
    this.setStorage('rating', stars.toString());
    document.querySelectorAll('.star').forEach((star, index) => star.classList.toggle('active', index < stars));
    const ratingLabels = ['one_star', 'two_stars', 'three_stars', 'four_stars', 'five_stars'];
    document.getElementById('ratingLabel').textContent = I18N[this.state.lang][ratingLabels[stars - 1]];
    this.showToast(I18N[this.state.lang].rating_thanks);
  }

  hoverRating(stars) {
    document.querySelectorAll('.star').forEach((star, index) => star.classList.toggle('hover', index < stars));
  }

  clearHoverRating() {
    document.querySelectorAll('.star').forEach(star => star.classList.remove('hover'));
    const savedRating = parseInt(this.getStorage('rating', '0'));
    if (savedRating > 0) {
      const ratingLabels = ['one_star', 'two_stars', 'three_stars', 'four_stars', 'five_stars'];
      document.getElementById('ratingLabel').textContent = I18N[this.state.lang][ratingLabels[savedRating - 1]];
    }
  }

  voteFeature(featureId, btnId) {
    const btn = document.getElementById(btnId);
    if (btn.classList.contains('voted')) { this.showToast(I18N[this.state.lang].voted); return; }
    const votedFeatures = JSON.parse(this.getStorage('votedFeatures', '[]'));
    if (votedFeatures.includes(featureId)) { this.showToast(I18N[this.state.lang].voted); return; }
    votedFeatures.push(featureId);
    this.setStorage('votedFeatures', JSON.stringify(votedFeatures));
    const voteCounts = JSON.parse(this.getStorage('voteCounts', '{"price_history":128,"coupon_alert":96,"share_price":74,"price_comparison":62}'));
    voteCounts[featureId] = (voteCounts[featureId] || 0) + 1;
    this.setStorage('voteCounts', JSON.stringify(voteCounts));
    btn.querySelector('.vote-count').textContent = voteCounts[featureId];
    btn.classList.add('voted');
    this.showToast(I18N[this.state.lang].voted);
  }

  startOnlineService() { this.showToast(I18N[this.state.lang].service_unavailable); }
  showQRCode() { const modal = document.getElementById('qrcodeModal'); if (modal) modal.classList.add('show'); }
  closeQRCode() { const modal = document.getElementById('qrcodeModal'); if (modal) modal.classList.remove('show'); }

  showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), UI_CONSTANTS.toastDuration);
  }
}

document.addEventListener('DOMContentLoaded', () => { new App(); });