/* 팀 선택창 — KickOff 참가팀은 목록에서 고르고, 그 외 팀은 이름과 로고를 직접 입력 */
const VCTTeamPicker = (() => {
  const LEAGUES = [['americas','Americas'],['emea','EMEA'],['pacific','Pacific'],['cn','China']];
  /* 아직 확정되지 않은 팀 */
  const TBD = { name: 'TBD', abbr: '미정', logo: '../assets/teams/VCT 2027/Base_Logo.png' };
  const el = Upcoming.el;
  const norm = s => s.trim().toLowerCase();

  /* 올린 이미지를 128px WebP 데이터로 줄인다 */
  async function readLogo(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 8000000) throw Error('type');
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const canvas = document.createElement('canvas'), k = Math.min(1, 128 / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * k)); canvas.height = Math.max(1, Math.round(img.height * k));
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/webp', .92);
    } finally { URL.revokeObjectURL(url); }
  }

  function logoNode(cls, name, url) {
    const n = el('span', cls);
    const text = () => n.replaceChildren(name.slice(0, 2).toUpperCase() || 'LOGO');
    if (url) { const img = new Image(); img.alt = ''; img.onerror = text; img.src = url; n.append(img); } else text();
    return n;
  }

  function openTeamPicker({ title, current, custom, onSelect }) {
    const sections = [['미정', [TBD]], ...LEAGUES.map(([id, label]) => [label, [...KICKOFF_TEAMS.partners[id], ...KICKOFF_TEAMS.oq[id]]])];
    if (custom.length) sections.push(['직접 등록한 팀', custom]);
    const all = sections.flatMap(s => s[1]);
    const before = document.activeElement;

    const root = el('div', 'tp'), back = el('div', 'tp-back'), panel = el('div', 'tp-panel');
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', title);
    const head = el('div', 'tp-head'), x = el('button', 'tp-close', '×'); x.type = 'button'; x.setAttribute('aria-label', '닫기');
    head.append(el('span', '', title), x);
    const search = el('input', 'tp-search'); search.type = 'search'; search.placeholder = '팀 검색…'; search.setAttribute('aria-label', '팀 검색');
    const body = el('div', 'tp-body'), none = el('div', 'tp-none', '목록에 없는 팀은 아래에서 직접 입력하세요.');

    function close() { root.remove(); document.removeEventListener('keydown', onKey); before?.focus?.(); }
    function choose(team) { close(); onSelect({ name: team.name, logo: team.logo || '' }); }
    function onKey(e) { if (e.key === 'Escape') close(); }

    for (const [label, teams] of sections) {
      const sec = el('div', 'tp-section'), grid = el('div', 'tp-grid');
      for (const t of teams) {
        const b = el('button', 'tp-team'); b.type = 'button';
        b.dataset.search = norm(t.name + ' ' + (t.abbr || ''));
        b.setAttribute('aria-pressed', String(norm(t.name) === norm(current)));
        b.append(logoNode('tp-logo', t.name, t.logo), el('span', '', t.name));
        b.onclick = () => choose(t);
        grid.append(b);
      }
      sec.append(el('div', 'tp-label', label), grid); body.append(sec);
    }
    none.hidden = true; body.append(none);
    search.oninput = () => {
      const q = norm(search.value);
      let shown = 0;
      for (const sec of body.querySelectorAll('.tp-section')) {
        let n = 0;
        for (const b of sec.querySelectorAll('.tp-team')) { b.hidden = !b.dataset.search.includes(q); b.style.display = b.hidden ? 'none' : ''; if (!b.hidden) n++; }
        sec.style.display = n ? '' : 'none'; shown += n;
      }
      none.hidden = shown > 0;
    };

    /* 직접 입력 */
    const foot = el('div', 'tp-foot'), row = el('div', 'tp-row'), error = el('div', 'tp-error');
    const name = el('input', 'tp-name'); name.maxLength = 45; name.placeholder = '팀 이름'; name.setAttribute('aria-label', '직접 입력할 팀 이름');
    const file = el('input', ''); file.type = 'file'; file.accept = 'image/png,image/jpeg,image/webp'; file.hidden = true;
    const upload = el('button', 'tp-btn', '로고 ↑'), ok = el('button', 'tp-btn', '선택');
    upload.type = ok.type = 'button';
    let uploaded = '', busy = false;
    const known = () => all.find(t => norm(t.name) === norm(name.value));
    const paint = () => row.firstChild.replaceWith(logoNode('tp-preview', '', uploaded || known()?.logo));
    name.oninput = () => { error.textContent = ''; paint(); };
    upload.onclick = () => file.click();
    file.onchange = async () => {
      const f = file.files[0]; if (!f) return;
      file.value = ''; busy = true;
      try { uploaded = await readLogo(f); error.textContent = ''; paint(); }
      catch { error.textContent = '8MB 이하 PNG, JPG, WebP 파일을 선택하세요.'; }
      finally { busy = false; }
    };
    ok.onclick = () => {
      const value = name.value.trim();
      if (busy) return;
      if (!value) { error.textContent = '팀 이름을 입력하세요.'; name.focus(); return; }
      const found = known();
      choose({ name: found?.name || value, logo: uploaded || found?.logo || '' });
    };
    name.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); ok.click(); } };
    row.append(logoNode('tp-preview', '', ''), name, upload, ok, file);
    foot.append(el('span', 'tp-foot-label', '직접 입력 (목록에 없는 팀)'), row, error);

    panel.append(head, search, body, foot); root.append(back, panel); document.body.append(root);
    back.onclick = x.onclick = close;
    document.addEventListener('keydown', onKey);
    search.focus();
  }

  return { openTeamPicker, readLogo };
})();
