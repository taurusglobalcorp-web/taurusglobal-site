export async function onRequestPost(context) {
  try {
    const contentType = context.request.headers.get('content-type') || '';
    let fields;

    if (contentType.includes('application/x-www-form-urlencoded') || contentType.includes('multipart/form-data')) {
      const form = await context.request.formData();
      fields = Object.fromEntries(form.entries());
    } else {
      fields = await context.request.json().catch(() => ({}));
    }

    const honeypot = String(fields.website || '').trim();
    if (honeypot) {
      return json({ ok: true, spam: true });
    }

    const email = String(fields.email || '').trim().toLowerCase();
    const lang = String(fields.lang || '').trim();
    const page = String(fields.page || '').trim();
    const source = String(fields.source || '').trim();
    const clientTs = String(fields.client_ts || fields.clientTs || '').trim();
    const userAgent = context.request.headers.get('user-agent') || String(fields.user_agent || '').trim();

    if (!isValidEmail(email)) {
      return respond(context.request, { ok: false, message: 'Invalid email address.' }, 400);
    }

    if (!context.env || !context.env.REGISTRY_DB) {
      return respond(context.request, { ok: false, message: 'Registry database binding is missing.' }, 500);
    }

    await context.env.REGISTRY_DB
      .prepare(`INSERT INTO launch_registry (email, lang, page, source, client_ts, user_agent) VALUES (?, ?, ?, ?, ?, ?)`)
      .bind(email, lang, page, source, clientTs, userAgent)
      .run();

    return respond(context.request, { ok: true }, 200, '/pages/registry-success.html');
  } catch (error) {
    return respond(context.request, { ok: false, message: 'Unable to store the registration right now.' }, 500);
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function wantsJson(request) {
  const accept = request.headers.get('accept') || '';
  const xrw = request.headers.get('x-requested-with') || '';
  return accept.includes('application/json') || xrw.toLowerCase() === 'xmlhttprequest';
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=UTF-8',
      'cache-control': 'no-store'
    }
  });
}

function respond(request, data, status = 200, redirectPath = '/') {
  if (wantsJson(request)) return json(data, status);
  return Response.redirect(new URL(redirectPath, request.url).toString(), 303);
}
