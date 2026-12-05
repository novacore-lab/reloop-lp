(() => {
  const input = document.getElementById('video-file');
  const status = document.getElementById('video-check-status');
  const results = document.getElementById('video-check-results');
  const steps = document.getElementById('video-result-steps');
  const nextStep = steps.querySelector('a');
  const durationLimit = 30;
  const sizeLimit = 75;
  const numberFormat = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 2 });
  let cancelPending;

  function formatMeasurement(value, unit, limit = Infinity) {
    const rounded = numberFormat.format(value);
    const hiddenOverage = value > limit && rounded === numberFormat.format(limit);
    return rounded + ' ' + unit + (hiddenOverage ? '超' : '');
  }

  function showChecks(checks) {
    results.replaceChildren(...checks.map(([label, value, condition, adjustment]) => {
      const item = document.createElement('li');
      item.dataset.result = condition ? 'pass' : 'adjust';
      const title = document.createElement('strong');
      const guidance = document.createElement('span');
      title.textContent = label + ' ' + value;
      guidance.textContent = condition ? '目安内' : adjustment;
      item.append(title, guidance);
      return item;
    }));
    results.hidden = false;
  }

  function showNextStep(needsReview) {
    nextStep.href = needsReview ? '#video-adjust' : '#video-publish';
    nextStep.textContent = needsReview ? '動画の直し方・確認方法を見る' : 'Googleマップへの掲載手順を見る';
    steps.hidden = false;
  }

  input.addEventListener('change', () => {
    if (cancelPending) cancelPending();
    results.hidden = true;
    steps.hidden = true;
    const file = input.files[0];
    if (!file) {
      status.textContent = '';
      return;
    }

    const sizeInMegabytes = file.size / 1000000;
    const sizeText = sizeInMegabytes < 1
      ? formatMeasurement(file.size / 1000, 'KB')
      : formatMeasurement(sizeInMegabytes, 'MB', sizeLimit);
    const size = ['容量', sizeText,
      file.size > 0 && sizeInMegabytes <= sizeLimit, file.size > 0 ? '75 MB以下に圧縮してください' : '動画ファイルを選び直してください'];
    const video = document.createElement('video');
    const source = URL.createObjectURL(file);
    const release = () => {
      video.onloadedmetadata = null;
      video.onerror = null;
      video.removeAttribute('src');
      URL.revokeObjectURL(source);
      cancelPending = undefined;
    };
    cancelPending = release;
    const unavailable = () => {
      release();
      status.textContent = 'この端末で動画の長さと解像度を取得できませんでした。ファイルの詳細を確認してください。';
      showChecks([size]);
      showNextStep(true);
    };
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      const { duration, videoWidth, videoHeight } = video;
      if (!Number.isFinite(duration) || duration <= 0 || !videoWidth || !videoHeight) {
        unavailable();
        return;
      }
      release();
      const checks = [
        ['長さ', formatMeasurement(duration, '秒', durationLimit),
          duration <= durationLimit, '30秒以内に切り詰めてください'],
        size,
        ['解像度', videoWidth + ' × ' + videoHeight,
          Math.min(videoWidth, videoHeight) >= 720, '短辺が720ピクセル以上の動画を選んでください'],
      ];
      const adjustmentCount = checks.filter(([, , meetsLimit]) => !meetsLimit).length;
      showChecks(checks);
      showNextStep(adjustmentCount > 0);
      status.textContent = adjustmentCount > 0
        ? `3項目のうち、${adjustmentCount}項目を見直してください。`
        : '3項目が目安を満たしました。';
    };
    video.onerror = unavailable;
    status.textContent = '動画の情報を読み取っています。';
    video.src = source;
  });
  input.disabled = false;
})();
