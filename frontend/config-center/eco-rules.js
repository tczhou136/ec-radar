export const ALLOWED_SCHEMES = ['taobao://','tmall://','openApp.jdMobile://','pinduoduo://','snssdk1128://','xiaohongshu://','kwai://','vipshop://','https://','http://'];
export const ALLOWED_DOMAINS = ['taobao.com','tmall.com','jd.com','yangkeduo.com','douyin.com','xiaohongshu.com','kuaishou.com','vip.com','1688.com','guizhongbj.com'];
export const PLATFORM_SCHEMES = {
  taobao: { scheme: 'taobao://', convert: (url) => url.replace(/^https?:\/\//, 'taobao://') },
  jd: { scheme: 'openApp.jdMobile://', convert: (url) => { const d = url.replace(/^https?:\/\//, ''); return `openApp.jdMobile://virtual?params=${encodeURIComponent(JSON.stringify({category:'jump',des:'productDetail',url:d}))}`; } },
  pdd: { scheme: 'pinduoduo://', convert: (url) => url.replace(/^https?:\/\//, 'pinduoduo://') },
  tmall: { scheme: 'tmall://', convert: (url) => url.replace(/^https?:\/\//, 'tmall://') },
  '1688': { scheme: 'https://', convert: (url) => url },
  douyin: { scheme: 'snssdk1128://', convert: (url) => url.replace(/^https?:\/\//, 'snssdk1128://') },
  xiaohongshu: { scheme: 'xiaohongshu://', convert: (url) => url.replace(/^https?:\/\//, 'xiaohongshu://') },
  kuaishou: { scheme: 'kwai://', convert: (url) => url.replace(/^https?:\/\//, 'kwai://') },
  weipinhui: { scheme: 'vipshop://', convert: (url) => url.replace(/^https?:\/\//, 'vipshop://') }
};
export const PLATFORM_SEARCH_URLS = {
  taobao: { web: 'https://s.taobao.com/search?q=', app: 'taobao://s.taobao.com/search?q=' },
  jd: { web: 'https://search.jd.com/Search?keyword=', app: 'openApp.jdMobile://virtual?params=' },
  pdd: { web: 'https://mobile.yangkeduo.com/search_result.html?keyword=', app: 'pinduoduo://search_result.html?keyword=' },
  tmall: { web: 'https://list.tmall.com/search_product.htm?q=', app: 'tmall://list.tmall.com/search_product.htm?q=' },
  '1688': { web: 'https://s.1688.com/selloffer/offer_search.htm?keywords=', app: 'https://s.1688.com/selloffer/offer_search.htm?keywords=' },
  douyin: { web: 'https://search.douyin.com/search?keyword=', app: 'snssdk1128://search?keyword=' },
  xiaohongshu: { web: 'https://www.xiaohongshu.com/search_result?keyword=', app: 'xiaohongshu://search_result?keyword=' },
  kuaishou: { web: 'https://www.kuaishou.com/search/video?keyword=', app: 'kwai://search?keyword=' },
  weipinhui: { web: 'https://search.vip.com/search?keyword=', app: 'vipshop://search?keyword=' }
};
export const PLATFORMS = {
  taobao: { name: '淘宝', icon: 'assets/icons/taobao.svg', scheme: 'taobao://' },
  jd: { name: '京东', icon: 'assets/icons/jd.svg', scheme: 'openApp.jdMobile://' },
  pdd: { name: '拼多多', icon: 'assets/icons/pdd.svg', scheme: 'pinduoduo://' },
  tmall: { name: '天猫', icon: 'assets/icons/tmall.svg', scheme: 'tmall://' },
  '1688': { name: '1688', icon: 'assets/icons/1688.svg', scheme: 'https://' },
  douyin: { name: '抖音', icon: 'assets/icons/tiktok.svg', scheme: 'snssdk1128://' },
  xiaohongshu: { name: '小红书', icon: 'assets/icons/xiaohongshu.svg', scheme: 'xiaohongshu://' },
  kuaishou: { name: '快手', icon: 'assets/icons/kuaishou.svg', scheme: 'kwai://' },
  weipinhui: { name: '唯品会', icon: 'assets/icons/vipshop.svg', scheme: 'vipshop://' }
};
