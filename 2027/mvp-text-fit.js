/**
 * mvp-text-fit.js — Match MVP 공통 Adaptive Text Fitting
 * 사용: pacific-match-mvp.js, americas-match-mvp.js (추후 EMEA, China에서도 재사용)
 *
 * 노출: window.MVPTextFit
 *   .fitAllFields(root, name, prefix)  — 모든 필드 피팅 (외부 호출용)
 *   .fitSingleLine(el, availW)         — 단일 라인 강제 피팅
 *   .fitName(el, name, prefix)         — 닉네임 (최대 2줄 분할)
 */
(function () {
  'use strict';

  var SAFE_RATIO    = 0.90; /* 좌우 각 5% 여백 → 텍스트 90% 사용 */
  var NAME_SPLIT_R  = 1.40; /* R > 1.4 → 2줄 분할 */

  /* ── 히든 프로브 (텍스트 너비 측정) ── */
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
    p.style.fontSize      = cs.fontSize;
    p.style.fontFamily    = cs.fontFamily;
    p.style.fontWeight    = cs.fontWeight;
    p.style.fontStyle     = cs.fontStyle;
    p.style.letterSpacing = cs.letterSpacing;
    p.textContent = text;
    return p.getBoundingClientRect().width;
  }

  function esc(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  /* ── 단일 라인 피팅: availW 안에 들어오도록 font-size 축소 ── */
  function fitSingleLine(el, availW) {
    if (!el || !el.isConnected || availW <= 0) return;
    var safeW = availW * SAFE_RATIO;
    el.style.fontSize  = '';
    el.style.whiteSpace = 'nowrap';
    var text  = el.textContent || '';
    if (!text.trim()) return;
    var textW = measureW(text, el);
    if (textW <= safeW) return;

    var basePx = parseFloat(getComputedStyle(el).fontSize);
    el.style.fontSize = (basePx * safeW / textW).toFixed(2) + 'px';

    /* 이탤릭 돌출 등 실제 렌더링 오차 보정 */
    el.getBoundingClientRect(); /* force layout */
    var actualW = el.getBoundingClientRect().width;
    if (actualW > safeW) {
      el.style.fontSize = (parseFloat(el.style.fontSize) * safeW / actualW).toFixed(2) + 'px';
    }
  }

  /* ── 닉네임 피팅: 단일 라인 축소 or 최대 2줄 분할 ── */
  function fitName(el, name, prefix) {
    if (!el || !el.isConnected || !name) return;

    /* 초기화 */
    el.style.fontSize     = '';
    el.style.whiteSpace   = 'nowrap';
    el.style.overflowWrap = 'normal';
    el.style.wordBreak    = 'normal';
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

    /* 사용 가능한 높이: body − 패딩 − 팀 배너 */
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

    var fullW  = measureW(name, el);
    var basePx = parseFloat(getComputedStyle(el).fontSize);
    var R      = fullW / safeW;

    /* Case 1: 기본 크기로 충분 */
    if (R <= 1.0) return;

    /* Case 2: 1.0 < R ≤ 1.4 — 폰트 축소, 한 줄 유지 */
    if (R <= NAME_SPLIT_R) {
      el.style.fontSize = (basePx / R).toFixed(2) + 'px';
      el.getBoundingClientRect();
      var actualW1 = el.getBoundingClientRect().width;
      if (actualW1 > safeW) {
        el.style.fontSize = (parseFloat(el.style.fontSize) * safeW / actualW1).toFixed(2) + 'px';
      }
      return;
    }

    /* Case 3: R > 1.4 — 균형 2줄 분할 */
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

    /* 세로 높이 검사: 2줄 × line-height(1.05) ≤ nameAreaH */
    var twoLineH = newPx * 1.05 * 2;
    if (twoLineH > nameAreaH) newPx = newPx * (nameAreaH / twoLineH);

    var spanSt = 'display:block;white-space:nowrap;word-break:normal;overflow-wrap:normal';
    el.style.fontSize     = newPx.toFixed(2) + 'px';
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
   */
  function fitAllFields(root, name, prefix) {
    if (!root || !root.isConnected) return;

    /* 닉네임 (최대 2줄) */
    var nameEl = root.querySelector('[data-field="name"]');
    if (nameEl) fitName(nameEl, name, prefix);

    /* 팀 배너: clip-path polygon(9%…91%) + 패딩 보정 → 유효 너비 70% */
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
        fitSingleLine(teamEl, identW * 0.70);
      }
    }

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

    /* Agent name: agent-info 너비 기준 */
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
    fitAllFields   : fitAllFields,
    getDivInnerW   : getDivInnerW,
    SAFE_RATIO     : SAFE_RATIO,
    NAME_SPLIT_R   : NAME_SPLIT_R,
  };
})();
