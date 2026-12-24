/* OQ·KickOff 대진 페이지 공통 상단: 지도 왼쪽에 지역·단계 이동·참가팀 (region-hero-data.js 다음에 로드) */
(function () {
  var file = location.pathname.split('/').pop().replace(/(\.html)?$/, '.html');
  var page = (window.REGION_HERO || {})[file];
  var banner = document.getElementById('region-banner');
  if (!page || !banner) return;

  var css = document.createElement('style');
  css.textContent = [
    'body.has-rh .tb-right,body.has-rh .tb-meta{display:none}',
    'body.has-rh #region-banner{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;gap:1.5rem;min-height:0;padding:1.4rem 1.8rem}',
    '#region-banner>.rb-logo,#region-banner>.rb-info,#region-banner>.rb-divider,#region-banner>.rb-stats,#region-banner>.rb-bg-text{display:none!important}',
    'body.has-rh #region-banner .rb-map{display:flex;align-items:center;justify-content:flex-end;margin:0;align-self:center;height:auto;overflow:hidden}',
    'body.has-rh #region-banner .rb-map picture{display:flex;justify-content:flex-end;width:100%}',
    'body.has-rh #region-banner .rb-map img,body.has-rh #region-banner .rb-map>svg{position:static;width:100%;height:auto;max-width:800px;max-height:480px;object-fit:contain;object-position:right center}',
    '.rh{position:relative;z-index:2;min-width:0;font-family:"Barlow Condensed",sans-serif;color:#f4f6f8}',
    '.rh-eyebrow{font-size:13px;font-weight:700;letter-spacing:.24em;color:var(--g)}',
    '.rh-title{margin:.3rem 0 .7rem;font-size:clamp(30px,3.8vw,54px);font-weight:900;line-height:.98}',
    '.rh-title span{display:block;font-size:.5em;letter-spacing:.14em;color:rgba(255,255,255,.6);margin-top:.2rem}',
    '.rh-steps{display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.9rem}',
    '.rh-step{display:flex;align-items:center;gap:.45rem;padding:.35rem .7rem;border:1px solid rgba(255,255,255,.16);border-radius:3px;background:rgba(0,0,0,.25);color:rgba(255,255,255,.6);text-decoration:none;font-size:13px;font-weight:800;letter-spacing:.06em}',
    '.rh-step i{font-style:normal;font-size:10px;opacity:.7}',
    '.rh-step:hover{border-color:var(--g);color:#fff}',
    '.rh-step.on{background:var(--g);border-color:var(--g);color:#08090b}',
    '.rh-info{padding-left:.7rem;border-left:2px solid var(--g);margin-bottom:1rem}',
    '.rh-info b{display:block;font-size:19px;letter-spacing:.06em}',
    '.rh-info span{font-size:14px;color:rgba(255,255,255,.65);letter-spacing:.05em}',
    '.rh-label{font-size:11px;font-weight:700;letter-spacing:.2em;color:rgba(255,255,255,.5);margin-bottom:.5rem}',
    '.rh-teams{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.45rem;max-width:560px}',
    '.rh-teams.lots{grid-template-columns:repeat(8,minmax(0,1fr));gap:.3rem}',
    '.rh-team{display:flex;flex-direction:column;align-items:center;gap:.3rem;border:1px solid rgba(255,255,255,.12);border-radius:3px;background:rgba(0,0,0,.28);padding:.55rem .15rem .4rem;min-width:0}',
    '.rh-team img{width:40px;height:40px;object-fit:contain}',
    '.rh-team span{font-size:13px;font-weight:800;letter-spacing:.04em;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.rh-teams.lots img{width:30px;height:30px}.rh-teams.lots span{font-size:11px}',
    '@media(max-width:1000px){body.has-rh #region-banner{grid-template-columns:minmax(0,1fr)}.rh-teams,.rh-teams.lots{grid-template-columns:repeat(auto-fill,minmax(56px,1fr))}}'
  ].join('\n');
  document.head.appendChild(css);
  document.body.classList.add('has-rh');

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var text = function (sel) { var el = document.querySelector(sel); return el ? el.textContent.trim() : ''; };
  var cur = page.steps.filter(function (s) { return s.href === file; })[0] ||
            { name: text('.tb-title') };

  var box = document.createElement('div');
  box.className = 'rh';
  box.innerHTML =
    '<div class="rh-eyebrow">' + esc(text('.tb-eyebrow')) + '</div>' +
    '<h1 class="rh-title">' + esc(page.title) + (page.sub ? '<span>' + esc(page.sub) + '</span>' : '') + '</h1>' +
    '<div class="rh-steps">' + page.steps.map(function (s, i) {
      return '<a class="rh-step' + (s.href === file ? ' on' : '') + '" href="' + s.href + '"><i>' + ('0' + (i + 1)).slice(-2) + '</i>' + esc(s.name) + '</a>';
    }).join('') + '</div>' +
    '<div class="rh-info"><b>' + esc(cur.name) + '</b><span>' + esc(text('.tb-right') || text('.tb-meta')) + '</span></div>' +
    (page.teams.length ?
      '<div class="rh-label">' + esc(page.label) + ' · ' + page.teams.length + '</div>' +
      '<div class="rh-teams' + (page.teams.length > 8 ? ' lots' : '') + '">' + page.teams.map(function (t) {
        return '<div class="rh-team" title="' + esc(t[1]) + '"><img src="' + esc(t[2]) + '" alt="' + esc(t[0]) + '"><span>' + esc(t[0]) + '</span></div>';
      }).join('') + '</div>' : '');
  banner.insertBefore(box, banner.firstChild);
})();
