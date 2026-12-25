/* 이벤트 대진 페이지 공통 상단: 지도 왼쪽에 대회 정보·단계 이동·참가팀
   <script src="event-hero.js" data-event="blender|sem|rii|ges|rbhg" data-stage="p1|p2g|p2b|p3|po|group"> (팀 스크립트 뒤에 로드) */
(function () {
  var me = document.currentScript.dataset;
  var EVENTS = {
    blender: {
      city: 'PARIS', title: 'PROJECT BLENDER<br>2026',
      colors: ['#ff302a', '#ff7923', '#ffe82a', '#19e6bd'],
      teams: function () { return window.BLENDER_TEAMS; },
      stages: [
        { id: 'p1',  name: 'PHASE 1',             href: 'blender-phase1.html',         info: '64팀 · Single Elimination · Bo1',        next: '결승 진출 2팀 → Phase 2',  list: function () { return [].concat.apply([], window.BLENDER_DRAW); } },
        { id: 'p2g', name: 'PHASE 2 GROUP STAGE', href: 'blender-phase2-groups.html',  info: '8팀 · 2개 조 Round Robin · Bo3',         next: '각 조 상위 2팀 → Bracket', list: function () { return window.BLENDER_P2; } },
        { id: 'p2b', name: 'PHASE 2 BRACKET',     href: 'blender-phase2-bracket.html', info: '4팀 · Single Elimination · Bo3',         next: '결승 진출 2팀 → Phase 3',  list: function () { return window.BLENDER_P2B; } },
        { id: 'p3',  name: 'PHASE 3',             href: 'blender-phase3.html',         info: '8팀 · Single Elimination · Bo3',         next: 'Grand Final Bo5',          list: function () { return window.BLENDER_P3; } }
      ]
    },
    rii: {
      city: 'XIAMEN', title: 'RADIANT INTERNATIONAL<br>INVITATIONAL 2026',
      colors: ['#ffffff', '#d5d9df', '#a9afb8', '#7d838c'],
      teams: function () { return window.RII_TEAMS; },
      stages: [
        { id: 'rank', name: 'RANKING STAGE', href: 'rii-ranking.html', info: '6팀 · 2팀 1조 · Bo5 전 맵 진행', next: '맵 패배가 가장 많은 조 탈락', list: function () { return window.RII_RANK_TEAMS; } },
        { id: 'po',   name: 'PLAYOFFS', href: 'rii-playoffs.html', info: '4팀 · Single Elimination', next: '전 경기 Bo5', list: function () { return window.RII_PO_TEAMS; } }
      ]
    },
    ges: {
      city: 'GWANGJU', title: 'GWANGJU ESPORTS<br>SERIES ASIA 2026',
      colors: ['#ffffff', '#d5d9df', '#a9afb8', '#7d838c'],
      teams: function () { return window.GES_TEAMS; },
      stages: [
        { id: 'main', name: 'MAIN EVENT', href: 'ges-main.html', info: '4팀 · 1개 조 · Bo3', next: '조 1위 우승', list: function () { return window.GES_LIST; } }
      ]
    },
    rbhg: {
      city: 'LOS ANGELES', title: 'RED BULL HOME<br>GROUND 2026',
      colors: ['#ffffff', '#c1c6cd', '#929ba6', '#e7eaee'],
      teams: function () { return window.RBHG_TEAMS; },
      stages: [
        { id: 'group', name: 'GROUP STAGE', href: 'rbhg-groups.html', cols: 5, info: '10팀 · 2개 조 · Bo3', next: '각 조 상위 3팀 → PlayOffs', list: function () { return window.RBHG_LIST; } },
        { id: 'po',    name: 'PLAYOFFS', href: 'rbhg-playoffs.html', cols: 3, info: '6팀 · Single Elimination', next: '8강 Bo1 · 4강 Bo3 · 결승 Bo5', list: function () { return window.RBHG_PO_TEAMS; } }
      ]
    },
    sem: {
      city: 'SHANGHAI', title: 'SHANGHAI ESPORTS<br>MASTERS 2026',
      colors: ['#f5a03b', '#c9377e', '#429ccc', '#6558a7'],
      teams: function () { return window.SEM_TEAMS; },
      stages: [
        { id: 'po', name: 'PLAYOFFS', href: 'sem-playoffs.html', info: '4팀 · Single Elimination · Bo3', next: 'Grand Final Bo5', list: function () { return ['DRG', 'FNC', 'BLG', 'EDG']; } }
      ]
    }
  };
  var ev = EVENTS[me.event], banner = document.getElementById('ev-banner');
  if (!ev || !banner) return;
  var cur = ev.stages.filter(function (s) { return s.id === me.stage; })[0];
  var T = ev.teams(), list = cur.list();
  var size = list.length > 16 ? 'many' : list.length > 4 ? 'mid' : 'few';

  var steps = ev.stages.map(function (s, i) {
    return '<a class="eh-step' + (s === cur ? ' on' : '') + '" href="' + s.href + '"><i>0' + (i + 1) + '</i>' + s.name + '</a>';
  }).join('');
  var teams = list.map(function (a) {
    var t = T[a];
    return '<div class="eh-team" title="' + t.name + '"><img src="' + t.logo + '" alt="' + a + '"><span>' + a + '</span></div>';
  }).join('');

  var box = document.createElement('div');
  box.className = 'eh';
  box.innerHTML =
    '<div class="eh-eyebrow">EVENT MATCH · ' + ev.city + '</div>' +
    '<h1 class="eh-title">' + ev.title + '</h1>' +
    '<div class="eh-bar">' + ev.colors.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</div>' +
    '<div class="eh-steps">' + steps + '</div>' +
    '<div class="eh-info"><b>' + cur.name + '</b><span>' + cur.info + '</span><span>' + cur.next + '</span></div>' +
    '<div class="eh-label">PARTICIPATING TEAMS · ' + list.length + '</div>' +
    '<div class="eh-teams ' + size + '"' + (cur.cols ? ' style="grid-template-columns:repeat(' + cur.cols + ',minmax(0,1fr))"' : '') + '>' + teams + '</div>';
  banner.insertBefore(box, banner.firstChild);
})();
