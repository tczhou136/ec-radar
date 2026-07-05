from .taobao import TaobaoScraper
from .tmall import TmallScraper
from .jd import JDScraper
from .pdd import PDDScraper
from .douyin import DouyinScraper
from .xiaohongshu import XiaohongshuScraper
from .kuaishou import KuaishouScraper
from .yiqi import YiQiScraper
from .weipinhui import WeipinhuiScraper

SCRAPERS = {
    'taobao': TaobaoScraper,
    'tmall': TmallScraper,
    'jd': JDScraper,
    'pdd': PDDScraper,
    'douyin': DouyinScraper,
    'xiaohongshu': XiaohongshuScraper,
    'kuaishou': KuaishouScraper,
    '1688': YiQiScraper,
    'weipinhui': WeipinhuiScraper
}

def get_scraper(platform: str):
    return SCRAPERS.get(platform)