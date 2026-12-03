(() => {
  const input = document.getElementById('video-file');
  const status = document.getElementById('video-check-status');
  const results = document.getElementById('video-check-results');
  const sizeLimit = 75000000;
  let cancelPending;

  function showChecks(checks) {
    results.replaceChildren(...checks.map(([label, condition]) => {
      const item = document.createElement('li');
      item.textContent = label + ' — ' + (condition ? '目安を満たしています' : '要調整');
      return item;
    }));
    results.hidden = false;
  }

  input.addEventListener('change', () => {
    if (cancelPending) cancelPending();
    results.hidden = true;
    const file = input.files[0];
    if (!file) {
      status.textContent = '';
      return;
    }

    const size = ['容量 ' + (file.size / 1000000).toLocaleString('ja-JP', { maximumFractionDigits: 2 }) + ' MB',
      file.size > 0 && file.size <= sizeLimit];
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
        ['長さ ' + duration.toLocaleString('ja-JP', { maximumFractionDigits: 2 }) + ' 秒', duration <= 30],
        size,
        ['解像度 ' + videoWidth + ' × ' + videoHeight + ' ピクセル', Math.min(videoWidth, videoHeight) >= 720],
      ];
      const pass = checks.every(([, meetsLimit]) => meetsLimit);
      status.textContent = pass ? '長さ・容量・解像度の3項目を確認しました。' : '要調整の項目を確認してください。';
      showChecks(checks);
    };
    video.onerror = unavailable;
    status.textContent = '動画の情報を読み取っています。';
    video.src = source;
  });
  input.disabled = false;
})();
