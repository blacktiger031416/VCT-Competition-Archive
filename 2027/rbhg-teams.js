/* Red Bull Home Ground 2026 참가팀·대진
   index, rbhg-groups, rbhg-playoffs, blender-match 가 함께 사용 (색은 KickOff·OQ 와 같음) */
(function (g) {
  var LP = '../assets/teams/VCT 2027/Red Bull Home Ground/';
  g.RBHG_TEAMS = {};
  /* [약칭, 이름, 색, KickOff·OQ 로스터 권역 키] */
  [['SEN',  'Sentinels',               '#E5052F', 'na'],
   ['LOUD', 'LOUD',                    '#02FF3D', 'br'],
   ['ZETA', 'ZETA DIVISION',           '#DDFD03', 'JP'],
   ['100T', '100 Thieves',             '#D21723', 'na'],
   ['SRB',  'Shopify Rebellion Black', '#000000', 'na'],
   ['FNC',  'FNATIC',                  '#FF5900', 'eu'],
   ['G2',   'G2 Esports',              '#ED2024', 'na'],
   ['ENVY', 'ENVY',                    '#1079F4', 'na'],
   ['T1',   'T1',                      '#E2002D', 'KR'],
   ['YFP',  'YFP',                     '#1031DF', 'na']
  ].forEach(function (t) { g.RBHG_TEAMS[t[0]] = { abbr: t[0], name: t[1], color: t[2], logo: LP + t[0] + '.png?v=1', home: t[3] }; });
  g.RBHG_LIST = ['SEN', 'LOUD', 'ZETA', '100T', 'SRB', 'FNC', 'G2', 'ENVY', 'T1', 'YFP'];
  g.RBHG_PO_TEAMS = ['LOUD', 'ENVY', 'G2', 'ZETA', 'FNC', 'SEN'];
  g.RBHG_GROUPS = {
    s: { name: 'SAGE', teams: ['SEN', 'LOUD', 'ZETA', '100T', 'SRB'], matches: [
      ['SRB','100T'], ['LOUD','SEN'], ['ZETA','SEN'], ['LOUD','100T'], ['SRB','ZETA'],
      ['SRB','LOUD'], ['100T','SEN'], ['SRB','SEN'], ['ZETA','LOUD'], ['ZETA','100T']] },
    b: { name: 'BRIMSTONE', teams: ['FNC', 'G2', 'ENVY', 'T1', 'YFP'], matches: [
      ['YFP','G2'], ['ENVY','FNC'], ['T1','G2'], ['YFP','FNC'], ['ENVY','T1'],
      ['FNC','G2'], ['ENVY','YFP'], ['T1','FNC'], ['ENVY','G2'], ['T1','YFP']] }
  };
})(window);
