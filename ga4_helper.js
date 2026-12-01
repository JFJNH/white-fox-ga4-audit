function parseQueryString(qs) {
  const params = {};
  if (!qs) return params;
  const clean = qs.startsWith('?') ? qs.slice(1) : qs;
  const searchParams = new URLSearchParams(clean);
  for (const [key, value] of searchParams.entries()) {
    params[key] = value;
  }
  return params;
}

function parseGA4Request(request) {
  const url = request.url();
  if (!url.includes('/g/collect')) {
    return [];
  }

  const urlObj = new URL(url);
  const baseParams = parseQueryString(urlObj.search);
  const postData = request.postData();

  const events = [];

  if (postData) {
    const lines = postData.split('\r\n').join('\n').split('\n').filter(l => l.trim().length > 0);
    for (const line of lines) {
      const lineParams = parseQueryString(line);
      const merged = { ...baseParams, ...lineParams };
      events.push(formatEvent(merged));
    }
  } else {
    events.push(formatEvent(baseParams));
  }

  return events;
}

function formatEvent(params) {
  const eventName = params.en || '(unknown_event)';
  const measurementId = params.tid || '(no_tid)';
  const uid = params.uid || null; // Standard GA4 User ID
  const upUserId = params['up.user_id'] || null;
  const upShopCustomerId = params['up.shop_customer_id'] || null;
  const epUserId = params['ep.user_id'] || null;

  const hasUserId = Boolean(uid || upUserId || upShopCustomerId || epUserId);

  return {
    eventName,
    measurementId,
    hasUserId,
    uid,
    upUserId,
    upShopCustomerId,
    epUserId,
    cid: params.cid,
    rawParams: params
  };
}

module.exports = {
  parseGA4Request
};
