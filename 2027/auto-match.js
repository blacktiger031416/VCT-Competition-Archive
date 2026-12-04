/* auto-match.js — Cito API 자동 입력 (kr-oq1-match.html)
   API key는 localStorage에만 저장 (소스 코드 미포함) */
(function () {
  'use strict';

  const CITO_BASE  = 'https://api.citoapi.com/api/v1';
  const CITO_KEY_LS = 'cito_api_key';

  const ABBR_REMAP = { IMCO: 'IMK', NOT: 'NOA' };

  const AGENT_EN_KR = {
    Brimstone:'브림스톤', Viper:'바이퍼', Omen:'오멘', Killjoy:'킬조이',
    Cypher:'사이퍼', Sage:'세이지', Sova:'소바', Phoenix:'피닉스',
    Jett:'제트', Reyna:'레이나', Raze:'레이즈', Breach:'브리치',
    Skye:'스카이', Yoru:'요루', Astra:'아스트라',
    'KAY/O':'케이오', KAYO:'케이오',
    Chamber:'체임버', Neon:'네온', Fade:'페이드', Harbor:'하버',
    Gekko:'게코', Deadlock:'데드록', Iso:'아이소', Clove:'클로브',
    Tejo:'테호', Waylay:'웨이레이', Vyse:'바이스',
  };

  const MAP_EN_KR = {
    Ascent:'어센트', Bind:'바인드', Breeze:'브리즈', Corrode:'코로드',
    Fracture:'프랙처', Haven:'헤이븐', Icebox:'아이스박스', Lotus:'로터스',
    Pearl:'펄', Split:'스플릿', Sunset:'선셋', Abyss:'어비스', Summit:'서밋',
  };

  function normTag(tag) {
    if (!tag) return '';
    const u = String(tag).toUpperCase();
    return ABBR_REMAP[u] || u;
  }

  /* 백엔드 동기화 헬퍼 */
  function _apiPost(key, value) {
    try {
      fetch('/api/data/' + encodeURIComponent(key), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ value: typeof value === 'string' ? value : JSON.stringify(value) }),
      }).catch(() => {});
    } catch (_) {}
  }

  /* 토스트 */
  function toast(msg, state) {
    let t = document.getElementById('am-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'am-toast';
      t.style.cssText = [
        'position:fixed;bottom:72px;right:20px',
        'padding:8px 16px;border-radius:6px',
        'font-size:13px;font-weight:700;letter-spacing:.05em',
        'font-family:\'Barlow Condensed\',sans-serif',
        'z-index:9999;transition:opacity .4s;pointer-events:none',
      ].join(';');
      document.body.appendChild(t);
    }
    t.textContent  = msg;
    t.style.background = state === 'ok' ? '#00D2BE' : state === 'err' ? '#c00' : '#444';
    t.style.color      = state === 'ok' ? '#000' : '#fff';
    t.style.opacity    = '1';
    clearTimeout(t._tid);
    if (state !== 'loading') t._tid = setTimeout(() => { t.style.opacity = '0'; }, 3500);
  }

  async function runSync() {
    let key = localStorage.getItem(CITO_KEY_LS);
    if (!key) {
      key = prompt('Cito API Key 입력 (localStorage에 저장):');
      if (!key) return;
      key = key.trim();
      localStorage.setItem(CITO_KEY_LS, key);
    }

    const btn = document.getElementById('am-cito-btn');
    if (btn) btn.disabled = true;
    toast('Cito 조회 중…', 'loading');

    try {
      const res = await fetch(CITO_BASE + '/valorant/matches/results', {
        headers: { 'x-api-key': key },
      });
      if (!res.ok) {
        if (res.status === 401) localStorage.removeItem(CITO_KEY_LS);
        throw new Error('HTTP ' + res.status);
      }
      const json = await res.json();
      const all  = json?.data?.matches || [];

      /* 현재 페이지의 팀 코드 */
      const myA = normTag(typeof TEAM_A_CODE !== 'undefined' ? TEAM_A_CODE : '');
      const myB = normTag(typeof TEAM_B_CODE !== 'undefined' ? TEAM_B_CODE : '');
      if (!myA || !myB) throw new Error('팀 코드 확인 불가');

      /* 매칭 경기 탐색 */
      const apiM = all.find(m => {
        const t1 = normTag(m.teams?.team1_tag);
        const t2 = normTag(m.teams?.team2_tag);
        return (t1 === myA && t2 === myB) || (t1 === myB && t2 === myA);
      });
      if (!apiM) { toast('해당 경기를 찾지 못했습니다', 'err'); return; }

      /* team1 이 A인지 B인지 */
      const flipped = normTag(apiM.teams?.team1_tag) !== myA;

      const game0 = apiM.games?.[0];
      if (!game0) { toast('맵 데이터 없음', 'err'); return; }

      /* ── 1. 맵 이름 ─────────────────────────────── */
      const mapEn = game0.map || '';
      const mapKr = MAP_EN_KR[mapEn] || mapEn;
      if (mapKr && typeof vetoState !== 'undefined') {
        vetoState.maps[0] = mapKr;
        if (typeof saveVetoSyncState === 'function') saveVetoSyncState();
        if (typeof renderVeto       === 'function') renderVeto();
        if (typeof syncVetoMaps    === 'function') syncVetoMaps();
        /* 백엔드 동기화 */
        if (typeof VETO_SYNC_KEY !== 'undefined') _apiPost(VETO_SYNC_KEY, vetoState);
      }

      /* ── 2. 라운드 스코어 ────────────────────────── */
      const rawS1 = game0.team1Score ?? game0.team1_score ?? null;
      const rawS2 = game0.team2Score ?? game0.team2_score ?? null;
      if (rawS1 !== null && rawS2 !== null &&
          typeof maps !== 'undefined' && maps[0]) {
        const aScore = flipped ? rawS2 : rawS1;
        const bScore = flipped ? rawS1 : rawS2;
        maps[0].rtState.stats.aScore = aScore;
        maps[0].rtState.stats.bScore = bScore;
        if (typeof scoreState !== 'undefined' && scoreState.m1) {
          scoreState.m1.l = aScore;
          scoreState.m1.r = bScore;
          if (typeof applyScoreClasses === 'function') applyScoreClasses('m1');
        }
        if (typeof renderRoundTracker === 'function') renderRoundTracker(maps[0], 0);
        if (typeof saveStatsState     === 'function') saveStatsState(0);
        /* 백엔드 동기화 */
        if (typeof MATCH_KEY !== 'undefined') {
          _apiPost('stats:' + MATCH_KEY + ':0', {
            aScore, bScore,
            teamStats: maps[0].teamStats.map(ts => ({ label: ts.label, a: ts.a, b: ts.b })),
          });
        }
      }

      /* ── 3. 선수 데이터 ──────────────────────────── */
      const apiPlayers = game0.players || [];
      if (apiPlayers.length &&
          typeof maps !== 'undefined' && maps[0] &&
          typeof saveFieldSync === 'function') {

        const aPlayers = apiPlayers.filter(p => normTag(p.team_tag) === myA);
        const bPlayers = apiPlayers.filter(p => normTag(p.team_tag) === myB);

        function applyOne(apiP, mapIdx, side, sideIdx) {
          const globalIdx = side === 'a' ? sideIdx : 5 + sideIdx;
          const p = maps[mapIdx].players[globalIdx];
          if (!p) return;

          const nick    = apiP.handle || apiP.nick || apiP.slug || '';
          const agentEn = apiP.agent  || '';
          const agentKr = AGENT_EN_KR[agentEn] || agentEn;
          const k   = apiP.kills   ?? '-';
          const d   = apiP.deaths  ?? '-';
          const a   = apiP.assists ?? '-';
          const acs = apiP.acs     ?? null;
          const kda = (k !== '-' && d !== '-' && a !== '-') ? (k + '/' + d + '/' + a) : '';

          if (nick) {
            p.name = nick;
            saveFieldSync(mapIdx, globalIdx, 'name', nick);
          }
          if (agentKr) {
            p.agent = agentKr;
            if (typeof applyAgentData === 'function') applyAgentData(p);
            saveFieldSync(mapIdx, globalIdx, 'agent', agentKr);
            if (nick) saveFieldSync(mapIdx, globalIdx, 'name', nick);
          }
          if (kda) {
            p.kda = kda; p.k = k; p.d = d; p.a = a;
            saveFieldSync(mapIdx, globalIdx, 'kda', kda);
          }
          if (acs !== null) {
            p.acs = acs;
            saveFieldSync(mapIdx, globalIdx, 'acs', acs);
          }
        }

        aPlayers.forEach((ap, i) => { if (i < 5) applyOne(ap, 0, 'a', i); });
        bPlayers.forEach((bp, i) => { if (i < 5) applyOne(bp, 0, 'b', i); });

        if (typeof renderMap       === 'function') renderMap(maps[0], 0);
        if (typeof renderTeamStats === 'function') renderTeamStats(maps[0], 0);
      }

      toast('✓ Cito 데이터 적용 완료', 'ok');

    } catch (err) {
      console.error('[auto-match] Cito sync error:', err);
      toast('오류: ' + err.message, 'err');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  /* 버튼 삽입 */
  function addBtn() {
    if (document.getElementById('am-cito-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'am-cito-btn';
    btn.textContent = '⟳ Cito 자동 입력';
    btn.style.cssText = [
      'position:fixed;bottom:20px;right:20px',
      'font-family:\'Barlow Condensed\',sans-serif;font-size:12px;font-weight:700',
      'letter-spacing:.08em;text-transform:uppercase',
      'background:rgba(0,210,190,.12);border:1px solid rgba(0,210,190,.45)',
      'color:#00D2BE;padding:7px 16px;border-radius:3px',
      'cursor:pointer;z-index:5000;transition:all .15s',
    ].join(';');
    btn.onmouseenter = () => { btn.style.background = 'rgba(0,210,190,.26)'; };
    btn.onmouseleave = () => { btn.style.background = 'rgba(0,210,190,.12)'; };
    btn.onclick = runSync;
    document.body.appendChild(btn);
  }

  /* admin 감지 후 버튼 추가 */
  const tid = setInterval(() => {
    if (window.vctIsAdmin && window.vctIsAdmin()) {
      clearInterval(tid);
      addBtn();
    }
  }, 100);
  setTimeout(() => clearInterval(tid), 5000);
})();
