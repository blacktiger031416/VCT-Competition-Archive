# 지도 핀 추가 가이드

핀 모양·연결선·애니메이션·겹침 회피는 `pinpoint.js` + `pinpoint.css` 가 알아서 처리합니다.
`index.html` 의 `phases` 안, 해당 탭 배열에 **한 줄**만 추가하면 됩니다.

```js
{id:'abc2027', flag:'<img src="../assets/ABC%202027.png" alt="">', name:'ABC Invitational 2027',
 region:'event', sub:'ABC Invitational 2027', city:'Busan', code:'ABC', short:'ABC', lat:35.18, lng:129.08},
```

| 항목 | 뜻 |
|---|---|
| `id` | 겹치지 않는 고유 값 |
| `name` | 전체 대회명 (모달 제목) |
| `region` | `americas` `emea` `pacific` `cn` `masters` `champions` `event` — 핀 색이 정해짐 |
| `lat`, `lng` | 실제 위치 (위도, 경도) |
| `city` | 핀에 크게 적히는 이름. 생략하면 `name` |
| `code` | 좁은 화면에서 보이는 2~4자 약칭 |
| `short` | 핀의 작은 윗줄 글자 (12자까지). 생략하면 리그명 |
| `flag` | 모달 제목 옆 그림. `<img>` 를 넣으면 핀에도 로고가 표시됨 |
| `offset` | (선택) 자동 위치가 마음에 안 들 때 `{x:-70, y:-95}` (픽셀) |

- 탭 키: `kickoff-oq`, `kickoff`, `masters-seoul`, `cups-oq-1`, `cups-1`, `masters-valencia`, `cups-oq-2`, `cups-2`, `champions`, `events`
- 이벤트 모달의 단계·참가팀은 `EVENT_DATA` 에 같은 `id` 로 따로 적습니다.
- 핀을 놓을 자리가 없으면 화면 오른쪽 아래에 버튼 목록으로 나옵니다.
