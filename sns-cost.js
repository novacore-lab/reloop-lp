(() => {
  const form = document.querySelector('#cost-calculator');
  const output = form.querySelector('#cost-result');
  const target = form.querySelector('#cost-break-even');
  const monthlyVideos = form.querySelector('#videos-per-month');
  const extraCreations = form.querySelector('#extra-creations');
  const monthlyPosts = form.querySelector('#posts-per-month');
  const minutesBefore = form.querySelector('#minutes-before');
  const minutesAfter = form.querySelector('#minutes-after');
  const hourlyCost = form.querySelector('#hourly-cost');
  const replacedCost = form.querySelector('#replaced-cost');
  const toolFee = form.querySelector('#tool-fee');
  const planStatus = form.querySelector('#plan-selection-status');
  const ticketPrice = Number(form.dataset.ticketPrice);
  const planButtons = [...document.querySelectorAll('[data-plan-fee]')];
  let selectedPlan = toolFee.value === toolFee.defaultValue
    ? planButtons.find(button => button.dataset.defaultPlan === 'true')?.dataset
    : undefined;
  const format = new Intl.NumberFormat('ja-JP');
  const formatMinutes = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 1 });

  function postLimitNotice() {
    if (!selectedPlan || !(monthlyPosts.valueAsNumber > Number(selectedPlan.planPostLimit))) return '';
    const { planName, planPostLimit } = selectedPlan;
    return `入力した投稿回数は${planName}プランの月${format.format(Number(planPostLimit))}回を超えています。投稿回数かプランを見直してください。`;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    target.textContent = '';
    if (!form.checkValidity()) {
      output.textContent = '入力した数字を確認してください。';
      return;
    }

    const limitNotice = postLimitNotice();
    if (limitNotice) {
      output.textContent = limitNotice;
      return;
    }

    const videos = monthlyVideos.valueAsNumber;
    const hourly = hourlyCost.valueAsNumber;
    const removedFees = replacedCost.valueAsNumber;
    const addedFees = toolFee.valueAsNumber - removedFees;
    const savedMinutes = minutesBefore.valueAsNumber - minutesAfter.valueAsNumber;
    const monthlyDifference = Math.round(addedFees - savedMinutes * videos * hourly / 60);
    if (!Number.isSafeInteger(monthlyDifference)) {
      output.textContent = '入力した数字を確認してください。';
      return;
    }

    if (monthlyDifference === 0) {
      output.textContent = '月の費用は、今とほぼ同じになる試算です。';
    } else {
      const change = monthlyDifference > 0 ? '増える' : '下がる';
      output.textContent = `今と比べて、月の費用は約${format.format(Math.abs(monthlyDifference))}円${change}試算です。`;
    }

    if (addedFees <= 0) {
      if (removedFees > 0) target.textContent = 'なくなる外注費・アプリ代でツールの月額をまかなえる試算です。作業時間も含めた差は上の結果をご確認ください。';
      return;
    }
    if (hourly === 0) {
      target.textContent = '作業費を0円とした場合、時間を短縮しても毎月の支払いの差額は変わりません。';
      return;
    }
    const requiredMinutes = Math.ceil(addedFees * 600 / hourly / videos) / 10;
    if (!Number.isFinite(requiredMinutes)) return;
    const threshold = `見直し後に増える月額分を作業時間で補う目安は、1本あたり約${formatMinutes.format(requiredMinutes)}分の短縮です。`;
    if (requiredMinutes > minutesBefore.valueAsNumber) {
      target.textContent = threshold + 'いまの作業時間をすべて削っても届かない試算です。';
      return;
    }
    const estimate = savedMinutes === 0
      ? '入力した条件では作業時間は同じです。'
      : `入力した条件では1本あたり${format.format(Math.abs(savedMinutes))}分${savedMinutes < 0 ? '長く' : '短く'}なります。`;
    target.textContent = threshold + estimate;
  });

  function clearEstimate() {
    output.textContent = '';
    target.textContent = '';
  }

  form.addEventListener('input', clearEstimate);
  toolFee.addEventListener('input', () => {
    selectedPlan = undefined;
    planStatus.textContent = '手入力した料金で比較します。';
  });

  function updatePlanFee() {
    if (!selectedPlan) return;

    const videos = monthlyVideos.valueAsNumber;
    const extra = extraCreations.valueAsNumber;
    planStatus.textContent = '';
    if (!Number.isSafeInteger(videos) || videos < 1 || !Number.isSafeInteger(extra) || extra < 0) return;

    const { planName, planFee, planCapacity } = selectedPlan;
    const tickets = Math.max(0, videos + extra - Number(planCapacity));
    const fee = Number(planFee) + tickets * ticketPrice;
    if (!Number.isSafeInteger(fee)) {
      toolFee.value = '';
      planStatus.textContent = '本数が大きすぎます。入力した数字を確認してください。';
      return;
    }
    toolFee.valueAsNumber = fee;
    const charge = tickets > 0
      ? `追加チケット${format.format(tickets)}本を含めて月${format.format(fee)}円`
      : `月額${format.format(fee)}円`;
    planStatus.textContent = postLimitNotice() || `${planName}プランの${charge}を入れました。`;
  }

  monthlyVideos.addEventListener('input', updatePlanFee);
  extraCreations.addEventListener('input', updatePlanFee);
  monthlyPosts.addEventListener('input', updatePlanFee);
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

  const clipboard = window.navigator?.clipboard;
  if (clipboard?.writeText) {
    const copyButton = document.querySelector('#copy-trial-url');
    const referral = document.querySelector('#trial-referral');
    const copyStatus = document.querySelector('#trial-url-status');
    copyButton.hidden = false;
    copyButton.addEventListener('click', async () => {
      try {
        await clipboard.writeText(referral.href);
        copyStatus.textContent = '紹介リンクをコピーしました。SafariやChromeのアドレス欄に貼り付けて開いてください。';
      } catch {
        copyStatus.textContent = '上の体験リンクを長押しするか、右クリックしてコピーしてください。';
      }
    });
  }

  const sourceEntries = new URLSearchParams(window.location.search).getAll('from');
  const consultationSources = new Map([
    ['uptenpo-x', { booking: 'reloop_sns_x', line: 'UP TENPOのX投稿からSNS運用費のページを見ました。' }],
    ['uptenpo-threads', { booking: 'reloop_sns_threads', line: '店舗サポートのThreads投稿からSNS運用費のページを見ました。' }],
    ['restaurant-diagnosis', { booking: 'reloop_diagnosis_sns', line: '飲食店の経営診断からSNS運用費のページを見ました。' }],
    ['diagnosis-uptenpo-x', { booking: 'reloop_diagnosis_x', line: 'UP TENPOのX投稿からSNS運用費のページを見ました。' }],
    ['diagnosis-uptenpo-threads', { booking: 'reloop_diagnosis_threads', line: '店舗サポートのThreads投稿からSNS運用費のページを見ました。' }],
    ['diagnosis-note-reservation', { booking: 'reloop_note_reservation', line: 'noteの予約・空席対策の記事からSNS運用費のページを見ました。' }],
    ['diagnosis-note-staffing', { booking: 'reloop_note_staffing', line: 'noteの人件費・シフト対策の記事からSNS運用費のページを見ました。' }],
    ['diagnosis-note-opening', { booking: 'reloop_note_opening', line: 'noteの開業前の投資回収の記事からSNS運用費のページを見ました。' }],
  ]);
  const consultationSource = sourceEntries.length === 1 ? consultationSources.get(sourceEntries[0]) : undefined;
  if (consultationSource) {
    const consultation = document.querySelector('#sns-cost-consultation');
    const bookingUrl = new URL(consultation.href);
    bookingUrl.searchParams.set('source', consultationSource.booking);
    consultation.href = bookingUrl.href;

    for (const selector of ['#sns-line-consultation', '#sns-trial-line-consultation']) {
      const lineConsultation = document.querySelector(selector);
      const lineUrl = new URL(lineConsultation.href);
      const message = decodeURIComponent(lineUrl.search.slice(1));
      lineUrl.search = encodeURIComponent(consultationSource.line + message);
      lineConsultation.href = lineUrl.href;
    }
  }
})();
