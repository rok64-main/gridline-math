// Backspace brings up the browser's "Leave site?" prompt. Text boxes still work normally.
function leaveGuard(tab) {
  tab.addEventListener('pageshow', () => tab.okToLeave = false);
  const ask = e => { if (tab.okToLeave) return; e.preventDefault(); e.returnValue = ''; };
  const key = e => {
    const t = e.target;
    if (e.key !== 'Backspace' || t.isContentEditable || /^(INPUT|TEXTAREA)$/.test(t.tagName)) return;
    e.preventDefault();
    if (tab.opener) tab.close();
    else tab.history.back();
  };
  const attach = win => {
    try {
      win.addEventListener('keydown', key, true);   // adding the same one twice does nothing
      for (let i = 0; i < win.frames.length; i++) attach(win.frames[i]);
    } catch {}   // frames from other websites are off limits
  };
  const run = () => {
    if (tab.closed) return clearInterval(timer);
    tab.addEventListener('beforeunload', ask);
    attach(tab);
  };
  const timer = setInterval(run, 500);   // games reload their pages, so keep re-attaching
  run();
}

(() => {
  let host = window;
  try { window.top.document; host = window.top; } catch {}
  leaveGuard(host);
})();
