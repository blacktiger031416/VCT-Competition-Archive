/* KickOff 2027 참가팀 — 메인 지도(index.html)와 경기 예정(upcoming.html)이 함께 쓴다. */
window.KICKOFF_TEAMS = (function () {
  const BASE = '../assets/teams/VCT 2027';
  const partners = {
    americas:[
      {abbr:'100T', name:'100 Thieves',    logo:`${BASE}/VCT Americas/Americas_Partnership/100T.svg`,  sub:'NA', color:'#D21723'},
      {abbr:'G2',   name:'G2 Esports',     logo:`${BASE}/VCT Americas/Americas_Partnership/G2.png`,    sub:'NA', color:'#ED2024'},
      {abbr:'NRG',  name:'NRG',            logo:`${BASE}/VCT Americas/Americas_Partnership/NRG.png`,   sub:'NA', color:'#F63D0B'},
      {abbr:'KRÜ',  name:'KRÜ Esports',   logo:`${BASE}/VCT Americas/Americas_Partnership/KRÜ.svg`,   sub:'LAS', color:'#FF1393'},
      {abbr:'SEN',  name:'Sentinels',      logo:`${BASE}/VCT Americas/Americas_Partnership/SEN.svg`,   sub:'NA', color:'#E5052F'},
      {abbr:'LEV',  name:'LEVIATÁN',       logo:`${BASE}/VCT Americas/Americas_Partnership/LEV.png`,   sub:'LAS', color:'#69ABDC'},
      {abbr:'LOUD', name:'LOUD',           logo:`${BASE}/VCT Americas/Americas_Partnership/LOUD.webp`, sub:'BR', color:'#02FF3D'},
      {abbr:'MIBR', name:'Made In Brazil', logo:`${BASE}/VCT Americas/Americas_Partnership/MIBR.png`,  sub:'BR', color:'#0F183F'},
    ],
    emea:[
      {abbr:'VIT', name:'Team Vitality', logo:`${BASE}/VCT EMEA/EMEA_Partnership/VIT.png`,  sub:'EU', color:'#FFFF00'},
      {abbr:'KC',  name:'Karmine Corp',  logo:`${BASE}/VCT EMEA/EMEA_Partnership/KC.png`,   sub:'EU', color:'#00CCFF'},
      {abbr:'TL',  name:'Team Liquid',   logo:`${BASE}/VCT EMEA/EMEA_Partnership/TL.png`,   sub:'EU', color:'#041536'},
      {abbr:'FNC', name:'Fnatic',        logo:`${BASE}/VCT EMEA/EMEA_Partnership/FNC.svg`,  sub:'EU', color:'#FF5900'},
      {abbr:'TH',  name:'Team Heretics', logo:`${BASE}/VCT EMEA/EMEA_Partnership/TH.svg`,   sub:'EU', color:'#CE9340'},
      {abbr:'M8',  name:'Gentle Mates',  logo:`${BASE}/VCT EMEA/EMEA_Partnership/M8.svg`,   sub:'EU', color:'#B8F600'},
      {abbr:'BBL', name:'BBL Esports',   logo:`${BASE}/VCT EMEA/EMEA_Partnership/BBL.svg`,  sub:'TR', color:'#2A0C44'},
      {abbr:'FUT', name:'FUT Esports',   logo:`${BASE}/VCT EMEA/EMEA_Partnership/FUT.webp`, sub:'TR', color:'#121824'},
    ],
    pacific:[
      {abbr:'T1',   name:'T1',             logo:`${BASE}/VCT Pacific/Pacific_Partnership/T1.webp`,   sub:'KR', color:'#E2002D'},
      {abbr:'GEN',  name:'Gen.G Esports',  logo:`${BASE}/VCT Pacific/Pacific_Partnership/GEN.png`,   sub:'KR', color:'#CFB887'},
      {abbr:'CR',   name:'Crazy Raccoon',  logo:`${BASE}/VCT Pacific/Pacific_Partnership/CR.png`,    sub:'JP', color:'#D10029'},
      {abbr:'ZETA', name:'ZETA Division',  logo:`${BASE}/VCT Pacific/Pacific_Partnership/ZETA.png`,  sub:'JP', color:'#DDFD03'},
      {abbr:'GAM',  name:'GAM Esports',    logo:`${BASE}/VCT Pacific/Pacific_Partnership/GAM.svg`,   sub:'VN', color:'#FDC005'},
      {abbr:'FS',   name:'FULL SENSE',     logo:`${BASE}/VCT Pacific/Pacific_Partnership/FS.svg`,    sub:'TH', color:'#FF4101'},
      {abbr:'RRQ',  name:'Rex Regum Qeon', logo:`${BASE}/VCT Pacific/Pacific_Partnership/RRQ.svg`,   sub:'ID', color:'#F3AA36'},
      {abbr:'PRX',  name:'Paper Rex',      logo:`${BASE}/VCT Pacific/Pacific_Partnership/PRX.webp`,  sub:'SEA', color:'#FF0066'},
    ],
    cn:[
      {abbr:'EDG', name:'EDward Gaming',   logo:`${BASE}/VCT CN/CN_Partnership/EDG.png`,  sub:'CN', color:'#221814'},
      {abbr:'JDG', name:'JD Gaming',       logo:`${BASE}/VCT CN/CN_Partnership/JDG.svg`,  sub:'CN', color:'#C8102F'},
      {abbr:'TYL', name:'TYLOO',           logo:`${BASE}/VCT CN/CN_Partnership/TLY.webp`, sub:'CN', color:'#D40133'},
      {abbr:'AG',  name:'All Gamers',      logo:`${BASE}/VCT CN/CN_Partnership/AG.svg`,   sub:'CN', color:'#DA251D'},
      {abbr:'TE',  name:'Trace Esports',   logo:`${BASE}/VCT CN/CN_Partnership/TE.svg`,   sub:'CN', color:'#5880C5'},
      {abbr:'XLG', name:'Xi Lai Gaming',   logo:`${BASE}/VCT CN/CN_Partnership/XLG.webp`, sub:'CN', color:'#02FFC1'},
      {abbr:'WBG', name:'Weibo Gaming',    logo:`${BASE}/VCT CN/CN_Partnership/WBG.png`,  sub:'CN', color:'#F79822'},
      {abbr:'BLG', name:'Bilibili Gaming', logo:`${BASE}/VCT CN/CN_Partnership/BLG.png`,  sub:'CN', color:'#38D0F5'},
    ],
  };
  const oq = {
    americas:[
        {abbr:'SRB', name:'Shopify Rebellion Black', logo:`${BASE}/VCT Americas/Americas_OQ/North America/SRB.png`, sub:'NA', color:'#000000',  oqLabel:'NA Open Qualifier'},
        {abbr:'2G',  name:'2GAME Esports',           logo:`${BASE}/VCT Americas/Americas_OQ/Brazil/2G.png`,         sub:'BR', color:'#794AFA',  oqLabel:'BR Open Qualifier'},
        {abbr:'9ZG', name:'9z Globant',              logo:`${BASE}/VCT Americas/Americas_OQ/LAS/9Z.png`,            sub:'LAS', color:'#7234FF', oqLabel:'LATAM Final'},
        {abbr:'YFP', name:'YFP', logo:`${BASE}/VCT Americas/Americas_OQ/North America/YFP.png`, sub:'NA', color:'#1031DF', oqLabel:'Last Chance Qualifier'},
    ],
    emea:[
        {abbr:'BAR', name:'Barça eSports', logo:`${BASE}/VCT EMEA/EMEA_OQ/Europe/BAR.png`,  sub:'EU', color:'#A50044',   oqLabel:'EU Open Qualifier'},
        {abbr:'MDR', name:'Mandatory',           logo:`${BASE}/VCT EMEA/EMEA_OQ/Europe/MDR.png`,  sub:'EU', color:'#E51937',   oqLabel:'EU Open Qualifier'},
        {abbr:'GS',  name:'Galatasaray Esports', logo:`${BASE}/VCT EMEA/EMEA_OQ/Turkey/GS.png`,   sub:'TR', color:'#A9172E',   oqLabel:'TR Open Qualifier'},
        {abbr:'MMM', name:'Mix My Miks',         logo:`${BASE}/VCT EMEA/EMEA_OQ/MENA/MIX.png`,    sub:'MENA', color:'#B51F2D', oqLabel:'MENA Open Qualifier'},
    ],
    pacific:[
        {abbr:'VL',  name:'VARREL',       logo:`${BASE}/VCT Pacific/Pacific_OQ/Korea/VL.png`,         sub:'KR', color:'#B5A57D',  oqLabel:'KR Open Qualifier'},
        {abbr:'QTD', name:'QT DIG∞',    logo:`${BASE}/VCT Pacific/Pacific_OQ/Japan/QTD.png`,         sub:'JP', color:'#E60013',  oqLabel:'JP Open Qualifier'},
        {abbr:'XIP', name:'Xipto Esports',logo:`${BASE}/VCT Pacific/Pacific_OQ/South East Asia/XIP.png`,sub:'TH', color:'#FF2028',oqLabel:'SEA Open Qualifier'},
        {abbr:'SP',  name:'Sharper Esports',logo:`${BASE}/VCT Pacific/Pacific_OQ/Thailand/SP.png`,sub:'TH', color:'#04226C',oqLabel:'Last Chance Qualifier'},
    ],
    cn:[
        {abbr:'DRG',  name:'Dragon Ranger Gaming', logo:`${BASE}/VCT CN/CN_OQ/DRG.png`,  sub:'CN', color:'#2E60F9', oqLabel:'Threshold'},
        {abbr:'NOVA', name:'NOVA Esports',          logo:`${BASE}/VCT CN/CN_OQ/NOVA.png`, sub:'CN', color:'#A455BA', oqLabel:'Threshold'},
        {abbr:'AQ',   name:'Any Question Gaming',   logo:`${BASE}/VCT CN/CN_OQ/AQ.png`,   sub:'CN', color:'#FAFAF9', oqLabel:'VCNT S7: Finals'},
        {abbr:'AT',   name:'A Team',                logo:`${BASE}/VCT CN/CN_OQ/AT.png`,   sub:'CN', color:'#8CF513', oqLabel:'VCNT S7: Finals'},
    ],
  };
  return { partners, oq };
})();
