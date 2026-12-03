(() => {
  const settings = document.getElementById('store-analytics');
  if (!settings) return;

  const measurementId = 'G-H6J6L5E0SV';
  const trialUrl = 'https://katteni-app.com/partner/guide/code?code=QNTEJW7R33';
  const costLineUrl = 'https://line.me/R/oaMessage/%40701coecn/';
  const bookingUrl = 'https://timerex.net/s/consultant.shuu.0907_97f8/c441f2d4';
  const bookingEvents = new Map([
    ['RE:LOOPの相談（公式LINE）', 'reloop_booking_open'],
    ['カッテニの相談（SNS投稿+動画）', 'katteni_booking_open'],
  ]);
  const choiceKey = 'uptenpo-store-analytics-v1';
  const disableKey = 'ga-disable-' + measurementId;
  const status = document.getElementById('store-analytics-status');
  const page = new URL(location.pathname, location.origin);
  const campaign = new URLSearchParams(location.search);
  const previousSocialLinks = {
    'uptenpo-x': 'x',
    'uptenpo-threads': 'threads',
    'diagnosis-uptenpo-x': 'x',
    'diagnosis-uptenpo-threads': 'threads',
    'threads-pickup': 'threads',
    'threads-reservation': 'threads',
    'x-reservation': 'x'
  };
  const socialSource = campaign.get('utm_source') ?? previousSocialLinks[campaign.get('from')];
  const referrerHosts = new Set([
    't.co', 'x.com', 'www.x.com', 'twitter.com',
    'threads.com', 'www.threads.com', 'l.threads.com', 'threads.net', 'www.threads.net', 'l.threads.net',
    'note.com', 'www.google.com', 'www.google.co.jp', 'www.bing.com'
  ]);
  let referrer = '';
  if (document.referrer) {
    try {
      const source = new URL(document.referrer);
      if (referrerHosts.has(source.hostname) || source.origin === page.origin) referrer = source.origin + '/';
    } catch {
      // Referrer data can be absent or unavailable in an in-app browser.
    }
  }
  if (socialSource === 'x' || socialSource === 'threads') {
    page.searchParams.set('utm_source', socialSource);
    page.searchParams.set('utm_medium', 'organic_social');
    page.searchParams.set('utm_campaign', 'store_tools');
  }
  const pageData = { page_location: page.href, page_referrer: referrer, page_title: document.title };
  const denied = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };
  let allowed = false;
  let configured = false;
  let viewed = false;
  const recordedActions = new Set();

  function tag() {
    (window.dataLayer ??= []).push(arguments);
  }

  function applyChoice(value) {
    allowed = value === 'yes';
    window[disableKey] = !allowed;
    status.textContent = allowed ? '計測を許可しています。' : '計測は停止中です。';
    if (!allowed) {
      if (configured) tag('consent', 'update', denied);
      return;
    }
    if (!configured) {
      tag('consent', 'default', denied);
      tag('consent', 'update', { ...denied, analytics_storage: 'granted' });
      tag('js', new Date());
      tag('config', measurementId, {
        ...pageData, send_page_view: false, allow_google_signals: false,
        allow_ad_personalization_signals: false
      });
      const loader = document.createElement('script');
      loader.async = true;
      loader.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
      document.head.append(loader);
      configured = true;
    } else {
      tag('consent', 'update', { ...denied, analytics_storage: 'granted' });
    }
    if (!viewed) {
      tag('event', 'page_view', { ...pageData, send_to: measurementId });
      viewed = true;
    }
  }

  function saveChoice(value) {
    try {
      localStorage.setItem(choiceKey, value);
    } catch {
      // The choice still applies to this page when storage is unavailable.
    }
    applyChoice(value);
  }

  for (const button of settings.querySelectorAll('[data-analytics-choice]')) {
    button.addEventListener('click', () => saveChoice(button.dataset.analyticsChoice));
  }
  function recordAction(name) {
    tag('event', name, { ...pageData, send_to: measurementId });
  }
  for (const link of document.querySelectorAll(`a[rel~="sponsored"][href="${trialUrl}"]`)) {
    link.addEventListener('click', () => {
      if (allowed) recordAction('katteni_trial_click');
    });
  }
  for (const link of document.querySelectorAll(`a[data-store-cost-line][href^="${costLineUrl}?"]`)) {
    link.addEventListener('click', () => {
      if (allowed) recordAction('store_cost_line_open');
    });
  }
  if (settings.hasAttribute('data-track-booking')) {
    for (const link of document.querySelectorAll(`a[href^="${bookingUrl}?"]`)) {
      link.addEventListener('click', () => {
        if (!allowed) return;
        const destination = new URL(link.href, location.href);
        if (destination.origin + destination.pathname !== bookingUrl) return;
        const name = bookingEvents.get(destination.searchParams.get('pa1qouoklqink'));
        if (name) recordAction(name);
      });
    }
  }
  for (const [attribute, signal, eventName] of [
    ['data-track-trial-copy', 'katteni-trial-link-copied', 'katteni_trial_link_copy'],
    ['data-track-post-draft', 'katteni-post-draft-ready', 'katteni_post_draft_ready'],
  ]) {
    if (!settings.hasAttribute(attribute)) continue;
    document.addEventListener(signal, () => {
      if (!allowed || recordedActions.has(eventName)) return;
      recordAction(eventName);
      recordedActions.add(eventName);
    });
  }
  window.addEventListener('storage', event => {
    if (event.key === choiceKey || event.key === null) applyChoice(event.newValue);
  });
  try {
    applyChoice(localStorage.getItem(choiceKey));
  } catch {
    applyChoice(null);
  }
  settings.hidden = false;
})();
