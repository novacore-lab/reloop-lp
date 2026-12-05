window.createStoreConsultMemo = prefix => {
  const details = document.getElementById(`${prefix}-consult-memo`);
  const textField = document.getElementById(`${prefix}-consult-text`);
  const copy = document.getElementById(`${prefix}-consult-copy`);
  const status = document.getElementById(`${prefix}-consult-status`);
  let revision = 0;

  function show(text) {
    revision += 1;
    textField.value = text;
    details.hidden = !text;
    status.textContent = '';
  }

  copy.addEventListener('click', async () => {
    if (details.hidden || copy.disabled || !textField.value) return;
    const copiedRevision = revision;
    const text = textField.value;
    copy.disabled = true;
    status.textContent = '試算メモをコピーしています。';
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = copiedRevision === revision
        ? 'コピーしました。必要な部分をLINEの相談文に貼り付けてください。'
        : '変更前の試算メモがコピーされました。最新の条件で試算し、メモをコピーし直してください。';
    } catch {
      if (copiedRevision === revision) {
        textField.focus();
        textField.select();
        status.textContent = 'メモを選択しました。端末の操作でコピーしてください。';
      }
    } finally {
      copy.disabled = false;
    }
  });

  return { show, clear: () => show('') };
};
