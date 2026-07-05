import sqlite3
import json
from datetime import datetime, timedelta
from typing import Dict, List, Optional

DB_PATH = 'bijia.db'

class Database:
    _instance = None

    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self, db_path: str = DB_PATH):
        if not hasattr(self, '_initialized'):
            self.db_path = db_path
            self.conn = None
            self._initialized = True

    def connect(self):
        if self.conn is None:
            self.conn = sqlite3.connect(self.db_path, check_same_thread=False)
            self.conn.row_factory = sqlite3.Row
            self.conn.execute('PRAGMA encoding = "UTF-8"')
            self.conn.execute('PRAGMA journal_mode = WAL')
            self.conn.execute('PRAGMA foreign_keys = ON')
        return self.conn

    def close(self):
        pass  # 连接由单例管理，不需要每次关闭
    
    def init_tables(self):
        conn = self.connect()
        cursor = conn.cursor()
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                phone TEXT NOT NULL UNIQUE,
                password TEXT,
                nickname TEXT,
                avatar TEXT,
                email TEXT,
                status INTEGER DEFAULT 1,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS verification_codes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                phone TEXT NOT NULL,
                code TEXT NOT NULL,
                type TEXT NOT NULL,
                expire_at TEXT NOT NULL,
                used INTEGER DEFAULT 0,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                desc TEXT,
                price REAL NOT NULL,
                sales INTEGER DEFAULT 0,
                platform TEXT NOT NULL,
                url TEXT,
                image TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS favorites (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                product_id INTEGER NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(user_id, product_id)
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS search_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                keyword TEXT NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS notifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                type TEXT NOT NULL,
                title TEXT NOT NULL,
                content TEXT,
                read INTEGER DEFAULT 0,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS feedback (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                type TEXT NOT NULL,
                content TEXT NOT NULL,
                user_id TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS ratings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                stars INTEGER NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS features (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                desc TEXT,
                votes INTEGER DEFAULT 0
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS votes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                feature_id TEXT NOT NULL,
                UNIQUE(user_id, feature_id)
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS price_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_id INTEGER NOT NULL,
                price REAL NOT NULL,
                recorded_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (product_id) REFERENCES products (id)
            )
        ''')
        
        features = [
            ('price_history', '价格历史追踪', '查看商品价格变化趋势'),
            ('coupon_alert', '优惠券提醒', '自动提醒可用优惠券'),
            ('share_price', '价格分享', '一键分享比价结果'),
            ('price_comparison', '多商品对比', '同时对比多款商品')
        ]
        for f in features:
            cursor.execute('INSERT OR IGNORE INTO features (id, name, desc) VALUES (?, ?, ?)', f)
        
        conn.commit()
        self.close()
    
    def search_products(self, keyword: str = '', platforms: List[str] = [], 
                       price_min: float = 0, price_max: float = 0, 
                       sort: str = 'comprehensive', limit: int = 50) -> List[Dict]:
        conn = self.connect()
        cursor = conn.cursor()
        
        query = 'SELECT * FROM products WHERE 1=1'
        args = []
        
        if keyword:
            query += ' AND (title LIKE ? OR desc LIKE ?)'
            args.extend([f'%{keyword}%', f'%{keyword}%'])
        
        if platforms:
            placeholders = ','.join('?' * len(platforms))
            query += f' AND platform IN ({placeholders})'
            args.extend(platforms)
        
        if price_min > 0:
            query += ' AND price >= ?'
            args.append(price_min)
        
        if price_max > 0:
            query += ' AND price <= ?'
            args.append(price_max)
        
        sort_map = {
            'price_asc': 'price ASC',
            'price_desc': 'price DESC',
            'sales': 'sales DESC',
            'comprehensive': 'updated_at DESC'
        }
        query += f' ORDER BY {sort_map.get(sort, "updated_at DESC")} LIMIT ?'
        args.append(limit)
        
        cursor.execute(query, args)
        results = [dict(row) for row in cursor.fetchall()]
        self.close()
        return results
    
    def get_product(self, product_id: int) -> Optional[Dict]:
        conn = self.connect()
        cursor = conn.cursor()
        
        cursor.execute('SELECT * FROM products WHERE id = ?', (product_id,))
        row = cursor.fetchone()
        self.close()
        
        return dict(row) if row else None
    
    def get_favorites(self, user_id: str = 'default') -> List[Dict]:
        conn = self.connect()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT p.* FROM favorites f 
            JOIN products p ON f.product_id = p.id 
            WHERE f.user_id = ?
            ORDER BY f.created_at DESC
        ''', (user_id,))
        results = [dict(row) for row in cursor.fetchall()]
        self.close()
        return results
    
    def toggle_favorite(self, user_id: str, product_id: int, action: str = 'add') -> bool:
        conn = self.connect()
        
        try:
            if action == 'add':
                conn.execute('INSERT OR IGNORE INTO favorites (user_id, product_id, created_at) VALUES (?, ?, ?)',
                            (user_id, product_id, datetime.now().isoformat()))
            else:
                conn.execute('DELETE FROM favorites WHERE user_id = ? AND product_id = ?', (user_id, product_id))
            
            conn.commit()
            return True
        except Exception:
            conn.rollback()
            return False
        finally:
            self.close()
    
    def get_search_history(self, user_id: str = 'default', limit: int = 10) -> List[Dict]:
        conn = self.connect()
        cursor = conn.cursor()

        cursor.execute('''
            SELECT keyword, COUNT(*) as count, MAX(updated_at) as updated_at
            FROM search_history
            WHERE user_id = ?
            GROUP BY keyword
            ORDER BY updated_at DESC
            LIMIT ?
        ''', (user_id, limit))
        results = [dict(row) for row in cursor.fetchall()]
        self.close()
        return results
    
    def add_search_history(self, user_id: str, keyword: str):
        conn = self.connect()
        
        try:
            conn.execute('DELETE FROM search_history WHERE user_id = ? AND keyword = ?', (user_id, keyword))
            conn.execute('INSERT INTO search_history (user_id, keyword, created_at, updated_at) VALUES (?, ?, ?, ?)',
                        (user_id, keyword, datetime.now().isoformat(), datetime.now().isoformat()))
            
            cursor = conn.cursor()
            cursor.execute('SELECT COUNT(*) FROM search_history WHERE user_id = ?', (user_id,))
            count = cursor.fetchone()[0]
            
            if count > 20:
                cursor.execute('''
                    DELETE FROM search_history 
                    WHERE user_id = ? 
                    ORDER BY created_at ASC 
                    LIMIT ?
                ''', (user_id, count - 20))
            
            conn.commit()
        except Exception:
            conn.rollback()
        finally:
            self.close()
    
    def get_ranking(self, limit: int = 10) -> List[Dict]:
        conn = self.connect()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT title, SUM(sales) as total_sales 
            FROM products 
            GROUP BY title 
            ORDER BY total_sales DESC 
            LIMIT ?
        ''', (limit,))
        results = [dict(row) for row in cursor.fetchall()]
        self.close()
        return results
    
    def get_notifications(self, user_id: str = 'default', limit: int = 20) -> List[Dict]:
        conn = self.connect()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT * FROM notifications 
            WHERE user_id = ? 
            ORDER BY created_at DESC 
            LIMIT ?
        ''', (user_id, limit))
        results = [dict(row) for row in cursor.fetchall()]
        self.close()
        return results
    
    def mark_notification_read(self, notification_id: int, user_id: str) -> bool:
        conn = self.connect()
        
        try:
            conn.execute('UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?', 
                        (notification_id, user_id))
            conn.commit()
            return True
        except Exception:
            conn.rollback()
            return False
        finally:
            self.close()
    
    def add_feedback(self, feedback_type: str, content: str, user_id: str = 'default') -> bool:
        conn = self.connect()
        
        try:
            conn.execute('INSERT INTO feedback (type, content, user_id, created_at) VALUES (?, ?, ?, ?)',
                        (feedback_type, content, user_id, datetime.now().isoformat()))
            conn.commit()
            return True
        except Exception:
            conn.rollback()
            return False
        finally:
            self.close()
    
    def add_rating(self, user_id: str, stars: int) -> bool:
        conn = self.connect()
        
        try:
            conn.execute('DELETE FROM ratings WHERE user_id = ?', (user_id,))
            conn.execute('INSERT INTO ratings (user_id, stars, created_at) VALUES (?, ?, ?)',
                        (user_id, stars, datetime.now().isoformat()))
            conn.commit()
            return True
        except Exception:
            conn.rollback()
            return False
        finally:
            self.close()
    
    def vote_feature(self, user_id: str, feature_id: str) -> bool:
        conn = self.connect()
        
        try:
            conn.execute('INSERT OR IGNORE INTO votes (user_id, feature_id) VALUES (?, ?)',
                        (user_id, feature_id))
            
            conn.execute('UPDATE features SET votes = votes + 1 WHERE id = ?', (feature_id,))
            conn.commit()
            return True
        except Exception:
            conn.rollback()
            return False
        finally:
            self.close()
    
    def get_features(self) -> List[Dict]:
        conn = self.connect()
        cursor = conn.cursor()
        
        cursor.execute('SELECT * FROM features ORDER BY votes DESC')
        results = [dict(row) for row in cursor.fetchall()]
        self.close()
        return results
    
    def add_product(self, product: Dict) -> int:
        conn = self.connect()

        try:
            cursor = conn.cursor()
            url = product.get('url', '')
            if url:
                cursor.execute('SELECT id FROM products WHERE url = ?', (url,))
                existing = cursor.fetchone()
                if existing:
                    cursor.execute('''
                        UPDATE products SET title=?, desc=?, price=?, sales=?, platform=?, image=?, updated_at=?
                        WHERE id=?
                    ''', (
                        product.get('title', ''),
                        product.get('desc', ''),
                        product.get('price', 0),
                        product.get('sales', 0),
                        product.get('platform', ''),
                        product.get('image', ''),
                        datetime.now().isoformat(),
                        existing['id']
                    ))
                    conn.commit()
                    return existing['id']

            cursor.execute('''
                INSERT INTO products
                (title, desc, price, sales, platform, url, image, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                product.get('title', ''),
                product.get('desc', ''),
                product.get('price', 0),
                product.get('sales', 0),
                product.get('platform', ''),
                product.get('url', ''),
                product.get('image', ''),
                datetime.now().isoformat(),
                datetime.now().isoformat()
            ))
            conn.commit()
            return cursor.lastrowid
        except Exception:
            conn.rollback()
            return -1
        finally:
            self.close()
    
    def add_price_history(self, product_id: int, price: float):
        conn = self.connect()
        
        try:
            conn.execute('INSERT INTO price_history (product_id, price, recorded_at) VALUES (?, ?, ?)',
                        (product_id, price, datetime.now().isoformat()))
            conn.commit()
        except Exception:
            conn.rollback()
        finally:
            self.close()
    
    def get_price_history(self, product_id: int, limit: int = 30) -> List[Dict]:
        conn = self.connect()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT * FROM price_history 
            WHERE product_id = ? 
            ORDER BY recorded_at DESC 
            LIMIT ?
        ''', (product_id, limit))
        results = [dict(row) for row in cursor.fetchall()]
        self.close()
        return results
    
    def load_mock_data(self):
        conn = self.connect()
        cursor = conn.cursor()
        
        cursor.execute('SELECT COUNT(*) FROM products')
        count = cursor.fetchone()[0]
        if count > 0:
            conn.commit()
            self.close()
            return

        mock_products = [
            ('复古印花连衣裙女夏2024新款收腰显瘦气质长裙', '优质面料，精致印花，显瘦版型', 168, 12580, 'taobao', 'https://item.taobao.com/item.htm?id=6987654321', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20vintage%20floral%20dress%20summer%20fashion&image_size=portrait_4_3'),
            ('法式小众碎花连衣裙夏季温柔风初恋裙', '法式浪漫，优雅气质，甜美可人', 199, 8920, 'tmall', 'https://detail.tmall.com/item.htm?id=6987654322', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=french%20style%20floral%20dress%20romantic%20summer&image_size=portrait_4_3'),
            ('复古宫廷风连衣裙女夏装新款方领收腰长裙', '宫廷复古，高贵典雅，品质之选', 259, 5670, 'jd', 'https://item.jd.com/100000123456.html', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vintage%20royal%20style%20dress%20elegant%20summer&image_size=portrait_4_3'),
            ('雪纺碎花连衣裙夏季薄款宽松显瘦中长款', '轻盈雪纺，透气舒适，超值之选', 89, 25680, 'pdd', 'https://mobile.yangkeduo.com/goods2.html?goods_id=580820933', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chiffon%20floral%20dress%20lightweight%20summer&image_size=portrait_4_3'),
            ('改良旗袍连衣裙夏季新款复古中国风裙子', '改良旗袍，古韵今风，优雅大方', 218, 6340, 'xiaohongshu', 'https://www.xiaohongshu.com/item/6987654325', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20qipao%20dress%20chinese%20style%20elegant&image_size=portrait_4_3'),
            ('气质高腰阔腿裤女夏季薄款显瘦垂感直筒裤', '高腰显瘦，垂感十足，百搭时尚', 129, 18920, 'taobao', 'https://item.taobao.com/item.htm?id=6987654326', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20high%20waist%20wide%20leg%20pants%20summer&image_size=portrait_4_3'),
            ('小香风套装女夏2024新款气质名媛两件套', '小香风设计，名媛气质，精致优雅', 358, 4520, 'tmall', 'https://detail.tmall.com/item.htm?id=6987654327', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chanel%20style%20two%20piece%20set%20elegant%20summer&image_size=portrait_4_3'),
            ('纯棉T恤女夏季新款宽松韩版百搭上衣', '纯棉面料，舒适透气，简约百搭', 59, 32150, 'pdd', 'https://mobile.yangkeduo.com/goods2.html?goods_id=580820938', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cotton%20tshirt%20women%20casual%20summer%20fashion&image_size=portrait_4_3'),
            ('真丝衬衫女夏季新款气质通勤桑蚕丝上衣', '真丝面料，顺滑舒适，职场优雅', 428, 2890, 'jd', 'https://item.jd.com/100000123459.html', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=silk%20blouse%20elegant%20office%20wear%20summer&image_size=portrait_4_3'),
            ('韩版宽松牛仔外套女春秋新款百搭夹克', '韩版设计，百搭时尚，休闲随性', 179, 9870, 'douyin', 'https://v.douyin.com/iU8X7fY/', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=denim%20jacket%20women%20casual%20fashion&image_size=portrait_4_3'),
            ('高腰显瘦半身裙女夏季新款a字裙中长款', '高腰设计，显瘦显高，优雅大方', 99, 15680, '1688', 'https://detail.1688.com/offer/6987654331.html', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=high%20waist%20a%20line%20skirt%20elegant%20summer&image_size=portrait_4_3'),
            ('仙女网纱半身裙夏季新款高腰显瘦长裙', '网纱设计，仙气飘飘，梦幻甜美', 138, 7650, 'kuaishou', 'https://www.kuaishou.com/goods/detail/6987654332', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tulle%20skirt%20fairy%20style%20elegant%20summer&image_size=portrait_4_3'),
            ('轻奢真皮手提包女新款时尚百搭单肩包', '真皮材质，精致工艺，时尚百搭', 399, 3420, 'weipinhui', 'https://detail.vip.com/detail-1723155623.html', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=leather%20handbag%20luxury%20fashion%20elegant&image_size=portrait_4_3'),
            ('简约百搭链条包女夏季新款斜挎小方包', '简约设计，链条装饰，精致小巧', 159, 12340, 'taobao', 'https://item.taobao.com/item.htm?id=6987654334', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chain%20shoulder%20bag%20minimalist%20fashion&image_size=portrait_4_3'),
            ('复古珍珠项链女气质锁骨链简约百搭饰品', '珍珠设计，优雅气质，百搭饰品', 69, 18760, 'tmall', 'https://detail.tmall.com/item.htm?id=6987654335', ''),
            # ===== 扩展品类：电子/家居/美妆/食品 =====
            ('苹果iPhone 16 Pro Max 256GB 原色钛金属', 'A18 Pro芯片，4800万像素三摄，钛金属设计', 8999, 85600, 'jd', 'https://item.jd.com/100000123460.html', ''),
            ('华为MatePad Pro 13.2英寸平板电脑', 'OLED柔性屏，星闪连接，天生会画', 4299, 42300, 'tmall', 'https://detail.tmall.com/item.htm?id=6987654336', ''),
            ('联想小新Pro 16 2024轻薄本笔记本电脑', '锐龙7-8845H，2.5K高刷屏，轻薄长续航', 5299, 31200, 'jd', 'https://item.jd.com/100000123461.html', ''),
            ('索尼WH-1000XM5无线降噪耳机', '旗舰级降噪，30小时续航，佩戴舒适', 1999, 68700, 'taobao', 'https://item.taobao.com/item.htm?id=6987654337', ''),
            ('小米14 Ultra 徕卡光学旗舰手机', '骁龙8Gen3，徕卡光学Summilux镜头', 5999, 94500, 'pdd', 'https://mobile.yangkeduo.com/goods2.html?goods_id=580820939', ''),
            ('戴森V15 Detect无绳吸尘器', '激光探测技术，410AW强劲吸力，整机HEPA过滤', 4290, 27600, 'jd', 'https://item.jd.com/100000123462.html', ''),
            ('苏泊尔球釜电饭煲4L智能预约', '球釜内胆，IH电磁加热，24小时智能预约', 399, 158000, 'taobao', 'https://item.taobao.com/item.htm?id=6987654338', ''),
            ('兰蔻小黑瓶精华液100ml面部精华', '第二代小黑瓶，微生态科技，修护肌肤屏障', 1080, 234000, 'tmall', 'https://detail.tmall.com/item.htm?id=6987654339', ''),
            ('SK-II神仙水230ml护肤精华露', '90%以上PITERA精华，调节水油平衡', 1370, 189000, 'weipinhui', 'https://detail.vip.com/detail-1723155624.html', ''),
            ('三只松鼠坚果大礼包10袋装零食', '每日坚果混合装，新鲜烘焙，独立小包装', 69, 520000, 'pdd', 'https://mobile.yangkeduo.com/goods2.html?goods_id=580820940', ''),
            ('飞利浦电动牙刷HX9352钻石亮白', '声波震动技术，5种清洁模式，智能计时', 499, 97800, 'jd', 'https://item.jd.com/100000123463.html', ''),
            ('九阳破壁机L18-P510家用多功能豆浆机', '破壁免滤，冷热双用，12小时预约', 299, 213000, 'taobao', 'https://item.taobao.com/item.htm?id=6987654340', ''),
            ('Nike Air Force 1小白鞋百搭经典板鞋', '经典AF1，百搭白色，舒适耐穿', 799, 45600, 'douyin', 'https://v.douyin.com/iU8X7fZ/', ''),
            ('海蓝之谜修护精粹水150ml保湿补水', '奇迹活肤精萃，深层修护，焕亮肌肤', 880, 124000, 'xiaohongshu', 'https://www.xiaohongshu.com/item/6987654341', ''),
            ('苹果AirPods Pro 2无线主动降噪耳机', 'H2芯片，自适应降噪，USB-C充电', 1399, 34500, '1688', 'https://detail.1688.com/offer/6987654341.html', ''),
        ]
        
        for p in mock_products:
            cursor.execute('''
                INSERT OR IGNORE INTO products (title, desc, price, sales, platform, url, image, created_at, updated_at) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (*p, '2024-01-01', '2024-01-15'))
        
        conn.commit()
        self.close()
    
    def register_user(self, user_id: str, phone: str, password: str = None, nickname: str = None) -> bool:
        conn = self.connect()
        
        try:
            conn.execute('''
                INSERT INTO users (id, phone, password, nickname, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (user_id, phone, password, nickname, datetime.now().isoformat(), datetime.now().isoformat()))
            conn.commit()
            return True
        except sqlite3.IntegrityError:
            conn.rollback()
            return False
        except Exception:
            conn.rollback()
            return False
        finally:
            self.close()
    
    def get_user_by_phone(self, phone: str) -> Optional[Dict]:
        conn = self.connect()
        cursor = conn.cursor()
        
        cursor.execute('SELECT * FROM users WHERE phone = ?', (phone,))
        row = cursor.fetchone()
        self.close()
        
        return dict(row) if row else None
    
    def save_verification_code(self, phone: str, code: str, code_type: str = 'register') -> bool:
        conn = self.connect()
        
        try:
            expire_at = (datetime.now() + timedelta(minutes=5)).isoformat()
            conn.execute('''
                INSERT INTO verification_codes (phone, code, type, expire_at, created_at)
                VALUES (?, ?, ?, ?, ?)
            ''', (phone, code, code_type, expire_at, datetime.now().isoformat()))
            conn.commit()
            return True
        except Exception:
            conn.rollback()
            return False
        finally:
            self.close()
    
    def verify_code(self, phone: str, code: str, code_type: str = 'register') -> bool:
        conn = self.connect()
        
        try:
            cursor = conn.cursor()
            cursor.execute('''
                SELECT * FROM verification_codes 
                WHERE phone = ? AND code = ? AND type = ? AND used = 0 
                AND expire_at > ?
                ORDER BY created_at DESC LIMIT 1
            ''', (phone, code, code_type, datetime.now().isoformat()))
            
            row = cursor.fetchone()
            
            if row:
                conn.execute('UPDATE verification_codes SET used = 1 WHERE id = ?', (row['id'],))
                conn.commit()
                return True
            
            return False
        except Exception:
            conn.rollback()
            return False
        finally:
            self.close()