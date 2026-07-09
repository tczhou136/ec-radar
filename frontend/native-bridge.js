import { PLATFORMS, PLATFORM_SCHEMES, PLATFORM_SEARCH_URLS, ALLOWED_SCHEMES, ALLOWED_DOMAINS, ERROR_CODES, PLATFORM_TYPES, NATIVE_TEXTS } from './config-center/index.js';

class NativeBridge {
  constructor() {
    this.platform = this.detectPlatform();
    this.initialized = false;
    this.callbacks = {};
  }

  detectPlatform() {
    const userAgent = navigator.userAgent.toLowerCase();
    if (userAgent.includes('android')) return PLATFORM_TYPES.ANDROID;
    if (userAgent.includes('iphone') || userAgent.includes('ipad')) return PLATFORM_TYPES.IOS;
    if (userAgent.includes('harmony')) return PLATFORM_TYPES.HARMONY;
    return PLATFORM_TYPES.WEB;
  }

  init() {
    if (this.initialized) return;
    this.initialized = true;
    this.setupCapacitorBridge();
  }

  setupCapacitorBridge() {
    if (window.Capacitor) {
      this.capacitor = window.Capacitor;
    }
  }

  async openPlatformApp(product) {
    if (!product || !product.url) {
      throw new Error(NATIVE_TEXTS.invalidUrl);
    }

    const platformConfig = PLATFORMS[product.platform];
    if (!platformConfig) {
      window.open(product.url, '_blank');
      return;
    }

    const schemeUrl = this.convertUrl(product.url, product.platform);

    if (!this.isSafeScheme(schemeUrl)) {
      throw new Error(NATIVE_TEXTS.schemeNotAllowed);
    }

    try {
      if (this.capacitor && this.capacitor.Plugins && this.capacitor.Plugins.App) {
        await this.capacitor.Plugins.App.openUrl({ url: schemeUrl });
      } else {
        const link = document.createElement('a');
        link.href = schemeUrl;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

      const activated = await this._waitForAppActivation(1500);
      if (!activated) {
        window.open(product.url, '_blank');
      }
    } catch (error) {
      window.open(product.url, '_blank');
    }
  }

  async searchOnPlatform(platform, keyword) {
    const searchUrl = PLATFORM_SEARCH_URLS[platform];
    if (!searchUrl || !keyword) {
      throw new Error(NATIVE_TEXTS.invalidUrl);
    }

    let appUrl;
    if (platform === 'jd') {
      const params = { category: 'jump', des: 'search', keyword: keyword };
      appUrl = `${searchUrl.app}${encodeURIComponent(JSON.stringify(params))}`;
    } else {
      appUrl = `${searchUrl.app}${encodeURIComponent(keyword)}`;
    }

    if (!this.isSafeScheme(appUrl)) {
      throw new Error(NATIVE_TEXTS.schemeNotAllowed);
    }

    try {
      if (this.capacitor && this.capacitor.Plugins && this.capacitor.Plugins.App) {
        await this.capacitor.Plugins.App.openUrl({ url: appUrl });
      } else {
        const link = document.createElement('a');
        link.href = appUrl;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

      setTimeout(() => {
        window.open(`${searchUrl.web}${encodeURIComponent(keyword)}`, '_blank');
      }, 1500);
    } catch (error) {
      window.open(`${searchUrl.web}${encodeURIComponent(keyword)}`, '_blank');
    }
  }

  convertUrl(url, platform) {
    const scheme = PLATFORM_SCHEMES[platform];
    if (!scheme) return url;
    return scheme.convert(url);
  }

  isSafeScheme(url) {
    if (!url) return false;
    const scheme = url.split('://')[0] + '://';
    return ALLOWED_SCHEMES.includes(scheme) || url.startsWith('https://');
  }

  isSafeDomain(url) {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.toLowerCase();
      return ALLOWED_DOMAINS.some(domain => hostname.includes(domain));
    } catch {
      return false;
    }
  }
  }

  _waitForAppActivation(timeout = 1500) {
    return new Promise(resolve => {
      let resolved = false;
      const done = (activated) => {
        if (resolved) return;
        resolved = true;
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('blur', onBlur);
        window.removeEventListener('pagehide', onPageHide);
        resolve(activated);
      };
      const onVisibility = () => {
        if (document.hidden || document.visibilityState === 'hidden') done(true);
      };
      const onBlur = () => done(true);
      const onPageHide = () => done(true);
      document.addEventListener('visibilitychange', onVisibility);
      window.addEventListener('blur', onBlur);
      window.addEventListener('pagehide', onPageHide);
      setTimeout(() => done(false), timeout);
    });
  }

  async share(url, title, description) {
    if (!this.isSafeDomain(url)) {
      throw new Error(NATIVE_TEXTS.domainNotAllowed);
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: title || NATIVE_TEXTS.shareTitle,
          text: description || '',
          url: url
        });
        return { success: true, code: ERROR_CODES.SUCCESS };
      } catch (error) {
        return { success: false, error: error.message, code: ERROR_CODES.UNKNOWN_ERROR };
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
        return { success: true, method: 'clipboard', code: ERROR_CODES.SUCCESS };
      } catch (error) {
        return { success: false, error: error.message, code: ERROR_CODES.UNKNOWN_ERROR };
      }
    }
  }

  async getAppVersion() {
    if (this.capacitor && this.capacitor.Plugins && this.capacitor.Plugins.App) {
      try {
        const info = await this.capacitor.Plugins.App.getInfo();
        return { version: info.version, build: info.build, platform: this.platform };
      } catch {
        return { version: '3.0.0', platform: this.platform };
      }
    }
    return { version: '3.0.0', platform: this.platform };
  }

  async isAppInstalled(platform) {
    return { installed: true, platform };
  }

  async requestPermission(permission) {
    if (navigator.permissions) {
      try {
        const result = await navigator.permissions.query({ name: permission });
        return { state: result.state, code: ERROR_CODES.SUCCESS };
      } catch (error) {
        return { state: 'granted', code: ERROR_CODES.SUCCESS };
      }
    }
    return { state: 'granted', code: ERROR_CODES.SUCCESS };
  }

  async showNotification(title, body, options = {}) {
    if (this.capacitor && this.capacitor.Plugins && this.capacitor.Plugins.LocalNotifications) {
      try {
        await this.capacitor.Plugins.LocalNotifications.schedule({
          notifications: [{
            title: title,
            body: body,
            id: Date.now(),
            ...options
          }]
        });
        return { success: true, code: ERROR_CODES.SUCCESS };
      } catch (error) {
        return { success: false, error: error.message, code: ERROR_CODES.UNKNOWN_ERROR };
      }
    }
    return { success: false, error: 'Notifications not supported', code: ERROR_CODES.UNKNOWN_ERROR };
  }
}

const nativeBridge = new NativeBridge();

export { nativeBridge, NATIVE_TEXTS, ERROR_CODES };