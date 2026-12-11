/* ══════════════════════════════════════════════════════════════
   Beyondfolk 3단 틀(A·B·C 공통) 조작 엔진 — 시안용 v2
   - 화면 전환(data-go) + 새 화면(쪽지함·대화·검색·알림·초대·앱·명패·모임 만들기)
   - 상태가 실제로 바뀌는 버튼(팔로우·품앗이·연결·가입·저장·토글)
   - 채팅 보내기, 앱 올리기 완료, 명패 편집 저장, 모임 만들기 완료
   - 저장: localStorage (새로 고쳐도 이 브라우저에 남는다)
   - 어떤 조작도 무반응으로 두지 않는다. 화면이 정말 없는 것만 안내한다.
   ══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const D = document, W = window;
  const $ = (s, r = D) => r.querySelector(s);
  const $$ = (s, r = D) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nowHM = () => { const d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  const KEY = "bf-demo-2";

  /* ─────────────────────────── 예시 데이터 ─────────────────────────── */
  const PEOPLE = {
    me: { name: "장무아", handle: "@jangmua5", ini: "무", tone: "t-terra", role: "명패 3년차",
      bio: "혼자 만드는 사람들이 서로의 벽을 채워 주는 자리를 만들고 있습니다.",
      tags: ["1인 사업", "투자", "점성술"], apps: ["stock"], groups: ["indie", "weekend", "biztools"],
      counts: { connect: 12, clap: 4 } },
    mirr: { name: "미르", handle: "@mirr", ini: "미", tone: "t-forest", role: "게임 · 3년차",
      bio: "픽셀 캐릭터를 그립니다. 작은 게임 팀에서 아트를 맡고 있고, 혼자 만들 때 막히는 사람의 그림을 대신 다듬어 주는 일도 합니다.",
      tags: ["게임", "디자인", "픽셀 아트"], apps: ["pixel", "sheet"], groups: ["indie", "draw"],
      counts: { connect: 14, clap: 9, view: 12 } },
    dodam: { name: "도담", handle: "@dodam", ini: "도", tone: "t-slate", role: "게임 · 4년차",
      bio: "한 달에 한 판씩 게임을 끝냅니다. 규칙을 짜고 팀을 굴리는 일을 합니다.",
      tags: ["게임", "기획", "모임장"], apps: ["note"], groups: ["indie"],
      counts: { connect: 22, clap: 15 } },
    hangyeol: { name: "한결", handle: "@hangyeol", ini: "한", tone: "t-amber", role: "게임 · 2년차",
      bio: "작은 웹 도구를 만듭니다. 코드를 맡습니다.",
      tags: ["코드", "타이머"], apps: ["morae"], groups: ["indie"],
      counts: { connect: 8, clap: 5 } },
    garam: { name: "가람", handle: "@garam", ini: "가", tone: "t-plank", role: "게임 · 1년차",
      bio: "효과음과 배경 소리를 맡습니다. 조용한 소리를 좋아해요.",
      tags: ["소리", "음악"], apps: [], groups: ["indie", "draw"],
      counts: { connect: 5, clap: 1 } },
    saebyeok: { name: "새벽", handle: "@saebyeok", ini: "새", tone: "t-amber", role: "글쓰기 · 3년차",
      bio: "매일 아침 한 편씩 씁니다. 쓰는 사람들의 자리를 만들고 있습니다.",
      tags: ["글쓰기", "에세이", "주말 모임"], apps: ["haru"], groups: ["weekend", "draw"],
      counts: { connect: 6, clap: 2, view: 18 } },
    yeoul: { name: "여울", handle: "@yeoul", ini: "여", tone: "t-slate", role: "사업 · 3년차",
      bio: "혼자 쓰려고 만든 도구를 남에게도 열어 줍니다. 장부와 목록을 좋아해요.",
      tags: ["1인 사업", "디자인"], apps: ["jangbu"], groups: ["biztools"],
      counts: { connect: 19, clap: 11, view: 41 } },
    noeul: { name: "노을", handle: "@noeul", ini: "노", tone: "t-plank", role: "디자인 · 2년차",
      bio: "화면을 정리하는 일을 합니다. 색을 줄이는 쪽을 먼저 봅니다.",
      tags: ["디자인", "게임"], apps: ["saek"], groups: ["draw"],
      counts: { connect: 11, clap: 6, view: 14 } },
    mulgyeol: { name: "물결", handle: "@mulgyeol", ini: "물", tone: "t-forest", role: "게임 · 1년차",
      bio: "소리와 화면을 함께 만듭니다. 작은 게임 하나를 끝내는 중입니다.",
      tags: ["게임", "앱"], apps: ["soundbox"], groups: ["indie"], counts: { connect: 3, clap: 0 } }
  };

  const APPS = {
    morae: { name: "모래시계 타이머", ini: "모", ico: "terra", shot: "s2", price: "무료", kind: "웹", maker: "hangyeol",
      desc: "집중할 때 남은 시간을 모래로 보여 주는 30분 타이머.",
      long: "30분을 고르면 모래가 한 알씩 떨어집니다. 남은 시간이 눈에 보여서 자꾸 시계를 보지 않게 됩니다. 10분·30분·60분 세 가지가 있습니다." },
    pixel: { name: "픽셀 농장", ini: "픽", ico: "", shot: "s3", price: "무료", kind: "웹", maker: "mirr",
      desc: "도트 캐릭터로 농장을 꾸미는 작은 화면. 하루 5분이면 한 칸 자랍니다.",
      long: "도트 캐릭터가 밭을 갈고 씨를 뿌립니다. 하루에 한 번만 들어와도 한 칸씩 자라서, 바쁜 날에도 부담이 없습니다." },
    jangbu: { name: "장부 정리함", ini: "장", ico: "", shot: "s4", price: "유료 5,000원", kind: "웹", maker: "yeoul",
      desc: "하루 매출만 넣으면 한 달 합계가 맞는 가게 장부.",
      long: "하루 매출과 지출만 적으면 달력이 자동으로 채워집니다. 세금 신고 때 필요한 합계도 한 화면에서 뽑을 수 있습니다." },
    sheet: { name: "캐릭터 시트", ini: "캐", ico: "slate", shot: "s1", price: "유료 3,000원", kind: "자료", maker: "mirr",
      desc: "게임 캐릭터의 표정과 동작을 한 장에 정리하는 양식.",
      long: "표정 6종과 동작 4종을 한 장에 그려 두는 양식입니다. 팀원에게 설명할 때 말이 짧아집니다." },
    saek: { name: "색 줄이기", ini: "색", ico: "amber", shot: "s5", price: "무료", kind: "웹", maker: "noeul",
      desc: "화면에 쓴 색을 세 개로 줄여 보는 도구.",
      long: "지금 화면의 색을 모두 모아 보여 주고, 세 개만 남겼을 때 어떻게 보이는지 나란히 보여 줍니다." },
    stock: { name: "스톡 리밸런싱", ini: "스", ico: "", shot: "s1", price: "무료", kind: "웹", maker: "me",
      desc: "뉴스는 밖에서, 판단은 여기서.",
      long: "내 포트의 비중과 특이점지수를 한 화면에서 봅니다. 판단은 사람이 하고, 숫자는 여기서 정리합니다." },
    note: { name: "이번 판 노트", ini: "판", ico: "", shot: "s2", price: "무료", kind: "웹", maker: "dodam",
      desc: "판마다 할 일과 규칙을 적는 노트.",
      long: "판이 바뀔 때마다 규칙과 할 일을 옮겨 적습니다. 지난 판과 비교해서 무엇이 늘었는지 봅니다." },
    haru: { name: "하루 그림", ini: "하", ico: "slate", shot: "s3", price: "무료", kind: "웹", maker: "saebyeok",
      desc: "하루 한 장, 짧은 글과 그림을 남기는 화면.",
      long: "아침에 한 줄, 저녁에 한 장. 일주일이 모이면 한 편의 기록이 됩니다." },
    soundbox: { name: "소리 상자", ini: "소", ico: "amber", shot: "s4", price: "무료", kind: "웹", maker: "mulgyeol",
      desc: "효과음을 모아 두는 작은 상자.",
      long: "게임에 쓸 효과음을 모아 두고, 누르면 바로 들어 볼 수 있습니다." }
  };

  const GROUPS = {
    indie: { name: "인디게임 4인 제작소", ini: "게", cls: "", field: "게임", members: 5, cap: 6, pct: 62, state: "진행 중" },
    weekend: { name: "주말 글쓰기 모임", ini: "글", cls: "s", field: "글쓰기", members: 7, cap: 12, pct: 30, state: "모집 중" },
    biztools: { name: "1인 사업 도구 만들기", ini: "사", cls: "a", field: "사업", members: 5, cap: 8, pct: 45, state: "모집 중" },
    draw: { name: "주말 그림 모임", ini: "그", cls: "s", field: "디자인", members: 5, cap: 8, pct: 30, state: "모집 중" },
    pixelclass: { name: "픽셀 아트 주말반", ini: "픽", cls: "", field: "게임", members: 6, cap: 8, pct: 75, state: "모집 중" },
    smallgame: { name: "작은 게임 같이 해보기", ini: "작", cls: "", field: "게임", members: 2, cap: 6, pct: 33, state: "모집 중" },
    jangbu: { name: "사장님 장부 모임", ini: "장", cls: "a", field: "사업", members: 3, cap: 8, pct: 38, state: "진행 중" },
    sound: { name: "소리 상자 만드는 사람들", ini: "소", cls: "t", field: "음악", members: 3, cap: 6, pct: 50, state: "모집 중" },
    colorstudy: { name: "디자인 색 줄이기 스터디", ini: "디", cls: "s", field: "디자인", members: 4, cap: 6, pct: 66, state: "모집 중" },
    web: { name: "혼자 만드는 웹 도구", ini: "웹", cls: "", field: "개발", members: 3, cap: 6, pct: 50, state: "모집 중" }
  };

  const SEED_THREADS = {
    mirr: [
      { from: "them", text: "이번 판 타이틀 시안 두 개 올렸어요. 한 번 봐 주세요.", t: "21:40" },
      { from: "me", text: "두 번째가 낫네요. 글자는 조금 키우고요.", t: "21:48" },
      { from: "them", text: "캐릭터 색만 한 번 봐 줄래? 저장해 뒀어요.", t: "06:31" }
    ],
    saebyeok: [{ from: "them", text: "주말 모임 자리 남았어요. 토요일 아침 열 시예요.", t: "06:02" }],
    dodam: [
      { from: "them", text: "오늘 밤 10시에 붙여요. 그때 보드 한 번 봐요.", t: "21:40" },
      { from: "me", text: "좋아요. 색은 3번으로 갈게요.", t: "21:48" }
    ],
    hangyeol: [{ from: "them", text: "저장 기능 테스트 시작합니다. 오늘 안에 결과 올릴게요.", t: "06:12" }],
    garam: [{ from: "them", text: "효과음 8개 올렸어요. 너무 시끄러우면 줄일게요.", t: "21:51" }]
  };

  const SEED_NOTIFS = [
    { id: "n1", who: "mirr", text: "미르 님이 쪽지를 보냈습니다. 「캐릭터 색만 한 번 봐 줄래?」", t: "06:31", unread: true, go: "thread:mirr" },
    { id: "n2", who: "dodam", text: "도담 님이 「타이틀 화면 다듬기」를 진행 중으로 옮겼습니다.", t: "06:20", unread: true, go: "group:board" },
    { id: "n3", who: "hangyeol", text: "한결 님이 내 앱 「모래시계 타이머」에 품앗이를 남겼습니다.", t: "05:58", unread: true, go: "app:morae" },
    { id: "n4", who: "saebyeok", text: "새벽 님이 주말 글쓰기 모임에 초대했습니다.", t: "어제", unread: true, go: "invite:weekend" },
    { id: "n5", who: "yeoul", text: "여울 님이 명패를 새로 꾸몄습니다.", t: "어제", unread: true, go: "person:yeoul" },
    { id: "n6", who: "garam", text: "가람 님이 모임 #자료에 「우주 정원 효과음 8개」를 올렸습니다.", t: "어제", unread: false, go: "group:chat" }
  ];

  const FEED_TABS = { "전체": "all", "내 관심사": "interest", "내 모임": "group", "새 앱": "new" };
  const ALL_TAGS = ["1인 사업", "투자", "점성술", "게임 제작", "글쓰기", "디자인", "음악", "개발", "사업", "소리"];

  /* ─────────────────────────── 상태 ─────────────────────────── */
  const blank = () => ({
    follow: {}, clap: {}, like: {}, connect: {}, join: {}, read: {},
    threads: JSON.parse(JSON.stringify(SEED_THREADS)),
    notifs: JSON.parse(JSON.stringify(SEED_NOTIFS)),
    invites: [], myapps: [], newgroups: [], profile: null, photo: null,
    unreadMsg: { mirr: true, saebyeok: true }, inboxTab: "all", notifTab: "all", q: "", stab: "all",
    cover: null, blocks: {}, sort: "desc", hidden: [1, 2]
  });
  let S = (() => {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
    const out = Object.assign(blank(), saved);
    if (!out.threads) out.threads = JSON.parse(JSON.stringify(SEED_THREADS));
    if (!out.notifs) out.notifs = JSON.parse(JSON.stringify(SEED_NOTIFS));
    return out;
  })();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ─────────────────────────── 토스트 ─────────────────────────── */
  let toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) { toastEl = D.createElement("div"); toastEl.id = "bfToast"; D.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("on"), 2200);
  }
  W.bfToast = toast;

  /* ─────────────────────────── 새 화면 CSS ─────────────────────────── */
  const CSS = `
#bfToast{position:fixed;left:50%;bottom:86px;transform:translateX(-50%) translateY(8px);max-width:80vw;padding:10px 14px;border-radius:10px;background:#1F2A24;color:#F6F1E4;font-size:12.5px;font-weight:650;line-height:1.4;box-shadow:0 8px 24px rgba(0,0,0,.25);opacity:0;pointer-events:none;transition:opacity .18s ease,transform .18s ease;z-index:9999}
#bfToast.on{opacity:1;transform:translateX(-50%) translateY(0)}
@media(min-width:901px) and (max-width:1180px){
  /* C안: 1024쯤에서도 오른쪽 칸(사람·앱·채팅)을 붙여 빈 반쪽을 없앤다 */
  .v-c .right{display:block}
}
@media(max-width:900px){#bfToast{bottom:calc(92px + env(safe-area-inset-bottom));font-size:13.5px;max-width:88vw;text-align:center}}
.bfwrap{max-width:1120px;margin:0 auto;padding:20px 24px 72px}
.bfwrap.narrow{max-width:860px}
.bfwrap.mid{max-width:980px}
.bftop{display:flex;align-items:center;gap:10px;margin-bottom:16px;flex-wrap:wrap}
.bfcrumb{font-size:12px;color:var(--wall-ink2)}
.bfcrumb b{color:var(--wall-ink);font-weight:650}
.bfhead{display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:18px}
.bfhead h1{font-family:var(--title);font-weight:400;font-size:28px;line-height:1.25;color:var(--wall-ink)}
.bfhead p{font-size:13px;color:var(--wall-ink2);margin-top:4px;line-height:1.6}
.bfhead .right{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}
.bfcard{background:var(--glass);border:1px solid var(--edge);border-radius:14px;box-shadow:0 1px 2px var(--shadow)}
.bfcard+.bfcard{margin-top:14px}
.bflist{padding:6px}
.bfrow{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:13px 14px;border-radius:10px}
.bfrow+.bfrow{margin-top:2px}
.bfrow:hover{background:var(--field)}
.bfrow .tx{flex:1;min-width:0}
.bfrow .nm{display:flex;align-items:center;gap:7px;font-size:13.5px;font-weight:700;line-height:1.3}
.bfrow .nm .tag{font-size:10px;padding:1px 5px}
.bfrow .last{font-size:12px;color:var(--ink3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px}
.bfrow .tm{font-size:11px;color:var(--ink3);flex:0 0 auto;align-self:flex-start;margin-top:2px}
.bfrow .chev{color:var(--ink3);font-size:15px;flex:0 0 auto}
.bfrow .unread{width:8px;height:8px;margin-top:6px}
.bfmodes{display:flex;gap:7px;flex-wrap:wrap;padding:14px 16px;border-bottom:1px solid var(--edge-soft)}
.bfmodes button,.bfseg button{height:32px;padding:0 13px;border-radius:16px;border:1px solid var(--edge);background:var(--field);font-size:12.5px;font-weight:650;color:var(--ink2)}
.bfmodes button.on,.bfseg button.on{background:var(--forest);border-color:var(--forest);color:var(--on-green)}
.bfseg{display:flex;gap:7px;flex-wrap:wrap;margin:0 0 14px}
.bfsearchbar{display:flex;align-items:center;gap:10px;padding:12px 14px;border:1px solid var(--edge);border-radius:12px;background:var(--field)}
.bfsearchbar svg{width:17px;height:17px;stroke:var(--ink3);fill:none;stroke-width:1.8;flex:0 0 auto}
.bfsearchbar input{flex:1;min-width:0;border:0;background:transparent;outline:none;font-size:14px;color:var(--ink)}
.bfempty{padding:34px 20px;text-align:center;font-size:13px;line-height:1.7;color:var(--ink3)}
.bfempty b{display:block;font-size:15px;color:var(--ink);margin-bottom:4px}
.bfnote{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:11px;background:var(--brass-soft);border:1px solid var(--brass-line);color:var(--brass-deep);font-size:12px;line-height:1.6}
.bfnote.green{background:var(--forest-bg);border-color:var(--forest-line);color:var(--forest-text)}
.bfnote b{font-weight:700}
.bfform{padding:16px 18px}
.bfform .fl{font-size:12.5px;font-weight:700;margin-bottom:6px}
.bfform .fhint{font-size:11.5px;color:var(--ink3);margin-bottom:8px;line-height:1.55}
.bfinput{width:100%;height:40px;border:1px solid var(--edge);border-radius:9px;background:var(--field);padding:0 12px;font-size:13px;outline:none;color:var(--ink)}
.bfinput:focus{border-color:var(--brass-line);box-shadow:0 0 0 3px var(--brass-soft)}
.bfinput.area{height:96px;padding:10px 12px;line-height:1.6;resize:vertical}
.bfline{display:flex;gap:8px;align-items:center}
.bfline .bfinput{flex:1}
.bfthread{display:flex;flex-direction:column;min-height:520px}
.bfthread-h{display:flex;align-items:center;gap:11px;padding:14px 16px;border-bottom:1px solid var(--edge-soft)}
.bfthread-h .tx{flex:1;min-width:0}
.bfthread-h .tx b{display:block;font-size:14.5px;font-weight:700;line-height:1.3}
.bfthread-h .tx i{font-style:normal;font-size:11.5px;color:var(--ink3)}
.bfmsgs{flex:1;padding:16px;display:flex;flex-direction:column;gap:10px}
.bfmsgs .msg{margin:0}
.bfsendbar{display:flex;gap:8px;padding:12px 14px;border-top:1px solid var(--edge-soft)}
.bfsendbar input{flex:1;min-width:0;height:42px;border:1px solid var(--edge);border-radius:10px;background:var(--field);padding:0 12px;font-size:13px;outline:none;color:var(--ink)}
.bfsendbar input:focus{border-color:var(--brass-line)}
.bfapp-hero{display:flex;gap:16px;align-items:flex-start;padding:18px}
.bfapp-hero .appico{width:56px;height:56px;border-radius:14px;font-size:22px}
.bfapp-hero .tx{flex:1;min-width:0}
.bfapp-hero h2{font-family:var(--title);font-weight:400;font-size:24px;line-height:1.25;color:var(--ink)}
.bfapp-hero p{font-size:13px;color:var(--ink2);line-height:1.65;margin-top:5px}
.bfapp-shot{height:190px;border-radius:12px;border:1px solid var(--edge);overflow:hidden;background:var(--cov-2);margin:0 18px 16px;display:flex;align-items:flex-end;justify-content:center;padding:18px 22px 0}
.bfapp-shot .win{width:100%;height:100%;background:var(--glass);border:1px solid var(--edge);border-bottom:0;border-radius:9px 9px 0 0;box-shadow:0 -2px 12px var(--shadow);display:flex;flex-direction:column;overflow:hidden}
.bfapp-shot .bar{height:22px;display:flex;align-items:center;gap:5px;padding:0 10px;border-bottom:1px solid var(--edge-soft);font-size:9.5px;font-weight:700;color:var(--ink3)}
.bfapp-shot .bar i{width:6px;height:6px;border-radius:50%;background:var(--edge)}
.bfapp-shot .scr{flex:1;padding:14px 16px;background:var(--field);overflow:hidden}
.bfapp-shot .scr .ln{height:9px;border-radius:4px;background:var(--plank);margin-bottom:9px}
.bfapp-shot .scr .ln.w1{width:44%}.bfapp-shot .scr .ln.w2{width:78%}.bfapp-shot .scr .ln.w3{width:62%}
.bfapp-shot .scr .row2{display:flex;gap:9px;margin-top:4px}
.bfapp-shot .scr .row2 .bx{flex:1;height:44px;border-radius:7px;background:var(--glass-2);border:1px solid var(--edge-soft)}
.bfapp-shot .scr .cap{font-family:var(--title);font-size:14px;color:var(--ink3);margin-bottom:10px}
.bfapps{padding:16px 18px}
.bfapps h3{font-size:13px;font-weight:700;margin-bottom:10px}
.bfpreview{display:none;padding:0 18px 16px}
.bfpreview.on{display:block}
.bfkv{display:grid;grid-template-columns:96px 1fr;gap:8px 12px;font-size:12.5px;padding:14px 18px}
.bfperson-cover{height:104px;background:var(--cov-1);border-radius:13px 13px 0 0}
.em{width:30px;height:30px;border-radius:8px;background:var(--forest);color:var(--on-green);display:grid;place-items:center;font-family:var(--title);font-size:13px;flex:0 0 auto;line-height:1;font-style:normal}
.em.sm{width:26px;height:26px;border-radius:7px;font-size:11.5px}
.em.t{background:var(--brass);color:var(--on-brass)}
.em.s{background:var(--slate);color:var(--glass)}
.em.a{background:var(--amber);color:#231A0C}
.em.p{background:var(--plank);color:var(--ink2)}
.bfperson-in{padding:0 20px 18px;margin-top:-40px;display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap}
.bfperson-in .avatar{border:4px solid var(--glass);box-shadow:0 3px 10px var(--shadow-2)}
.bfperson-in .nm{flex:1;min-width:180px}
.bfperson-in .nm h2{font-family:var(--title);font-weight:400;font-size:26px;line-height:1.2;color:var(--ink)}
.bfperson-in .nm span{font-size:12px;color:var(--ink3)}
.bfperson-bio{padding:0 20px 18px;font-size:13.5px;line-height:1.7;color:var(--ink2);max-width:680px}
.bfsent{padding:6px 16px 16px}
.bfsent .item{display:flex;align-items:center;gap:10px;padding:11px 0;border-top:1px solid var(--edge-soft);font-size:12.5px}
.bfsent .item:first-child{border-top:0}
.bfsent .item .tx{flex:1;min-width:0}
.bfsent .item b{font-weight:700}
.bfsent .item .st{font-size:11px;color:var(--forest-text);font-weight:700}
.bfscrim{position:fixed;inset:0;background:var(--scrim);z-index:120;display:flex;align-items:center;justify-content:center;padding:20px}
.bfmodal{width:440px;max-width:100%;max-height:86vh;overflow:auto;background:var(--glass);border:1px solid var(--edge);border-radius:16px;box-shadow:0 18px 50px var(--shadow-2)}
.bfmodal-h{display:flex;align-items:center;gap:8px;padding:14px 16px;border-bottom:1px solid var(--edge-soft)}
.bfmodal-h b{font-size:14px;font-weight:700}
.bfmodal-h .x{margin-left:auto;width:30px;height:30px;border-radius:8px;border:1px solid var(--edge);background:var(--field);color:var(--ink3)}
.bfmodal-b{padding:16px}
.bfmodal-b .fl{font-size:12.5px;font-weight:700;margin-bottom:6px}
.bfmodal-b .fgap{margin-top:12px}
.bfmodal-f{display:flex;gap:8px;padding:12px 16px;border-top:1px solid var(--edge-soft)}
.bfmodal-f .btn{flex:1}
.bfpick{display:flex;gap:10px;flex-wrap:wrap}
.bfpick .avatar{cursor:pointer;border:2px solid transparent}
.bfpick .avatar.on{box-shadow:0 0 0 3px var(--brass)}
.bfpicktags{display:flex;gap:7px;flex-wrap:wrap}
.bfpicktags button{height:34px;padding:0 12px;border-radius:17px;border:1px solid var(--edge);background:var(--field);font-size:12.5px;font-weight:650;color:var(--ink2)}
.bfpicktags button.on{background:var(--forest-bg);border-color:var(--forest);color:var(--forest-text)}
.bfpulse{animation:bfpulse .5s ease}
@keyframes bfpulse{0%{box-shadow:0 0 0 0 var(--brass-line)}100%{box-shadow:0 0 0 12px transparent}}
.bfdone{padding:26px 20px;text-align:center}
.bfdone .big{width:54px;height:54px;border-radius:50%;background:var(--forest-bg);color:var(--forest-text);display:grid;place-items:center;margin:0 auto 12px;font-size:24px}
.bfdone h2{font-family:var(--title);font-weight:400;font-size:22px;color:var(--ink)}
.bfdone p{font-size:12.5px;color:var(--ink3);line-height:1.65;margin-top:6px}
.bfdone .acts{display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap}
@media(max-width:900px){
  .myp .btns .btn{height:44px;font-size:13.5px}
  /* 화면 안에 박힌 인라인 격자를 폰에서 1~2단으로 */
  #catpeople{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}
  #newgroup-grid{grid-template-columns:minmax(0,1fr)!important;gap:10px!important}
  .editwrap{grid-template-columns:minmax(0,1fr)!important;gap:14px!important}
  #view-plate .gbody,#view-group .gbody{grid-template-columns:minmax(0,1fr)!important}
  #view-plate .appgrid,#view-category .appgrid{grid-template-columns:minmax(0,1fr)!important}
  /* B안: 분야 타일·필터도 줄바꿈 (가로 스크롤 0) */
  .catrow{display:flex;flex-wrap:wrap;overflow:visible;margin:0 0 12px;padding:0;gap:8px}
  .filters{flex-wrap:wrap;overflow:visible;margin:0 0 14px;padding:0}
  .filters{gap:8px}
  .filters .chips{flex:1 1 100%;min-width:0;flex-wrap:wrap}
  .filters .sortbtn{display:inline-flex;height:44px;margin-top:2px}
  /* C안: 오른쪽 칸(함께 하는 사람·앱·채팅)을 폰에서도 아래로 */
  .v-c .right{display:block;margin-top:12px}
  .v-c .right>.card+.card{margin-top:12px}
  .mstrip{overflow:visible}
  .mstrip .chips{flex-wrap:wrap;gap:8px}
  .mstrip .chips button{flex:0 1 auto}
  .bfwrap{padding:16px 16px 96px}
  .bfhead h1{font-size:23px}
  .bfrow{padding:15px 12px}
  .bfmodes,.bfseg{gap:8px}
  .bfmodes button,.bfseg button{height:44px;padding:0 16px}
  .bfthread{min-height:0}
  .bfmsgs{padding:14px 12px}
  .bfsendbar{padding:10px 12px}
  .bfsendbar input{height:46px}
  .bfperson-in{padding:0 16px 16px}
  .bfperson-bio{padding:0 16px 16px}
  .bfapp-hero{padding:16px;gap:12px}
  .bfapp-hero .appico{width:48px;height:48px;font-size:19px}
  .bfmodal{width:100%}
  .bfkv{grid-template-columns:84px 1fr;padding:14px}
}
`;
  function injectCSS() {
    if ($("#bf-style")) return;
    const st = D.createElement("style");
    st.id = "bf-style";
    st.textContent = CSS;
    D.head.appendChild(st);
  }

  /* ─────────────────────────── 조각 ─────────────────────────── */
  const av = (p, size = "s") => `<span class="avatar ${size} ${p.tone}">${esc(p.ini)}</span>`;
  const tags = (list) => `<div class="tags">${list.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>`;
  const groupTagCls = (g) => (g.cls ? "tag " + g.cls : "tag");
  const groupEm = (g, cls = "em sm") => `<span class="${cls} ${g.cls === "s" ? "s" : g.cls === "a" ? "a" : g.cls === "t" ? "t" : ""}">${esc(g.ini)}</span>`;
  const appIco = (a, cls = "appico") => `<span class="${cls} ${a.ico}">${esc(a.ini)}</span>`;

  /* ─────────────────────────── 새 화면 ─────────────────────────── */
  function sheet(id, inner) {
    if (D.getElementById("view-" + id)) return;
    const d = D.createElement("div");
    d.className = "view";
    d.id = "view-" + id;
    d.hidden = true;
    d.innerHTML = inner;
    const foot = Array.from(D.body.children).find((el) => el.classList && (el.classList.contains("foot") || el.classList.contains("gfoot")));
    D.body.insertBefore(d, foot || null);
  }

  function buildSheets() {
    sheet("inbox", `
      <div class="bfwrap narrow">
        <div class="bftop"><button class="back" data-go="home"><svg viewBox="0 0 24 24"><path d="M14 6l-6 6 6 6"/></svg>홈으로</button>
          <span class="bfcrumb">홈 › <b>쪽지함</b></span></div>
        <div class="bfhead">
          <div><h1>쪽지함</h1><p>나눈 이야기가 사람별로 모입니다. 읽으면 표시가 사라집니다.</p></div>
          <div class="right">
            <button class="btn sm" data-act="read-all">모두 읽음</button>
            <button class="btn sm primary" data-act="new-msg">새 쪽지</button>
          </div>
        </div>
        <div class="bfcard">
          <div class="bfmodes"><button class="on" data-inbox-tab="all">전체 <span class="num" id="ib-all">0</span></button>
            <button data-inbox-tab="unread">안 읽음 <span class="num" id="ib-unread">0</span></button></div>
          <div class="bflist" id="inbox-list"></div>
        </div>
      </div>`);

    sheet("thread", `
      <div class="bfwrap narrow">
        <div class="bftop"><button class="back" data-go="inbox"><svg viewBox="0 0 24 24"><path d="M14 6l-6 6 6 6"/></svg>쪽지함</button>
          <span class="bfcrumb">쪽지함 › <b id="th-crumb">대화</b></span></div>
        <div class="bfcard bfthread">
          <div class="bfthread-h" id="th-head"></div>
          <div class="bfmsgs" id="th-msgs"></div>
          <div class="bfsendbar">
            <input id="th-input" placeholder="쪽지 보내기" aria-label="쪽지 보내기" autocomplete="off">
            <button class="btn primary" data-act="thread-send">보내기</button>
          </div>
        </div>
      </div>`);

    sheet("search", `
      <div class="bfwrap mid">
        <div class="bftop"><button class="back" data-go="home"><svg viewBox="0 0 24 24"><path d="M14 6l-6 6 6 6"/></svg>홈으로</button>
          <span class="bfcrumb">홈 › <b>검색</b></span></div>
        <div class="bfhead"><div><h1>찾기</h1><p>사람 · 모임 · 앱을 한 번에 찾습니다.</p></div></div>
        <div class="bfsearchbar"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          <input id="bf-q" placeholder="이름, 핸들, 모임, 앱" aria-label="검색어" autocomplete="off">
          <button class="btn sm" data-act="search-clear">지우기</button></div>
        <div class="bfseg" id="search-tabs" style="margin-top:14px">
          <button class="on" data-stab="all">전체</button><button data-stab="people">사람</button>
          <button data-stab="group">모임</button><button data-stab="app">앱</button></div>
        <div id="search-res"></div>
      </div>`);

    sheet("notif", `
      <div class="bfwrap narrow">
        <div class="bftop"><button class="back" data-go="home"><svg viewBox="0 0 24 24"><path d="M14 6l-6 6 6 6"/></svg>홈으로</button>
          <span class="bfcrumb">홈 › <b>알림</b></span></div>
        <div class="bfhead"><div><h1>알림</h1><p>쪽지·모임·품앗이 소식이 여기 모입니다.</p></div>
          <div class="right"><button class="btn sm" data-act="read-all">모두 읽음</button></div></div>
        <div class="bfcard"><div class="bfmodes"><button class="on" data-notif-tab="all">전체</button><button data-notif-tab="unread">안 읽음</button></div>
          <div class="bflist" id="notif-list"></div></div>
      </div>`);

    sheet("invite", `
      <div class="bfwrap narrow">
        <div class="bftop"><button class="back" data-act="invite-back"><svg viewBox="0 0 24 24"><path d="M14 6l-6 6 6 6"/></svg>돌아가기</button>
          <span class="bfcrumb">모임 › <b id="iv-crumb">초대</b></span></div>
        <div class="bfhead"><div><h1 id="iv-title">사람 초대하기</h1><p>링크를 복사해 보내거나, 이메일·핸들로 바로 초대합니다. 초대받은 사람은 승인 뒤에 들어옵니다.</p></div></div>
        <div class="bfcard">
          <div class="bfform">
            <div class="fl">초대 링크</div>
            <div class="fhint">이 링크를 받은 사람은 이 모임의 초대 화면으로 들어옵니다.</div>
            <div class="bfline"><input class="bfinput" id="iv-link" readonly><button class="btn" data-act="copy-link" id="iv-copy">링크 복사</button></div>
          </div>
          <div class="bfform" style="border-top:1px solid var(--edge-soft)">
            <div class="fl">이메일이나 핸들로 보내기</div>
            <div class="fhint">한 번에 한 사람씩 보냅니다. (시안이라 실제로 발송되지는 않습니다)</div>
            <div class="bfline"><input class="bfinput" id="iv-to" placeholder="mirr@example.com 또는 @mirr" autocomplete="off">
              <button class="btn primary" data-act="send-invite">보내기</button></div>
            <div id="iv-flash" style="margin-top:10px"></div>
          </div>
          <div class="bfsent" id="iv-sent-wrap" hidden>
            <div class="fl" style="font-size:12.5px;font-weight:700;margin:8px 0 2px">보낸 초대</div>
            <div id="iv-sent"></div>
          </div>
        </div>
      </div>`);

    sheet("app", `
      <div class="bfwrap mid">
        <div class="bftop"><button class="back" data-act="app-back"><svg viewBox="0 0 24 24"><path d="M14 6l-6 6 6 6"/></svg>돌아가기</button>
          <span class="bfcrumb" id="ap-crumb">앱</span></div>
        <div class="bfcard" id="ap-body"></div>
      </div>`);

    sheet("person", `
      <div class="bfwrap mid">
        <div class="bftop"><button class="back" data-act="person-back"><svg viewBox="0 0 24 24"><path d="M14 6l-6 6 6 6"/></svg>돌아가기</button>
          <span class="bfcrumb">사람 › <b id="pe-crumb">명패</b></span></div>
        <div class="bfcard" id="pe-body"></div>
      </div>`);

    /* 모임 만들기 — A·B에는 이미 화면이 있어 만들지 않는다. C안용. */
    sheet("newgroup", `
      <div class="bfwrap narrow">
        <div class="bftop"><button class="back" data-go="home"><svg viewBox="0 0 24 24"><path d="M14 6l-6 6 6 6"/></svg>돌아가기</button>
          <span class="bfcrumb">모임 › <b>모임 만들기</b></span></div>
        <div class="bfhead"><div><h1>모임 만들기</h1><p>이름과 분야만 정하면 바로 열립니다. 나머지는 나중에 고쳐도 됩니다.</p></div></div>
        <div class="bfcard setpanel">
          <div class="bfform">
            <div class="fl">모임 이름</div><input class="bfinput ipt" id="ng-name" value="작은 게임 같이 해보기" maxlength="30">
            <div class="fl" style="margin-top:14px">한 줄 소개</div><input class="bfinput ipt" id="ng-intro" value="처음 만드는 사람끼리 한 판짜리 게임을 같이 만듭니다." maxlength="60">
            <div class="fl" style="margin-top:14px">분야</div>
            <div class="radios"><button class="on">게임</button><button>개발</button><button>디자인</button><button>음악</button><button>글쓰기</button><button>사업</button></div>
            <div class="fl" style="margin-top:14px">가입 방식</div>
            <div class="radios"><button class="on">승인 후 가입</button><button>누구나 가입</button><button>초대만</button></div>
            <div style="display:flex;gap:8px;margin-top:18px">
              <button class="btn primary" style="flex:1" data-act="group-create">모임 열기</button>
              <button class="btn" data-go="home" style="flex:.6">취소</button></div>
          </div>
        </div>
      </div>`);
  }

  /* ─────────────────────────── 쪽지함 ─────────────────────────── */
  function threadList() { return Object.keys(S.threads).filter((k) => (S.threads[k] || []).length); }
  function lastMsg(k) { const a = S.threads[k] || []; return a[a.length - 1]; }
  function unreadCount() { return Object.keys(S.unreadMsg || {}).filter((k) => S.unreadMsg[k]).length; }

  function renderInbox(tab) {
    tab = tab || S.inboxTab || "all";
    S.inboxTab = tab;
    const host = $("#inbox-list");
    if (!host) return;
    const keys = threadList().filter((k) => (tab === "unread" ? (S.unreadMsg || {})[k] : true));
    host.innerHTML = keys.map((k) => {
      const p = PEOPLE[k] || { name: k, ini: k[0], tone: "t-plank", handle: "" };
      const m = lastMsg(k);
      const un = !!(S.unreadMsg || {})[k];
      return `<button class="bfrow" data-act="open-thread" data-who="${k}">
        ${av(p)}
        <div class="tx"><div class="nm">${esc(p.name)}${un ? '<span class="unread"></span>' : ""}</div>
          <div class="last">${m ? esc(m.text) : "아직 나눈 이야기가 없습니다."}</div></div>
        <span class="tm num">${m ? esc(m.t) : ""}</span><span class="chev">›</span></button>`;
    }).join("") || `<div class="bfempty"><b>${tab === "unread" ? "안 읽은 쪽지가 없습니다" : "쪽지함이 비어 있습니다"}</b>${tab === "unread" ? "모두 읽었어요." : "명패에서 쪽지를 보내 보세요."}</div>`;
    $("#ib-all").textContent = threadList().length;
    $("#ib-unread").textContent = unreadCount();
    $$("[data-inbox-tab]").forEach((b) => b.classList.toggle("on", b.dataset.inboxTab === tab));
    refreshBadges();
  }

  /* ─────────────────────────── 대화 ─────────────────────────── */
  let threadWho = "mirr";
  function renderThread(who) {
    if (who) threadWho = who;
    const p = PEOPLE[threadWho];
    if (!p) return;
    S.unreadMsg = S.unreadMsg || {};
    delete S.unreadMsg[threadWho];
    save();
    $("#th-crumb").textContent = p.name;
    $("#th-head").innerHTML = `${av(p, "m")}
      <div class="tx"><b>${esc(p.name)}</b><i>${esc(p.handle)} · ${esc(p.role)}</i></div>
      <button class="btn sm" data-act="person" data-who="${threadWho}">명패 보기</button>`;
    const msgs = S.threads[threadWho] || [];
    $("#th-msgs").innerHTML = msgs.map((m) => m.from === "me"
      ? `<div class="msg mine"><div class="bub">${esc(m.text)}<span class="tm num">${esc(m.t)}</span></div></div>`
      : `<div class="msg">${av(p, "xs")}<div class="bub"><span class="by">${esc(p.name)}</span>${esc(m.text)}<span class="tm num">${esc(m.t)}</span></div></div>`).join("")
      || `<div class="bfempty"><b>첫 쪽지를 보내 보세요</b>짧은 한 줄이면 충분합니다.</div>`;
    const box = $("#th-msgs");
    if (box) box.scrollTop = box.scrollHeight;
    refreshBadges();
  }
  function sendThread() {
    const inp = $("#th-input");
    if (!inp) return;
    const text = inp.value.trim();
    if (!text) { inp.focus(); return; }
    (S.threads[threadWho] = S.threads[threadWho] || []).push({ from: "me", text: text, t: nowHM() });
    inp.value = "";
    save();
    renderThread(threadWho);
    toast("쪽지를 보냈습니다");
  }

  /* ─────────────────────────── 검색 ─────────────────────────── */
  function renderSearch(q, tab) {
    q = (q != null ? q : S.q || "").trim();
    tab = tab || S.stab || "all";
    S.q = q; S.stab = tab;
    const input = $("#bf-q");
    if (input && input.value !== q) input.value = q;
    $$("[data-stab]").forEach((b) => b.classList.toggle("on", b.dataset.stab === tab));
    const low = q.toLowerCase();
    const hit = (s) => !q || String(s).toLowerCase().includes(low);
    const people = Object.entries(PEOPLE).filter(([k, p]) => k !== "me" && (hit(p.name) || hit(p.handle) || hit(p.tags.join(" "))));
    const groups = Object.entries(GROUPS).filter(([k, g]) => hit(g.name) || hit(g.field));
    const apps = Object.entries(APPS).filter(([k, a]) => hit(a.name) || hit(a.desc) || (PEOPLE[a.maker] && hit(PEOPLE[a.maker].name)));
    const res = $("#search-res");
    let html = "";
    if ((tab === "all" || tab === "people") && people.length) {
      html += `<div class="sect"><h2>사람</h2><span class="aside num">${people.length}명</span></div><div class="bfcard"><div class="bflist">` +
        people.map(([k, p]) => `<button class="bfrow" data-act="person" data-who="${k}">${av(p)}
          <div class="tx"><div class="nm">${esc(p.name)} <span class="tag">${esc(p.tags[0] || "")}</span></div>
          <div class="last">${esc(p.bio)}</div></div><span class="chev">›</span></button>`).join("") + `</div></div>`;
    }
    if ((tab === "all" || tab === "group") && groups.length) {
      html += `<div class="sect" style="margin-top:18px"><h2>모임</h2><span class="aside num">${groups.length}개</span></div><div class="bfcard"><div class="bflist">` +
        groups.map(([k, g]) => `<button class="bfrow" data-act="open-group" data-group="${k}">${groupEm(g, "em")}
          <div class="tx"><div class="nm">${esc(g.name)} <span class="${groupTagCls(g)}">${esc(g.field)}</span></div>
          <div class="last">${esc(g.state)} · 멤버 ${g.members}/${g.cap}명 · 진행 ${g.pct}%</div></div><span class="chev">›</span></button>`).join("") + `</div></div>`;
    }
    if ((tab === "all" || tab === "app") && apps.length) {
      html += `<div class="sect" style="margin-top:18px"><h2>앱</h2><span class="aside num">${apps.length}개</span></div><div class="bfcard"><div class="bflist">` +
        apps.map(([k, a]) => `<button class="bfrow" data-act="open-app" data-app="${k}">${appIco(a)}
          <div class="tx"><div class="nm">${esc(a.name)} <span class="tag">${esc(a.price)}</span></div>
          <div class="last">${esc(a.desc)} · ${esc(PEOPLE[a.maker] ? PEOPLE[a.maker].name : "")}</div></div><span class="chev">›</span></button>`).join("") + `</div></div>`;
    }
    if (!html) html = `<div class="bfcard"><div class="bfempty"><b>찾는 것이 없습니다</b>이름·핸들·모임 이름·앱 이름으로 다시 찾아보세요.</div></div>`;
    res.innerHTML = html;
  }

  /* ─────────────────────────── 알림 ─────────────────────────── */
  function renderNotif(tab) {
    tab = tab || S.notifTab || "all";
    S.notifTab = tab;
    const list = (S.notifs || []).filter((n) => (tab === "unread" ? n.unread : true));
    $("#notif-list").innerHTML = list.map((n) => {
      const p = PEOPLE[n.who] || { name: "Beyondfolk", ini: "B", tone: "t-plank" };
      return `<button class="bfrow" data-act="notif-open" data-id="${n.id}">
        ${av(p)}
        <div class="tx"><div class="last" style="white-space:normal;color:var(--ink2);font-size:12.5px;line-height:1.55">${esc(n.text)}</div>
          <div class="last" style="font-size:11px;color:var(--ink3);margin-top:3px">${esc(n.t)}</div></div>
        ${n.unread ? '<span class="unread"></span>' : ""}<span class="chev">›</span></button>`;
    }).join("") || `<div class="bfempty"><b>새 알림이 없습니다</b>모두 읽었어요.</div>`;
    $$("[data-notif-tab]").forEach((b) => b.classList.toggle("on", b.dataset.notifTab === tab));
    refreshBadges();
  }

  function refreshBadges() {
    const un = unreadCount();
    const nu = (S.notifs || []).filter((n) => n.unread).length;
    $$(".navtabs a, .mnav a").forEach((a) => {
      const g = (a.getAttribute("data-go") || "").split(":")[0];
      if (g !== "inbox" && g !== "notif") return;
      const c = a.querySelector(".cnt");
      if (!c) return;
      const n = g === "inbox" ? un : nu;
      c.textContent = n;
      c.hidden = n === 0;
    });
  }

  /* ─────────────────────────── 초대 ─────────────────────────── */
  let inviteGroup = "indie";
  function renderInvite(gidx) {
    if (gidx && GROUPS[gidx]) inviteGroup = gidx;
    const g = GROUPS[inviteGroup] || GROUPS.indie;
    $("#iv-crumb").textContent = g.name;
    $("#iv-title").textContent = `${g.name}에 사람 초대하기`;
    $("#iv-link").value = "https://beyondfolk.example/join/" + inviteGroup + "?invite=jangmua5";
    $("#iv-copy").textContent = "링크 복사";
    $("#iv-flash").innerHTML = "";
    renderSent();
  }
  function renderSent() {
    const wrap = $("#iv-sent-wrap"), host = $("#iv-sent");
    if (!wrap) return;
    const mine = (S.invites || []).filter((i) => i.group === inviteGroup);
    wrap.hidden = mine.length === 0;
    host.innerHTML = mine.map((i) => `<div class="item">
      <span class="avatar xs t-plank">${esc((i.to || "?").replace("@", "")[0] || "?")}</span>
      <div class="tx"><b>${esc(i.to)}</b><div style="font-size:11px;color:var(--ink3)">${esc(i.when)} · 승인 기다리는 중</div></div>
      <span class="st">보냄</span>
      <button class="btn sm" data-act="cancel-invite" data-i="${S.invites.indexOf(i)}">취소</button></div>`).join("");
  }
  function sendInvite() {
    const inp = $("#iv-to");
    const to = inp.value.trim();
    if (!to) { inp.focus(); $("#iv-flash").innerHTML = `<div class="bfnote">보낼 이메일이나 핸들을 적어 주세요.</div>`; return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to) && !/^@?[a-zA-Z0-9._-]{2,}$/.test(to)) {
      $("#iv-flash").innerHTML = `<div class="bfnote">이메일(mirr@example.com)이나 핸들(@mirr) 모양으로 적어 주세요.</div>`;
      return;
    }
    S.invites = S.invites || [];
    S.invites.push({ to: to, group: inviteGroup, when: "방금" });
    save();
    inp.value = "";
    const g = GROUPS[inviteGroup];
    $("#iv-flash").innerHTML = `<div class="bfnote green"><b>${esc(to)}</b> 님께 초대를 보냈습니다.<br>${esc(g.name)} · 승인하면 들어옵니다. (시안 — 실제로 메일은 가지 않습니다)</div>`;
    renderSent();
    toast("초대를 보냈습니다");
  }

  /* ─────────────────────────── 앱 ─────────────────────────── */
  let appId = "morae";
  function renderApp(id) {
    if (id && APPS[id]) appId = id;
    const a = APPS[appId];
    if (!a) return;
    const maker = PEOPLE[a.maker] || PEOPLE.me;
    const claps = (a.claps || 3) + (S.clap["app:" + appId] ? 1 : 0);
    $("#ap-crumb").innerHTML = `앱 › <b>${esc(a.name)}</b>`;
    $("#ap-body").innerHTML = `
      <div class="bfapp-hero">${appIco(a)}
        <div class="tx"><h2>${esc(a.name)}</h2><p>${esc(a.desc)}</p>
          <div class="tags" style="margin-top:8px"><span class="tag">${esc(a.price)}</span><span class="tag s">${esc(a.kind)}</span>
            <span class="tag">만든 사람 ${esc(maker.name)}</span></div></div>
        <button class="btn sm ${S.clap["app:" + appId] ? "green" : "primary"}" data-act="clap" data-key="app:${appId}">${S.clap["app:" + appId] ? "품앗이 보냄 ✓" : "품앗이 남기기"}</button>
      </div>
      <div class="bfapp-shot"><div class="win"><div class="bar"><i></i><i></i><i></i><b style="margin-left:6px">${esc(a.name)}</b></div>
        <div class="scr"><div class="cap">${esc(a.name)}</div>
          <div class="ln w1"></div><div class="ln w2"></div><div class="ln w3"></div>
          <div class="row2"><span class="bx"></span><span class="bx"></span><span class="bx"></span></div></div></div></div>
      <div class="bfapps"><h3>어떤 앱인가요</h3>
        <p style="font-size:13px;line-height:1.7;color:var(--ink2)">${esc(a.long)}</p>
        <div class="tags" style="margin-top:10px"><span class="tag">품앗이 <b class="num">${claps}</b></span><span class="tag">구경 <b class="num">${a.maker === "me" ? 8 : 27}</b></span></div>
        <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
          <button class="btn" data-act="app-preview">앱 화면 열어 보기</button>
          <button class="btn" data-act="person" data-who="${a.maker}">만든 사람 명패</button>
        </div></div>
      <div class="bfpreview" id="ap-prev"><div class="bfnote"><b>앱 화면은 시안입니다.</b> 실제 앱은 아직 연결하지 않았고, 여기서는 어떤 화면인지만 보여 줍니다.</div>
        <div class="bfapp-shot" style="margin:12px 0 0;height:170px"><div class="win"><div class="bar"><i></i><i></i><i></i><b style="margin-left:6px">${esc(a.name)} · 실행 화면</b></div>
          <div class="scr"><div class="ln w2"></div><div class="ln w1"></div><div class="ln w3"></div><div class="row2"><span class="bx"></span><span class="bx"></span></div></div></div></div></div>`;
  }

  /* ─────────────────────────── 사람 명패 ─────────────────────────── */
  let personId = "mirr";
  function renderPerson(id) {
    if (id && PEOPLE[id]) personId = id;
    const p = Object.assign({}, PEOPLE[personId], personId === "me" ? (S.profile || {}) : {});
    if (!p) return;
    $("#pe-crumb").textContent = p.name;
    const apps = (p.apps || []).map((k) => [k, APPS[k]]).filter((x) => x[1]);
    const gs = (p.groups || []).map((k) => [k, GROUPS[k]]).filter((x) => x[1]);
    const tone = personId === "me" && S.photo ? S.photo : p.tone;
    const idx = Object.keys(PEOPLE).indexOf(personId);
    $("#pe-body").innerHTML = `
      <div class="bfperson-cover" style="${personId === "me" && S.cover ? "background:" + S.cover : "background:var(--cov-" + ((idx % 5) + 1) + ")"}"></div>
      <div class="bfperson-in">${av(Object.assign({}, p, { tone }), "xl")}
        <div class="nm"><h2>${esc(p.name)}</h2><span>${esc(p.handle)} · 연결 ${p.counts ? p.counts.connect : 12} · 품앗이 ${p.counts ? p.counts.clap : 4}</span></div>
        <div style="display:flex;gap:7px;flex-wrap:wrap">
          <button class="btn sm" data-act="open-thread" data-who="${personId}">쪽지</button>
          <button class="btn sm ${S.connect[personId] ? "green" : "primary"}" data-act="connect" data-who="${personId}">${S.connect[personId] ? "연결됨 ✓" : "연결 걸기"}</button></div></div>
      <div class="bfperson-bio">${esc(p.bio)}</div>
      <div class="bfperson-bio" style="padding-top:0">${tags(p.tags)}</div>
      <div class="bfapps"><h3>내 앱${apps.length ? " · " + apps.length + "개" : ""}</h3>
        <div class="bfcard" style="box-shadow:none"><div class="bflist">
        ${apps.map(([k, a]) => `<button class="bfrow" data-act="open-app" data-app="${k}">${appIco(a)}<div class="tx"><div class="nm">${esc(a.name)}</div><div class="last">${esc(a.desc)}</div></div><span class="chev">›</span></button>`).join("") || `<div class="bfempty" style="padding:18px"><b>아직 올린 앱이 없습니다</b></div>`}
        </div></div></div>
      <div class="bfapps"><h3>하고 있는 모임</h3><div class="bflist">
        ${gs.map(([k, g]) => `<button class="bfrow" data-act="open-group" data-group="${k}">${groupEm(g, "em")}<div class="tx"><div class="nm">${esc(g.name)}</div><div class="last">${esc(g.state)} · ${g.members}/${g.cap}명 · ${g.pct}%</div></div><span class="chev">›</span></button>`).join("") || `<div class="bfempty" style="padding:18px"><b>아직 모임이 없습니다</b></div>`}
      </div></div>`;
  }

  /* ─────────────────────────── 모달 ─────────────────────────── */
  let scrim = null;
  function closeModal() { if (scrim) { scrim.remove(); scrim = null; } }
  function openModal({ title, body, actions, onMount }) {
    closeModal();
    scrim = D.createElement("div");
    scrim.className = "bfscrim";
    scrim.innerHTML = `<div class="bfmodal" role="dialog" aria-label="${esc(title)}">
      <div class="bfmodal-h"><b>${esc(title)}</b><button class="x" data-act="modal-close" aria-label="닫기">✕</button></div>
      <div class="bfmodal-b">${body}</div>
      <div class="bfmodal-f">${(actions || []).map((a) => `<button class="btn ${a.cls || ""}" data-act="${a.act}">${esc(a.label)}</button>`).join("") || `<button class="btn" data-act="modal-close">닫기</button>`}</div>
    </div>`;
    D.body.appendChild(scrim);
    scrim.addEventListener("click", (e) => { if (e.target === scrim) closeModal(); });
    if (onMount) onMount(scrim);
  }

  /* ─────────────────────────── 프로필 ─────────────────────────── */
  function my() { return Object.assign({}, PEOPLE.me, S.profile || {}); }
  function applyProfile() {
    const p = my();
    $$("[data-me-name]").forEach((el) => (el.textContent = p.name));
    $$("[data-me-handle]").forEach((el) => (el.textContent = p.handle));
    $$("[data-me-bio]").forEach((el) => (el.textContent = p.bio));
    $$("[data-me-tags]").forEach((el) => { el.innerHTML = p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join(""); });
    $$("[data-me-av]").forEach((el) => {
      el.textContent = p.ini;
      el.className = el.className.replace(/t-(terra|forest|slate|amber|plank)/, S.photo || p.tone);
    });
  }

  /* ─────────────────────────── 글쓰기 · 태그 · 사진 ─────────────────────────── */
  function openWrite() {
    openModal({
      title: "새 소식 올리기",
      body: `<div class="fl">무슨 소식을 올릴까요?</div>
        <textarea class="bfinput area" id="wr-text" placeholder="새 앱, 진행 상황, 만든 것을 적어 보세요."></textarea>
        <div class="fhint" style="margin-top:8px">올리면 피드 맨 위에 붙습니다. (시안 — 이 브라우저에만 남습니다)</div>`,
      actions: [{ label: "올리기", act: "write-post", cls: "primary" }, { label: "취소", act: "modal-close" }],
      onMount: (m) => setTimeout(() => { const t = m.querySelector("#wr-text"); if (t) t.focus(); }, 30)
    });
  }
  function postWrite() {
    const t = $("#wr-text");
    const text = (t.value || "").trim();
    if (!text) { t.focus(); return; }
    const feed = $("#feed");
    let target = feed;
    if (!target) {
      const view = $("#view-home") || $("#view-shelf");
      target = view ? (view.querySelector(".center") || view.querySelector(".app")) : null;
    }
    if (!target) { closeModal(); toast("이 틀에는 피드가 없어 올릴 곳이 없습니다"); return; }
    const p = my();
    const art = D.createElement("article");
    art.className = "post";
    art.dataset.kind = "interest";
    art.dataset.mine = "1";
    art.innerHTML = `<div class="phead">${av(Object.assign({}, p, { tone: S.photo || p.tone }), "m")}
      <div class="tx"><div class="nm">${esc(p.name)} <span class="tag g" style="font-size:10px">나</span></div>
        <div class="hd">${esc(p.handle)} · 방금</div></div><span class="when num">${nowHM()}</span></div>
      <p class="body">${esc(text)}</p>
      <div class="pfoot"><span class="medal a"><i>품</i>품앗이 <b class="num">0</b></span><span class="medal"><i>구</i>구경 0</span>
        <button class="btn sm ghost terra" data-act="clap" data-key="post:mine">품앗이 남기기</button></div>`;
    target.insertBefore(art, target.firstChild);
    closeModal();
    toast("소식을 올렸습니다");
  }

  function openTags() {
    const p = my();
    openModal({
      title: "관심사 고르기",
      body: `<div class="fhint" style="margin-bottom:10px">고른 태그로 사람을 찾고 모임을 권합니다. 3~4개가 알맞습니다.</div>
        <div class="bfpicktags" id="tagpick">${ALL_TAGS.map((t) => `<button data-tag="${esc(t)}" class="${p.tags.includes(t) ? "on" : ""}">${esc(t)}</button>`).join("")}</div>`,
      actions: [{ label: "저장", act: "save-tags", cls: "primary" }, { label: "취소", act: "modal-close" }],
      onMount: (m) => m.querySelectorAll("[data-tag]").forEach((b) => (b.onclick = () => b.classList.toggle("on")))
    });
  }
  function saveTags() {
    const picked = $$("#tagpick button.on").map((b) => b.dataset.tag);
    S.profile = Object.assign({}, S.profile || {}, { tags: picked.length ? picked : my().tags });
    save(); applyProfile(); closeModal(); toast("관심사를 저장했어요");
  }

  function openPhoto() {
    const tones = ["t-terra", "t-forest", "t-slate", "t-amber"];
    openModal({
      title: "사진 바꾸기",
      body: `<div class="fhint" style="margin-bottom:12px">시안이라 사진 대신 색과 글자로 보여 줍니다.</div>
        <div class="bfpick" id="photopick">${tones.map((t) => `<span class="avatar xl ${t} ${(S.photo || "t-terra") === t ? "on" : ""}" data-tone="${t}">${esc(my().ini)}</span>`).join("")}</div>`,
      actions: [{ label: "이 사진으로", act: "save-photo", cls: "primary" }, { label: "취소", act: "modal-close" }],
      onMount: (m) => m.querySelectorAll("[data-tone]").forEach((b) => (b.onclick = () => { m.querySelectorAll("[data-tone]").forEach((x) => x.classList.remove("on")); b.classList.add("on"); }))
    });
  }
  function savePhoto() {
    const on = $("#photopick .on");
    if (on) S.photo = on.dataset.tone;
    save(); applyProfile(); closeModal(); toast("사진을 바꿨어요");
  }

  function openGroupSettings() {
    openModal({
      title: "모임 설정",
      body: `<div class="fl">모임 이름</div><input class="bfinput" id="gs-name" value="인디게임 4인 제작소">
        <div class="fl fgap">공개 범위</div><div class="bfpicktags" id="gs-open"><button class="on">공개</button><button>비공개</button></div>
        <div class="fl fgap">가입 방식</div><div class="bfpicktags" id="gs-join"><button>누구나</button><button class="on">승인 후</button><button>초대만</button></div>
        <div class="fhint" style="margin-top:12px">시안입니다. 저장하면 이 브라우저에만 남습니다.</div>`,
      actions: [{ label: "저장", act: "save-group-settings", cls: "primary" }, { label: "취소", act: "modal-close" }],
      onMount: (m) => m.querySelectorAll("#gs-open button,#gs-join button").forEach((b) => (b.onclick = () => {
        b.parentElement.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
      }))
    });
  }

  function openHidden() {
    openModal({
      title: "숨긴 글 " + (S.hidden || []).length + "건",
      body: `<div class="bflist" style="padding:0">
        <div class="bfrow"><span class="avatar s t-plank">숨</span><div class="tx"><div class="nm">「픽셀 아트 강좌 모집」</div><div class="last">관심사와 맞지 않아 숨김 · 12-04</div></div><button class="btn sm" data-act="unhide">되살리기</button></div>
        <div class="bfrow"><span class="avatar s t-plank">숨</span><div class="tx"><div class="nm">「장부 템플릿 나눔」</div><div class="last">이미 본 글 · 11-30</div></div><button class="btn sm" data-act="unhide">되살리기</button></div>
      </div>`,
      actions: [{ label: "닫기", act: "modal-close" }]
    });
  }

  function openSchedule() {
    openModal({
      title: "체크인 일정 잡기",
      body: `<div class="fl">날짜</div><input class="bfinput" id="sc-date" value="2026-12-13 (토)">
        <div class="fl fgap">시간</div><input class="bfinput" id="sc-time" value="밤 10시">
        <div class="fhint" style="margin-top:10px">모임원에게 알림이 갑니다. (시안 — 실제 발송 없음)</div>`,
      actions: [{ label: "잡기", act: "save-schedule", cls: "primary" }, { label: "취소", act: "modal-close" }]
    });
  }

  /* ─────────────────────────── 화면 전환 ─────────────────────────── */
  function views() { return $$("[id^='view-']").map((v) => v.id.replace("view-", "")); }
  function mainApp() { return D.body.querySelector(":scope > .app"); }
  function homeName() { const v = views(); return v.includes("home") ? "home" : v.includes("shelf") ? "shelf" : "main"; }

  let currentView = "home";
  function go(name, arg) {
    if (!name) return;
    if (name === "home" && !D.getElementById("view-home")) name = homeName();
    if (name.indexOf("group") === 0) {
      location.href = "../plate-frame-group/index.html#" + (name.split(":")[1] || "home");
      return;
    }
    closeModal();
    const target = D.getElementById("view-" + name);
    const m = mainApp();
    if (!target && name !== "main" && name !== "home") { toast("그 화면은 아직 없습니다"); return; }
    views().forEach((v) => { const el = D.getElementById("view-" + v); if (el) el.hidden = v !== name; });
    if (m) m.style.display = (name === "main" || name === "home") ? "" : "none";
    currentView = name;
    D.body.classList.remove("set-detail");
    D.body.classList.toggle("entry-mode", name === "login" || name === "first");
    if (name === "settings") resetSettings();
    if (name === "inbox") renderInbox();
    if (name === "thread") renderThread(arg);
    if (name === "search") { renderSearch(arg != null ? arg : (S.q || "")); setTimeout(() => { const q = $("#bf-q"); if (q) q.focus(); }, 40); }
    if (name === "notif") renderNotif();
    if (name === "invite") renderInvite(arg);
    if (name === "app") renderApp(arg);
    if (name === "person") renderPerson(arg);
    if (name === "appup") resetAppup();
    if (name === "newgroup") resetNewGroup();
    markNav(name);
    try { history.replaceState(null, "", "#" + name + (arg ? ":" + arg : "")); } catch (e) {}
    W.scrollTo({ top: 0 });
  }
  function markNav(name) {
    const key = name === "thread" ? "inbox" : (name === "person" || name === "app") ? "search" : name;
    $$(".navtabs a, .mnav a, .gnav a, [data-mnav]").forEach((a) => {
      const g = (a.getAttribute("data-go") || "").split(":")[0];
      if (!g) return;
      a.classList.toggle("on", g === key || (g === "main" && key === "main"));
    });
  }
  function route(hash) {
    const raw = (hash || "").replace(/^#/, "");
    if (!raw) { go(homeName()); return; }
    const [name, arg] = raw.split(":");
    if (views().includes(name) || name === "main") go(name, arg);
    else go(homeName());
  }

  /* ─────────────────────────── 설정 ─────────────────────────── */
  function resetSettings() {
    const crumb = $("#setcrumb");
    if (crumb) crumb.textContent = "프로필 편집";
    $$(".setlist a").forEach((a, i) => a.classList.toggle("on", i === 0));
    $$("[data-panel]").forEach((p) => { p.hidden = p.getAttribute("data-panel") !== "프로필 편집"; });
  }
  function saveSettings() {
    const p = my();
    const patch = {};
    const n = $("#set-name"), i = $("#set-id"), b = $("#set-bio");
    if (n && n.value.trim()) patch.name = n.value.trim();
    if (i && i.value.trim()) patch.handle = i.value.trim().startsWith("@") ? i.value.trim() : "@" + i.value.trim();
    if (b && b.value.trim()) patch.bio = b.value.trim();
    S.profile = Object.assign({}, S.profile || {}, patch);
    save(); applyProfile();
    if (n) n.value = my().name;
    S.savedAt = nowHM(); save();
    const panel = $("[data-panel='프로필 편집']");
    if (panel) {
      let note = panel.querySelector(".bf-saved");
      if (!note) {
        note = D.createElement("div");
        note.className = "bfnote green bf-saved";
        note.style.marginTop = "12px";
        panel.appendChild(note);
      }
      note.innerHTML = `<b>저장했습니다 (${S.savedAt})</b> 명패·설정에 바로 반영됩니다.`;
    }
    toast("저장했어요 · 명패에 반영했습니다");
  }

  /* ─────────────────────────── 앱 올리기 ─────────────────────────── */
  function resetAppup() {
    const host = $("#view-appup .setpanel");
    if (!host || !host.dataset.orig) return;
    if (host.dataset.state === "done") { host.innerHTML = host.dataset.orig; delete host.dataset.state; decorate(); }
  }
  function appupSubmit() {
    const host = $("#view-appup .setpanel");
    const nameEl = $("#app-name");
    const name = nameEl ? nameEl.value.trim() : "";
    if (!name) { if (nameEl) nameEl.focus(); toast("앱 이름을 적어 주세요"); return; }
    const desc = ($("#app-desc") && $("#app-desc").value.trim()) || "한 줄 소개를 아직 적지 않았습니다.";
    const priceBtn = $$("#view-appup .radios button.on").find((b) => b.closest(".frow") && b.closest(".frow").textContent.indexOf("가격") >= 0);
    const price = priceBtn ? priceBtn.textContent.trim() : "무료";
    if (!host.dataset.orig) host.dataset.orig = host.innerHTML;
    const key = "my" + (Object.keys(APPS).length + 1);
    APPS[key] = { name: name, ini: name[0], ico: "", shot: "s1", price: price, kind: "웹", maker: "me", desc: desc, long: desc };
    PEOPLE.me.apps.push(key);
    S.myapps = S.myapps || [];
    S.myapps.push({ key: key, name: name, desc: desc });
    save();
    host.dataset.state = "done";
    host.innerHTML = `<div class="bfdone"><div class="big">✓</div>
      <h2>명패에 앱을 놓았습니다</h2>
      <p><b>${esc(name)}</b> · ${esc(price)}<br>${esc(desc)}</p>
      <div class="bfcard" style="text-align:left;margin-top:16px"><div class="appcard" style="border:0;background:transparent">
        <span class="appico">${esc(name[0])}</span><div class="tx"><b>${esc(name)}</b><p>${esc(desc)}</p></div><span class="go">›</span></div></div>
      <div class="acts"><button class="btn primary" data-act="appup-see">명패에서 보기</button>
        <button class="btn" data-act="appup-again">하나 더 놓기</button></div>
      <p style="margin-top:14px">피드에도 새 앱 소식으로 흐릅니다. (시안 — 이 브라우저에만 남습니다)</p></div>`;
    toast("앱을 놓았습니다");
  }

  /* ─────────────────────────── 모임 만들기 ─────────────────────────── */
  function resetNewGroup() {
    const host = $("#view-newgroup .setpanel");
    if (!host || !host.dataset.orig) return;
    if (host.dataset.state === "done") { host.innerHTML = host.dataset.orig; delete host.dataset.state; decorate(); }
  }
  function createGroup() {
    const nameEl = $("#ng-name");
    const name = nameEl ? nameEl.value.trim() : "";
    if (!name) { if (nameEl) nameEl.focus(); toast("모임 이름을 적어 주세요"); return; }
    const introEl = $("#ng-intro");
    const intro = (introEl && introEl.value.trim()) || "한 줄 소개를 아직 적지 않았습니다.";
    const fieldBtn = $$("#view-newgroup .radios button.on")[0];
    const field = fieldBtn ? fieldBtn.textContent.trim() : "게임";
    const key = "my" + Date.now();
    GROUPS[key] = { name: name, ini: name[0], cls: "", field: field, members: 1, cap: 6, pct: 0, state: "모집 중" };
    S.newgroups = S.newgroups || [];
    S.newgroups.push(key);
    save();
    addGroupCard(key, intro);
    go(homeName());
    toast("모임을 열었습니다 · 내 모임에 추가했어요");
  }
  function addGroupCard(key, intro) {
    const g = GROUPS[key];
    const list = $("#mygroups");
    if (list) {
      const a = D.createElement("a");
      a.className = "gcard";
      a.href = "#";
      a.dataset.go = "group";
      a.style.marginTop = "10px";
      a.innerHTML = `<div class="top"><b>${esc(g.name)}</b><span class="tag">모집</span></div>
        <div class="meta"><span class="num">1명</span><span>·</span><span>${esc(g.field)}</span><span style="margin-left:auto" class="num">0%</span></div>
        <div class="bar"><i style="width:4%"></i></div>`;
      list.appendChild(a);
    }
    const grid = $("#newgroup-grid");
    if (grid) {
      const card = D.createElement("article");
      card.className = "card";
      card.style.padding = "16px";
      card.innerHTML = `<div style="display:flex;align-items:flex-start;gap:7px"><b style="font-size:13.5px;flex:1">${esc(g.name)}</b><span class="tag">새로 만듦</span></div>
        <div class="meta" style="display:flex;gap:8px;font-size:11px;color:var(--ink3);margin-top:6px"><span class="tag">${esc(g.field)}</span><span class="num">1/6명</span></div>
        <p style="font-size:11.5px;color:var(--ink2);line-height:1.5;margin-top:8px">${esc(intro)}</p>
        <div style="display:flex;align-items:center;gap:7px;margin-top:10px"><span class="astack"><span class="avatar xs t-terra">무</span></span>
          <button class="btn sm" style="margin-left:auto" data-go="group">열기</button></div>`;
      grid.appendChild(card);
    }
  }

  /* ─────────────────────────── 명패 편집 ─────────────────────────── */
  function saveEdit() {
    const patch = {};
    const nameEl = $("#ed-name"), bioEl = $("#ed-bio");
    if (nameEl && nameEl.value.trim()) patch.name = nameEl.value.trim();
    if (bioEl && bioEl.value.trim()) patch.bio = bioEl.value.trim();
    const sw = $("#view-edit .sw.on");
    if (sw) { S.cover = sw.style.background || sw.getAttribute("style"); patch.cover = S.cover; }
    const blocks = {};
    $$("#view-edit [data-block]").forEach((b) => { const t = b.querySelector(".toggle"); if (t) blocks[b.dataset.block] = !t.classList.contains("off"); });
    S.blocks = Object.assign({}, S.blocks, blocks);
    S.profile = Object.assign({}, S.profile || {}, patch);
    save(); applyProfile();
    const cv = $("[data-edit-cover]");
    if (cv && S.cover) cv.style.background = S.cover;
    go("person", "me");
    toast("명패를 저장했어요 · 명패에 반영했습니다");
  }

  /* ─────────────────────────── 장식 ─────────────────────────── */
  function findPersonByText(txt) {
    const t = (txt || "").trim();
    return Object.keys(PEOPLE).find((k) => PEOPLE[k].name === t || (PEOPLE[k].handle || "").replace("@", "") === t.replace("@", ""));
  }
  function findAppByText(txt) {
    const t = (txt || "").trim();
    return Object.keys(APPS).find((k) => APPS[k].name === t);
  }

  function decorate() {
    /* 앱 카드 → 앱 상세 */
    $$(".appbox").forEach((box) => {
      const b = box.querySelector(".info .t b");
      if (!b) return;
      const id = findAppByText(b.textContent);
      if (!id) return;
      if (!box.dataset.act) { box.dataset.act = "open-app"; box.dataset.app = id; }
      box.style.cursor = "pointer";
    });
    $$(".appcard").forEach((card) => {
      const b = card.querySelector(".tx b");
      if (!b) return;
      const id = findAppByText(b.textContent);
      if (!id) return;
      if (!card.dataset.act && !card.dataset.go && !card.hasAttribute("href")) { card.dataset.act = "open-app"; card.dataset.app = id; }
      else if (!card.dataset.act && card.getAttribute("href") === "#") { card.dataset.act = "open-app"; card.dataset.app = id; }
    });
    /* 쪽지 미리보기 행 */
    $$(".dm").forEach((row) => {
      const b = row.querySelector(".tx b");
      const id = b && findPersonByText(b.textContent);
      if (id) { row.dataset.act = "open-thread"; row.dataset.who = id; row.style.cursor = "pointer"; }
    });
    /* 새로 온 사람 '연결' */
    $$(".ppl").forEach((row) => {
      const b = row.querySelector(".tx b");
      const id = b && findPersonByText(b.textContent);
      row.querySelectorAll(".btn").forEach((btn) => { if (id && !btn.dataset.act) { btn.dataset.act = "connect"; btn.dataset.who = id; } });
    });
    /* 카드 머리 더 보기 */
    $$(".card-h").forEach((h) => {
      const t = ((h.querySelector("h3") || {}).textContent || "").trim();
      const btn = h.querySelector(".more");
      if (!btn) return;
      if (t.indexOf("쪽지") >= 0 && !btn.dataset.act) btn.dataset.act = "open-inbox";
      if (t.indexOf("새로 온 사람") >= 0 && !btn.dataset.act) btn.dataset.act = "expand-people";
      if (t.indexOf("분야") >= 0 && !btn.dataset.go) btn.dataset.go = "category";
      if (t.indexOf("분야") >= 0 && D.body.classList.contains("v-c")) {
        delete btn.dataset.go;
        btn.dataset.act = "expand-cats";
      }
      if (t.indexOf("내 모임") >= 0 && !btn.dataset.go) btn.dataset.go = "group";
    });
    /* 피드 탭 */
    $$(".tabline button").forEach((b) => { if (!b.dataset.act) { b.dataset.act = "feedtab"; b.dataset.tab = b.textContent.trim(); } });
    $$(".post").forEach((post, i) => {
      if (!post.dataset.kind) {
        const t = post.textContent;
        post.dataset.kind = t.indexOf("새 앱") >= 0 ? "new" : t.indexOf("보드") >= 0 || t.indexOf("모임") >= 0 ? "group" : "interest";
      }
      const clap = Array.from(post.querySelectorAll(".pfoot .btn")).find((b) => b.textContent.indexOf("품앗이") >= 0);
      if (clap && !clap.dataset.act) { clap.dataset.act = "clap"; clap.dataset.key = "post:" + i; }
      const gbtn = Array.from(post.querySelectorAll(".pfoot .btn")).find((b) => b.textContent.indexOf("모임 열기") >= 0);
      if (gbtn && !gbtn.dataset.go) gbtn.dataset.go = "group";
      const pbtn = Array.from(post.querySelectorAll(".pfoot .btn")).find((b) => b.textContent.indexOf("명패 보기") >= 0);
      if (pbtn && !pbtn.dataset.act) { pbtn.dataset.act = "person"; pbtn.dataset.who = "saebyeok"; }
    });
    /* 홈: 관심사 고르기·글쓰기 */
    $$("button").forEach((b) => {
      const t = b.textContent.trim();
      if (t === "고르기" && !b.dataset.act) b.dataset.act = "pick-tags";
      if (t === "글쓰기" && !b.dataset.act) b.dataset.act = "write";
      if (t === "사진 바꾸기" && !b.dataset.act) b.dataset.act = "photo";
      if (t === "사진 고르기" && !b.dataset.act) b.dataset.act = "appup-photo";
      if (t === "로그아웃" && !b.dataset.act) b.dataset.act = "logout";
      if (t === "삭제" && !b.dataset.act) b.dataset.act = "delete-account";
      if (t === "보기" && !b.dataset.act && b.closest("[data-panel='차단·숨김']")) b.dataset.act = "hidden";
      if (t === "끊기" && !b.dataset.act) b.dataset.act = "unplug";
      if (t === "일정 잡기" && !b.dataset.act) b.dataset.act = "schedule";
      if (t === "사람 더 부르기" && !b.dataset.act) b.dataset.act = "invite";
      if (t === "링크로 초대" && !b.dataset.act) b.dataset.act = "invite";
    });
    /* 화면별 버튼 */
    const appup = $("#view-appup");
    if (appup) {
      const save = $$("button", appup).find((b) => b.textContent.trim() === "앱 놓기");
      if (save && !save.dataset.act) save.dataset.act = "appup-submit";
    }
    const ng = $("#view-newgroup");
    if (ng) {
      const open = $$("button", ng).find((b) => b.textContent.trim() === "모임 열기");
      if (open) { open.dataset.act = "group-create"; delete open.dataset.go; }
    }
    const edit = $("#view-edit");
    if (edit) {
      const save = $$("button", edit).find((b) => b.textContent.trim() === "저장");
      if (save && !save.dataset.act) save.dataset.act = "save-edit";
    }
    const settings = $("#view-settings");
    if (settings) {
      const save = $$("button", settings).find((b) => b.textContent.trim() === "저장");
      if (save && !save.dataset.act) save.dataset.act = "save-settings";
    }
    /* 분야 화면: 팔로우·가입·사람 카드 */
    const cat = $("#view-category");
    if (cat) {
      $$("button", cat).forEach((b) => {
        const t = b.textContent.trim();
        if (t === "팔로우" && !b.dataset.act) b.dataset.act = "follow";
        if ((t === "가입" || t === "가입하기") && !b.dataset.act) b.dataset.act = "join";
      });
      $$("#catpeople .card").forEach((card) => {
        const n = card.querySelector("div[style*='font-weight:700']");
        const id = n && findPersonByText(n.textContent);
        if (id) { card.dataset.act = "person"; card.dataset.who = id; delete card.dataset.go; }
      });
      $$("article.card", cat).forEach((card) => {
        const b = card.querySelector("b");
        const btn = card.querySelector(".btn");
        if (btn && btn.textContent.trim() === "가입" && !btn.dataset.act) btn.dataset.act = "join";
        if (btn && btn.textContent.trim() === "열기" && !btn.dataset.go) btn.dataset.go = "group";
      });
      $$("button", cat).forEach((b) => {
        if (b.textContent.trim() === "이 분야 모임 만들기" && !b.dataset.act && !b.dataset.go) b.dataset.go = "newgroup";
      });
    }
    /* 명패 화면 */
    const plate = $("#view-plate");
    if (plate) {
      $$("button", plate).forEach((b) => {
        const t = b.textContent.trim();
        if (t === "쪽지" && !b.dataset.act) { b.dataset.act = "open-thread"; b.dataset.who = "mirr"; }
        if (t === "연결 걸기" && !b.dataset.act) { b.dataset.act = "connect"; b.dataset.who = "mirr"; }
        if (t === "채팅" && !b.dataset.act && !b.dataset.go) b.dataset.go = "group:chat";
        if (t === "보드 보기" && !b.dataset.act && !b.dataset.go) b.dataset.go = "group:board";
        if (t === "보내기" && !b.dataset.act) b.dataset.act = "chat-send";
      });
      const more = plate.querySelector(".card-h .more");
      if (more && !more.dataset.act) { more.dataset.act = "open-thread"; more.dataset.who = "mirr"; }
    }
    /* 모임 화면(A) */
    const grp = $("#view-group");
    if (grp) {
      $$("button", grp).forEach((b) => {
        const t = b.textContent.trim();
        if (t === "초대하기" && !b.dataset.act) b.dataset.act = "invite";
        if (t === "모임 설정" && !b.dataset.act) b.dataset.act = "group-settings";
        if (t.indexOf("보드") === 0 && !b.dataset.act) b.dataset.go = "group:board";
        if (t.indexOf("채팅") === 0 && !b.dataset.act) b.dataset.go = "group:chat";
        if (t.indexOf("멤버") === 0 && !b.dataset.act) b.dataset.go = "group:members";
        if (t === "자료" && !b.dataset.act) b.dataset.go = "group:chat";
        if (t === "보내기" && !b.dataset.act) b.dataset.act = "chat-send";
      });
      $$(".tcard", grp).forEach((c) => { if (!c.dataset.act) { c.dataset.act = "to-board"; c.style.cursor = "pointer"; } });
    }
    /* B안 진열 */
    const shelf = $("#view-shelf");
    if (shelf) {
      $$(".plate", shelf).forEach((p) => {
        const n = p.querySelector(".nm");
        const id = n && findPersonByText(n.textContent);
        if (id) { p.dataset.act = "person"; p.dataset.who = id; delete p.dataset.go; }
      });
      const mybtn = $$("button", shelf).find((b) => b.textContent.trim() === "보기");
      if (mybtn && !mybtn.dataset.act) { mybtn.dataset.act = "person"; mybtn.dataset.who = "me"; }
      $$("button", shelf).forEach((b) => {
        const t = b.textContent.trim();
        if ((t === "가입하기" || t === "가입") && !b.dataset.act) b.dataset.act = "join";
        if (t === "품앗이 많은 순" && !b.dataset.act) b.dataset.act = "sort";
      });
      const more = shelf.querySelector(".blk .bh .aside");
    }
    /* B안 명패 */
    const bplate = $("#view-plate");
    if (bplate && !bplate.querySelector(".gbody")) {
      $$("button", bplate).forEach((b) => {
        const t = b.textContent.trim();
        if (t === "쪽지" && !b.dataset.act) { b.dataset.act = "open-thread"; b.dataset.who = "mirr"; }
        if (t === "연결 걸기" && !b.dataset.act) { b.dataset.act = "connect"; b.dataset.who = "mirr"; }
        if (t === "모임 더 찾기" && !b.dataset.act && !b.dataset.go) b.dataset.go = "group:find";
        if (t === "보내기" && !b.dataset.act) b.dataset.act = "chat-send";
      });
    }
    /* C안 */
    const cedit = $("#view-edit");
    if (cedit) {
      const save = $$("button", cedit).find((b) => b.textContent.trim() === "저장");
      if (save && !save.dataset.act) save.dataset.act = "save-edit";
    }
    $$("button").forEach((b) => {
      const t = b.textContent.trim();
      if (t === "보내기" && !b.dataset.act) b.dataset.act = "chat-send";
      if (t === "초대하기" && !b.dataset.act && !b.dataset.go) b.dataset.act = "invite";
      if ((t === "초대" || t === "초대하기") && !b.dataset.act && !b.dataset.go) b.dataset.act = "invite";
      if (t === "새 분야 모임 만들기" && !b.dataset.act && !b.dataset.go) b.dataset.go = "newgroup";
      if (t === "새 모임 만들기" && !b.dataset.act && !b.dataset.go) b.dataset.go = "newgroup";
      if (t === "명패 편집" && !b.dataset.act && !b.dataset.go) b.dataset.go = "edit";
      if (t === "내 명패 편집" && !b.dataset.act && !b.dataset.go) b.dataset.go = "edit";
      if (t === "새 쪽지" && !b.dataset.act) b.dataset.act = "new-msg";
    });
    /* 상단/하단 탭 */
    /* 상단 탭: 틀마다 있는 화면에 맞춘다 */
    const tone = D.body.className;
    $$(".navtabs a").forEach((a) => {
      if (a.dataset.go) return;
      const t = a.textContent.trim();
      if (t.indexOf("쪽지") === 0) a.dataset.go = "inbox";
      else if (t.indexOf("알림") === 0) a.dataset.go = "notif";
      else if (t.indexOf("피드") === 0) a.dataset.go = tone.indexOf("v-b") >= 0 ? "shelf" : tone.indexOf("v-c") >= 0 ? "main" : "home";
      else if (t.indexOf("사람") === 0) a.dataset.go = tone.indexOf("v-b") >= 0 ? "shelf" : tone.indexOf("v-c") >= 0 ? "search" : "category";
      else if (t.indexOf("모임") === 0) a.dataset.go = "group";
      else if (t.indexOf("홈") === 0) a.dataset.go = "home";
    });
    $$(".mnav a").forEach((a) => {
      if (a.dataset.go) return;
      const t = a.textContent.trim();
      const isC = tone.indexOf("v-c") >= 0, isB = tone.indexOf("v-b") >= 0;
      if (t.indexOf("쪽지") === 0) a.dataset.go = "inbox";
      else if (t.indexOf("피드") === 0) a.dataset.go = isB ? "shelf" : isC ? "main" : "home";
      else if (t.indexOf("사람") === 0) a.dataset.go = isB ? "shelf" : isC ? "search" : "category";
      else if (t.indexOf("모임") === 0) a.dataset.go = isC ? "main" : "group";
      else if (t.indexOf("분야") === 0) a.dataset.go = "category";
      else if (t.indexOf("홈") === 0) a.dataset.go = "home";
    });
    /* C안 하단 탭은 모임 틀 안 화면이라 main */
    $$(".v-c .mnav a").forEach((a) => {
      const t = a.textContent.trim();
      if (t === "모임") a.dataset.go = "main";
      if (t === "내 명패") { a.dataset.act = "person"; a.dataset.who = "me"; }
    });
    /* 프로필 표시 지점 */
    $$(".myplate .nm, .myp .nm").forEach((e) => (e.dataset.meName = "1"));
    $$(".myplate .line").forEach((e) => (e.dataset.meBio = "1"));
    $$(".myplate .tags, .myp .tags").forEach((e) => (e.dataset.meTags = "1"));
    $$(".myplate .avatar, .myp .avatar, .composer .avatar, .topbar .me .avatar").forEach((a) => (a.dataset.meAv = "1"));
    const edAv = $("#view-edit .avatar.xl"); if (edAv) edAv.dataset.meAv = "1";
    const setAv = $("#view-settings [data-panel='프로필 편집'] .avatar.xl"); if (setAv) setAv.dataset.meAv = "1";
    /* 검색 */
    $$(".search").forEach((label) => {
      const inp = label.querySelector("input");
      if (inp) {
        inp.setAttribute("enterkeyhint", "search");
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); go("search", inp.value.trim()); } });
      }
      label.addEventListener("click", (e) => {
        if (e.target.tagName === "INPUT") return;
        e.preventDefault();
        go("search", (inp && inp.value) || "");
      });
    });
    /* 채팅 */
    $$(".chat-in").forEach((ci) => {
      ci.dataset.act = "chat-in";
      const inp = ci.querySelector("input");
      if (inp) inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); sendChat(ci); } });
      ci.querySelectorAll("button").forEach((b) => { if (!b.dataset.act) b.dataset.act = "chat-send"; });
    });
    /* 내 정보 클릭 → 설정 */
    $$(".topbar .me").forEach((m) => { if (!m.dataset.go) { m.dataset.go = "settings"; m.style.cursor = "pointer"; } });
    tagInputs();
  }

  function tagInputs() {
    const room = $("#view-settings");
    if (room) {
      const ins = $$("[data-panel='프로필 편집'] .ipt", room);
      if (ins[0] && !ins[0].id) ins[0].id = "set-name";
      if (ins[1] && !ins[1].id) ins[1].id = "set-id";
      if (ins[2] && !ins[2].id) ins[2].id = "set-bio";
    }
    const ed = $("#view-edit");
    if (ed) {
      const ins = $$(".ipt", ed);
      if (ins[0] && !ins[0].id) ins[0].id = "ed-name";
      if (ins[1] && !ins[1].id) ins[1].id = "ed-bio";
      $$("[style*='cov-1']", ed).forEach((c) => { if (!c.dataset.editCover) c.dataset.editCover = "1"; });
      $$("div", ed).forEach((d, i) => {
        if (d.querySelector(":scope > .grip") && !d.dataset.block) d.dataset.block = "b" + i;
      });
    }
    const ap = $("#view-appup");
    if (ap) {
      const ins = $$(".ipt", ap);
      if (ins[0] && !ins[0].id) ins[0].id = "app-name";
      if (ins[1] && !ins[1].id) ins[1].id = "app-link";
      if (ins[2] && !ins[2].id) ins[2].id = "app-desc";
      const shot = $(".shot", ap); if (shot && !shot.id) shot.id = "app-shot";
    }
    const ng = $("#view-newgroup");
    if (ng) {
      const ins = $$(".ipt", ng);
      if (ins[0] && !ins[0].id) ins[0].id = "ng-name";
      if (ins[1] && !ins[1].id) ins[1].id = "ng-project";
    }
    const mygroups = $$(".left .card.tight").find((c) => ((c.querySelector("h3") || {}).textContent || "").trim() === "내 모임");
    if (mygroups) { const box = mygroups.querySelector("div[style*='padding:10px']"); if (box && !box.id) box.id = "mygroups"; }
    const feedCard = $$(".center > .card").find((c) => c.querySelector(".post"));
    if (feedCard && !feedCard.id) feedCard.id = "feed";
    const cat = $("#view-category");
    if (cat) {
      const grids = $$("div", cat).filter((d) => d.querySelector(":scope > article.card"));
      const last = grids[grids.length - 1];
      if (last && !last.id) last.id = "newgroup-grid";
    }
  }

  /* ─────────────────────────── 동작 ─────────────────────────── */
  function toggleKey(map, key, el, onText, offText) {
    map[key] = !map[key];
    save();
    if (el) {
      if (onText) {
        el.classList.toggle("green", !!map[key]);
        el.classList.toggle("primary", !map[key]);
        el.textContent = map[key] ? onText : offText;
      }
      el.classList.add("bfpulse");
      setTimeout(() => el.classList.remove("bfpulse"), 600);
    }
    return map[key];
  }

  function sendChat(box) {
    const inp = box.querySelector("input");
    if (!inp) return;
    const text = inp.value.trim();
    if (!text) { inp.focus(); return; }
    const scope = box.closest("[id^='view-']") || D;
    const chat = scope.querySelector(".chat");
    if (!chat) { inp.value = ""; toast("보냈습니다"); return; }
    const p = chat.dataset.who && PEOPLE[chat.dataset.who];
    const bub = D.createElement("div");
    bub.className = "msg mine";
    bub.innerHTML = `<div class="bub">${esc(text)}<span class="tm num">${nowHM()}</span></div>`;
    chat.appendChild(bub);
    if (p) {
      const k = p.handle.replace("@", "");
      (S.threads[k] = S.threads[k] || []).push({ from: "me", text: text, t: nowHM() });
      save();
    }
    inp.value = "";
    chat.scrollTop = chat.scrollHeight;
    toast("보냈습니다");
  }

  function notifOpen(id) {
    const n = (S.notifs || []).find((x) => x.id === id);
    if (!n) return;
    n.unread = false; save(); refreshBadges();
    const [k, v] = (n.go || "").split(":");
    if (k === "thread") go("thread", v);
    else if (k === "app") go("app", v);
    else if (k === "person") go("person", v);
    else if (k === "invite") go("invite", v);
    else if (k === "group") go("group:" + (v || "home"));
  }

  function feedFilter(name) {
    const kind = FEED_TABS[name] || "all";
    $$(".post").forEach((p) => {
      p.hidden = kind !== "all" && p.dataset.kind !== kind && !(kind === "interest" && p.dataset.kind === "new");
    });
    toast(name + "만 보기");
  }

  function expandPeople() {
    const card = $$(".card.tight").find((c) => ((c.querySelector("h3") || {}).textContent || "").includes("새로 온 사람"));
    if (!card) return;
    const btn = card.querySelector(".more");
    if (card.dataset.expanded) {
      card.querySelectorAll(".ppl.extra").forEach((x) => x.remove());
      delete card.dataset.expanded;
      if (btn) btn.textContent = "더 보기";
      return;
    }
    card.dataset.expanded = "1";
    if (btn) btn.textContent = "접기";
    [{ id: "saebyeok", p: "글쓰기 · 앱 「하루 그림」" }, { id: "dodam", p: "게임 · 앱 「이번 판 노트」" }].forEach((x) => {
      const p = PEOPLE[x.id];
      const row = D.createElement("div");
      row.className = "ppl extra";
      row.innerHTML = `${av(p)}<div class="tx"><b>${esc(p.name)}</b><p>${esc(x.p)}</p></div>
        <button class="btn sm" data-act="connect" data-who="${x.id}">연결</button>`;
      card.appendChild(row);
    });
  }

  function sortShelf(btn) {
    const grid = $$(".grid").find((g) => g.querySelector(".plate"));
    if (!grid) return;
    const items = $$(".plate", grid);
    const desc = S.sort !== "desc";
    S.sort = desc ? "desc" : "asc";
    save();
    items.slice().reverse().forEach((p) => grid.appendChild(p));
    btn.textContent = desc ? "품앗이 적은 순" : "품앗이 많은 순";
    toast(desc ? "품앗이 적은 순으로 정렬했어요" : "품앗이 많은 순으로 정렬했어요");
  }

  /* ─────────────────────────── 클릭 라우터 ─────────────────────────── */
  function onClick(e) {
    const t = e.target;

    /* 1) 화면 전환 */
    const goEl = t.closest("[data-go]");
    if (goEl) {
      const name = goEl.getAttribute("data-go");
      if (name && name !== "#") {
        e.preventDefault();
        const [base, arg] = name.split(":");
        go(base === "group" ? name : base, arg);
      }
      return;
    }

    /* 2) 지정 동작 */
    const aEl = t.closest("[data-act]");
    if (aEl) {
      const act = aEl.dataset.act;
      const w = aEl.dataset.who, id = aEl.dataset.app, key = aEl.dataset.key;
      switch (act) {
        case "open-inbox": go("inbox"); return;
        case "open-thread": go("thread", w); return;
        case "open-app": go("app", id); return;
        case "open-group": go("group:" + (aEl.dataset.sub || "home")); return;
        case "to-board": go("group:board"); return;
        case "person": go("person", w || "mirr"); return;
        case "invite": go("invite", aEl.dataset.group || inviteGroup); return;
        case "new-msg": go("search"); return;
        case "invite-back": go("group:members"); return;
        case "app-back": go("home"); return;
        case "person-back": go("search"); return;
        case "read-all":
          (S.notifs || []).forEach((n) => (n.unread = false));
          S.unreadMsg = {};
          save(); renderInbox(S.inboxTab); renderNotif(S.notifTab); refreshBadges();
          toast("모두 읽음으로 표시했어요"); return;
        case "thread-send": sendThread(); return;
        case "chat-send": { const box = aEl.closest(".chat-in, .bfsendbar"); if (box) sendChat(box); return; }
        case "chat-in": { const inp = aEl.querySelector("input"); if (inp) inp.focus(); return; }
        case "notif-open": notifOpen(aEl.dataset.id); return;
        case "copy-link": {
          const link = $("#iv-link").value;
          const done = () => {
            aEl.textContent = "복사했어요 ✓";
            $("#iv-flash").innerHTML = `<div class="bfnote green"><b>초대 링크를 복사했습니다.</b> 붙여 넣어 보내면 됩니다.</div>`;
          };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(done, done);
          else {
            const ta = D.createElement("textarea"); ta.value = link; D.body.appendChild(ta); ta.select();
            try { D.execCommand("copy"); } catch (err) {}
            ta.remove(); done();
          }
          return;
        }
        case "send-invite": sendInvite(); return;
        case "cancel-invite": {
          S.invites.splice(Number(aEl.dataset.i), 1); save(); renderSent();
          $("#iv-flash").innerHTML = `<div class="bfnote">초대를 취소했습니다.</div>`; return;
        }
        case "save-tags": saveTags(); return;
        case "write": openWrite(); return;
        case "write-post": postWrite(); return;
        case "pick-tags": openTags(); return;
        case "photo": openPhoto(); return;
        case "save-photo": savePhoto(); return;
        case "save-edit": saveEdit(); return;
        case "save-settings": saveSettings(); return;
        case "group-settings": openGroupSettings(); return;
        case "save-group-settings": closeModal(); toast("모임 설정을 저장했어요"); return;
        case "appup-submit": appupSubmit(); return;
        case "appup-again": resetAppup(); return;
        case "appup-see": go("person", "me"); return;
        case "appup-photo": {
          const shot = $("#app-shot");
          if (shot) {
            const cls = ["s1", "s2", "s3", "s4", "s5"];
            const cur = shot.className.match(/s\d/);
            const i = ((cur ? cls.indexOf(cur[0]) : 0) + 1) % cls.length;
            shot.className = "shot " + cls[i];
            const win = shot.querySelector(".win b");
            if (win) win.textContent = ["MORAE", "JANGBU", "PIXEL FARM", "SHEET", "SOUND"][i];
          }
          aEl.textContent = "다른 사진 고르기";
          toast("사진을 골랐습니다 (예시 그림)"); return;
        }
        case "group-create": createGroup(); return;
        case "logout": go("login"); toast("로그아웃했습니다 (시안)"); return;
        case "delete-account":
          openModal({ title: "계정 삭제", body: `<div class="bfnote">정말 삭제할까요? 명패·앱·모임 기록이 모두 지워집니다. (시안이지만 되돌릴 수 없는 조작이라 한 번 더 묻습니다)</div>`,
            actions: [{ label: "삭제", act: "delete-confirm", cls: "primary" }, { label: "취소", act: "modal-close" }] });
          return;
        case "delete-confirm": closeModal(); go("login"); toast("계정을 삭제했습니다 (시안)"); return;
        case "hidden": openHidden(); return;
        case "unhide": { const row = aEl.closest(".bfrow"); if (row) row.remove(); toast("글을 되살렸어요"); return; }
        case "unplug": {
          const row = aEl.closest(".opt");
          if (row) row.innerHTML = `<span class="avatar s t-plank">노</span><div class="tx"><b>MacBook</b><span>서울 · 끊었습니다</span></div><span class="tag">끊김</span>`;
          toast("기기를 끊었어요"); return;
        }
        case "schedule": openSchedule(); return;
        case "save-schedule": {
          const d = $("#sc-date").value, tm = $("#sc-time").value;
          closeModal();
          const btn = $$("#view-main button, #view-group button, #view-home button").find((b) => b.textContent.trim() === "일정 잡기");
          if (btn) btn.textContent = "잡음 · " + d;
          else { const host = $("#view-main") || $("#view-group") || $("#view-home"); }
          const line = $("#schedline");
          if (line) line.textContent = d + " " + tm + " · 일정을 잡았습니다";
          toast("일정을 잡았어요"); return;
        }
        case "modal-close": closeModal(); return;
        case "feedtab": {
          $$(".tabline button").forEach((b) => b.classList.toggle("on", b === aEl));
          feedFilter(aEl.dataset.tab || aEl.textContent.trim()); return;
        }
        case "clap": {
          S.clap[key] = !S.clap[key]; save();
          aEl.classList.toggle("green", !!S.clap[key]);
          aEl.classList.toggle("ghost", !S.clap[key]);
          aEl.classList.toggle("terra", !S.clap[key]);
          aEl.textContent = S.clap[key] ? "품앗이 보냄 ✓" : "품앗이 남기기";
          const medal = aEl.closest(".pfoot") && aEl.closest(".pfoot").querySelector(".medal b");
          if (medal) medal.textContent = (S.clap[key] ? 1 : 0);
          aEl.classList.add("bfpulse"); setTimeout(() => aEl.classList.remove("bfpulse"), 600);
          toast(S.clap[key] ? "품앗이를 남겼어요" : "품앗이를 거뒀어요"); return;
        }
        case "connect": {
          const on = toggleKey(S.connect, w, aEl, "연결됨 ✓", "연결");
          if (aEl.classList.contains("btn") && aEl.textContent.trim() === "") aEl.classList.toggle("green", on);
          toast(on ? "연결을 걸었어요" : "연결을 풀었어요"); return;
        }
        case "follow": {
          const on = toggleKey(S.follow, "field", aEl, "팔로잉 ✓", "팔로우");
          toast(on ? "게임 분야를 팔로우합니다" : "팔로우를 풀었어요"); return;
        }
        case "join": {
          const name = aEl.dataset.join || aEl.closest(".card") && (aEl.closest(".card").querySelector("b") || {}).textContent || "모임";
          S.join[name] = !S.join[name]; save();
          aEl.classList.toggle("green", !!S.join[name]);
          aEl.textContent = S.join[name] ? "가입 신청함" : (aEl.dataset.orig || "가입");
          if (!aEl.dataset.orig) aEl.dataset.orig = aEl.textContent;
          toast(S.join[name] ? "가입을 신청했어요 · 승인을 기다립니다" : "가입 신청을 취소했어요"); return;
        }
        case "sort": sortShelf(aEl); return;
        case "expand-cats": {
          const list = aEl.closest(".card").querySelector(".clist");
          if (!list) return;
          let extra = list.querySelectorAll(".cat-extra");
          if (extra.length && !extra[0].hidden) {
            extra.forEach((x) => (x.hidden = true));
            aEl.textContent = "전체";
            return;
          }
          if (!extra.length) {
            [["사", "사업", "39 · 12"], ["앱", "앱 만들기", "22 · 8"]].forEach(([i, nm, c]) => {
              const a = D.createElement("a");
              a.href = "#"; a.className = "cat-extra";
              a.innerHTML = `<i class="cg" style="background:var(--brass-soft);color:var(--brass-deep)">${i}</i>${nm}<span class="c num">${c}</span>`;
              a.addEventListener("click", (ev) => { ev.preventDefault(); $$(".clist a").forEach((x) => x.classList.toggle("on", x === a)); });
              list.appendChild(a);
            });
            extra = list.querySelectorAll(".cat-extra");
          }
          extra.forEach((x) => (x.hidden = false));
          aEl.textContent = "접기";
          return;
        }
        case "expand-people": expandPeople(); return;
        case "app-preview": {
          const pv = $("#ap-prev");
          if (pv) { pv.classList.toggle("on"); aEl.textContent = pv.classList.contains("on") ? "미리보기 접기" : "앱 화면 열어 보기"; }
          return;
        }
        case "search-clear": { $("#bf-q").value = ""; renderSearch(""); return; }
        default: toast("연결 중입니다"); return;
      }
    }

    /* 3) 설정 목록 */
    const setItem = t.closest("[data-set]");
    if (setItem) {
      e.preventDefault();
      const name = setItem.getAttribute("data-set");
      const crumb = $("#setcrumb");
      if (crumb) crumb.textContent = name;
      $$(".setlist a").forEach((a) => a.classList.toggle("on", a === setItem));
      $$("[data-panel]").forEach((p) => { p.hidden = p.getAttribute("data-panel") !== name; });
      D.body.classList.add("set-detail");
      W.scrollTo({ top: 0 });
      return;
    }
    if (t.closest("#setback")) { D.body.classList.remove("set-detail"); return; }

    /* 4) 잡다한 상태 바뀜 */
    const tg = t.closest(".toggle");
    if (tg) { tg.classList.toggle("off"); return; }
    const sw = t.closest(".sw");
    if (sw) { $$(".sw", sw.parentElement).forEach((x) => x.classList.toggle("on", x === sw)); return; }
    const rb = t.closest(".radios button");
    if (rb) { $$("button", rb.parentElement).forEach((b) => b.classList.toggle("on", b === rb)); return; }
    const mode = t.closest("[data-inbox-tab]");
    if (mode) { renderInbox(mode.dataset.inboxTab); return; }
    const nmode = t.closest("[data-notif-tab]");
    if (nmode) { renderNotif(nmode.dataset.notifTab); return; }
    const stab = t.closest("[data-stab]");
    if (stab) { renderSearch(S.q, stab.dataset.stab); return; }
    const chip = t.closest(".chips button");
    if (chip && !chip.dataset.field && !chip.dataset.state && !chip.dataset.int) {
      $$(".chips button", chip.closest(".chips")).forEach((b) => b.classList.toggle("on", b === chip));
      return;
    }
    const tab = t.closest(".tabline button");
    if (tab) { $$(".tabline button").forEach((b) => b.classList.toggle("on", b === tab)); feedFilter(tab.textContent.trim()); return; }
    const ctile = t.closest(".ctile");
    if (ctile) {
      $$(".ctile").forEach((x) => x.classList.toggle("on", x === ctile));
      const cat = ctile.dataset.cat;
      $$(".plate").forEach((p) => { p.hidden = cat !== "전체" && p.dataset.cat !== cat; });
      const n = $$(".plate").filter((p) => !p.hidden).length;
      const cnt = $("#plcount"); if (cnt) cnt.textContent = cat + " · " + n + "명";
      return;
    }
    const gitem = t.closest(".gitem");
    if (gitem) {
      $$(".gitem").forEach((x) => x.classList.toggle("on", x === gitem));
      const nm = (gitem.querySelector("b") || {}).textContent;
      if (nm) {
        const g = Object.values(GROUPS).find((x) => x.name === nm.trim());
        const h1 = $(".ghead2 h1");
        if (g && h1) { h1.textContent = g.name; const ico = $(".ghead2 .gico"); if (ico) ico.textContent = g.ini; }
      }
      return;
    }
    const gsel = t.closest(".gsel button");
    if (gsel) { $$(".gsel button").forEach((x) => x.classList.toggle("on", x === gsel)); return; }
    const cList = t.closest(".clist a");
    if (cList) { $$(".clist a").forEach((x) => x.classList.toggle("on", x === cList)); return; }
    if (t.closest("#pkclose") || t.id === "peek") { const pk = $("#peek"); if (pk) pk.hidden = true; return; }
    if (t.closest("#pkopen")) { const pk = $("#peek"); if (pk) pk.hidden = true; go("person", "dodam"); return; }

    /* 5) 그래도 모르는 조작 */
    const el = t.closest("button,a");
    if (el) {
      const label = (el.innerText || el.getAttribute("aria-label") || "").trim().split("\n")[0].slice(0, 20);
      if (label) {
        (W.__bfDead = W.__bfDead || []).push({ label: label, cls: String(el.className).slice(0, 40), view: currentView });
        toast("「" + label + "」은(는) 다음 판에서 연결합니다");
      }
    }
  }

  /* ─────────────────────────── 시작 ─────────────────────────── */
  function init() {
    injectCSS();
    buildSheets();
    decorate();
    applyProfile();
    refreshBadges();
    $$(".tonesw a").forEach((a) => a.classList.toggle("on", a.dataset.tl === (D.documentElement.dataset.tone || "light")));
    D.addEventListener("click", onClick);
    D.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
    route(location.hash);
    W.addEventListener("hashchange", () => route(location.hash));
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", init);
  else init();
})();
