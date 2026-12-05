(() => {
  const form = document.querySelector('#cost-calculator');
  const output = form.querySelector('#cost-result');
  const target = form.querySelector('#cost-break-even');
  const cashChange = form.querySelector('#cost-cash-change');
  const timeChange = form.querySelector('#cost-time-change');
  const monthlyCreations = form.querySelector('#creations-per-month');
  const monthlyRemakes = form.querySelector('#remakes-per-month');
  const monthlyPosts = form.querySelector('#posts-per-month');
  const monthlyStyles = form.querySelector('#styles-per-month');
  const minutesBefore = form.querySelector('#minutes-before');
  const minutesAfter = form.querySelector('#minutes-after');
  const hourlyCost = form.querySelector('#hourly-cost');
  const replacedCost = form.querySelector('#replaced-cost');
  const toolFee = form.querySelector('#tool-fee');
  const planStatus = form.querySelector('#plan-selection-status');
  const alternative = form.querySelector('#plan-alternative');
  const applyAlternative = form.querySelector('#apply-plan-alternative');
  const calculatorTrial = form.querySelector('#calculator-trial');
  const calculatorTrialPlan = form.querySelector('#calculator-trial-plan');
  const calculatorBilling = form.querySelector('#calculator-billing');
  const billingDifference = form.querySelector('#calculator-billing-difference');
  const billingTickets = form.querySelector('#calculator-billing-tickets');
  const calculatorMemo = form.querySelector('#calculator-memo');
  const memoText = form.querySelector('#calculator-memo-text');
  const memoCopy = form.querySelector('#calculator-memo-copy');
  const memoStatus = form.querySelector('#calculator-memo-status');
  const calculatorLine = form.querySelector('#sns-calculator-line-consultation');
  const costLine = document.querySelector('#sns-line-consultation');
  const ticketPrice = Number(form.dataset.ticketPrice);
  const styleTicketPrice = Number(form.dataset.styleTicketPrice ?? 0);
  const prepaidMonths = 11;
  const planButtons = [...document.querySelectorAll('[data-plan-fee]')];
  let selectedPlan = toolFee.value === toolFee.defaultValue
    ? planButtons.find(button => button.dataset.defaultPlan === 'true')?.dataset
    : undefined;
  const format = new Intl.NumberFormat('ja-JP');
  const formatTime = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 1 });
  let alternativePlan;
  let memoCopyPending = false;

  function updateCalculatorConsultation(planName) {
    if (!calculatorLine || !costLine) return;
    const url = new URL(costLine.href);
    if (planName) {
      const message = decodeURIComponent(url.search.slice(1));
      url.search = encodeURIComponent(`${message}\n試算したプラン：${planName}（Web月払い）`);
    }
    calculatorLine.href = url.href;
  }

  function postLimitNotice() {
    if (!selectedPlan || !(monthlyPosts.valueAsNumber > Number(selectedPlan.planPostLimit))) return '';
    const { planName, planPostLimit } = selectedPlan;
    return `入力した投稿回数は${planName}プランの月${format.format(Number(planPostLimit))}回を超えています。投稿回数かプランを見直してください。`;
  }

  function planCost(plan) {
    const creations = monthlyCreations.valueAsNumber + monthlyRemakes.valueAsNumber;
    const tickets = Math.max(0, creations - Number(plan.planCapacity));
    const styleTickets = Math.max(0, Number(monthlyStyles?.value ?? 0) - Number(plan.planStyleCapacity ?? 0));
    const monthlyBase = Number(plan.planFee);
    const ticketCost = tickets * ticketPrice + styleTickets * styleTicketPrice;
    return {
      plan,
      tickets,
      styleTickets,
      fee: monthlyBase + ticketCost,
      annualFee: monthlyBase * prepaidMonths + ticketCost * 12,
    };
  }

  function addOnNote({ tickets, styleTickets }) {
    const extras = [];
    if (tickets) extras.push(`追加チケット${format.format(tickets)}本`);
    if (styleTickets) extras.push(`スタイル登録の追加${format.format(styleTickets)}回分`);
    return extras.length ? `（${extras.join('、')}込み）` : '';
  }

  function planComparisonInputs() {
    const inputs = ['制作本数'];
    if (monthlyPosts.value !== '') inputs.push('投稿回数');
    if (Number(monthlyStyles?.value) > 0) inputs.push('スタイル登録回数');
    return inputs.join(inputs.length > 2 ? '・' : 'と');
  }

  function eligiblePlans() {
    const posts = monthlyPosts.valueAsNumber;
    return planButtons.filter(({ dataset }) => !(posts > Number(dataset.planPostLimit)))
      .map(({ dataset }) => planCost(dataset));
  }

  function showPlanAlternative(current, options) {
    const lowest = options
      .filter(({ fee }) => Number.isSafeInteger(fee))
      .sort((first, second) => first.fee - second.fee)[0];
    if (!lowest) {
      if (options.length === 0) {
        alternative.textContent = '掲載中の月払いプランでは投稿枠が足りません。予約するSNSや回数を見直してから、料金を比べてください。';
      }
      return;
    }
    if (!postLimitNotice() && lowest.fee >= current.fee) return;
    alternativePlan = lowest.plan;
    alternative.textContent = `${planComparisonInputs()}で比べると、掲載中の月払いでは${lowest.plan.planName}プランが最も安く、税込月${format.format(lowest.fee)}円${addOnNote(lowest)}です。`;
    applyAlternative.textContent = `${lowest.plan.planName}プランで試算する`;
    applyAlternative.hidden = false;
  }

  function showPlanBilling({ plan, fee, annualFee }, options) {
    if (!calculatorBilling) return;
    const monthlyBase = Number(plan.planFee);
    const twelvePayments = fee * 12;
    const upfront = monthlyBase * prepaidMonths;
    if (!Number.isSafeInteger(twelvePayments) || !Number.isSafeInteger(annualFee)) return;
    const extra = annualFee - upfront;
    form.querySelector('#calculator-billing-first-month').textContent = `${format.format(monthlyBase)}円`;
    form.querySelector('#calculator-billing-prepaid').textContent = `${format.format(upfront)}円`;
    form.querySelector('#calculator-billing-monthly').textContent = `${format.format(twelvePayments)}円`;
    form.querySelector('#calculator-billing-year').textContent = `${format.format(annualFee)}円`;
    if (billingDifference) {
      const upfrontDifference = format.format(upfront - monthlyBase);
      const annualDifference = format.format(twelvePayments - annualFee);
      billingDifference.textContent = `年払いは月払いより初回の基本料が${upfrontDifference}円多く、同じ条件で12か月利用した場合の支払総額は${annualDifference}円少なくなる試算です。`;
    }
    billingTickets.hidden = extra === 0;
    billingTickets.textContent = extra > 0
      ? `追加チケット代は月払い・年払いとも基本料と別です。1年の合計には年間${format.format(extra)}円の追加チケット代を含めています。`
      : '';
    const annualAlternative = form.querySelector('#calculator-annual-alternative');
    if (annualAlternative) {
      const lowest = options.reduce((best, option) => option.annualFee < best.annualFee ? option : best, { plan, annualFee });
      const savesOnAnnual = lowest.annualFee < annualFee;
      annualAlternative.hidden = !savesOnAnnual;
      annualAlternative.textContent = savesOnAnnual
        ? `${planComparisonInputs()}が同じなら、年払いでの1年間の支払額は${lowest.plan.planName}プランが税込${format.format(lowest.annualFee)}円で、表示中のプランより${format.format(annualFee - lowest.annualFee)}円少ない試算です。`
        : '';
    }
    calculatorBilling.hidden = false;
  }

  function showCalculatorMemo(pricing) {
    const posts = monthlyPosts.valueAsNumber;
    memoText.value = [
      'SNS運用費の試算について相談したいです。',
      pricing ? `${pricing.plan.planName}プランのWeb月払い。追加チケットは月${format.format(pricing.tickets)}本の見込みです。` : '料金は手入力で試算しています。',
      `比較した料金は税込で月${format.format(toolFee.valueAsNumber)}円です。`,
      `月に動画・画像を${format.format(monthlyCreations.valueAsNumber)}件作り、作り直しは${format.format(monthlyRemakes.valueAsNumber)}回を想定しています。`,
      Number.isFinite(posts) ? `使う投稿枠は月${format.format(posts)}回です。` : '',
      pricing && Number(monthlyStyles?.value) > 0 ? `スタイル登録は月${format.format(Number(monthlyStyles.value))}回、うち${format.format(pricing.styleTickets)}回分の追加チケットを見込んでいます。` : '',
      `1件の作業時間は現在${format.format(minutesBefore.valueAsNumber)}分で、ツール利用後は${format.format(minutesAfter.valueAsNumber)}分を想定しています。`,
    ].filter(Boolean).join('\n');
    calculatorMemo.hidden = false;
    memoCopy.disabled = memoCopyPending;
  }

  memoCopy.addEventListener('click', async () => {
    const text = memoText.value;
    if (!text || calculatorMemo.hidden || memoCopyPending) return;
    memoCopyPending = true;
    memoCopy.disabled = true;
    memoStatus.textContent = '試算メモをコピーしています。';
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      // The current memo can still be selected for manual copying.
    }
    memoCopyPending = false;
    memoCopy.disabled = false;
    if (calculatorMemo.hidden || memoText.value !== text) {
      const result = copied ? '変更前の試算メモがコピーされました。' : '試算メモをコピーできませんでした。';
      memoStatus.textContent = result + '最新の条件で試算し、表示中のメモをコピーしてください。';
    } else if (copied) {
      memoStatus.textContent = '試算メモをコピーしました。必要な部分をLINEの相談文に貼り付けてください。';
    } else {
      calculatorMemo.open = true;
      memoText.focus();
      memoText.select();
      memoStatus.textContent = '試算メモを選択しました。端末の操作でコピーできます。';
    }
  });

  function estimate() {
    clearEstimate();
    if (!form.checkValidity()) {
      output.textContent = '入力した数字を確認してください。';
      return;
    }
    const pricing = selectedPlan ? planCost(selectedPlan) : null;
    if (pricing && !Number.isSafeInteger(pricing.fee)) {
      output.textContent = '入力した本数と回数を確認してください。';
      return;
    }
    const options = pricing ? eligiblePlans() : [];
    if (pricing) showPlanAlternative(pricing, options);

    const limitNotice = postLimitNotice();
    if (limitNotice) {
      output.textContent = limitNotice;
      return;
    }

    const creations = monthlyCreations.valueAsNumber;
    const hourly = hourlyCost.valueAsNumber;
    const removedFees = replacedCost.valueAsNumber;
    const addedFees = toolFee.valueAsNumber - removedFees;
    const savedMinutes = minutesBefore.valueAsNumber - minutesAfter.valueAsNumber;
    const monthlyMinutes = savedMinutes * creations;
    const monthlyDifference = Math.round(addedFees - monthlyMinutes * hourly / 60);
    if (![addedFees, monthlyMinutes, monthlyDifference].every(Number.isSafeInteger)) {
      output.textContent = '入力した数字を確認してください。';
      return;
    }
    updateCalculatorConsultation(selectedPlan?.planName);

    if (cashChange && timeChange) {
      cashChange.textContent = addedFees === 0
        ? 'ツール代・外注費として毎月支払う額は同じです。'
        : `ツール代・外注費として毎月支払う額は${format.format(Math.abs(addedFees))}円${addedFees > 0 ? '増えます' : '減ります'}。`;
      const absoluteMinutes = Math.abs(monthlyMinutes);
      const duration = absoluteMinutes < 60
        ? `${format.format(absoluteMinutes)}分`
        : `約${formatTime.format(absoluteMinutes / 60)}時間`;
      timeChange.textContent = monthlyMinutes === 0
        ? '月の制作時間は同じです。'
        : `月の制作時間は${duration}${monthlyMinutes > 0 ? '短く' : '長く'}なる試算です。`;
    }

    const combined = '毎月の支払額に、作業時間を円に換算した額を足すと、';
    if (monthlyDifference === 0) {
      output.textContent = combined + '今とほぼ同じになる試算です。';
    } else {
      const change = monthlyDifference > 0 ? '増える' : '下がる';
      output.textContent = combined + `今より月に約${format.format(Math.abs(monthlyDifference))}円${change}試算です。`;
    }
    if (calculatorTrial) {
      if (pricing) {
        calculatorTrialPlan.textContent = `今回の試算は${selectedPlan.planName}プランのWeb月払い、税込${format.format(pricing.fee)}円／月${addOnNote(pricing)}です。`;
        showPlanBilling(pricing, options);
      } else {
        calculatorTrialPlan.textContent = '今回の試算には手入力した料金を使っています。';
      }
      showCalculatorMemo(pricing);
      calculatorTrial.hidden = false;
      document.dispatchEvent(new Event('store-sns-estimate-ready'));
    }

    if (addedFees <= 0) {
      if (removedFees > 0) target.textContent = 'なくなる外注費・アプリ代でツールの月額をまかなえる試算です。作業時間も含めた差は上の結果をご確認ください。';
      return;
    }
    if (hourly === 0) {
      target.textContent = '作業費を0円とした場合、時間を短縮しても毎月の支払いの差額は変わりません。';
      return;
    }
    const requiredMinutes = Math.ceil(addedFees * 600 / hourly / creations) / 10;
    if (!Number.isFinite(requiredMinutes)) return;
    const threshold = `見直し後に増える月額分を作業時間で補う目安は、1件あたり約${formatTime.format(requiredMinutes)}分の短縮です。`;
    if (requiredMinutes > minutesBefore.valueAsNumber) {
      target.textContent = threshold + 'いまの作業時間をすべて削っても届かない試算です。';
      return;
    }
    const estimate = savedMinutes === 0
      ? '入力した条件では作業時間は同じです。'
      : `入力した条件では1件あたり${format.format(Math.abs(savedMinutes))}分${savedMinutes < 0 ? '長く' : '短く'}なります。`;
    target.textContent = threshold + estimate;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    estimate();
  });

  function clearEstimate() {
    for (const line of [output, target, cashChange, timeChange, alternative]) {
      if (line) line.textContent = '';
    }
    applyAlternative.hidden = true;
    if (calculatorTrial) calculatorTrial.hidden = true;
    if (calculatorBilling) calculatorBilling.hidden = true;
    calculatorMemo.hidden = true;
    memoText.value = '';
    if (!memoCopyPending) memoStatus.textContent = '';
    alternativePlan = undefined;
    updateCalculatorConsultation();
  }

  form.addEventListener('input', clearEstimate);
  toolFee.addEventListener('input', () => {
    selectedPlan = undefined;
    clearEstimate();
    planStatus.textContent = '手入力した料金で比較します。';
  });
  applyAlternative.addEventListener('click', () => {
    if (!alternativePlan) return;
    selectedPlan = alternativePlan;
    updatePlanFee();
    estimate();
    form.querySelector('h3').focus();
  });

  function updatePlanFee() {
    if (!selectedPlan) return;

    const creations = monthlyCreations.valueAsNumber;
    const remakes = monthlyRemakes.valueAsNumber;
    const styles = Number(monthlyStyles?.value ?? 0);
    planStatus.textContent = '';
    if (!Number.isSafeInteger(creations) || creations < 1 || !Number.isSafeInteger(remakes) || remakes < 0 || !Number.isSafeInteger(styles) || styles < 0) return;

    const { planName } = selectedPlan;
    const pricing = planCost(selectedPlan);
    const { fee } = pricing;
    if (!Number.isSafeInteger(fee)) {
      toolFee.value = '';
      planStatus.textContent = '本数が大きすぎます。入力した数字を確認してください。';
      return;
    }
    toolFee.valueAsNumber = fee;
    planStatus.textContent = postLimitNotice() || `${planName}プランの月額${format.format(fee)}円${addOnNote(pricing)}を入れました。`;
  }

  monthlyCreations.addEventListener('input', updatePlanFee);
  monthlyRemakes.addEventListener('input', updatePlanFee);
  monthlyPosts.addEventListener('input', updatePlanFee);
  monthlyStyles?.addEventListener('input', updatePlanFee);
  planButtons.forEach(button => {
    button.addEventListener('click', () => {
      selectedPlan = button.dataset;
      clearEstimate();
      updatePlanFee();
      form.querySelector('h3').focus();
    });
    button.hidden = false;
  });
  updatePlanFee();
  form.querySelector('button[type="submit"]').disabled = false;

  const profileCost = document.querySelector('#profile-cost');
  if (profileCost) {
    const prices = new Map(planButtons.map(({ dataset }) => [dataset.planName, Number(dataset.planFee)]));
    const fields = [...profileCost.querySelectorAll('[data-profile-plan]')];
    const costs = profileCost.querySelector('dl');
    const notice = profileCost.querySelector('#profile-cost-status');
    profileCost.addEventListener('submit', event => {
      event.preventDefault();
      const month = fields.reduce((sum, field) =>
        sum + Number(field.value) * prices.get(field.dataset.profilePlan), 0);
      if (month <= 0 || !Number.isSafeInteger(month * 12)) {
        costs.hidden = true;
        notice.textContent = month === 0 ? 'いずれかのプランに契約する数を入力してください。' : '入力した数を確認してください。';
        return;
      }
      const totals = { month, twelvePayments: month * 12, year: month * prepaidMonths };
      for (const cell of costs.querySelectorAll('[data-profile-total]')) {
        cell.textContent = `${format.format(totals[cell.dataset.profileTotal])}円`;
      }
      notice.textContent = '';
      costs.hidden = false;
    });
    profileCost.addEventListener('input', () => {
      notice.textContent = '';
      costs.hidden = true;
    });
    profileCost.hidden = false;
  }

  const effort = document.querySelector('#store-effort');
  if (effort) {
    const effortStatus = effort.querySelector('#store-effort-status');
    effort.querySelector('#apply-store-effort').addEventListener('click', () => {
      const inputs = [...effort.querySelectorAll('input')];
      const invalid = inputs.find(input => !input.validity.valid ||
        (input.value !== '' && !Number.isSafeInteger(input.valueAsNumber)));
      if (invalid) {
        effortStatus.textContent = '作業時間は0以上の整数で入力してください。';
        invalid.focus();
        return;
      }
      const groups = [...effort.querySelectorAll('[data-effort-period]')];
      const totals = groups.map(group => {
        const fields = [...group.querySelectorAll('input')];
        if (fields.every(field => field.value === '')) return null;
        return fields.reduce((sum, field) => sum + Number(field.value), 0);
      });
      if (!totals.every(Number.isSafeInteger)) {
        effortStatus.textContent = '今と見直し後の両方に入力してください。作業がなければ0を入れます。';
        return;
      }
      [minutesBefore.valueAsNumber, minutesAfter.valueAsNumber] = totals;
      clearEstimate();
      effortStatus.textContent = `今は${format.format(totals[0])}分、見直し後は${format.format(totals[1])}分を試算欄に入れました。`;
      minutesBefore.focus();
    });
    effort.addEventListener('input', () => { effortStatus.textContent = ''; });
    const openEffort = () => {
      if (window.location.hash === '#store-effort') effort.open = true;
    };
    window.addEventListener('hashchange', openEffort);
    effort.hidden = false;
    openEffort();
  }

  const clipboard = window.navigator?.clipboard;
  const postTheme = document.querySelector('#post-example-theme');
  if (postTheme) {
    const postDraft = document.querySelector('#post-example-draft');
    const postStatus = document.querySelector('#post-example-status');
    const copyPost = document.querySelector('#copy-post-example');
    const templates = new Map([
      ['menu', postDraft.defaultValue],
      ['hours', '［店名］の［日付］の営業案内を作る。\n実際のお店の写真を使い、変更する日と［営業時間・店休日］を見やすく表示する。\n前後の日と間違えないよう、通常営業に戻る［日付］も添える。'],
      ['seats', '［店名］の［日付］に予約できる時間を案内する。\n［案内する時間帯］と［人数の目安］、［予約方法］を入れる。\n公開直前に状況を確認し、空きが変わっていたら日時や文面を更新する。'],
    ]);
    const drafts = new Map(templates);
    let currentTheme = postTheme.value;
    const builder = document.querySelector('#post-example-builder');
    const inputList = document.querySelector('#post-example-inputs');
    const fieldsByTheme = new Map();
    const placeholder = /［([^］]+)］/g;

    function showPostFields() {
      if (!fieldsByTheme.has(currentTheme)) {
        const labels = [...new Set(Array.from(templates.get(currentTheme).matchAll(placeholder), match => match[1]))];
        const fields = new Map(labels.map(name => {
          const label = document.createElement('label');
          label.textContent = name;
          const input = document.createElement('input');
          input.type = 'text';
          input.maxLength = 100;
          label.append(input);
          return [name, { label, input }];
        }));
        fieldsByTheme.set(currentTheme, fields);
      }
      inputList.replaceChildren(...Array.from(fieldsByTheme.get(currentTheme).values(), field => field.label));
    }
    document.querySelector('#apply-post-example').addEventListener('click', () => {
      const fields = fieldsByTheme.get(currentTheme);
      const hasInput = Array.from(fields.values()).some(({ input }) => input.value.trim());
      if (!hasInput) {
        postStatus.textContent = 'お店の情報を1項目以上入力してください。';
        return;
      }
      postDraft.value = templates.get(currentTheme).replace(placeholder, (token, name) => fields.get(name).input.value.trim() || token);
      postStatus.textContent = '制作メモを更新しました。店名・料金・日時を確認してからコピーしてください。';
      postDraft.focus();
      document.dispatchEvent(new Event('katteni-post-draft-ready'));
    });
    showPostFields();
    builder.hidden = false;
    postTheme.disabled = false;
    postTheme.addEventListener('change', () => {
      drafts.set(currentTheme, postDraft.value);
      currentTheme = postTheme.value;
      showPostFields();
      postDraft.value = drafts.get(currentTheme);
      postStatus.textContent = '';
    });
    postDraft.addEventListener('input', () => { postStatus.textContent = ''; });
    if (clipboard?.writeText) {
      copyPost.hidden = false;
      copyPost.addEventListener('click', async () => {
        try {
          await clipboard.writeText(postDraft.value);
          postStatus.textContent = '制作メモをコピーしました。';
        } catch {
          postDraft.focus();
          postDraft.select();
          postStatus.textContent = '選択した制作メモを端末の操作でコピーしてください。';
        }
      });
    }
  }
  const sourceEntries = new URLSearchParams(window.location.search).getAll('from');
  const consultationSources = new Map([
    ['uptenpo-x', 'UP TENPOのX投稿からSNS運用費のページを見ました。'],
    ['uptenpo-threads', '店舗サポートのThreads投稿からSNS運用費のページを見ました。'],
    ['threads-pickup', 'Threadsの注文受付の投稿を見て、SNS運用費のページに進みました。'],
    ['threads-reservation', 'Threadsの予約窓口の切替の投稿を見て、SNS運用費のページに進みました。'],
    ['x-reservation', 'Xの予約窓口の切替の投稿を見て、SNS運用費のページに進みました。'],
    ['restaurant-diagnosis', '飲食店の経営診断からSNS運用費のページを見ました。'],
    ['repeat-visit', '再来店の試算から、カッテニの案内を見ました。'],
    ['diagnosis-uptenpo-x', 'UP TENPOのX投稿からSNS運用費のページを見ました。'],
    ['diagnosis-uptenpo-threads', '店舗サポートのThreads投稿からSNS運用費のページを見ました。'],
    ['diagnosis-note-reservation', 'noteの予約・空席対策の記事からSNS運用費のページを見ました。'],
    ['diagnosis-note-staffing', 'noteの人件費・シフト対策の記事からSNS運用費のページを見ました。'],
    ['diagnosis-note-opening', 'noteの開業前の投資回収の記事からSNS運用費のページを見ました。'],
  ]);
  const consultationSource = sourceEntries.length === 1 ? consultationSources.get(sourceEntries[0]) : undefined;
  if (consultationSource) {
    for (const selector of ['#sns-line-consultation', '#sns-trial-payment-line']) {
      const lineConsultation = document.querySelector(selector);
      const lineUrl = new URL(lineConsultation.href);
      const message = decodeURIComponent(lineUrl.search.slice(1));
      lineUrl.search = encodeURIComponent(`${consultationSource}\n${message}`);
      lineConsultation.href = lineUrl.href;
    }
  }
  updateCalculatorConsultation();
})();
