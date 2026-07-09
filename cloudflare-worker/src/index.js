// 择物集 API — Cloudflare Worker
// 零成本方案: Cloudflare Workers 免费计划 + D1 数据库

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization,User-Agent',
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status, headers: { 'Content-Type': 'application/json', ...corsHeaders },
  });
}

async function handleRequest(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  // CORS
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });

  // Health check
  if (path === '/api/ping') return json({ code: 0, msg: 'ok', app: '择物集' });

  try {
    // ---- SEARCH ----
    if (path === '/api/search' && request.method === 'GET') {
      const keyword = url.searchParams.get('keyword') || '';
      const platform = url.searchParams.get('platform') || '';
      const sort = url.searchParams.get('sort') || 'comprehensive';
      const limit = Math.min(parseInt(url.searchParams.get('limit') || '50'), 100);
      let q = 'SELECT * FROM products WHERE 1=1';
      const b = [];
      if (keyword) { q += ' AND (title LIKE ? OR desc LIKE ?)'; b.push(`%${keyword}%`, `%${keyword}%`); }
      if (platform) { q += ' AND platform = ?'; b.push(platform); }
      const sortMap = { price_asc:'price ASC', price_desc:'price DESC', sales:'sales DESC', comprehensive:'updated_at DESC' };
      q += ` ORDER BY ${sortMap[sort] || 'updated_at DESC'} LIMIT ?`; b.push(limit);
      const { results } = await env.DB.prepare(q).bind(...b).all();
      return json({ code: 0, data: results, msg: 'ok' });
    }

    // ---- FAVORITES ----
    if (path === '/api/favorites') {
      if (request.method === 'GET') {
        const uid = url.searchParams.get('user_id') || 'default';
        const { results } = await env.DB.prepare(
          'SELECT p.* FROM favorites f JOIN products p ON f.product_id=p.id WHERE f.user_id=? ORDER BY f.created_at DESC'
        ).bind(uid).all();
        return json({ code: 0, data: results, msg: 'ok' });
      }
      if (request.method === 'POST') {
        const { user_id='default', product_id, action='add' } = await request.json();
        if (action === 'add') await env.DB.prepare('INSERT OR IGNORE INTO favorites(user_id,product_id,created_at) VALUES(?,?,datetime("now"))').bind(user_id,product_id).run();
        else await env.DB.prepare('DELETE FROM favorites WHERE user_id=? AND product_id=?').bind(user_id,product_id).run();
        return json({ code: 0, msg: 'ok' });
      }
    }

    // ---- USER ----
    if (path.startsWith('/api/user/')) {
      const sub = path.replace('/api/user/', '');
      if (sub === 'send_code' && request.method === 'POST') {
        return json({ code: 0, data: { code: '0000' }, msg: 'ok (mock)' });
      }
      if (sub === 'register' && request.method === 'POST') {
        const { phone, password, nickname, user_id } = await request.json();
        const uid = user_id || 'u_'+Date.now();
        try {
          await env.DB.prepare('INSERT INTO users(id,phone,password,nickname,created_at,updated_at) VALUES(?,?,?,?,datetime("now"),datetime("now"))')
            .bind(uid,phone,password||'',nickname||'').run();
          return json({ code: 0, data: { user_id: uid }, msg: 'ok' });
        } catch(e) { return json({ code: -1, msg: '手机号已注册' }); }
      }
      if (sub === 'login' && request.method === 'POST') {
        const { phone } = await request.json();
        const user = await env.DB.prepare('SELECT * FROM users WHERE phone=?').bind(phone).first();
        if (user) return json({ code: 0, data: user, msg: 'ok' });
        return json({ code: -1, msg: '用户未注册' });
      }
    }

    // ---- RANKING ----
    if (path === '/api/ranking') {
      const limit = Math.min(parseInt(url.searchParams.get('limit') || '10'), 50);
      const { results } = await env.DB.prepare('SELECT id,title,sales,platform,price FROM products ORDER BY sales DESC LIMIT ?').bind(limit).all();
      return json({ code: 0, data: results, msg: 'ok' });
    }

    // ---- PRODUCT ----
    if (path === '/api/product') {
      const id = parseInt(url.searchParams.get('id'));
      if (!id) return json({ code: -1, msg: 'Missing id' });
      const product = await env.DB.prepare('SELECT * FROM products WHERE id=?').bind(id).first();
      return product ? json({ code: 0, data: product, msg: 'ok' }) : json({ code: -1, msg: 'Not found' });
    }

    // ---- PRICE HISTORY ----
    if (path === '/api/price-history') {
      const pid = parseInt(url.searchParams.get('product_id'));
      if (!pid) return json({ code: -1, msg: 'Missing product_id' });
      const { results } = await env.DB.prepare('SELECT * FROM price_history WHERE product_id=? ORDER BY recorded_at DESC LIMIT 30').bind(pid).all();
      return json({ code: 0, data: results, msg: 'ok' });
    }

    // ---- SEARCH HISTORY ----
    if (path === '/api/search-history') {
      if (request.method === 'POST') {
        const { user_id='default', keyword } = await request.json();
        await env.DB.prepare('DELETE FROM search_history WHERE user_id=? AND keyword=?').bind(user_id,keyword).run();
        await env.DB.prepare('INSERT INTO search_history(user_id,keyword,created_at,updated_at) VALUES(?,?,datetime("now"),datetime("now"))').bind(user_id,keyword).run();
        const row = await env.DB.prepare('SELECT COUNT(*) as cnt FROM search_history WHERE user_id=?').bind(user_id).first();
        if (row && row.cnt > 20) {
          await env.DB.prepare('DELETE FROM search_history WHERE user_id=? AND id IN (SELECT id FROM search_history WHERE user_id=? ORDER BY created_at ASC LIMIT ?)').bind(user_id,user_id,row.cnt-20).run();
        }
        return json({ code: 0, msg: 'ok' });
      }
      const uid = url.searchParams.get('user_id') || 'default';
      const { results } = await env.DB.prepare('SELECT keyword,COUNT(*) as count,MAX(updated_at) as updated_at FROM search_history WHERE user_id=? GROUP BY keyword ORDER BY updated_at DESC LIMIT 10').bind(uid).all();
      return json({ code: 0, data: results, msg: 'ok' });
    }

    // ---- FEATURES ----
    if (path === '/api/features') {
      const { results } = await env.DB.prepare('SELECT * FROM features ORDER BY votes DESC').all();
      return json({ code: 0, data: results, msg: 'ok' });
    }
    if (path === '/api/features/vote' && request.method === 'POST') {
      const { user_id='default', feature_id } = await request.json();
      await env.DB.prepare('INSERT OR IGNORE INTO votes(user_id,feature_id) VALUES(?,?)').bind(user_id,feature_id).run();
      await env.DB.prepare('UPDATE features SET votes=votes+1 WHERE id=?').bind(feature_id).run();
      return json({ code: 0, msg: 'ok' });
    }

    // ---- FEEDBACK / RATING ----
    if (path === '/api/feedback' && request.method === 'POST') {
      const { type, content, user_id='default' } = await request.json();
      await env.DB.prepare('INSERT INTO feedback(type,content,user_id,created_at) VALUES(?,?,?,datetime("now"))').bind(type,content,user_id).run();
      return json({ code: 0, msg: 'ok' });
    }
    if (path === '/api/rating' && request.method === 'POST') {
      const { user_id='default', stars } = await request.json();
      await env.DB.prepare('DELETE FROM ratings WHERE user_id=?').bind(user_id).run();
      await env.DB.prepare('INSERT INTO ratings(user_id,stars,created_at) VALUES(?,?,datetime("now"))').bind(user_id,stars).run();
      return json({ code: 0, msg: 'ok' });
    }

    // 404
    return json({ code: -1, msg: 'Not found' }, 404);

  } catch(e) {
    console.error('Error:', e);
    return json({ code: -1, msg: 'Internal error: '+e.message }, 500);
  }
}

export default { fetch: handleRequest };
