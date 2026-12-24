/**
 * roster-team-color.js
 * OQ · KickOff 로스터 모달에 Project Blender 방식의 팀컬러 적용
 * (배너·프로필 그라데이션, 메인 슬롯 번호칸). 로스터 모달 스크립트 뒤에 불러올 것.
 */
(function () {
  /* 모달 클래스 → 테마별 어두운 바탕색 */
  var THEMES = { rv2m: '#0e1d29', amrm: '#21160d', cnrm: '#170e10', emv2m: '#131d11' };

  var css = Object.keys(THEMES).map(function (c) {
    var base = THEMES[c];
    var P = '.' + c + '.' + c + '.' + c;                 /* 모달 기본 스타일보다 우선 */
    var M = P + ' [id$="-mainrows"]';
    var mix = function (pct, to) { return 'color-mix(in srgb,var(--team) ' + pct + '%,' + (to || base) + ')'; };
    return [
      P + ' .hero{background:linear-gradient(105deg,' + mix(55) + ',' + mix(24) + ' 40%,' + mix(5) + ' 68%,' + base + ')}',
      P + ' .hero-crest{background:linear-gradient(145deg,' + mix(34) + ',' + base + ' 90%);border-color:var(--team)}',
      P + ' .profilehero{background:linear-gradient(111deg,' + mix(45) + ',' + mix(16) + ' 58%,' + base + ');border-color:' + mix(60, '#555') + '}',
      M + ' .player .openplayer{padding:0 12px 0 0;gap:13px}',
      M + ' .vacant{padding:0 12px 0 0;overflow:hidden;border-color:' + mix(35, '#454545') + '}',
      M + ' .idx{position:relative;display:grid;place-items:center;align-self:stretch;flex:0 0 46px;min-width:46px;min-height:47px;' +
        'font-weight:700;font-size:15px;color:#fff;text-shadow:0 1px 3px #000a;' +
        'background:linear-gradient(120deg,' + mix(62) + ',' + mix(30) + ');clip-path:polygon(0 0,100% 0,100% 65%,72% 100%,0 100%)}',
      M + ' .idx:after{content:"";position:absolute;width:15px;height:2px;bottom:7px;left:6px;background:var(--team)}',
      M + ' .player{border-color:' + mix(45, '#454545') + '}',
      M + ' .player.selected{border-color:var(--team);background:linear-gradient(108deg,' + mix(30) + ',' + mix(8) + ' 55%,' + base + ')}',
      M + ' .player.selected:before{background:var(--team);box-shadow:0 0 10px var(--team)}',
      M + ' .player.selected .idx{background:var(--team);color:var(--on-team,#fff);text-shadow:none}',
      M + ' .player.selected .idx:after{background:var(--on-team,#fff)}',
      P + ' .cap-bars i.filled{background:var(--team);box-shadow:0 0 6px var(--team)}'
    ].join('\n');
  }).join('\n');

  var styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  /* 팀컬러 위 글자색: 밝은 색이면 검정 */
  function setOnTeam() {
    Object.keys(THEMES).forEach(function (c) {
      document.querySelectorAll('.' + c).forEach(function (el) {
        var h = el.style.getPropertyValue('--team').trim().replace('#', '');
        if (h.length === 3) h = h.replace(/./g, '$&$&');
        var n = parseInt(h, 16);
        if (h.length !== 6 || isNaN(n)) return;
        var light = 0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255) > 150;
        el.style.setProperty('--on-team', light ? '#111419' : '#fff');
      });
    });
  }
  ['openRosterV2', 'openRosterAm', 'openRosterCn', 'openRosterEmea'].forEach(function (fn) {
    var open = window[fn];
    if (!open) return;
    window[fn] = function () { open.apply(this, arguments); setOnTeam(); };
  });
})();
