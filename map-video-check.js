(() => {
  const input = document.getElementById('video-file');
  const status = document.getElementById('video-check-status');
  const results = document.getElementById('video-check-results');
  const steps = document.getElementById('video-result-steps');
  const sizeLimit = 75000000;
  let cancelPending;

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

  input.addEventListener('change', () => {
    if (cancelPending) cancelPending();
    results.hidden = true;
    steps.hidden = true;
    const file = input.files[0];
    if (!file) {
      status.textContent = '';
      return;
    }

    const sizeText = file.size < 1000000
      ? (file.size / 1000).toLocaleString('ja-JP', { maximumFractionDigits: 2 }) + ' KB'
      : (file.size / 1000000).toLocaleString('ja-JP', { maximumFractionDigits: 2 }) + ' MB';
    const size = ['容量', sizeText,
      file.size > 0 && file.size <= sizeLimit, file.size > 0 ? '75 MB以下に圧縮してください' : '動画ファイルを選び直してください'];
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
        ['長さ', duration.toLocaleString('ja-JP', { maximumFractionDigits: 2 }) + ' 秒',
          duration <= 30, '30秒以内に切り詰めてください'],
        size,
        ['解像度', videoWidth + ' × ' + videoHeight,
          Math.min(videoWidth, videoHeight) >= 720, '短辺が720ピクセル以上の動画を選んでください'],
      ];
      const pass = checks.every(([, , meetsLimit]) => meetsLimit);
      showChecks(checks);
      steps.hidden = !pass;
      status.textContent = pass ? '3項目が目安を満たしました。' : '下に表示された項目を調整してください。';
    };
    video.onerror = unavailable;
    status.textContent = '動画の情報を読み取っています。';
    video.src = source;
  });
  input.disabled = false;
})();
