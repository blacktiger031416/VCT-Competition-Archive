/* Radiant International Invitational 2026 Ranking Stage 상세 경기 — 2팀 1조, 맵마다 다른 팀이 나옴.
   blender-match.html 의 화면 적용 뒤에 호출되어 조 로고·맵별 팀을 덮어씀 */
function riiImg(abbr) { var t = RII_TEAMS[abbr]; return { src: t.logo, alt: abbr }; }

/* 한 쪽에 로고 2개: 원래 img 뒤에 두 번째 img 를 붙임 */
function riiDuoLogos(img, duo) {
  if (!img) return;
  Object.assign(img, riiImg(duo[0]));
  var second = img.nextElementSibling;
  if (!second || !second.classList.contains('rii-second')) {
    second = img.cloneNode(false);
    second.removeAttribute('id');
    second.classList.add('rii-second');
    img.after(second);
  }
  Object.assign(second, riiImg(duo[1]));
}

function riiApplyUI(match) {
  riiDuoLogos(document.getElementById('mo-logo-a'), match.a);
  riiDuoLogos(document.getElementById('mo-logo-b'), match.b);
  match.maps.forEach(function (pair, i) {
    var card = document.getElementById('map-' + (i + 1));
    if (!card) return;
    var A = RII_TEAMS[pair[0]], B = RII_TEAMS[pair[1]];
    card.style.setProperty('--color-a', A.color);
    card.style.setProperty('--color-b', B.color);
    card.style.setProperty('--color-a-rgb', hexRgb(A.color));
    card.style.setProperty('--color-b-rgb', hexRgb(B.color));
    card.querySelectorAll('.sb-logo-a').forEach(function (el) { Object.assign(el, riiImg(pair[0])); });
    card.querySelectorAll('.sb-logo-b').forEach(function (el) { Object.assign(el, riiImg(pair[1])); });
    card.querySelectorAll('.sb-name-a').forEach(function (el) { el.textContent = pair[0]; });
    card.querySelectorAll('.sb-name-b').forEach(function (el) { el.textContent = pair[1]; });
    card.querySelectorAll('.sb-th-a').forEach(function (el) { el.textContent = pair[0] + ' · K / D / A'; });
    card.querySelectorAll('.sb-th-b').forEach(function (el) { el.textContent = 'K / D / A · ' + pair[1]; });
  });
}

/* 승부 예측 막대의 조 로고 2개 */
function riiApplyPred(match) {
  riiDuoLogos(document.querySelector('.mo-pred-a .mo-pred-logo'), match.a);
  riiDuoLogos(document.querySelector('.mo-pred-b .mo-pred-logo'), match.b);
}
