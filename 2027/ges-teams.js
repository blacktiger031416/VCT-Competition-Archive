/* Gwangju Esports Series Asia 2026 (GES) 참가팀·대진
   index, ges-main, blender-match 가 함께 사용 (색은 KickOff·OQ 와 같음) */
(function (g) {
  var LP = '../assets/teams/VCT 2027/GES/';
  g.GES_TEAMS = {};
  /* [약칭, 이름, 색, KickOff·OQ 로스터 권역 키] */
  [['GEN', 'Gen.G Esports',     '#CFB887', 'KR'],
   ['NS',  'Nongshim RedForce', '#DE2027', 'KR'],
   ['RRQ', 'Rex Regum Qeon',    '#F3AA36', 'ID'],
   ['QTD', 'QT DIG∞',           '#E60013', 'JP']
  ].forEach(function (t) { g.GES_TEAMS[t[0]] = { abbr: t[0], name: t[1], color: t[2], logo: LP + t[0] + '.png?v=1', home: t[3] }; });
  g.GES_LIST = ['GEN', 'NS', 'RRQ', 'QTD'];
  g.GES_MATCHES = { m1: ['NS', 'RRQ'], m2: ['GEN', 'QTD'], m3: ['GEN', 'RRQ'], m4: ['NS', 'QTD'] };
})(window);
