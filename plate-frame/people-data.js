/* Beyondfolk — 사람 자료 (명패 페이지·모임 틀 공용) */
window.BF_PEOPLE = {
  mirr: {
    name: "미르", handle: "@mirr", ini: "미", tone: "t-forest", role: "게임 · 3년차",
    status: "타이틀 화면 다듬는 중 · 12-12까지",
    bio: "픽셀 캐릭터를 그립니다. 게임 팀에서 아트를 맡고 있고, 혼자 만들 때 막히는 사람의 그림을 대신 다듬어 주는 일도 합니다. 한 달에 한 판씩 게임을 끝내는 걸 좋아하고, 만든 것에는 가격표보다 설명을 먼저 붙입니다.",
    counts: { connect: 14, give: 9, works: 2 },
    groups: [
      { name: "인디게임 4인 제작소", role: "아트", members: 5, pct: 62, state: "진행 중", doing: "캐릭터 6종을 끝냈고, 지금은 타이틀 화면을 다듬고 있습니다." },
      { name: "주말 그림 모임", role: "멤버", members: 5, pct: 30, state: "모집 중", doing: "토요일마다 한 장 그려 와서 서로 한 줄씩 적어 줍니다." }
    ],
    channels: [
      { k: "인스타그램", n: "@mirr.draw", d: "매일 한 장 도트 그림", tone: "a" },
      { k: "카페", n: "도트 아지트", d: "픽셀 아트 자료 · 1,200명", tone: "t" },
      { k: "유튜브", n: "미르의 픽셀", d: "10분에 한 캐릭터", tone: "" },
      { k: "깃허브", n: "mirr-pixel", d: "캐릭터 시트 양식 공개", tone: "g" }
    ],
    works: [
      { n: "픽셀 농장", d: "도트 캐릭터로 농장을 꾸미는 작은 화면. 하루 5분이면 한 칸 자랍니다.", price: "무료", kind: "웹", ico: "픽", tone: "" },
      { n: "캐릭터 시트", d: "게임 캐릭터의 표정과 동작을 한 장에 정리하는 양식.", price: "3,000원", kind: "자료", ico: "캐", tone: "slate" }
    ],
    log: [
      ["12-11", "타이틀 화면 시안 2개를 모임 채팅에 올렸습니다."],
      ["12-09", "캐릭터 6종을 끝남으로 옮겼습니다."],
      ["12-06", "주말 그림 모임에서 첫 한 장을 마쳤습니다."]
    ]
  },
  dodam: {
    name: "도담", handle: "@dodam", ini: "도", tone: "t-slate", role: "게임 · 4년차",
    status: "이번 판 규칙 정리 · 오늘 밤 10시 체크인",
    bio: "한 달에 한 판씩 게임을 끝냅니다. 규칙을 짜고 팀을 굴리는 일을 합니다. 판이 길어지면 기능을 먼저 줄이는 쪽이라, 끝까지 가는 판을 만듭니다.",
    counts: { connect: 22, give: 15, works: 1 },
    groups: [
      { name: "인디게임 4인 제작소", role: "모임장 · 기획", members: 5, pct: 62, state: "진행 중", doing: "이번 판 규칙과 전투 흐름을 맡았습니다. 체크인마다 보드를 정리합니다." }
    ],
    channels: [
      { k: "카페", n: "한 판 클럽", d: "게임잼 후기 · 3,400명", tone: "t" },
      { k: "블로그", n: "도담의 판 노트", d: "끝낸 판마다 한 편", tone: "" },
      { k: "인스타그램", n: "@dodam.play", d: "플레이 화면 짧은 기록", tone: "a" }
    ],
    works: [
      { n: "이번 판 노트", d: "판마다 할 일과 규칙을 적는 노트. 무료로 열어 뒀습니다.", price: "무료", kind: "웹", ico: "판", tone: "" }
    ],
    log: [
      ["12-10", "3주차 체크인 안건을 보드에 올렸습니다."],
      ["12-08", "이번 판 규칙 정하기를 끝냈습니다."]
    ]
  },
  hangyeol: {
    name: "한결", handle: "@hangyeol", ini: "한", tone: "t-amber", role: "게임 · 2년차",
    status: "저장 기능 테스트 · 12-13까지",
    bio: "작은 웹 도구를 만듭니다. 코드를 맡습니다. 화면은 단순하게, 대신 새로 고쳐도 남는 것부터 붙입니다.",
    counts: { connect: 8, give: 5, works: 1 },
    groups: [
      { name: "인디게임 4인 제작소", role: "코드", members: 5, pct: 62, state: "진행 중", doing: "저장 기능과 전투 코드를 맡았습니다. 오늘 안에 테스트 결과를 올립니다." }
    ],
    channels: [
      { k: "깃허브", n: "hangyeol-dev", d: "작은 도구 만드는 곳", tone: "g" },
      { k: "블로그", n: "한결의 코드 노트", d: "초보자 눈높이로 씁니다", tone: "" }
    ],
    works: [
      { n: "모래시계 타이머", d: "남은 시간을 모래로 보여 주는 30분 타이머.", price: "무료", kind: "웹", ico: "모", tone: "terra" }
    ],
    log: [["12-11", "저장 기능 1차 테스트를 돌렸습니다."]]
  },
  garam: {
    name: "가람", handle: "@garam", ini: "가", tone: "t-plank", role: "게임 · 1년차",
    status: "효과음 8개 고르는 중 · 12-14까지",
    bio: "효과음과 배경 소리를 맡습니다. 조용한 소리를 좋아하고, 소리로 화면이 어떻게 바뀌는지를 먼저 생각합니다.",
    counts: { connect: 5, give: 1, works: 0 },
    groups: [
      { name: "인디게임 4인 제작소", role: "소리", members: 5, pct: 62, state: "진행 중", doing: "이번 판 효과음 8개를 고르고 있습니다. 아직 앱은 올리지 않았습니다." },
      { name: "주말 그림 모임", role: "멤버", members: 5, pct: 30, state: "모집 중", doing: "그림은 천천히, 소리는 자주 듣습니다." }
    ],
    channels: [
      { k: "사운드클라우드", n: "@garam.sound", d: "짧은 소리 모음", tone: "" },
      { k: "인스타그램", n: "@garam.room", d: "작업실 소리 기록", tone: "a" }
    ],
    works: [],
    log: [["12-10", "효과음 후보 14개를 골라 뒀습니다."]]
  },
  mua: {
    name: "장무아", handle: "@jangmua5", ini: "무", tone: "t-terra", role: "명패 3년차",
    status: "이번 판 소개 글 정리 중",
    bio: "혼자 만드는 사람들이 서로의 벽을 채워 주는 자리를 만들고 있습니다. 만든 것을 팔거나 나누기 전에, 먼저 어떻게 쓰이는지를 적어 둡니다.",
    counts: { connect: 12, give: 4, works: 1 },
    groups: [
      { name: "인디게임 4인 제작소", role: "기록", members: 5, pct: 62, state: "진행 중", doing: "이번 판 소개 글과 기록을 맡았습니다. 체크인이 끝나면 한 장으로 정리합니다." },
      { name: "주말 글쓰기 모임", role: "멤버", members: 7, pct: 30, state: "모집 중", doing: "주말마다 한 편씩 씁니다." },
      { name: "1인 사업 도구 만들기", role: "멤버", members: 5, pct: 45, state: "모집 중", doing: "장부와 목록 도구를 같이 만듭니다." }
    ],
    channels: [
      { k: "카페", n: "스톡리밸런싱", d: "투자 기록·자료 · 운영", tone: "t" },
      { k: "블로그", n: "버딕트장", d: "판단 일지", tone: "" },
      { k: "깃허브", n: "daonwave323-dot", d: "만든 것 공개", tone: "g" }
    ],
    works: [
      { n: "스톡 리밸런싱", d: "뉴스는 밖에서, 판단은 여기서.", price: "무료", kind: "웹", ico: "스", tone: "" }
    ],
    log: [["12-11", "모임 소개 글 초안을 한 장으로 정리했습니다."]]
  }
};
