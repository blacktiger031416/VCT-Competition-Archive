/* Radiant International Invitational 2026 — 참가팀·Ranking Stage 대진
   index, rii-ranking, blender-match 가 함께 사용 (색은 KickOff 와 같음) */
(function (g) {
  var B = '../assets/teams/VCT 2027/';
  g.RII_TEAMS = {};
  /* [약칭, 이름, 색, 로고, KickOff 로스터 권역 키] */
  [['LEV', 'LEVIATÁN',      '#69ABDC', 'VCT Americas/Americas_Partnership/LEV.png', 'las'],
   ['VIT', 'Team Vitality', '#FFFF00', 'VCT EMEA/EMEA_Partnership/VIT.png',         'eu'],
   ['GEN', 'Gen.G Esports', '#CFB887', 'VCT Pacific/Pacific_Partnership/GEN.png',   'KR'],
   ['AG',  'All Gamers',    '#DA251D', 'VCT CN/CN_Partnership/AG.svg',              'cn'],
   ['JDG', 'JD Gaming',     '#C8102F', 'VCT CN/CN_Partnership/JDG.svg',             'cn'],
   ['TE',  'Trace Esports', '#5880C5', 'VCT CN/CN_Partnership/TE.svg',              'cn']
  ].forEach(function (t) { g.RII_TEAMS[t[0]] = { abbr: t[0], name: t[1], color: t[2], logo: B + t[3], home: t[4] }; });

  g.RII_RANK_TEAMS = ['LEV', 'VIT', 'GEN', 'AG', 'JDG', 'TE'];
  g.RII_PO_TEAMS = ['LEV', 'TE', 'AG', 'VIT'];
  g.RII_DUOS = [['LEV', 'AG'], ['VIT', 'TE'], ['GEN', 'JDG']];   /* 타 권역 1팀 + CN 1팀 */
  /* maps: [a 조에서 나오는 팀, b 조에서 나오는 팀] — 5맵 전부 진행 */
  g.RII_MATCHES = {
    r1: { a: ['LEV', 'AG'],  b: ['VIT', 'TE'],  maps: [['LEV','VIT'], ['LEV','VIT'], ['AG','TE'],  ['AG','TE'],  ['LEV','TE']] },
    r2: { a: ['GEN', 'JDG'], b: ['LEV', 'AG'],  maps: [['GEN','LEV'], ['JDG','AG'],  ['JDG','AG'], ['GEN','AG'], ['GEN','LEV']] },
    r3: { a: ['VIT', 'TE'],  b: ['GEN', 'JDG'], maps: [['VIT','GEN'], ['TE','GEN'],  ['TE','JDG'], ['VIT','JDG'],['VIT','JDG']] }
  };
})(window);
