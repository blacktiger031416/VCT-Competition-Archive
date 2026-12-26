/* 경기 예정 — ADMIN(로그인) 버튼 아래의 버튼을 누르면 모달로 띄운다. 내용은 upcoming.html */
(() => {
  let user = null;
  try { user = JSON.parse(localStorage.getItem('vct_auth_user')); } catch {}
  const admin = !!user && user.role === 'admin';

  const style = document.createElement('style');
  style.textContent = `
.upc-open{position:fixed;right:1.5rem;top:58px;z-index:210;font:700 13px 'Barlow Condensed',sans-serif;letter-spacing:.12em;color:#fff;background:#2a1218;border:1px solid rgba(255,70,85,.65);border-radius:4px;padding:.45rem .85rem;cursor:pointer;transition:background .15s}
.upc-open:hover{background:#5a1c26}
.upc{position:fixed;inset:0;z-index:600;display:flex;align-items:center;justify-content:center;background:rgba(3,6,11,.76)}
.upc[hidden]{display:none}
.upc-box{display:flex;flex-direction:column;width:min(${admin ? 1180 : 500}px,calc(100vw - 20px));max-height:calc(100dvh - 32px);background:#0b1017;border:1px solid #33404d;border-radius:8px;overflow:hidden;box-shadow:0 30px 90px #000c}
.upc-head{display:flex;justify-content:flex-end;padding:8px 10px 0}
.upc-close{font:700 12px 'Barlow Condensed',sans-serif;letter-spacing:.1em;color:#aebac8;background:none;border:1px solid #35414f;border-radius:4px;padding:.3rem .7rem;cursor:pointer}
.upc-close:hover{color:#fff;border-color:#99bece}
.upc-frame{width:100%;border:0;height:${admin ? 'calc(100dvh - 76px)' : '420px'};max-height:calc(100dvh - 76px)}
@media(max-width:600px){.upc-open{right:1rem}}`;
  document.head.append(style);

  const button = document.createElement('button');
  button.type = 'button'; button.className = 'upc-open'; button.textContent = 'UPCOMING';
  document.body.append(button);

  /* 오른쪽 위 로그인(ADMIN) 버튼 줄 바로 아래에 둔다. auth.js가 나중에 붙이므로 load 뒤에도 다시 잰다 */
  const header = document.querySelector('.site-header');
  function place() {
    const group = header && header.querySelector('.header-right-group');
    if (group) button.style.top = (group.getBoundingClientRect().bottom + 8) + 'px';
  }
  if (header) new ResizeObserver(place).observe(header);
  window.addEventListener('load', place);
  window.addEventListener('resize', place);

  let root, frame;
  const isOpen = () => root && !root.hidden;
  function close() { root.hidden = true; button.focus(); }
  function onKey(e) {
    if (e.key !== 'Escape' || !isOpen()) return;
    const doc = frame.contentDocument;
    /* 안쪽에 선택창·선택 메뉴가 열려 있으면 그것만 닫히게 둔다 */
    if (doc && doc.querySelector('.tp, .vct-menu:not([hidden])')) {
      if (e.currentTarget === window) e.stopImmediatePropagation();
      return;
    }
    e.stopImmediatePropagation();
    close();
  }
  function build() {
    root = document.createElement('div'); root.className = 'upc';
    root.innerHTML = '<div class="upc-box" role="dialog" aria-modal="true" aria-label="경기 일정">' +
      '<div class="upc-head"><button type="button" class="upc-close">[ CLOSE ]</button></div>' +
      '<iframe class="upc-frame" title="경기 일정" src="upcoming.html?v=7"></iframe></div>';
    frame = root.querySelector('iframe');
    root.querySelector('.upc-close').onclick = close;
    root.addEventListener('pointerdown', e => { if (e.target === root) close(); });
    frame.addEventListener('load', () => {
      const doc = frame.contentDocument;
      /* 선택창이 먼저 닫히기 전에 확인해야 해서 capture 단계에서 듣는다 */
      doc.addEventListener('keydown', onKey, true);
      if (admin) return;
      /* 보기 전용은 내용 높이에 맞춘다 */
      const content = doc.getElementById('upPage');
      const fit = () => { if (content.offsetHeight) frame.style.height = content.offsetHeight + 'px'; };
      new frame.contentWindow.ResizeObserver(fit).observe(content);
      fit();
    });
    document.body.append(root);
  }
  button.onclick = () => {
    if (!root) build(); else root.hidden = false;
    root.querySelector('.upc-close').focus();
  };
  window.addEventListener('keydown', onKey, true);
  if (location.hash === '#upcoming') { history.replaceState(null, '', location.pathname); button.click(); }
})();
