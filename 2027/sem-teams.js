/* Shanghai Esports Masters 2026 참가팀 — index 와 sem-playoffs 가 함께 사용 (색은 KickOff·OQ 와 같음) */
(function (g) {
  var LP = '../assets/teams/VCT 2027/Shanghai Esports Masters/';
  g.SEM_TEAMS = {};
  [['BLG', 'Bilibili Gaming', '#38D0F5'],
   ['DRG', 'Dragon Ranger Gaming', '#2E60F9'],
   ['EDG', 'EDward Gaming', '#221814'],
   ['FNC', 'Fnatic', '#FF5900']
  ].forEach(function (t) { g.SEM_TEAMS[t[0]] = { abbr: t[0], name: t[1], color: t[2], logo: LP + t[0] + '.png?v=1' }; });
})(window);
