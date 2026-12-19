/**
 * mvp-text-fit.js — Match MVP 공통 Adaptive Text Fitting
 * 사용: pacific-match-mvp.js, americas-match-mvp.js (추후 EMEA, China에서도 재사용)
 *
 * 노출: window.MVPTextFit
 *   .fitAllFields(root, name, prefix)  — 모든 필드 피팅 (외부 호출용)
 *   .fitSingleLine(el, availW)         — 단일 라인 강제 피팅 (통계 필드용)
 *   .fitName(el, name, prefix)         — 닉네임 (기본 65% 이상 → 한 줄, 미만 → 최대 2줄)
 *   .fitTeamName(el, availW)           — 팀 배너 (최대 2줄 공백 기준 분할)
 */
(function () {
  'use strict';

  var SAFE_RATIO   = 0.90;        /* 좌우 각 5% 여백 → 텍스트 90% 사용 */
  var NAME_MIN_R   = 0.65;        /* 닉네임 한 줄 최소 비율 (기본 크기의 65%) */
  /* R > 1/NAME_MIN_R(≈1.538) 일 때만 2줄 분할 */
  var NAME_SPLIT_R = 1 / NAME_MIN_R; /* ≈ 1.538 */
  var NAME_RIGHT_PAD = 20;       /* 닉네임 → AVG ACS 구분선 최소 여백(px) */

  /* ── 히든 프로브 (다중 split 후보 측정 — fitName / fitTeamName 전용) ── */
  var _probe = null;
  function _getProbe() {
    if (!_probe) {
      _probe = document.createElement('span');
      _probe.style.cssText =
        'position:fixed;left:-9999px;top:0;visibility:hidden;' +
        'white-space:nowrap;padding:0;border:0;margin:0;line-height:1';
      document.body.appendChild(_probe);
    }
    return _probe;
  }

  function measureW(text, refEl) {
    var cs = getComputedStyle(refEl);
    var p  = _getProbe();
    p.style.fontSize           = cs.fontSize;
    p.style.fontFamily         = cs.fontFamily;
    p.style.fontWeight         = cs.fontWeight;
    p.style.fontStyle          = cs.fontStyle;
    p.style.letterSpacing      = cs.letterSpacing;
    p.style.fontVariant        = cs.fontVariant;         /* tabular-nums 등 포함 */
    p.style.fontVariantNumeric = cs.fontVariantNumeric || '';
    p.textContent = text;
    return p.getBoundingClientRect().width;
  }

  function esc(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  /* ── 단일 라인 피팅 ─────────────────────────────────────────────
   * 실제 렌더링된 너비를 직접 측정하여 tabular-nums / kerning 등 완전 반영
   * ─────────────────────────────────────────────────────────────── */
  function fitSingleLine(el, availW) {
    if (!el || !el.isConnected || availW <= 0) return;
    var safeW = availW * SAFE_RATIO;
    el.style.fontSize   = '';
    el.style.whiteSpace = 'nowrap';
    if (!(el.textContent || '').trim()) return;

    /* getBoundingClientRect()는 항상 synchronous layout을 강제 → 정확한 실제 너비 */
    var actualW = el.getBoundingClientRect().width;
    if (actualW <= safeW) return;

    var basePx = parseFloat(getComputedStyle(el).fontSize);
    el.style.fontSize = (basePx * safeW / actualW).toFixed(2) + 'px';

    /* 이탤릭 돌출 등 2차 보정 */
    var corrW = el.getBoundingClientRect().width;
    if (corrW > safeW) {
      el.style.fontSize = (parseFloat(el.style.fontSize) * safeW / corrW).toFixed(2) + 'px';
    }
  }

  /* ── 닉네임 피팅 ────────────────────────────────────────────────
   * 기본 폰트 크기의 65% 이상에서 한 줄 표시 가능하면 한 줄 유지.
   * 그보다 작아야 하는 긴 닉네임만 균형 2줄로 분할.
   * ─────────────────────────────────────────────────────────────── */
  function fitName(el, name, prefix) {
    if (!el || !el.isConnected || !name) return;

    /* 초기화 */
    el.style.fontSize     = '';
    el.style.whiteSpace   = 'nowrap';
    el.style.overflowWrap = 'normal';
    el.style.wordBreak    = 'normal';
    el.style.lineHeight   = '';
    el.textContent = name;

    /* 사용 가능한 너비: winner 셀 − 로고 − gap */
    var ident    = el.parentElement;
    var winnerEl = ident && ident.parentElement;
    var logoEl   = winnerEl && winnerEl.querySelector('.' + prefix + '-logo');
    if (!winnerEl || !logoEl) return;

    var winnerW = winnerEl.getBoundingClientRect().width;
    var logoW   = logoEl.getBoundingClientRect().width;
    var gapVal  = parseFloat(getComputedStyle(winnerEl).gap) ||
                  parseFloat(getComputedStyle(winnerEl).columnGap) || 0;
    var availW  = Math.max(1, winnerW - logoW - (isNaN(gapVal) ? 0 : gapVal));
    var safeW   = availW * SAFE_RATIO;

    /* 사용 가능한 높이: body − 패딩 − 팀 배너 (fitTeamName이 먼저 실행된 뒤 측정) */
    var bodyEl    = ident.closest('.' + prefix + '-body');
    var bodyH     = bodyEl ? bodyEl.getBoundingClientRect().height : 0;
    var bodyCS    = bodyEl ? getComputedStyle(bodyEl) : null;
    var teamEl    = el.nextElementSibling;
    var teamH     = teamEl ? teamEl.getBoundingClientRect().height : 0;
    var nameAreaH = Math.max(40,
      bodyH
      - (bodyCS ? parseFloat(bodyCS.paddingTop)    : 0)
      - (bodyCS ? parseFloat(bodyCS.paddingBottom) : 0)
      - teamH - 6
    );

    /* 프로브 대신 실제 렌더링 너비 사용 (font-variant, kerning, 웹폰트 완전 반영) */
    var actualNameW = el.getBoundingClientRect().width;
    var basePx      = parseFloat(getComputedStyle(el).fontSize);
    var R           = actualNameW / safeW;

    /* Case 1: 기본 크기로 충분 */
    if (R <= 1.0) return;

    /* Case 2: 1.0 < R ≤ 1/0.65(≈1.538) — 한 줄 유지, 폰트 축소 */
    if (R <= NAME_SPLIT_R) {
      el.style.fontSize = (basePx / R).toFixed(2) + 'px';
      /* Post-render 보정 */
      var actualW1 = el.getBoundingClientRect().width;
      if (actualW1 > safeW) {
        el.style.fontSize = (parseFloat(el.style.fontSize) * safeW / actualW1).toFixed(2) + 'px';
      }
      return;
    }

    /* Case 3: R > 1.538 — 균형 2줄 분할 */
    function meas(t) { return measureW(t, el); }

    var line1, line2;
    var spacesRe = /\s+/g, sm, bestIdx = -1, bestDiff = Infinity;
    while ((sm = spacesRe.exec(name)) !== null) {
      var l1s = name.substring(0, sm.index).trim();
      var l2s = name.substring(sm.index + sm[0].length).trim();
      if (!l1s || !l2s) continue;
      var ds = Math.abs(meas(l1s) - meas(l2s));
      if (ds < bestDiff) { bestDiff = ds; bestIdx = sm.index; }
    }
    if (bestIdx >= 0) {
      line1 = name.substring(0, bestIdx).trim();
      line2 = name.substring(bestIdx).replace(/^\s+/, '');
    } else {
      /* 공백 없음: 가장 균형 잡힌 위치에서 문자 단위 분할 */
      var ci = 1, cd = Infinity;
      for (var j = 1; j < name.length; j++) {
        var dj = Math.abs(meas(name.substring(0, j)) - meas(name.substring(j)));
        if (dj < cd) { cd = dj; ci = j; }
      }
      line1 = name.substring(0, ci);
      line2 = name.substring(ci);
    }

    var maxLineW = Math.max(meas(line1), meas(line2));
    var newPx    = basePx * Math.min(1, safeW / maxLineW);

    /* 세로 높이 검사: 2줄 × line-height(1.0) ≤ nameAreaH */
    var lineH    = 1.0; /* 2줄 간격 최소화 */
    var twoLineH = newPx * lineH * 2;
    if (twoLineH > nameAreaH) newPx = newPx * (nameAreaH / twoLineH);

    var spanSt = 'display:block;white-space:nowrap;word-break:normal;overflow-wrap:normal';
    el.style.fontSize     = newPx.toFixed(2) + 'px';
    el.style.lineHeight   = String(lineH);
    el.style.whiteSpace   = 'normal';
    el.style.overflowWrap = 'normal';
    el.style.wordBreak    = 'normal';
    el.innerHTML = '<span style="' + spanSt + '">' + esc(line1) + '</span>' +
                   '<span style="' + spanSt + '">' + esc(line2) + '</span>';

    /* Post-render 오버플로우 보정 */
    el.getBoundingClientRect();
    var spans = el.querySelectorAll('span');
    var actualMaxW = 0;
    spans.forEach(function(s) { actualMaxW = Math.max(actualMaxW, s.getBoundingClientRect().width); });
    if (actualMaxW > safeW) {
      el.style.fontSize = (parseFloat(el.style.fontSize) * safeW / actualMaxW).toFixed(2) + 'px';
    }
    var actualH = el.getBoundingClientRect().height;
    if (actualH > nameAreaH) {
      el.style.fontSize = (parseFloat(el.style.fontSize) * nameAreaH / actualH).toFixed(2) + 'px';
    }
  }

  /* ── 팀 배너 피팅 ───────────────────────────────────────────────
   * 공백이 있으면 무조건 2줄 분할 (한 줄에 들어와도 분할).
   * 공백 없으면 한 줄 (너비 초과 시 최소 12px까지만 축소).
   * 분할 위치: 첫 줄 ≥ 두 번째 줄 & 너비 차이 최소.
   * availW: .{prefix}-ident 요소의 너비 (winnerW - logoW - gap)
   *
   * clip-path:polygon(9% 0,100% 0,91% 100%,0 100%) 보정:
   *   2줄 배너에서 각 줄 중앙 높이(≈25%/75%)의 슬란트 클립=6.75%
   *   → 양쪽 6.75% × 2 = 13.5% 가시영역 손실 + 최소 여백 24px(12px×2)
   *   단일 라인은 중앙(50%)에서 클립=4.5% × 2 = 9%
   * ─────────────────────────────────────────────────────────────── */
  var TEAM_CLIP_PCT = 0.09;    /* polygon 슬란트 비율 (9%) */
  var TEAM_SAFE_PX  = 12;      /* 텍스트↔클립 최소 여백 (px) */
  var TEAM_MIN_PX   = 12;      /* 절대 최솟값 (px) */

  function _teamSafeW(availW, twoLine) {
    /* 2줄: 각 줄 중앙 y ≈ 25%/75% → 슬란트 클립 = CLIP_PCT × 0.75 = 6.75% 양쪽
     * 단일: y = 50% → 슬란트 클립 = CLIP_PCT × 0.5 = 4.5% 양쪽
     * 최종 가시 너비 = availW × (1 - 2 × clip) - 2 × SAFE_PX */
    var clip = twoLine ? TEAM_CLIP_PCT * 0.75 : TEAM_CLIP_PCT * 0.5;
    return Math.max(1, availW * (1 - 2 * clip) - 2 * TEAM_SAFE_PX);
  }

  function fitTeamName(el, availW) {
    if (!el || !el.isConnected || availW <= 0) return;

    /* ── 원본 텍스트 보존 ──────────────────────────────────────────
     * fitTeamName이 재실행될 때 el.textContent를 읽으면
     * <span>NOT OUTDONE</span><span>ANYWHERE</span>의 textContent가
     * "NOT OUTDONEANYHERE"(공백 소실)로 돌아옴.
     * 최초 실행 시 원본 텍스트를 data 속성에 저장 → 항상 재사용.
     * ─────────────────────────────────────────────────────────────── */
    if (!el.dataset.origTeamName) {
      var raw = (el.textContent || '').trim();
      if (!raw) return;
      el.dataset.origTeamName = raw;
    }
    var text = el.dataset.origTeamName;
    if (!text) return;

    /* 초기화: 항상 원본 텍스트로 리셋 */
    el.style.fontSize      = '';
    el.style.whiteSpace    = 'nowrap';
    el.style.textAlign     = '';
    el.style.letterSpacing = '';
    el.textContent = text;

    var basePx = parseFloat(getComputedStyle(el).fontSize);
    /* 기본 글자가 작은 지역(EMEA식 소형 배너)에서는 최솟값이 기본 크기보다 커져 오히려 넘치므로 상대값으로 제한 */
    var TEAM_MIN_PX = Math.min(12, basePx * 0.6);

    /* 공백 위치 수집 */
    var spaces = [];
    var re = /\s+/g, sm2;
    while ((sm2 = re.exec(text)) !== null) {
      spaces.push({ s: sm2.index, e: sm2.index + sm2[0].length });
    }

    /* ── 공백 없음: 단일 라인 ── */
    if (!spaces.length) {
      var safeW1 = _teamSafeW(availW, false);
      var naturalW = measureW(text, el);
      if (naturalW > safeW1) {
        el.style.fontSize = Math.max(TEAM_MIN_PX, basePx * safeW1 / naturalW).toFixed(2) + 'px';
        /* Post-render 보정: measureW로 실제 텍스트 너비 재측정 */
        el.getBoundingClientRect();
        var corrW2 = measureW(text, el);
        if (corrW2 > safeW1) {
          el.style.fontSize = Math.max(TEAM_MIN_PX, parseFloat(getComputedStyle(el).fontSize) * safeW1 / corrW2).toFixed(2) + 'px';
        }
      }
      _applyTeamLetterSpacingAdjust(el);
      return;
    }

    /* ── 공백 있음: 항상 2줄 분할 ── */
    var safeW = _teamSafeW(availW, true);
    var splitIdx;

    if (spaces.length === 1) {
      splitIdx = 0;
    } else {
      /* 최적 분할: 첫 줄 ≥ 두 번째 줄 & 너비 차이 최소 */
      var validIdx = -1, validDiff = Infinity;
      var anyIdx   = -1, anyDiff   = Infinity;

      for (var i = 0; i < spaces.length; i++) {
        var l1c = text.substring(0, spaces[i].s).trim();
        var l2c = text.substring(spaces[i].e).trim();
        if (!l1c || !l2c) continue;

        var w1 = measureW(l1c, el);
        var w2 = measureW(l2c, el);
        var diff = Math.abs(w1 - w2);

        if (w1 >= w2 && diff < validDiff) { validDiff = diff; validIdx = i; }
        if (diff < anyDiff)               { anyDiff   = diff; anyIdx   = i; }
      }

      splitIdx = validIdx >= 0 ? validIdx : anyIdx;
    }

    var line1t = text.substring(0, spaces[splitIdx].s).trim();
    var line2t = text.substring(spaces[splitIdx].e).trim();

    /* 가장 긴 줄이 safeW 초과 시 폰트 축소 */
    var maxLW = Math.max(measureW(line1t, el), measureW(line2t, el));
    if (maxLW > safeW) {
      el.style.fontSize = Math.max(TEAM_MIN_PX, basePx * safeW / maxLW).toFixed(2) + 'px';
    }

    el.style.whiteSpace = 'normal';
    el.style.textAlign  = 'center';

    var spanSt = 'display:block;white-space:nowrap;text-align:center';
    el.innerHTML = '<span style="' + spanSt + '">' + esc(line1t) + '</span>' +
                   '<span style="' + spanSt + '">' + esc(line2t) + '</span>';

    /* ── Post-render 보정: measureW로 정확한 텍스트 너비 재측정 ──
     * span.getBoundingClientRect().width는 display:block 시 컨테이너 너비를
     * 반환할 수 있어 부정확. measureW(probe 기반)가 텍스트 너비 기준으로 정확. */
    el.getBoundingClientRect(); /* force layout */
    var postMaxW = Math.max(measureW(line1t, el), measureW(line2t, el));
    if (postMaxW > safeW) {
      el.style.fontSize = Math.max(TEAM_MIN_PX, parseFloat(getComputedStyle(el).fontSize) * safeW / postMaxW).toFixed(2) + 'px';
      /* 2차 보정 (이탤릭 돌출, kern 등) */
      el.getBoundingClientRect();
      var postMaxW2 = Math.max(measureW(line1t, el), measureW(line2t, el));
      if (postMaxW2 > safeW) {
        el.style.fontSize = Math.max(TEAM_MIN_PX, parseFloat(getComputedStyle(el).fontSize) * safeW / postMaxW2).toFixed(2) + 'px';
      }
    }

    _applyTeamLetterSpacingAdjust(el);
  }

  /* 폰트가 작을 때 자간 소폭 축소 (가독성 확보) */
  function _applyTeamLetterSpacingAdjust(el) {
    var fPx = parseFloat(getComputedStyle(el).fontSize);
    var BASE_LS = 0.20; /* .amvp-team/.pmvp-team 기본 letter-spacing */
    var MIN_LS  = 0.08; /* 최솟값 */
    if (fPx < 16) {
      /* 16px → 0.20em, 12px → 0.08em 선형 보간 */
      var t  = Math.max(0, Math.min(1, (fPx - TEAM_MIN_PX) / (16 - TEAM_MIN_PX)));
      var ls = MIN_LS + t * (BASE_LS - MIN_LS);
      el.style.letterSpacing = ls.toFixed(3) + 'em';
    } else {
      el.style.letterSpacing = '';
    }
  }

  /* ── 팀 배너 텍스트 색상 — 상대 휘도(WCAG) 기준 흑/백 자동 선택 ── */
  function teamTextColor(hex) {
    if (!hex) return '#fff';
    hex = String(hex).replace(/^#/, '');
    if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
    if (hex.length !== 6 || /[^0-9a-f]/i.test(hex)) return '#fff';
    var r = parseInt(hex.substr(0,2),16);
    var g = parseInt(hex.substr(2,2),16);
    var b = parseInt(hex.substr(4,2),16);
    function lin(c) { c/=255; return c<=0.03928 ? c/12.92 : Math.pow((c+0.055)/1.055,2.4); }
    var L = 0.2126*lin(r) + 0.7152*lin(g) + 0.0722*lin(b);
    /* L < 0.179 → 흰색이 더 높은 대비, L ≥ 0.179 → 검은색이 더 높은 대비 */
    return L < 0.179 ? '#fff' : '#000';
  }

  /* ── 이탤릭 돌출 포함 시각적 우측 경계 측정 (Range API) ── */
  function _getVisualRight(el) {
    try {
      if (el.childElementCount > 0) {
        var maxR = 0;
        el.querySelectorAll('span').forEach(function(s) {
          var rng = document.createRange();
          rng.selectNodeContents(s);
          var vr = rng.getBoundingClientRect();
          if (vr.right > maxR) maxR = vr.right;
        });
        return maxR || el.getBoundingClientRect().right;
      }
      var rng = document.createRange();
      rng.selectNodeContents(el);
      return rng.getBoundingClientRect().right || el.getBoundingClientRect().right;
    } catch(e) {
      return el.getBoundingClientRect().right;
    }
  }

  /* ── 닉네임 우측 여백 보정 — fitName 직후 호출 ── */
  function _enforceRightPad(nameEl) {
    if (!nameEl || !nameEl.isConnected) return;
    var ident = nameEl.parentElement;
    if (!ident) return;
    var identRight = ident.getBoundingClientRect().right;
    var visualRight = _getVisualRight(nameEl);
    var gap = identRight - visualRight;
    if (gap >= NAME_RIGHT_PAD) return;
    var excess = NAME_RIGHT_PAD - gap;
    var curPx = parseFloat(getComputedStyle(nameEl).fontSize);
    var nameLeft = nameEl.getBoundingClientRect().left;
    var curW = visualRight - nameLeft;
    if (curW > excess) {
      nameEl.style.fontSize = (curPx * (curW - excess) / curW).toFixed(2) + 'px';
    }
  }

  /* ── div 내부 너비 (padding 제외) ── */
  function getDivInnerW(divEl) {
    if (!divEl) return 0;
    var rect = divEl.getBoundingClientRect();
    var cs   = getComputedStyle(divEl);
    return Math.max(1,
      rect.width
      - parseFloat(cs.paddingLeft  || 0)
      - parseFloat(cs.paddingRight || 0)
    );
  }

  /**
   * fitAllFields(root, name, prefix)
   * MVP 카드 내 모든 텍스트 필드에 피팅 적용
   *   prefix: 'pmvp' (Pacific) | 'amvp' (Americas) | …
   *
   * 실행 순서: 팀 배너 → 닉네임 → 통계 필드
   * (팀 배너 높이 확정 후 닉네임 가용 세로 공간 계산)
   */
  function fitAllFields(root, name, prefix) {
    if (!root || !root.isConnected) return;

    /* ── 1. 팀 배너 먼저 (닉네임이 가용 높이 계산에 팀 높이를 사용하므로) ── */
    var teamEl = root.querySelector('[data-field="team"]');
    if (teamEl) {
      var identEl  = teamEl.parentElement;
      var winnerEl = identEl && identEl.parentElement;
      var logoEl   = winnerEl && winnerEl.querySelector('.' + prefix + '-logo');
      if (winnerEl && logoEl) {
        var winnerW = winnerEl.getBoundingClientRect().width;
        var logoW   = logoEl.getBoundingClientRect().width;
        var gapV    = parseFloat(getComputedStyle(winnerEl).gap) || 0;
        var identW  = Math.max(1, winnerW - logoW - gapV);
        fitTeamName(teamEl, identW);
      }
    }

    /* ── 2. 닉네임 (팀 배너 높이 확정 후) ── */
    var nameEl = root.querySelector('[data-field="name"]');
    if (nameEl) {
      fitName(nameEl, name, prefix);
      _enforceRightPad(nameEl); /* 이탤릭 돌출 포함 우측 여백 보정 */
    }

    /* ── 3. 통계 필드 (실제 렌더 너비 기준 단일 라인) ── */

    /* AVG ACS */
    var avgEl = root.querySelector('[data-field="avg"]');
    if (avgEl) {
      var avgDiv = avgEl.closest('.' + prefix + '-average') ||
                   avgEl.closest('.' + prefix + '-div');
      if (avgDiv) fitSingleLine(avgEl, getDivInnerW(avgDiv));
    }

    /* Maps Played */
    var mapsEl = root.querySelector('[data-field="maps"]');
    if (mapsEl) {
      var mapsDiv = mapsEl.closest('.' + prefix + '-average') ||
                    mapsEl.closest('.' + prefix + '-div');
      if (mapsDiv) fitSingleLine(mapsEl, getDivInnerW(mapsDiv));
    }

    /* Agent name */
    var agentEl = root.querySelector('[data-field="agent"]');
    if (agentEl) {
      var agentInfo = agentEl.closest('.' + prefix + '-agent-info');
      if (agentInfo) fitSingleLine(agentEl, agentInfo.getBoundingClientRect().width);
    }

    /* Best Map */
    var mapEl = root.querySelector('[data-field="bestMap"]');
    if (mapEl) {
      var mapInfo = mapEl.closest('.' + prefix + '-agent-info');
      if (mapInfo) fitSingleLine(mapEl, mapInfo.getBoundingClientRect().width);
    }

    /* K / D / A */
    var kdaEl = root.querySelector('[data-field="kda"]');
    if (kdaEl) {
      var kdaDiv = kdaEl.closest('.' + prefix + '-kda') ||
                   kdaEl.closest('.' + prefix + '-div');
      if (kdaDiv) fitSingleLine(kdaEl, getDivInnerW(kdaDiv));
    }

    /* Peak ACS */
    var peakEl = root.querySelector('[data-field="peak"]');
    if (peakEl) {
      var peakDiv = peakEl.closest('.' + prefix + '-peak') ||
                    peakEl.closest('.' + prefix + '-div');
      if (peakDiv) fitSingleLine(peakEl, getDivInnerW(peakDiv));
    }
  }

  window.MVPTextFit = {
    measureW       : measureW,
    fitSingleLine  : fitSingleLine,
    fitName        : fitName,
    fitTeamName    : fitTeamName,
    fitAllFields   : fitAllFields,
    getDivInnerW   : getDivInnerW,
    teamTextColor  : teamTextColor,
    SAFE_RATIO     : SAFE_RATIO,
    NAME_SPLIT_R   : NAME_SPLIT_R,
    TEAM_CLIP_PCT  : TEAM_CLIP_PCT,
    TEAM_SAFE_PX   : TEAM_SAFE_PX,
  };
})();
