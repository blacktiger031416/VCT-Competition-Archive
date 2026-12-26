/* 경기 일정의 대회 로고 — 대회 유형·권역·Qualifier·Event Match 선택에 따라 정해진다 */
const VCTLogos = (() => {
  const A = '../assets/';
  const league = {
    Pacific: A + 'vct-pacific.webp', EMEA: A + 'vct-emea2027.svg',
    Americas: A + 'vct-americas.png', China: A + 'vct-cn.webp',
  };
  const masters = A + 'vct-logo-masters.svg', champions = A + 'vct-logo-champions.svg';
  /* [id, 이름, 국기] */
  const qualifiers = {
    Americas: [['na','NA','us'],['lan','LAN','mx'],['las','LAS','ar'],['brazil','BR','br']],
    EMEA: [['eu','EU','eu'],['tr','TR','tr'],['mena','MENA','sa']],
    Pacific: [['kr','KR','kr'],['jp','JP','jp'],['sa','SA','in'],['th','TH','th'],['vn','VN','vn'],['sea','SEA','ph'],['id','ID','id'],['oce','OCE','au']],
    China: [['cn','CN','cn']],
  };
  /* 새 Event Match는 여기에 추가 */
  const events = [
    ['blender2026','Project Blender 2026'],
    ['sem2026','Shanghai Esports Masters 2026'],
    ['rii2026','Radiant International Invitational 2026'],
    ['ges2026','Gwangju Esports Series Asia 2026'],
    ['rbhg2026','Red Bull Home Ground 2026'],
  ].map(([id, name]) => [id, name, A + name + '.png']);
  const flag = code => A + 'flags/' + code + '.svg';

  function logo(m) {
    if (m.type === 'Masters') return masters;
    if (m.type === 'Champions') return champions;
    if (m.type === 'Event Match') return (events.find(e => e[0] === m.sub) || [])[2] || '';
    if (m.type === 'Open Qualifier') {
      const q = (qualifiers[m.region] || []).find(q => q[0] === m.sub);
      return q ? flag(q[2]) : league[m.region] || '';
    }
    if (m.type === '기타') return '';
    return league[m.region] || '';
  }
  function eventName(m) {
    if (m.type === 'Kickoff' || m.type === 'Cups' || m.type === 'LCQ') return m.region + ' ' + m.type;
    if (m.type === 'Champions') return 'Champions Austin';
    if (m.type === 'Event Match') return (events.find(e => e[0] === m.sub) || [])[1] || '';
    if (m.type === 'Open Qualifier') {
      const q = (qualifiers[m.region] || []).find(q => q[0] === m.sub);
      return q ? q[1] + ' Open Qualifier' : '';
    }
    return '';
  }
  return { logo, eventName, qualifiers, events, flag, league };
})();
