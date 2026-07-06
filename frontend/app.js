import { THEMES, UI_CONSTANTS, PLATFORMS, PLATFORM_SCHEMES, PLATFORM_SEARCH_URLS, ERROR_CODES, FEATURE_FLAGS, ENV_CONFIG } from './config-center/index.js';
import { nativeBridge } from './native-bridge.js';

const ENV = 'dev';
const appConfig = ENV_CONFIG[ENV] || ENV_CONFIG.dev;
const MOCK_PRODUCTS = [];

const HOT_RANKING = [];

class App {
  constructor() {
    this.state = {
      lang: this.getStorage('lang', 'zh'),
      theme: this.getStorage('theme', 'cinnabar'),
      fontSize: this.getStorage('fontSize', 'md'),
      favorites: this._loadFavorites(),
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
    this._currentFavFilter = '__all__';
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
    this.updateFavBadge();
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
    document.querySelector(`.theme-option[data-theme="${this.state.theme}"]`)?.classList.add('active');
    document.querySelector(`.lang-option[data-lang="${this.state.lang}"]`)?.classList.add('active');
    document.querySelector(`.font-option[data-size="${this.state.fontSize}"]`)?.classList.add('active');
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
    if (!theme) return;
    const root = document.documentElement;
    root.style.setProperty('--cinnabar', theme.primary);
    root.style.setProperty('--cinnabar-hover', theme.hover);
    root.style.setProperty('--cinnabar-light', theme.light);
    root.style.setProperty('--ink', theme.ink);
    root.style.setProperty('--ink-secondary', theme.inkSec);
    root.style.setProperty('--ink-muted', theme.inkMuted);
  }

  applyFontSize() {
    const levels = ['xs','sm','md','lg','xl'];
    document.body.className = document.body.className.replace(/font-\w+/g,'').trim() + ` font-${this.state.fontSize}`;
    const scale = { xs:'0.85', sm:'0.92', md:'1', lg:'1.1', xl:'1.2' };
    document.documentElement.style.setProperty('--font-size-scale', scale[this.state.fontSize]);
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
    this.addSafeListener('btnDetailFavorite', 'click', () => { if (this.currentProduct) this.toggleFavorite(this.currentProduct); });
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

  renderFavorites(filter = '') {
    const container = document.getElementById('favoritesList');
    if (!container) return;
    const trans = I18N[this.state.lang];
    const favs = this.state.favorites;
    if (favs.length === 0) {
      container.innerHTML = `<div class="fav-empty"><div class="fav-empty-icon">♡</div><div class="fav-empty-text">${this.escapeHtml(trans.no_favorites)}</div><div class="fav-empty-sub">去搜索页收藏心仪的商品吧</div></div>`;
      this._renderFavTags(null); this._renderFavSearch(null);
      return;
    }
    const allTags = [...new Set(favs.flatMap(f => f.tags || []))];
    let filtered = favs;
    if (filter && filter !== '__all__') filtered = favs.filter(f => (f.tags || []).includes(filter));
    const searchInput = document.getElementById('favSearchInput');
    const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
    if (q) filtered = filtered.filter(f => (f.title || '').toLowerCase().includes(q) || (f.note || '').toLowerCase().includes(q));
    const groups = {};
    filtered.forEach(f => { const p = f.platform || 'other'; if (!groups[p]) groups[p] = []; groups[p].push(f); });
    let html = `<div class="fav-count">${trans.my_favorites || '我的收藏'} <span class="fav-count-num">${favs.length}件</span></div>`;
    if (Object.keys(groups).length === 0) {
      html += `<div class="fav-empty"><div class="fav-empty-text">无匹配结果</div></div>`;
    } else {
      Object.keys(groups).forEach(platform => {
        const name = (PLATFORMS[platform] || {}).name || platform;
        const icon = (PLATFORMS[platform] || {}).icon || '';
        html += `<div class="fav-group"><div class="fav-group-header">${icon ? `<img src="${icon}" class="fav-group-icon">` : ''}<span class="fav-group-name">${this.escapeHtml(name)}</span><span class="fav-group-count">${groups[platform].length}件</span></div>`;
        groups[platform].forEach(f => {
          const days = Math.floor((Date.now() - new Date(f.addedAt).getTime()) / 86400000);
          const timeStr = days === 0 ? '今天' : days < 7 ? `${days}天前` : new Date(f.addedAt).toLocaleDateString('zh-CN');
          html += `<div class="fav-item" data-id="${f.id}"><div class="fav-item-img">${f.image ? `<img src="${this.escapeHtml(f.image)}" onerror="this.style.display='none';this.parentElement.textContent='📦'">` : '📦'}</div><div class="fav-item-body"><div class="fav-item-title">${this.escapeHtml(f.title)}</div><div class="fav-item-meta"><span class="fav-item-price">¥${f.price}</span>${f.savedPrice && f.savedPrice !== f.price ? `<span class="fav-item-price-old">¥${f.savedPrice}</span><span class="fav-item-drop ${f.price < f.savedPrice ? 'down' : ''}">${f.price < f.savedPrice ? `↓¥${f.savedPrice - f.price}` : `↑¥${f.price - f.savedPrice}`}</span>` : ''}<span class="fav-item-time">${timeStr}</span></div>${f.note ? `<div class="fav-item-note">📝 ${this.escapeHtml(f.note)}</div>` : ''}${(f.tags || []).length > 0 ? `<div class="fav-item-tags">${f.tags.map(t => `<span class="fav-tag">${this.escapeHtml(t)}</span>`).join('')}</div>` : ''}</div><button class="fav-item-remove" title="移出收藏">✕</button></div>`;
        });
        html += `</div>`;
      });
    }
    container.innerHTML = html;
    this._renderFavTags(allTags);
    this._renderFavSearch(favs.length);
    this.addSafeListenerToSelector('.fav-item', 'click', (e) => {
      if (e.target.closest('.fav-item-remove')) return;
      const product = this.state.favorites.find(f => f.id === parseInt(e.currentTarget.dataset.id));
      if (product) this.showDetail(product.id);
    });
    this.addSafeListenerToSelector('.fav-item-remove', 'click', (e) => {
      e.stopPropagation(); const item = e.currentTarget.closest('.fav-item');
      const idx = this.state.favorites.findIndex(f => f.id === parseInt(item.dataset.id));
      if (idx > -1) { this.state.favorites.splice(idx, 1); this.setStorage('favorites', JSON.stringify(this.state.favorites)); this.updateFavBadge(); this.renderFavorites(this._currentFavFilter); this.showToast('已移除收藏'); }
    });
  }

  _renderFavTags(allTags) {
    const el = document.getElementById('favTags');
    if (!el) return;
    if (!allTags || allTags.length === 0) { el.innerHTML = ''; return; }
    let html = `<button class="fav-tag-btn active" data-tag="__all__">全部</button>`;
    allTags.forEach(t => { html += `<button class="fav-tag-btn" data-tag="${this.escapeHtml(t)}">${this.escapeHtml(t)}</button>`; });
    el.innerHTML = html;
    this.addSafeListenerToSelector('.fav-tag-btn', 'click', (e) => {
      document.querySelectorAll('.fav-tag-btn').forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      this._currentFavFilter = e.currentTarget.dataset.tag;
      this.renderFavorites(this._currentFavFilter);
    });
  }

  _renderFavSearch(hasItems) {
    const el = document.getElementById('favSearchWrap');
    if (!el) return;
    el.innerHTML = hasItems ? `<div class="fav-search"><input type="text" id="favSearchInput" placeholder="搜索收藏…"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="7.5"/><path d="M21 21l-4.08-4.08"/></svg></div>` : '';
    const inp = document.getElementById('favSearchInput');
    if (inp) inp.addEventListener('input', () => this.renderFavorites(this._currentFavFilter || '__all__'));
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
    let html = `<div class="platform-filter-label">选择平台</div>`;
    html += `<div class="platform-select-all"><button class="platform-filter-btn all-btn ${isAllSelected ? 'active' : ''}" data-platform="all">全选</button></div>`;
    html += `<div class="platform-grid">`;
    allPlatforms.forEach(platform => {
      const isSelected = this.selectedPlatforms.includes(platform);
      const platformName = PLATFORMS[platform]?.name || platform;
      const icon = PLATFORMS[platform]?.icon || '';
      html += `<button class="platform-grid-btn ${isSelected ? 'active' : ''}" data-platform="${platform}"><img src="${icon}" class="platform-filter-icon">${platformName}</button>`;
    });
    html += `</div>`;
    bar.innerHTML = html;
    this.addSafeListenerToSelector('.platform-grid-btn', 'click', (e) => { e.stopPropagation(); this.togglePlatformFilter(e.currentTarget.dataset.platform); });
    this.addSafeListenerToSelector('.all-btn', 'click', (e) => { e.stopPropagation(); this.togglePlatformFilter('all'); });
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

  toggleFavorite(product) {
    if (!product || !product.id) return;
    const id = product.id;
    const index = this.state.favorites.findIndex(f => f.id === id);
    const trans = I18N[this.state.lang];
    if (index > -1) {
      this.state.favorites.splice(index, 1);
      this.showToast(trans.remove_favorite);
    } else {
      // 安全校验: 仅允许白名单平台
      if (!PLATFORMS[product.platform]) { this.showToast('平台不支持收藏'); return; }
      // 存储完整商品数据（持久化）
      this.state.favorites.unshift({
        id: product.id,
        title: String(product.title).slice(0, 120),
        price: Number(product.price) || 0,
        platform: product.platform,
        url: String(product.url || ''),
        image: String(product.image || ''),
        desc: String(product.desc || '').slice(0, 200),
        addedAt: new Date().toISOString(),
        savedPrice: Number(product.price) || 0,
        tags: [], note: ''
      });
      this.showToast(trans.add_favorite);
    }
    this.setStorage('favorites', JSON.stringify(this.state.favorites));
    this.updateFavBadge();
    const btn = document.getElementById('btnDetailFavorite');
    if (btn) btn.classList.toggle('favorited', index === -1);
  }

  _loadFavorites() {
    try {
      const raw = JSON.parse(this.getStorage('favorites', '[]'));
      if (!Array.isArray(raw)) return [];
      // 迁移旧格式（纯数字ID）→ 新格式（对象）
      if (raw.length > 0 && typeof raw[0] === 'number') return [];
      return raw.filter(f => f && f.id && PLATFORMS[f.platform]);
    } catch { return []; }
  }

  updateFavBadge() {
    const nav = document.querySelector('.nav-item[data-page="favorites"]');
    if (!nav) return;
    const count = this.state.favorites.length;
    let badge = nav.querySelector('.fav-badge');
    if (count > 0) {
      if (!badge) { badge = document.createElement('span'); badge.className = 'fav-badge'; nav.appendChild(badge); }
      badge.textContent = count > 99 ? '99+' : String(count);
    } else if (badge) badge.remove();
  }

  async openPlatformApp(product) {
    try { await nativeBridge.openPlatformApp(product); } catch { window.open(product.url, '_blank'); }
  }

  async searchOnPlatform(platform, keyword) {
    try { await nativeBridge.searchOnPlatform(platform, keyword); } catch {}
  }

  renderRanking() {
    const container = document.getElementById('rankingList');
    if (!container) return;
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
      lang: this.getStorage('lang', 'zh'), theme: this.getStorage('theme', 'cinnabar'), fontSize: this.getStorage('fontSize', 'md'),
      favorites: [], searchHistory: [], defaultPlatforms: ['taobao', 'jd', 'pdd', 'tmall', '1688', 'douyin', 'xiaohongshu', 'kuaishou', 'weipinhui'],
      defaultSort: 'comprehensive', priceMin: 0, priceMax: 0,
      notifyPriceDrop: true, notifyNewArrival: false, notifyPromotion: true,
      incognitoMode: false, dataStatistics: true, imageQuality: 'standard', autoRefresh: 'off', soundEffect: false
    };
    this.applySettings();
    this.showToast(I18N[this.state.lang].cache_cleared);
  }

  exportFavorites() {
    const blob = new Blob([JSON.stringify(this.state.favorites, null, 2)], { type: 'application/json' });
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
      this.updateFavBadge();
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