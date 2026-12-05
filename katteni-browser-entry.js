(() => {
  function enableCopy(guide, field, instructions) {
    const copy = guide.querySelector('button');
    const status = guide.querySelector('[role="status"]');
    field.addEventListener('focus', () => field.select());
    if (typeof navigator.clipboard?.writeText !== 'function') return;
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      copy.disabled = true;
      status.textContent = `${instructions.label}をコピーしています。欄から手動でもコピーできます。`;
      try {
        await navigator.clipboard.writeText(field.value);
        if (instructions.event) {
          document.dispatchEvent(new CustomEvent(instructions.event, {
            detail: { linkId: guide.dataset.katteniBrowserEntry },
          }));
        }
        status.textContent = `${instructions.label}をコピーしました。${instructions.paste}`;
      } catch {
        field.focus();
        status.textContent = `表示した${instructions.label}を端末の操作でコピーしてください。`;
      } finally {
        copy.disabled = false;
      }
    });
  }

  const source = document.querySelector('a[data-katteni-trial]');
  if (!source) return;

  for (const guide of document.querySelectorAll('[data-katteni-browser-entry]')) {
    const manual = guide.querySelector('label');
    const field = manual.querySelector('input');
    field.value = source.href;
    manual.hidden = false;
    enableCopy(guide, field, {
      label: '紹介リンク',
      paste: 'SafariやChromeのアドレス欄に貼り付けてください。',
      event: 'katteni-trial-link-copied',
    });
  }

  const referralCode = document.querySelector('[data-katteni-referral-code]');
  if (referralCode) {
    enableCopy(referralCode, referralCode.querySelector('input'), {
      label: '紹介コード',
      paste: 'カッテニのプラン選択画面に貼り付けてください。',
    });
  }
})();
