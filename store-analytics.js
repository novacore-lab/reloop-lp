(() => {
  const settings = document.getElementById('store-analytics');
  if (!settings) return;

  const measurementId = 'G-H6J6L5E0SV';
  const trialUrl = 'https://katteni-app.com/partner/guide/code?code=QNTEJW7R33';
  const trialPlacements = new Set([
    'trial-referral', 'trial-quick-start', 'trial-handover-start', 'trial-channels-start', 'sns-trial-after-calculator', 'sns-trial-after-example', 'sns-trial-final',
    'holiday-result-trial', 'holiday-guide-trial', 'map-video-trial-start',
    'retention-target-trial', 'retention-customer-value-trial', 'retention-trial-before', 'retention-trial-after',
    'reloop-video-trial', 'diagnosis-result-trial', 'store-cost-trial',
  ]);
  const internalRoutes = new Map([
    ['/reloop-lp/sns-cost.html', new Map([['repeat-visit', 'repeat-visit'], ['trial-first-post', 'trial-first-post']])],
    ['/reloop-lp/holiday-hours.html', new Map(
      ['holiday-reloop', 'holiday-store-cost', 'holiday-sns-cost'].map(source => [source, source]),
    )],
    ['/reloop-lp/katteni-trial.html', new Map([
      ['reloop-video', 'reloop-video'],
      ['trial-handover', 'trial-handover'],
      ['trial-channels', 'trial-channels'],
      ...['restaurant-diagnosis', 'diagnosis-uptenpo-x', 'diagnosis-uptenpo-threads',
        'diagnosis-note-reservation', 'diagnosis-note-staffing', 'diagnosis-note-opening']
        .map(source => [source, 'restaurant-diagnosis']),
    ])],
  ]);
  const costLineUrl = 'https://line.me/R/oaMessage/%40701coecn/';
  const costLineQrUrl = 'https://line.me/R/ti/p/%40701coecn';
  const lineEvents = new Map([
    ['sns-trial-line-consultation', 'katteni_consult_line_open'],
    ['sns-calculator-line-consultation', 'katteni_calculator_line_open'],
    ['sns-trial-payment-line', 'katteni_first_payment_line_open'],
    ['sns-line-consultation', 'store_sns_line_open'],
    ['recruit-line-consult', 'store_recruit_line_open'],
    ['line-menu-language-consult', 'store_menu_language_line_open'],
    ['line-reservation-consult', 'store_reservation_line_open'],
    ['line-payment-consult', 'store_payment_cost_line_open'],
    ['line-settlement-consult', 'store_settlement_line_open'],
    ['line-order-consult', 'store_order_line_open'],
  ]);
  const bookingUrl = 'https://timerex.net/s/consultant.shuu.0907_97f8/c441f2d4';
  const bookingEvents = new Map([
    ['RE:LOOPの相談（公式LINE）', 'reloop_booking_open'],
    ['カッテニの相談（SNS投稿+動画）', 'katteni_booking_open'],
  ]);
  const choiceKey = 'uptenpo-store-analytics-v1';
  const socialVisitKey = 'uptenpo-store-social-visit-v1';
  const socialVisitDuration = 30 * 60 * 1000;
  const disableKey = 'ga-disable-' + measurementId;
  const status = document.getElementById('store-analytics-status');
  const page = new URL(location.pathname, location.origin);
  const campaign = new URLSearchParams(location.search);
  const knownSourceLinks = new Map([
    ['uptenpo-x', ['x', 'restaurant_diagnosis']],
    ['uptenpo-threads', ['threads', 'restaurant_diagnosis']],
    ['diagnosis-uptenpo-x', ['x', 'restaurant_diagnosis']],
    ['diagnosis-uptenpo-threads', ['threads', 'restaurant_diagnosis']],
    ['threads-pickup', ['threads', 'pickup_cost']],
    ['x-pickup', ['x', 'pickup_cost']],
    ['threads-reservation', ['threads', 'reservation_migration']],
    ['x-reservation', ['x', 'reservation_migration']],
    ['note-reservation', ['note', 'note_reservation']],
    ['note-staffing', ['note', 'note_staffing']],
    ['note-opening', ['note', 'note_opening']],
    ['diagnosis-note-reservation', ['note', 'note_reservation']],
    ['diagnosis-note-staffing', ['note', 'note_staffing']],
    ['diagnosis-note-opening', ['note', 'note_opening']],
  ]);
  const orderTimeCampaign = 'uptenpo_order_time_20261205';
  const repeatValueCampaign = 'uptenpo_repeat_value_20261213';
  const repeatValuePage = '/restaurant-diagnosis/fan-simulator.html';
  const plannedCampaigns = new Map([
    [orderTimeCampaign, { path: '/reloop-lp/store-cost.html', source: 'x', content: 'pickup_cost' }],
    [repeatValueCampaign, { path: repeatValuePage, source: 'threads', content: 'retention_customer_value' }],
    ['uptenpo_electricity_daily_20261220', { path: '/reloop-lp/store-cost.html', source: 'threads', content: 'electricity_daily_usage' }],
  ]);
  const selectedRoutes = campaign.getAll('from');
  const campaignFields = ['utm_source', 'utm_medium', 'utm_campaign'];
  const isSocialSource = source => source === 'x' || source === 'threads';
  const isStorePage = url => url.origin === page.origin && /^\/(?:reloop-lp|restaurant-diagnosis)\//.test(url.pathname);
  const hasPaidClickId = params => ['gclid', 'dclid', 'gbraid', 'wbraid'].some(name => params.has(name));
  const hasEntryMarker = params => campaignFields.some(key => params.has(key)) ||
    params.getAll('from').length > 1 || knownSourceLinks.has(params.get('from'));

  function visitFromUrl(params, pathname) {
    if (hasPaidClickId(params) || [...campaignFields, 'from'].some(key => params.getAll(key).length > 1)) return;
    const route = params.get('from');
    const explicitSource = params.get('utm_source');
    const medium = params.get('utm_medium') ?? '';
    const campaignName = params.get('utm_campaign');
    const planned = plannedCampaigns.get(campaignName);
    if (planned?.path === pathname && route === null && explicitSource === planned.source && medium === 'organic_social') {
      return { source: planned.source, medium, content: planned.content, campaign: campaignName };
    }
    const knownLink = knownSourceLinks.get(route);
    const source = explicitSource ?? knownLink?.[0];
    const content = knownLink?.[0] === source ? knownLink?.[1] : undefined;
    if (isSocialSource(source) && (!medium || medium === 'social' || medium === 'organic_social')) {
      return { source, medium: 'organic_social', content };
    }
    if (source === 'note' && (!medium || medium === 'referral')) return { source, medium: 'referral', content };
  }

  const entryReferrers = new Map([
    ['t.co', 'x'], ['x.com', 'x'], ['www.x.com', 'x'], ['twitter.com', 'x'],
    ['threads.com', 'threads'], ['www.threads.com', 'threads'], ['l.threads.com', 'threads'],
    ['threads.net', 'threads'], ['www.threads.net', 'threads'], ['l.threads.net', 'threads'],
    ['note.com', 'note'], ['www.note.com', 'note'],
  ]);
  const referrerHosts = new Set([
    ...entryReferrers.keys(),
    'www.google.com', 'www.google.co.jp', 'www.bing.com'
  ]);
  let referrer = '';
  let referringPlatform;
  let referringStore;
  if (document.referrer) {
    try {
      const source = new URL(document.referrer);
      if (isStorePage(source)) referringStore = source;
      if (referrerHosts.has(source.hostname) || source.origin === page.origin) referrer = source.origin + '/';
      if (source.protocol === 'https:') referringPlatform = entryReferrers.get(source.hostname);
    } catch {
      // Referrer data can be absent or unavailable in an in-app browser.
    }
  }
  const referringStorePath = referringStore?.pathname;
  const explicitEntry = hasEntryMarker(campaign) || hasPaidClickId(campaign);
  const entry = visitFromUrl(campaign, page.pathname) ??
    (!explicitEntry && referringPlatform ? { source: referringPlatform, medium: 'referral' } : undefined);
  let pageData;
  const denied = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };
  let allowed = false;
  let configured = false;
  let viewed = false;
  const recordedActions = new Set();
  const orderLine = entry?.campaign === orderTimeCampaign ? document.getElementById('line-order-consult') : null;
  const orderLineNotice = orderLine && document.getElementById('order-line-source-note');
  const originalOrderLine = orderLine?.href;

  function tag() {
    (window.dataLayer ??= []).push(arguments);
  }

  function entryAttribution() {
    const previousParams = referringStore?.searchParams;
    const previousEntry = previousParams && visitFromUrl(previousParams, referringStorePath);
    const canInherit = previousParams && isStorePage(page) && !explicitEntry && !hasPaidClickId(previousParams) &&
      (!hasEntryMarker(previousParams) || previousEntry);
    const source = entry ?? (canInherit ? previousEntry : undefined);
    try {
      if (canInherit) {
        const saved = JSON.parse(sessionStorage.getItem(socialVisitKey));
        const matchesPreviousEntry = !previousEntry || ['source', 'medium', 'content', 'campaign'].every(key => saved?.[key] === previousEntry[key]);
        if (saved && saved.expires > Date.now() &&
            (isSocialSource(saved.source) && (saved.medium === 'organic_social' || saved.medium === 'referral') ||
             saved.source === 'note' && saved.medium === 'referral') && matchesPreviousEntry) return saved;
      }
      if (source && isStorePage(page)) {
        sessionStorage.setItem(socialVisitKey, JSON.stringify({ ...source, expires: Date.now() + socialVisitDuration }));
      } else if (!canInherit) {
        sessionStorage.removeItem(socialVisitKey);
      }
    } catch {
      // Use the source available on the current page when session storage is unavailable.
    }
    return source;
  }

  function collectPageData() {
    const locationForAnalytics = new URL(page);
    const route = selectedRoutes.length === 1 && internalRoutes.get(page.pathname)?.get(selectedRoutes[0]);
    const firstPostSource = referringStorePath === '/reloop-lp/katteni-trial.html';
    if (route && (route !== 'trial-first-post' || firstPostSource)) locationForAnalytics.searchParams.set('from', route);
    const source = entryAttribution();
    if (source) {
      locationForAnalytics.searchParams.set('utm_source', source.source);
      locationForAnalytics.searchParams.set('utm_medium', source.medium);
      const planned = plannedCampaigns.get(source.campaign);
      const campaignMatches = planned?.source === source.source && planned?.content === source.content;
      if (source.medium === 'organic_social') {
        locationForAnalytics.searchParams.set('utm_campaign', campaignMatches ? source.campaign : 'store_tools');
      }
      if (campaignMatches || [...knownSourceLinks.values()].some(([platform, content]) => platform === source.source && content === source.content)) {
        locationForAnalytics.searchParams.set('utm_content', source.content);
      }
    }
    return { page_location: locationForAnalytics.href, page_referrer: referrer, page_title: document.title };
  }

  function applyChoice(value) {
    allowed = value === 'yes';
    window[disableKey] = !allowed;
    status.textContent = allowed ? '計測を許可しています。' : '計測は停止中です。';
    if (originalOrderLine?.startsWith(costLineUrl + '?') && orderLineNotice) {
      const destination = new URL(originalOrderLine);
      destination.search = encodeURIComponent('Xの投稿からテイクアウトの注文受付の試算を見ました。\n今の受付方法を見直したいです。\n今の受付方法：\n月の注文件数（任意）：');
      orderLine.href = allowed ? destination.href : originalOrderLine;
      orderLineNotice.hidden = !allowed;
    }
    if (!allowed) {
      try { sessionStorage.removeItem(socialVisitKey); } catch {
        // No saved attribution can be used when storage is unavailable.
      }
      if (configured) tag('consent', 'update', denied);
      return;
    }
    pageData = collectPageData();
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
  function recordAction(name, fields = {}) {
    tag('event', name, { ...pageData, ...fields, send_to: measurementId });
  }
  for (const link of document.querySelectorAll(`a[rel~="sponsored"][href="${trialUrl}"]`)) {
    link.addEventListener('click', () => {
      if (!allowed) return;
      recordAction('katteni_trial_click', trialPlacements.has(link.id) ? { link_id: link.id } : {});
      if (page.pathname === '/restaurant-diagnosis/fan-simulator.html' && link.id === 'retention-target-trial') {
        recordAction('katteni_repeat_target_trial_click');
      }
    });
  }
  for (const link of document.querySelectorAll(`a[href^="${costLineUrl}?"]`)) {
    const eventName = lineEvents.get(link.id) ?? (link.hasAttribute('data-store-cost-line') ? 'store_cost_line_open' : undefined);
    if (!eventName) continue;
    link.addEventListener('click', () => {
      if (!allowed) return;
      recordAction(eventName);
      if (link.id === 'line-electricity-consult') recordAction('store_electricity_line_open');
    });
  }
  for (const link of document.querySelectorAll(`a[data-store-line-qr][href="${costLineQrUrl}"]`)) {
    link.addEventListener('click', () => {
      if (!allowed) return;
      recordAction('store_line_qr_open', { link_id: link.dataset.storeLineQr });
      if (link.hasAttribute('data-store-line-consult')) {
        recordAction(lineEvents.get(link.dataset.storeLineConsult) ?? 'store_cost_line_open');
      }
      if (link.id === 'line-electricity-account') {
        recordAction('store_cost_line_open');
        recordAction('store_electricity_line_open');
      }
    });
  }
  for (const [attribute, eventName] of [
    ['data-motion-reservation-guide', 'reservation_site_guide_open'],
    ['data-motion-wordpress-guide', 'reservation_wordpress_guide_open'],
    ['data-motion-wordpress-material', 'reservation_wordpress_material_open'],
    ['data-katteni-web-plan', 'katteni_web_plan_open'],
  ]) {
    for (const link of document.querySelectorAll(`a[${attribute}]`)) {
      link.addEventListener('click', () => {
        if (allowed) recordAction(eventName);
      });
    }
  }
  for (const link of document.querySelectorAll('a[data-store-customer-value]')) {
    link.addEventListener('click', () => {
      const eventName = 'retention_customer_value_open';
      if (!allowed || recordedActions.has(eventName)) return;
      recordAction(eventName);
      recordedActions.add(eventName);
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
    ['data-track-promotion-estimate', 'promotion-estimate-ready', 'promotion_estimate_complete'],
    ['data-track-recruit-estimate', 'recruit-estimate-ready', 'store_recruit_estimate_complete'],
    ['data-track-payment-cost', 'payment-cost-estimate-ready', 'store_payment_cost_estimate_complete'],
    ['data-track-payment-settlement', 'payment-settlement-ready', 'store_payment_settlement_complete'],
    ['data-track-order-estimate', 'store-order-estimate-ready', 'store_order_estimate_complete'],
    ['data-track-electricity-estimate', 'electricity-estimate-ready', 'store_electricity_estimate_complete'],
    ['data-track-sns-estimate', 'store-sns-estimate-ready', 'store_sns_estimate_complete'],
  ]) {
    if (!settings.hasAttribute(attribute)) continue;
    document.addEventListener(signal, event => {
      if (!allowed || recordedActions.has(eventName)) return;
      const linkId = event.detail?.linkId;
      recordAction(eventName, signal === 'katteni-trial-link-copied' && trialPlacements.has(linkId) ? { link_id: linkId } : {});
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
