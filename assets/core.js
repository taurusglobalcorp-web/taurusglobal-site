
(function(){
  const cfg = window.TAURUS_CONFIG || {};
  const translations = window.TAURUS_TRANSLATIONS || {};
  const rtlLangs = new Set(['ar']);
  function t(lang, key){
    const pack = translations[lang] || translations.en || {};
    return pack[key] ?? (translations.en ? translations.en[key] : key) ?? key;
  }
  function applyTranslations(lang){
    if(!translations[lang]) lang = 'en';
    const pack = translations[lang] || translations.en || {};
    document.documentElement.lang = lang;
    document.documentElement.dir = rtlLangs.has(lang) ? 'rtl' : 'ltr';
    document.body.classList.toggle('rtl', rtlLangs.has(lang));
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const mode = el.getAttribute('data-i18n-mode') || 'text';
      const value = pack[key] ?? (translations.en ? translations.en[key] : '') ?? '';
      if(mode === 'placeholder') el.setAttribute('placeholder', value);
      else el.textContent = value;
    });
    document.querySelectorAll('.language-select').forEach(sel => sel.value = lang);
    document.querySelectorAll('.marquee-line').forEach(el => {
      const m = (pack.marquee || (translations.en && translations.en.marquee) || '');
      el.textContent = m + ' — ' + m;
    });
    document.querySelectorAll('[data-registry-lang]').forEach(el => el.value = lang);
    document.querySelectorAll('[data-registry-page]').forEach(el => {
      el.value = location.pathname.split('/').pop() || 'index.html';
    });
    localStorage.setItem('taurusLanguage', lang);
  }
  function initLanguages(){
    const lang = localStorage.getItem('taurusLanguage') || 'en';
    applyTranslations(lang);
    document.querySelectorAll('.language-select').forEach(sel => sel.addEventListener('change', e => applyTranslations(e.target.value)));
  }
  function initDrawer(){
    const open = document.querySelector('[data-open-drawer]');
    const close = document.querySelector('[data-close-drawer]');
    const drawer = document.querySelector('.drawer');
    const overlay = document.querySelector('.drawer-overlay');
    if(!drawer || !overlay || !open || !close) return;
    const hide = () => { drawer.classList.remove('open'); overlay.classList.remove('open'); document.body.classList.remove('drawer-open'); };
    const show = () => { drawer.classList.add('open'); overlay.classList.add('open'); document.body.classList.add('drawer-open'); };
    open.addEventListener('click', show); close.addEventListener('click', hide); overlay.addEventListener('click', hide);
    document.querySelectorAll('.drawer a').forEach(a => a.addEventListener('click', hide));
    document.addEventListener('keydown', e => { if(e.key === 'Escape') hide(); });
  }
  function initReveal(){
    const items = Array.from(document.querySelectorAll('.fade-up'));
    if(!items.length || !('IntersectionObserver' in window)){ items.forEach(el => el.classList.add('in-view')); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => { if(entry.isIntersecting){ entry.target.classList.add('in-view'); io.unobserve(entry.target); } });
    }, {threshold:.12});
    items.forEach(el => io.observe(el));
  }
  function initRegistryForm(){
    const form = document.querySelector('[data-registry-form]');
    if(!form) return;
    const input = form.querySelector('input[type="email"]');
    const button = form.querySelector('button[type="submit"]');
    const status = document.querySelector('[data-form-status]');
    const pageField = form.querySelector('[data-registry-page]');
    const langField = form.querySelector('[data-registry-lang]');
    if(pageField) pageField.value = location.pathname.split('/').pop() || 'index.html';
    if(langField) langField.value = localStorage.getItem('taurusLanguage') || 'en';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = (input && input.value || '').trim();
      const lang = localStorage.getItem('taurusLanguage') || 'en';
      if(!email){ if(input) input.focus(); return; }
      const original = button.textContent;
      button.disabled = true;
      button.textContent = t(lang, 'formLoading');
      status.textContent = '';
      try{
        const formData = new FormData(form);
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' },
          body: new URLSearchParams(formData).toString()
        });
        if(!res.ok) throw new Error('cloudflare_registry_error');
        const data = await res.json().catch(() => ({ ok: false }));
        if(!data || !data.ok) throw new Error((data && data.message) || 'cloudflare_registry_error');
        status.textContent = t(lang,'formSuccess');
        form.reset();
        if(langField) langField.value = lang;
        if(pageField) pageField.value = location.pathname.split('/').pop() || 'index.html';
      }catch(err){
        status.textContent = t(lang,'formError');
      }finally{
        button.disabled = false;
        button.textContent = original;
      }
    });
  }
  window.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('loaded');
    initLanguages();
    initDrawer();
    initReveal();
    initRegistryForm();
  });
})();
