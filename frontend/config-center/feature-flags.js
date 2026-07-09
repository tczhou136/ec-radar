export const FEATURE_FLAGS = {
  search: true, favorites: true, ranking: false  # 无 UI 容器，需添加 index.html 才可启用,
  settings: true, feedback: true, rating: true,
  featureVote: true, notification: true, incognitoMode: true,
  dataStatistics: true, imageCompression: true, lazyLoad: true,
  debounce: true, animation: true,
  priceAlert: false, sharePrice: false, priceHistory: false,
  couponAlert: false, autoRefresh: false, soundEffect: false
};
export const SECURITY_FLAGS = {
  allowHttp: false, allowMixedContent: false, enableCSP: true,
  enableXSSFilter: true, enableInputValidation: true,
  enableSchemeWhitelist: true, enableDomainWhitelist: true, enableRateLimit: true
};
export const ENV_CONFIG = {
  dev: { ...SECURITY_FLAGS, allowHttp: true, allowMixedContent: true, apiBase: 'http://localhost:8921/api', debug: true },
  test: { ...SECURITY_FLAGS, apiBase: 'https://test-api.guizhongbj.com/api', debug: true },
  prod: { ...SECURITY_FLAGS, apiBase: 'https://api.guizhongbj.com/api', debug: false }
};