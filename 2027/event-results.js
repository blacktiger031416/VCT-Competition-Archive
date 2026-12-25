/* 이벤트 대진 페이지 ↔ 상세 경기 페이지 결과 연결
   상세 페이지는 result:<tournament>|<from>|<match> 에 저장한다.
   - apply: 끝난 상세 결과를 대진 페이지 점수에 반영 (상세 결과 우선)
   - push : 대진 페이지에서 입력·초기화한 점수를 상세 결과에도 반영 */
(function (g) {
  var url = function (key) { return '/api/data/' + encodeURIComponent(key); };
  var parse = function (v) { try { return typeof v === 'string' ? JSON.parse(v) : v; } catch (e) { return null; } };
  var load = function (prefix) {
    return fetch('/api/data-prefix?prefix=' + encodeURIComponent(prefix))
      .then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
  };

  /* o: { t, f, ids(앞 라운드부터), pair(id)→[팀이름A,팀이름B]|null, bo(id), get(id), set(id,sc) } */
  function apply(o) {
    var tail = o.t + '|' + o.f + '|';
    return Promise.all([load('result:' + tail), load('match-meta:' + tail)]).then(function (all) {
      var changed = false;
      o.ids.forEach(function (id) {
        var d = parse(all[0]['result:' + tail + id]), teams = o.pair(id);
        if (!d || !teams) return;
        var meta = parse(all[1]['match-meta:' + tail + id]);   /* 다른 팀끼리 입력된 옛 결과는 무시 */
        if (meta && (meta.teamA !== teams[0] || meta.teamB !== teams[1])) return;
        var a = parseInt(d.scoreA, 10), b = parseInt(d.scoreB, 10), bo = o.bo(id), cur = o.get(id);
        if (!(a >= 0 && b >= 0) || a === b || Math.max(a, b) !== Math.ceil(bo / 2)) return;   /* 끝난 경기만 */
        if (bo === 1 && cur && cur.indexOf('F') === -1) {   /* Bo1: 같은 승자면 라운드 점수 유지 */
          var p = cur.split('-').map(Number);
          if ((p[0] > p[1]) === (a > b)) return;
        }
        if (cur !== a + '-' + b) { o.set(id, a + '-' + b); changed = true; }
      });
      return changed;
    });
  }

  function push(t, f, id, sc, bo) {
    var key = 'result:' + t + '|' + f + '|' + id;
    if (!sc || !/^\d+-\d+$/.test(sc)) return fetch(url(key), { method: 'DELETE' }).catch(function () {});
    var p = sc.split('-').map(Number);
    if (bo === 1) p = p[0] > p[1] ? [1, 0] : [0, 1];
    return fetch(url(key)).then(function (r) { return r.json(); }).then(function (raw) {
      var old = parse(raw) || {};
      if (old.scoreA === String(p[0]) && old.scoreB === String(p[1])) return;   /* O/X 표시 보존 */
      return fetch(url(key), { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: JSON.stringify({ scoreA: String(p[0]), scoreB: String(p[1]) }) }) });
    }).catch(function () {});
  }

  /* 뒤로 가기로 돌아오면 다시 읽기 */
  g.addEventListener('pageshow', function (e) { if (e.persisted) g.location.reload(); });
  g.EventResults = { apply: apply, push: push };
})(window);
