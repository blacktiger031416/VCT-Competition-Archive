/* 개최 국가 줌 데이터. 국가를 추가할 때는 여기만 고치면 된다 (애니메이션 코드는 event-zoom.js 하나).
   countries : event-zoom-world.js 의 국가 이름
   cities    : 개최지로 신호를 보내는 주요 도시 [경도, 위도] (실제 통신 경로가 아닌 연출용)
   frame     : (선택) 확대 범위 [서, 남, 동, 북]. 없으면 국가 모양에서 자동 계산
   clip      : (선택) 이 범위 밖의 해외 영토는 칠하지 않음 */
(function () {
  const list = s => s.split('|');
  const one = (name, cities, extra) => ({ countries: [name], cities, ...extra });

  const countries = {
    brazil: one('Brazil', [[-60.02,-3.12],[-47.88,-15.79],[-38.5,-12.97],[-43.2,-22.9],[-46.63,-23.55],[-51.23,-30.03]]),
    germany: one('Germany', [[13.4,52.52],[9.99,53.55],[6.96,50.94],[8.68,50.11],[11.58,48.14],[12.37,51.34]]),
    thailand: one('Thailand', [[100.5,13.75],[98.99,18.79],[102.83,16.44],[100.61,13.05],[99.33,9.14],[100.47,7.01]]),
    china: one('China', [[116.4,39.9],[87.6,43.8],[103.8,36.1],[104.1,30.7],[108.9,34.3],[113.3,23.1],[126.6,45.8]]),
    korea: one('South Korea', [[126.98,37.57],[127.4,36.35],[128.6,35.87],[129.08,35.18],[126.85,35.16],[128.9,37.75],[126.53,33.5]]),
    japan: one('Japan', [[139.7,35.7],[141.35,43.06],[140.87,38.27],[135.5,34.7],[132.45,34.4],[130.4,33.6]], { frame: [128,30,146,46] }),
    mexico: one('Mexico', [[-99.13,19.43],[-103.35,20.67],[-100.32,25.67],[-117.04,32.51],[-89.62,20.97],[-106.07,28.64]]),
    poland: one('Poland', [[21,52.23],[19.94,50.06],[18.65,54.35],[17.03,51.11],[16.93,52.41],[22.57,51.25]]),
    philippines: one('Philippines', [[120.98,14.6],[123.89,10.32],[125.6,7.07],[120.6,16.4],[118.74,9.74]]),
    turkey: one('Turkey', [[28.98,41.01],[32.86,39.93],[27.14,38.42],[30.7,36.9],[35.32,37],[39.72,41],[43.38,38.5]]),
    spain: one('Spain', [[-3.7,40.42],[2.17,41.39],[-0.38,39.47],[-5.98,37.39],[-2.93,43.26],[-8.4,43.36]], { frame: [-10,35.5,4.5,44] }),
    france: one('France', [[2.35,48.86],[3.06,50.63],[7.75,48.58],[4.84,45.76],[5.37,43.3],[-0.58,44.84],[-1.55,47.22]], { frame: [-5.5,42,9,51.5], clip: [-6,41,10,52] }),
    usa: one('United States of America', [[-122.33,47.61],[-118.24,34.05],[-104.99,39.74],[-96.8,32.78],[-87.63,41.88],[-74,40.71],[-84.39,33.75]], { frame: [-125,24,-66,50] }),
  };

  /* 개최 도시 → 국가 */
  const cityCountry = {
    'São Paulo':'brazil','Rio de Janeiro':'brazil','Berlin':'germany','Bangkok':'thailand',
    'Hangzhou':'china','Wuhan':'china','Shanghai':'china','Xiamen':'china','Seoul':'korea','Gwangju':'korea',
    'Tokyo':'japan','Mexico City':'mexico','Warsaw':'poland','Manila':'philippines','Istanbul':'turkey',
    'Valencia':'spain','Paris':'france','Austin':'usa','Los Angeles':'usa',
  };

  /* Open Qualifier 핀 id → 참가 지역 */
  const regions = {
    na: { countries: list('United States of America|Canada'), cities: [...countries.usa.cities, [-123.12,49.28],[-79.38,43.65],[-73.57,45.5],[-114.07,51.05]], frame: [-135,24,-55,62] },
    lan: { countries: list('Mexico|Guatemala|Belize|Honduras|El Salvador|Nicaragua|Costa Rica|Panama|Cuba|Dominican Rep.|Haiti|Jamaica|Puerto Rico|Colombia|Venezuela'), cities: [...countries.mexico.cities.slice(0,3),[-90.52,14.63],[-84.09,9.93],[-74.07,4.71],[-66.9,10.48],[-82.37,23.11],[-69.9,18.47]] },
    las: { countries: list('Argentina|Chile|Uruguay|Paraguay|Bolivia|Peru|Ecuador'), cities: [[-58.38,-34.6],[-70.67,-33.45],[-56.16,-34.9],[-57.58,-25.26],[-68.13,-16.5],[-77.04,-12.05],[-78.47,-0.18],[-64.19,-31.42]] },
    brazil: countries.brazil,
    eu: { countries: list('Albania|Andorra|Austria|Belarus|Belgium|Bosnia and Herz.|Bulgaria|Croatia|Czechia|Denmark|Estonia|Finland|France|Germany|Greece|Hungary|Iceland|Ireland|Italy|Kosovo|Latvia|Liechtenstein|Lithuania|Luxembourg|Macedonia|Malta|Moldova|Monaco|Montenegro|Netherlands|Norway|Poland|Portugal|Romania|San Marino|Serbia|Slovakia|Slovenia|Spain|Sweden|Switzerland|Ukraine|United Kingdom'), cities: [[-0.13,51.5],[2.35,48.86],[-3.7,40.42],[12.5,41.9],[21,52.23],[18.07,59.33],[23.73,37.98],[30.52,50.45],[-9.14,38.72],[10.75,59.91]], frame: [-12,36,35,66], clip: [-26,34,45,72] },
    tr: countries.turkey,
    mena: { countries: list('Saudi Arabia|United Arab Emirates|Qatar|Bahrain|Kuwait|Oman|Yemen|Iraq|Jordan|Lebanon|Syria|Palestine|Egypt|Libya|Tunisia|Algeria|Morocco'), cities: [[55.27,25.2],[51.53,25.29],[47.98,29.38],[44.37,33.31],[35.93,31.95],[31.24,30.04],[10.18,36.8],[3.06,36.75],[-7.59,33.57]] },
    cn: countries.china,
    kr: countries.korea,
    jp: countries.japan,
    sa: { countries: list('India|Pakistan|Bangladesh|Sri Lanka|Nepal|Bhutan|Maldives'), cities: [[77.21,28.61],[72.88,19.08],[77.59,12.97],[88.36,22.57],[67.01,24.86],[90.41,23.81],[79.86,6.93],[85.32,27.72]] },
    th: countries.thailand,
    vn: one('Vietnam', [[105.85,21.03],[106.63,10.82],[108.2,16.05],[106.68,20.86],[105.77,10.03],[109.2,12.24]]),
    sea: { countries: list('Philippines|Malaysia|Singapore|Myanmar|Cambodia|Laos|Brunei|Timor-Leste'), cities: [...countries.philippines.cities.slice(0,3),[101.69,3.14],[103.82,1.35],[96.2,16.87],[104.92,11.56],[102.6,17.97],[110.34,1.55]] },
    id: one('Indonesia', [[106.85,-6.21],[112.75,-7.26],[98.67,3.6],[119.42,-5.15],[115.22,-8.65],[116.83,-1.27],[140.7,-2.53]]),
    oce: { countries: list('Australia|New Zealand'), cities: [[151.21,-33.87],[144.96,-37.81],[153.03,-27.47],[115.86,-31.95],[138.6,-34.93],[174.76,-36.85],[174.78,-41.29]], frame: [112,-47,179,-10] },
    lcq: { countries: list('Canada|United States of America|Mexico|Guatemala|Honduras|El Salvador|Belize|Nicaragua|Costa Rica|Panama|Cuba|Jamaica|Haiti|Dominican Rep.|Colombia|Venezuela|Guyana|Suriname|Ecuador|Peru|Bolivia|Chile|Brazil|Argentina|Uruguay|Paraguay|Bahamas|Puerto Rico|Trinidad and Tobago|Barbados|Dominica|Grenada|Saint Lucia|St. Vin. and Gren.|Antigua and Barb.|St. Kitts and Nevis'),
      cities: [[-123.12,49.28],[-118.24,34.05],[-99.13,19.43],[-74.07,4.71],[-77.04,-12.05],[-58.38,-34.6],[-46.63,-23.55],[-74,40.71]], frame: [-140,-55,-35,70], center: [-92,10] },
  };

  window.EventZoomData = {
    /* 핀 → 줌 대상. 못 찾으면 null (바로 모달을 연다) */
    place(pin, phaseKey) {
      if (phaseKey.indexOf('oq') > -1) return regions[pin.id] || null;
      return countries[cityCountry[pin.city || pin.name]] || null;
    }
  };
})();
