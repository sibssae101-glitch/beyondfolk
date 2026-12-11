/* ══════════════════════════════════════════════════════════════
   Beyondfolk 모임 틀 조작 엔진 — 시안용
   - 8화면 전환 + 보드 카드 이동/댓글 + 채팅 + 모임 만들기 + 명패 + 놀이
   - 놀이: 아이디어 투표(마감), 밸런스 게임 3문항, 다음 판 이름 짓기, 지난 놀이 기록
   - 저장: localStorage (새로 고쳐도 이 브라우저에 남는다)
   ══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  const D = document, W = window;
  const $ = (s, r = D) => r.querySelector(s);
  const $$ = (s, r = D) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nowHM = () => { const d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  const today = () => { const d = new Date(); return String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const KEY = "bf-group-1";

  /* ────────── 데이터 ────────── */
  const CARDS = {
    proto: { field: "기획", fcls: "t", col: "doing", title: "전투 프로토타입 붙이기", owner: "도담", av: "도", avc: "t-slate", due: "오늘 (12-11)",
      desc: "한 번 이기면 다음 판으로 넘어가는 가장 짧은 흐름만 붙입니다. 적 3종과 무기 2종이면 충분하고, 소리와 그림은 나중에 얹습니다.",
      checks: [["적 3종 움직임", 1], ["무기 2종", 1], ["이기고 지는 화면", 0]],
      cmts: [["미르", "t-forest", "이기는 화면은 제가 그림으로 먼저 그려 볼게요.", "12-10 21:48"],
             ["도담", "t-slate", "좋아요. 오늘 밤 10시에 붙이고 같이 봐요.", "12-10 22:02"],
             ["나", "t-terra", "체크리스트 마지막 항목은 내일 아침에 볼게요.", "12-11 06:20"]] },
    test: { field: "코드", fcls: "g", col: "todo", title: "저장 기능 테스트", owner: "한결", av: "한", avc: "t-amber", due: "12-13 (토)",
      desc: "판을 닫았다 열어도 이어서 할 수 있는지 봅니다. 세 번 저장하고 두 번 다시 열어 보는 식으로 확인합니다.",
      checks: [["한 번 저장하고 다시 열기", 0], ["세 번 저장하고 다시 열기", 0]],
      cmts: [["한결", "t-amber", "오늘 안에 결과 올릴게요.", "12-11 06:12"]] },
    sfx: { field: "소리", fcls: "t", col: "todo", title: "효과음 8개 고르기", owner: "가람", av: "가", avc: "t-plank", due: "12-14 (일)",
      desc: "물방울·씨앗·바람 같은 소리 8개를 고릅니다. 너무 시끄러우면 두 단계로 줄일 수 있게 합니다.",
      checks: [["후보 12개 듣기", 1], ["8개 고르기", 0], ["#자료에 올리기", 0]],
      cmts: [["가람", "t-plank", "8개 올렸어요. 너무 시끄러우면 줄일게요.", "12-10 21:51"]] },
    intro: { field: "기록", fcls: "s", col: "todo", title: "이번 판 소개 글 쓰기", owner: "나", av: "무", avc: "t-terra", due: "12-15 (화)",
      desc: "이번 판이 무엇인지 세 문장으로 적습니다. 모임 홈 맨 위와 피드에 함께 보입니다.",
      checks: [], cmts: [] },
    title: { field: "아트", fcls: "t", col: "doing", title: "타이틀 화면 다듬기", owner: "미르", av: "미", avc: "t-forest", due: "12-12 (금)",
      desc: "게임을 켜면 처음 보이는 화면입니다. 글자를 조금 키우고, 가운데에 캐릭터 하나를 세웁니다.",
      checks: [["글자 크기 정하기", 1], ["캐릭터 한 명 세우기", 0]],
      cmts: [["미르", "t-forest", "저녁에 보여 드릴게요.", "12-11 06:31"],
             ["나", "t-terra", "3번 색이 제일 낫습니다.", "12-10 21:48"]] },
    chars: { field: "아트", fcls: "t", col: "done", title: "캐릭터 6종 마무리", owner: "미르", av: "미", avc: "t-forest", due: "12-09 (수)",
      desc: "플레이어 2종과 적 4종의 걷기·서기 그림을 마쳤습니다.",
      checks: [["플레이어 2종", 1], ["적 4종", 1]], cmts: [] },
    rules: { field: "기획", fcls: "t", col: "done", title: "이번 판 규칙 정하기", owner: "도담", av: "도", avc: "t-slate", due: "12-08 (화)",
      desc: "한 판은 5분, 이기면 다음 판. 잃어도 씨앗은 남습니다.", checks: [["한 판 길이 정하기", 1]], cmts: [] },
    bg: { field: "기록", fcls: "s", col: "done", title: "우주 배경 3장 고르기", owner: "나", av: "무", avc: "t-terra", due: "12-07 (월)",
      desc: "밤·낮·비 오는 날 배경 세 장을 골랐습니다. 모두 같은 색 계열로 맞췄습니다.",
      checks: [["밤", 1], ["낮", 1], ["비", 1]], cmts: [] }
  };

  const MEMBERS = {
    dodam: { name: "도담", handle: "@dodam · 연결 21 · 품앗이 15", role: "모임장", role2: "모임장 · 기획", av: "도", avc: "t-slate",
      bio: "한 달에 한 판씩 게임을 끝냅니다. 규칙을 짭니다.", doing: "이번 판 규칙과 전투 흐름을 맡았습니다. 체크인마다 보드를 정리합니다.",
      app: "이번 판 노트", appdesc: "판마다 할 일과 규칙을 적는 노트 · 무료 · 웹" },
    mirr: { name: "미르", handle: "@mirr · 연결 14 · 품앗이 9", role: "멤버", role2: "멤버 · 아트", av: "미", avc: "t-forest",
      bio: "픽셀 캐릭터를 그립니다. 게임 팀에서 아트를 맡고 있고, 혼자 만들 때 막히는 사람의 그림을 대신 다듬어 주기도 합니다.",
      doing: "캐릭터 6종을 끝냈고, 지금은 타이틀 화면을 다듬고 있습니다.",
      app: "픽셀 농장 · 캐릭터 시트", appdesc: "도트 캐릭터 농장(무료) · 캐릭터 표정 양식(유료 3,000원)" },
    hangyeol: { name: "한결", handle: "@hangyeol · 연결 9 · 품앗이 5", role: "멤버", role2: "멤버 · 코드", av: "한", avc: "t-amber",
      bio: "작은 웹 도구를 만듭니다. 코드를 맡습니다.", doing: "저장 기능과 전투 코드를 맡았습니다. 오늘 안에 테스트 결과를 올립니다.",
      app: "모래시계 타이머", appdesc: "남은 시간을 모래로 보여 주는 30분 타이머 · 무료 · 웹" },
    garam: { name: "가람", handle: "@garam · 연결 6 · 품앗이 1", role: "멤버", role2: "멤버 · 소리", av: "가", avc: "t-plank",
      bio: "효과음과 배경 소리를 맡습니다.", doing: "이번 판 효과음 8개를 고르고 있습니다. 아직 앱은 올리지 않았습니다.",
      app: "아직 없음", appdesc: "이번 판이 끝나면 소리 상자를 명패에 올린다고 했습니다." },
    mua: { name: "장무아", handle: "@jangmua5 · 연결 12 · 품앗이 4", role: "나", role2: "멤버 · 기록", av: "무", avc: "t-terra",
      bio: "혼자 만드는 사람들이 서로의 벽을 채워 주는 자리를 만들고 있습니다.", doing: "이번 판 소개 글과 기록을 맡았습니다. 체크인이 끝나면 한 장으로 정리합니다.",
      app: "스톡 리밸런싱", appdesc: "뉴스는 밖에서, 판단은 여기서 · 무료 · 웹" }
  };

  const BAL = [
    { q: "이번 판에 하나만 넣는다면?", a: ["소리", "효과음과 배경 소리"], b: ["그림", "캐릭터와 배경 그림"] },
    { q: "한 판 길이는 어느 쪽?", a: ["짧게", "한 판 5분"], b: ["길게", "한 판 15분"] },
    { q: "만드는 방식은?", a: ["각자", "각자 만들고 합치기"], b: ["같이", "한 화면에서 같이 만들기"] }
  ];

  const SEED_MSGS = {
    all: [
      { who: "dodam", t: "21:40", text: "오늘 밤 10시에 붙여요. 그때 보드 한 번 봐요." },
      { who: "mirr", t: "21:42", text: "캐릭터 색만 한 번 봐 줄래? 저장해 뒀어요.", attach: "title-3.png" },
      { who: "나", t: "21:48", text: "색 좋아요. 3번이 제일 낫습니다." },
      { who: "garam", t: "21:51", text: "효과음 8개 올렸어요. 너무 시끄러우면 줄일게요.", link: "우주 정원 효과음 8개" },
      { who: "dodam", t: "22:02", text: "좋아요. 오늘 밤 10시에 붙이고 같이 봐요." },
      { who: "hangyeol", t: "06:12", text: "저장 기능 테스트 시작합니다. 오늘 안에 결과 올릴게요.", day: "12-11 (목)" },
      { who: "mirr", t: "06:31", text: "타이틀 화면 다듬는 중이에요. 저녁에 보여 드릴게요." }
    ],
    notice: [{ who: "dodam", t: "12-08", text: "12-13(토) 밤 10시 체크인 — 이번 판 한 판 돌려 봅니다." }],
    talk: [{ who: "garam", t: "08:10", text: "오늘 비 온다는데 다들 우산 챙기세요." }],
    files: [{ who: "garam", t: "21:51", text: "우주 정원 효과음 8개 올렸습니다.", link: "우주 정원 효과음 8개" }],
    dm: [{ who: "mirr", t: "06:31", text: "타이틀 화면 다듬는 중이에요. 저녁에 보여 드릴게요." }]
  };

  /* ────────── 상태 ────────── */
  const blank = () => ({
    cards: JSON.parse(JSON.stringify(CARDS)),
    votes: { mine: "a", done: false, counts: { a: 4, b: 3, c: 1 } },
    bal: { q: 0, picks: [], done: false },
    names: ["달 정원", "별 씨앗", "밤 농장"],
    namePick: "달 정원",
    past: [
      { tm: "12-06", kind: "밸런스 게임", q: "이번 판에 넣는다면?", res: "소리 3 : 그림 1" },
      { tm: "11-29", kind: "이름 짓기", q: "첫 판 이름", res: "우주 정원 4표" },
      { tm: "11-22", kind: "아이디어 투표", q: "무엇을 만들까", res: "정원 가꾸기 3표" }
    ],
    notices: [
      { text: "12-13(토) 밤 10시 체크인 — 이번 판 한 판 돌려 봅니다.", by: "도담", tm: "12-10", pin: true },
      { text: "보드는 매주 월요일 아침에 새로 엽니다.", by: "도담", tm: "12-08", pin: false }
    ],
    scheds: [
      { d: "13", dow: "토", name: "체크인 · 한 판 돌려 보기", sub: "밤 10시 · 온라인", tag: "D-2", cls: "t" },
      { d: "17", dow: "수", name: "보드 정리", sub: "밤 10시 · 모임 홈", tag: "D-6", cls: "" },
      { d: "20", dow: "토", name: "다음 판 시작", sub: "밤 10시 · 온라인", tag: "D-9", cls: "" }
    ],
    msgs: JSON.parse(JSON.stringify(SEED_MSGS)),
    chans: [],
    invites: [],
    joined: {},
    homeCardCols: null
  });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { S = blank(); }
  if (!S.cards) S.cards = JSON.parse(JSON.stringify(CARDS));
  if (!S.msgs) S.msgs = JSON.parse(JSON.stringify(SEED_MSGS));
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }


  /* ────────── 시안 보조 CSS (모달·토스트·입력) ────────── */
  const CSS = `
#bfToast{position:fixed;left:50%;bottom:86px;transform:translateX(-50%) translateY(8px);max-width:80vw;padding:10px 14px;border-radius:10px;background:#1F2A24;color:#F6F1E4;font-size:12.5px;font-weight:650;line-height:1.4;box-shadow:0 8px 24px rgba(0,0,0,.25);opacity:0;pointer-events:none;transition:opacity .18s ease,transform .18s ease;z-index:9999}
#bfToast.on{opacity:1;transform:translateX(-50%) translateY(0)}
.bfscrim{position:fixed;inset:0;background:var(--scrim);z-index:120;display:flex;align-items:center;justify-content:center;padding:20px}
.bfmodal{width:460px;max-width:100%;max-height:86vh;overflow:auto;background:var(--glass);border:1px solid var(--edge);border-radius:16px;box-shadow:0 18px 50px var(--shadow-2)}
.bfmodal-h{display:flex;align-items:center;gap:8px;padding:14px 16px;border-bottom:1px solid var(--edge-soft);position:sticky;top:0;background:var(--glass);z-index:1}
.bfmodal-h b{font-size:14px;font-weight:700}
.bfmodal-h .x{margin-left:auto;width:30px;height:30px;border-radius:8px;border:1px solid var(--edge);background:var(--field);color:var(--ink3)}
.bfmodal-b{padding:16px}
.bfmodal-b .fl{font-size:12.5px;font-weight:700;margin-bottom:6px}
.bfmodal-f{display:flex;gap:8px;padding:12px 16px;border-top:1px solid var(--edge-soft)}
.bfmodal-f .btn{flex:1}
.bfinput{width:100%;height:40px;border:1px solid var(--edge);border-radius:9px;background:var(--field);padding:0 12px;font-size:13px;outline:none;color:var(--ink)}
.bfinput:focus{border-color:var(--brass-line);box-shadow:0 0 0 3px var(--brass-soft)}
.bfline{display:flex;gap:8px;align-items:center}
.bfline .bfinput{flex:1;min-width:0}
.bfnote{padding:11px 13px;border-radius:10px;background:var(--brass-soft);border:1px solid var(--brass-line);color:var(--brass-deep);font-size:12px;line-height:1.6}
.bfnote.green{background:var(--forest-bg);border-color:var(--forest-line);color:var(--forest-text)}
.bfnote b{font-weight:700}
.bfrow{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:10px 8px;border-radius:9px;background:none;border:0}
.bfrow:hover{background:var(--field)}
.bfrow .tx{flex:1;min-width:0}
.bfrow .nm{font-size:12.5px;font-weight:700;line-height:1.3}
.bfrow .last{font-size:11px;color:var(--ink3);margin-top:2px}
.bfempty{padding:18px;text-align:center;font-size:12px;line-height:1.6;color:var(--ink3)}
.bfempty b{display:block;font-size:13px;color:var(--ink);margin-bottom:3px}
.bfdoc{font-size:12.5px;line-height:1.7;color:var(--ink2)}
.bfdoc h3{font-size:13.5px;color:var(--ink);margin:0 0 8px;font-weight:700}
.fhint{font-size:11.5px;color:var(--ink3);line-height:1.55}
.fhint2{font-size:10.5px;color:var(--ink3);line-height:1.5}
.msg.hit .bub{outline:2px solid var(--brass);outline-offset:2px;animation:bfhit 1.6s ease}
@keyframes bfhit{0%{background:var(--brass-soft)}100%{background:var(--field)}}
.pending{margin:0 14px 8px;font-size:11px}
.bal.done{display:block;margin-top:2px}
.brow2{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--edge-soft);font-size:12.5px;color:var(--ink2)}
.brow2:first-child{border-top:0}
.brow2 .no{width:16px;flex:0 0 auto;font-size:11px;color:var(--ink3);font-weight:700}
.brow2 .q{flex:1;min-width:0}
.brow2 b{margin-left:auto;color:var(--ink);font-weight:700;flex:0 0 auto}
.composer .field[contenteditable="true"]{cursor:text}
.bf-card-check{width:100%;text-align:left;background:none;border:0}
@media(max-width:900px){.bfmodal{width:100%}.bfinput{height:44px}}
`;
  function injectCSS() {
    if (D.getElementById("bfg-style")) return;
    const st = D.createElement("style");
    st.id = "bfg-style"; st.textContent = CSS;
    D.head.appendChild(st);
  }

  /* ────────── 토스트 ────────── */
  let toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) { toastEl = D.createElement("div"); toastEl.id = "bfToast"; D.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("on");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove("on"), 2200);
  }

  /* ────────── 모달 ────────── */
  let scrim = null;
  function closeModal() { if (scrim) { scrim.remove(); scrim = null; } }
  function modal(title, body, actions, onMount) {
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

  /* ────────── 화면 전환 ────────── */
  const VIEWS = ["find", "home", "board", "chat", "new", "members", "play", "connect"];
  const GROUP_VIEWS = ["home", "board", "chat", "members", "play"];
  const headwrap = $("#gheadwrap");
  let cur = "home";

  function show(name, push) {
    if (!VIEWS.includes(name)) name = "home";
    VIEWS.forEach((v) => { const el = $("#view-" + v); if (el) el.hidden = v !== name; });
    headwrap.hidden = !GROUP_VIEWS.includes(name);
    cur = name;
    D.body.classList.remove("chat-read");
    const inGroup = GROUP_VIEWS.includes(name);
    D.body.classList.toggle("chatview", name === "chat");
    $$(".gitem").forEach((a) => a.classList.toggle("on", inGroup && a.dataset.current === "1"));
    $$(".gmob .mchips a").forEach((a) => a.classList.toggle("on", inGroup && a.dataset.current === "1"));
    $$(".gtabs a").forEach((a) => a.classList.toggle("on", a.getAttribute("data-go") === name));
    $$("[data-mnav]").forEach((a) => a.classList.toggle("on", a.getAttribute("data-mnav") === name));
    $$(".gnav a").forEach((a) => a.classList.toggle("on", a.getAttribute("data-go") === name));
    if (push && location.hash.slice(1) !== name) { try { history.replaceState(null, "", "#" + name); } catch (e) {} }
    if (name === "play") renderPlay();
    if (name === "chat") renderChat();
    if (name === "home") renderHome();
    if (name === "members") renderMembers();
    W.scrollTo({ top: 0 });
    closeCard(); closeMem();
  }

  /* ────────── 찾기 필터 ────────── */
  function applyFilter() {
    const f = ($("#ff button.on") || {}).dataset.field || "all";
    const s = ($("#fs button.on") || {}).dataset.state || "all";
    const it = ($("#fi button.on") || {}).dataset.int || "all";
    let n = 0;
    $$("#fgrid .fcard").forEach((c) => {
      const okF = f === "all" || c.dataset.field === f;
      const okS = s === "all" || (s === "mine" ? c.dataset.mine === "1" : c.dataset.state === s);
      const okI = it === "all" || (c.dataset.int || "").split(" ").includes(it);
      const vis = okF && okS && okI;
      c.hidden = !vis; if (vis) n++;
    });
    const fc = $("#fcount"); if (fc) fc.textContent = "모임 " + n + "개";
    const fe = $("#fempty"); if (fe) fe.hidden = n !== 0;
  }

  /* ────────── 보드 카드 서랍 ────────── */
  let curCard = null;
  function openCard(id) {
    const d = S.cards[id]; if (!d) return;
    curCard = id;
    const f = $("#d-field"); f.textContent = d.field; f.className = "tag " + (d.fcls || "");
    $("#d-col").textContent = d.col === "done" ? "끝남" : d.col === "doing" ? "진행 중" : "할 일";
    $("#d-title").textContent = d.title;
    $("#d-owner").textContent = d.owner;
    const av = $("#d-av"); av.textContent = d.av; av.className = "avatar xs " + d.avc;
    $("#d-due").textContent = d.due;
    $("#d-desc").textContent = d.desc;
    renderChecks();
    $("#cardscrim").hidden = false;
    $("#carddrawer").hidden = false;
    D.body.style.overflow = "hidden";
  }
  function renderChecks() {
    const d = S.cards[curCard]; if (!d) return;
    const colEl = $("#d-col");
    if (colEl) colEl.textContent = d.col === "done" ? "끝남" : d.col === "doing" ? "진행 중" : "할 일";
    const done = d.checks.filter((c) => c[1]).length;
    $("#d-checkn").textContent = d.checks.length ? done + "/" + d.checks.length : "없음";
    $("#d-checks").innerHTML = d.checks.length
      ? d.checks.map((c, i) => `<button class="check${c[1] ? " on" : ""}" data-act="toggle-check" data-i="${i}" style="width:100%;text-align:left"><span class="bx">${c[1] ? "✓" : ""}</span><span>${esc(c[0])}</span></button>`).join("")
      : '<p class="checks-empty">아직 체크리스트가 없습니다. 카드에서 하나씩 적어 보세요.</p>';
    $("#d-cn").textContent = d.cmts.length;
    $("#d-comments").innerHTML = d.cmts.length
      ? d.cmts.map((c) => `<div class="cmt"><span class="avatar xs ${c[1]}">${esc(c[0].slice(0, 1))}</span><div class="tx"><div class="hd"><b>${esc(c[0])}</b><span class="num">${esc(c[3])}</span></div><p>${esc(c[2])}</p></div></div>`).join("")
      : '<p class="checks-empty">아직 댓글이 없습니다.</p>';
    $$("#d-colpick .btn").forEach((b) => b.classList.toggle("on", b.dataset.col === d.col));
  }
  function closeCard() { const s = $("#cardscrim"), dr = $("#carddrawer"); if (s) s.hidden = true; if (dr) dr.hidden = true; if ($("#memdrawer") && $("#memdrawer").hidden) D.body.style.overflow = ""; }

  function openMem(id) {
    const d = MEMBERS[id]; if (!d) return;
    $("#md-role").textContent = d.role;
    $("#md-name").textContent = d.name;
    $("#md-handle").textContent = d.handle;
    const av = $("#md-av"); av.textContent = d.av; av.className = "avatar l " + d.avc;
    $("#md-bio").textContent = d.bio;
    $("#md-role2").textContent = d.role2;
    $("#md-doing").textContent = d.doing;
    $("#md-app").textContent = d.app;
    $("#md-appdesc").textContent = d.appdesc;
    $("#memscrim").hidden = false;
    $("#memdrawer").hidden = false;
    D.body.style.overflow = "hidden";
  }
  function renderMembers() {
    const head = $("#view-members .mhead .t span");
    if (head) {
      const inv = (S.invites || []).length;
      head.textContent = "5명 · 정원 6명" + (inv ? ` · 초대 보냄 ${inv}` : "");
    }
  }

  function closeMem() { const s = $("#memscrim"), dr = $("#memdrawer"); if (s) s.hidden = true; if (dr) dr.hidden = true; if ($("#carddrawer") && $("#carddrawer").hidden) D.body.style.overflow = ""; }

  /* ────────── 홈 그리기 ────────── */
  function renderHome() {
    /* 공지 */
    const noticeHost = $("#noticeList");
    if (noticeHost) {
      noticeHost.innerHTML = S.notices.map((n) => `<div class="notice">
        <b>${n.pin ? '<span class="pin">📌</span>' : ""}${esc(n.text)}</b><span>${esc(n.by)} · ${esc(n.tm)}</span></div>`).join("");
    }
    /* 일정 */
    const schedHost = $("#schedList");
    if (schedHost) {
      schedHost.innerHTML = S.scheds.map((s) => `<div class="sched">
        <div class="dd"><b class="num">${esc(s.d)}</b><span>${esc(s.dow)}</span></div>
        <div class="tx"><b>${esc(s.name)}</b><span>${esc(s.sub)}</span></div>
        <span class="tag ${s.cls}">${esc(s.tag)}</span></div>`).join("");
    }
    /* 보드 요약 + 진행률 */
    const pct = progress();
    $$(".ring .num").forEach((el) => (el.innerHTML = pct + "<small>%</small>"));
    $$(".rbar i").forEach((el) => (el.style.width = pct + "%"));
    const doneN = Object.values(S.cards).filter((c) => c.col === "done").length;
    const leftN = Object.keys(S.cards).length - doneN;
    $$(".ring .tx span").forEach((el) => (el.textContent = `끝난 일 ${doneN} · 남은 일 ${leftN}`));
    const cardCnt = $(".pcard-h .aside.num");
    if (cardCnt) cardCnt.textContent = `카드 ${Object.keys(S.cards).length} · 이번 주`;
  }
  function progress() {
    const all = Object.values(S.cards);
    return Math.round((all.filter((c) => c.col === "done").length / Math.max(1, all.length)) * 100);
  }

  /* ────────── 보드 그리기 ────────── */
  function cardHTML(id, small) {
    const d = S.cards[id];
    const doneN = d.checks.filter((c) => c[1]).length;
    const chk = d.checks.length ? `<span class="kchk"><svg viewBox="0 0 24 24"><path d="M5 13l4 4 10-10"/></svg>${doneN}/${d.checks.length}</span>` : "";
    return `<button class="kcard${d.col === "done" ? " done" : ""}" data-card="${id}"${small ? ' style="padding:8px 9px;border-radius:8px"' : ""}>
      <div class="ktags"><span class="tag ${d.fcls || ""}">${esc(d.field)}</span><span class="sp"></span></div>
      <b${small ? ' style="font-size:11.5px"' : ""}>${esc(d.title)}</b>
      <div class="kfoot"><span class="avatar xs ${d.avc}">${esc(d.av)}</span><span class="knm">${esc(d.owner)}</span>${chk}<span class="kdue${d.due.indexOf("오늘") >= 0 ? " soon" : ""}">${esc(d.due)}</span></div>
    </button>`;
  }
  function renderBoard() {
    const cols = { todo: [], doing: [], done: [] };
    Object.keys(S.cards).forEach((k) => cols[S.cards[k].col].push(k));
    $$("#view-board .kcol").forEach((col) => {
      const cls = col.className.replace("kcol", "").trim();
      const key = cls.indexOf("doing") >= 0 ? "doing" : cls.indexOf("done") >= 0 ? "done" : "todo";
      const ids = cols[key];
      const h4 = col.querySelector("h4");
      const addBtn = h4.querySelector(".add");
      const head = h4.cloneNode(true);
      head.querySelector(".n").textContent = ids.length;
      col.innerHTML = "";
      col.appendChild(head);
      col.insertAdjacentHTML("beforeend", ids.map((id) => cardHTML(id)).join(""));
    });
    const bh = $("#view-board .bhead .t span");
    if (bh) bh.textContent = `카드 ${Object.keys(S.cards).length} · 진행 ${progress()}%`;
  }


  /* ────────── 보드 카드를 끌어서 칸 옮기기 ────────── */
  let dragJustEnded = false;
  function initBoardDrag() {
    const board = $("#view-board");
    if (!board || board.dataset.drag === "1") return;
    board.dataset.drag = "1";
    let press = null, ghost = null, active = false;

    const keyOf = (col) => { const c = col.className; return c.indexOf("doing") >= 0 ? "doing" : c.indexOf("done") >= 0 ? "done" : "todo"; };
    const colAt = (x, y) => { const el = D.elementFromPoint(x, y); return el ? el.closest(".kcol") : null; };
    const clearHi = () => $$("#view-board .kcol").forEach((c) => c.classList.remove("drop-on"));

    function finish(apply) {
      if (!active) { if (press) clearTimeout(press.timer); press = null; return; }
      const card = press.card, id = press.id, from = S.cards[id] && S.cards[id].col;
      const target = press.col ? keyOf(press.col) : null;
      clearHi();
      if (ghost) { ghost.remove(); ghost = null; }
      card.classList.remove("dragging");
      D.body.style.userSelect = "";
      active = false; press = null;
      dragJustEnded = true;
      setTimeout(() => { dragJustEnded = false; }, 350);
      if (!apply || !target || !S.cards[id] || target === from) return;
      S.cards[id].col = target;
      if (target === "done") S.cards[id].checks = S.cards[id].checks.map((c) => [c[0], 1]);
      save(); renderBoard(); renderHome();
      toast(target === "done" ? "「끝남」으로 옮겼어요" : target === "doing" ? "「진행 중」으로 옮겼어요" : "「할 일」로 옮겼어요");
    }

    board.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const card = e.target.closest(".kcard");
      if (!card || !card.dataset.card) return;
      press = { card, id: card.dataset.card, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY, col: null, timer: null };
      press.timer = setTimeout(() => {
        if (!press) return;
        active = true;
        const r = press.card.getBoundingClientRect();
        ghost = press.card.cloneNode(true);
        ghost.className = "kcard kghost";
        ghost.style.width = r.width + "px";
        ghost.style.left = r.left + "px";
        ghost.style.top = r.top + "px";
        D.body.appendChild(ghost);
        press.card.classList.add("dragging");
        autoScroll();
        D.body.style.userSelect = "none";
        try { press.card.releasePointerCapture && press.card.releasePointerCapture(e.pointerId); } catch (err) {}
      }, 220);
    });

    D.addEventListener("pointermove", (e) => {
      if (!press) return;
      if (!active) { if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) { clearTimeout(press.timer); press = null; } return; }
      press.cx = e.clientX; press.cy = e.clientY;
      if (ghost) { ghost.style.left = e.clientX - ghost.offsetWidth / 2 + "px"; ghost.style.top = e.clientY - 30 + "px"; }
      const col = colAt(e.clientX, e.clientY);
      if (col !== press.col) {
        clearHi();
        press.col = col;
        if (col) col.classList.add("drop-on");
      }
    });

    const up = () => { if (press) finish(true); };
    D.addEventListener("pointerup", up);
    D.addEventListener("pointercancel", () => finish(false));
    /* 화면 위·아래 끝에 닿으면 저절로 스크롤 — 폰에서 칸이 세로로 쌓여 있어도 끝까지 끌 수 있게 */
    function autoScroll() {
      if (!active || !press) return;
      const y = press.cy || 0, h = D.defaultView.innerHeight, edge = 110;
      if (y < edge) D.defaultView.scrollBy(0, -Math.ceil((edge - y) / 4));
      else if (y > h - edge) D.defaultView.scrollBy(0, Math.ceil((y - (h - edge)) / 4));
      if (ghost) { ghost.style.left = (press.cx || 0) - ghost.offsetWidth / 2 + "px"; ghost.style.top = (press.cy || 0) - 30 + "px"; }
      D.defaultView.requestAnimationFrame(autoScroll);
    }
    D.addEventListener("touchmove", (e) => { if (active) e.preventDefault(); }, { passive: false });
    board.addEventListener("contextmenu", (e) => { if (active) e.preventDefault(); });
  }

  /* ────────── 채팅 ────────── */
  let chan = "all";
  function renderChat() {
    const host = $("#msgList");
    if (!host) return;
    const list = S.msgs[chan] || [];
    let day = "";
    host.innerHTML = list.map((m, i) => {
      let out = "";
      if (m.day && m.day !== day) { day = m.day; out += `<div class="dayline">${esc(m.day)}</div>`; }
      if (m.who === "나") {
        out += `<div class="msg mine" data-mid="${chan}-${i}"><div class="bub"><div class="mh"><b>나</b><span class="tm">${esc(m.t)}</span></div>${esc(m.text)}</div></div>`;
      } else {
        const p = MEMBERS[m.who] || { name: m.who, av: m.who[0], avc: "t-plank" };
        out += `<div class="msg" data-mid="${chan}-${i}"><span class="avatar xs ${p.avc}">${esc(p.av)}</span><div class="bub">
          <div class="mh"><b>${esc(p.name)}</b>${m.who === "dodam" ? '<span class="role">모임장</span>' : ""}<span class="tm">${esc(m.t)}</span></div>${esc(m.text)}
          ${m.attach ? `<div class="attach"><span class="ic">PNG</span><div class="tx"><b>${esc(m.attach)}</b><span>2.4MB · 그림</span></div></div>` : ""}
          ${m.link ? `<div class="linkprev"><div class="lp-h">드라이브 폴더 · 소리</div><div class="lp-b"><b>${esc(m.link)}</b><span>물방울 · 씨앗 · 바람 … 8개 파일</span></div></div>` : ""}
        </div></div>`;
      }
      return out;
    }).join("") || `<p class="checks-empty">아직 이 채널에 글이 없습니다.</p>`;
    const title = $(".convo-h b");
    if (title) title.textContent = "# " + (chan === "dm" ? "미르" : chan === "all" ? "전체" : chan === "notice" ? "공지" : chan === "talk" ? "잡담" : chan === "files" ? "자료" : chan);
    host.scrollTop = host.scrollHeight;
  }
  function sendMsg() {
    const f = $(".composer .field");
    if (!f) return;
    const text = f.textContent.trim();
    if (!text || text === (f.dataset.ph || "") || text.indexOf("남기기") >= 0) {
      f.focus();
      let note = $("#msgList").parentElement.querySelector(".chat-empty");
      if (!note) { note = D.createElement("div"); note.className = "chat-empty bfnote"; note.style.margin = "0 14px 8px"; $(".convo").insertBefore(note, $(".composer")); }
      note.textContent = "한마디를 적어 주세요. 붙인 파일·링크는 함께 갑니다.";
      return;
    }
    const oldNote = $(".chat-empty"); if (oldNote) oldNote.remove();
    (S.msgs[chan] = S.msgs[chan] || []).push({ who: "나", t: nowHM(), text: text, attach: PENDING || undefined });
    PENDING = null;
    save(); renderChat();
    f.textContent = f.dataset.ph || "#전체에 남기기";
    const pend = $(".pending"); if (pend) pend.remove();
    toast("보냈습니다");
  }

  /* ────────── 놀이 그리기 ────────── */
  function renderPlay() {
    /* 투표 */
    const vote = $("#vote");
    if (vote) {
      const rows = $$(".vrow", vote);
      const total = Object.values(S.votes.counts).reduce((a, b) => a + b, 0);
      rows.forEach((r) => {
        const k = r.dataset.vote;
        const n = S.votes.counts[k] || 0;
        r.classList.toggle("on", !S.votes.done && S.votes.mine === k);
        r.querySelector(".mark").textContent = (!S.votes.done && S.votes.mine === k) ? "✓" : (S.votes.done && S.votes.mine === k ? "✓" : "");
        r.querySelector(".n").textContent = n + "표";
        r.querySelector(".fill").style.width = Math.round((n / Math.max(1, total)) * 100) + "%";
        r.disabled = !!S.votes.done;
      });
      const mine = $("#vote-mine");
      if (mine) mine.textContent = (S.votes.mine === "a" ? "물 주기" : S.votes.mine === "b" ? "씨앗 고르기" : "밤낮 바꾸기") + (S.votes.done ? " (마감)" : "");
      const tag = $("#vote-tag");
      if (tag) { tag.textContent = S.votes.done ? "마감" : "진행 중"; tag.className = S.votes.done ? "tag" : "tag t"; }
      const btn = $("#vote-finish");
      if (btn) {
        btn.textContent = S.votes.done ? "마감됨" : "투표 마치기";
        btn.classList.toggle("primary", !S.votes.done);
        btn.classList.toggle("ghost", !!S.votes.done);
        btn.setAttribute("aria-disabled", S.votes.done ? "true" : "false");
      }
      const note = $("#vote-note");
      if (note) {
        const win = Object.keys(S.votes.counts).sort((x, y) => S.votes.counts[y] - S.votes.counts[x])[0];
        const wname = win === "a" ? "물 주기" : win === "b" ? "씨앗 고르기" : "밤낮 바꾸기";
        note.innerHTML = S.votes.done ? `<span class="tag g">마감</span> 가장 많은 표를 받은 <b>${wname}</b>가 다음 판에 들어갑니다.` : "";
      }
    }
    /* 밸런스 */
    const bal = $("#bal");
    if (bal) {
      const q = BAL[Math.min(S.bal.q, BAL.length - 1)];
      const pick = S.bal.picks[S.bal.q];
      if (S.bal.done) {
        bal.className = "bal done";
        bal.innerHTML = BAL.map((q, i) => `<div class="brow2">
          <span class="no num">${i + 1}</span><span class="q">${esc(q.q)}</span>
          <b>${esc(S.bal.picks[i] === "a" ? q.a[0] : q.b[0])}</b></div>`).join("");
      } else {
        bal.className = "bal";
        bal.innerHTML = `<button data-bal="a" class="${pick === "a" ? "on" : ""}"><span class="big">${esc(q.a[0])}</span><span>${esc(q.a[1])}</span></button>
          <span class="vs">VS</span>
          <button data-bal="b" class="${pick === "b" ? "on" : ""}"><span class="big">${esc(q.b[0])}</span><span>${esc(q.b[1])}</span></button>`;
      }
      const res = $("#balres");
      if (res) {
        if (S.bal.done) {
          const a = S.bal.picks.filter((x) => x === "a").length, b2 = S.bal.picks.filter((x) => x === "b").length;
          res.textContent = `세 문항 끝 · ${q0names()}`;
        } else {
          res.textContent = pick ? `${S.bal.q + 1}번째 문항에 「${pick === "a" ? q.a[0] : q.b[0]}」을 골랐습니다.` : "아직 고르지 않았습니다.";
        }
      }
      const ph = $(".playcard .ph h3");
      const cnt = $("#balstep");
      if (cnt) cnt.textContent = `${Math.min(S.bal.q + 1, 3)}/3`;
    }
    /* 이름 */
    const names = $("#names");
    if (names) {
      names.innerHTML = S.names.map((n) => `<button class="${S.namePick === n ? "on" : ""}" data-name="${esc(n)}">${esc(n)}</button>`).join("");
    }
    const nmCnt = $("#names-count");
    if (nmCnt) nmCnt.textContent = `지금 ${S.names.length}개 이름이 올라와 있어요.`;
    /* 지난 놀이 */
    const past = $("#pastList");
    if (past) {
      past.innerHTML = S.past.map((p) => `<div class="past"><span class="tm num">${esc(p.tm)}</span><span><b>${esc(p.kind)}</b> · ${esc(p.q)}</span><span class="res">${esc(p.res)}</span></div>`).join("");
    }
    const hint = $("#play-hint");
    if (hint) hint.textContent = "투표·놀이·이름은 이 브라우저에 저장됩니다. (시안)";
  }
  function q0names() {
    const a = S.bal.picks.filter((x) => x === "a").length, b = S.bal.picks.filter((x) => x === "b").length;
    return BAL[0].a[0] + " " + a + " : " + BAL[0].b[0] + " " + b;
  }

  /* ────────── 장식 ────────── */
  function decorate() {
    /* 모임 머리: 초대·설정 */
    $$("#gheadwrap .gact .btn").forEach((b) => {
      const t = b.textContent.trim();
      if (t === "초대하기") b.dataset.act = "invite";
      if (t === "모임 설정") b.dataset.act = "group-settings";
    });
    /* 모임 만들기 미리보기 카드의 가입 버튼 */
    $$("#view-new .prevcard .ffoot .btn").forEach((b) => { b.dataset.act = "join-preview"; });
    /* 채팅 보내기 버튼 */
    const send = $("#view-chat .composer .btn");
    if (send) send.dataset.act = "send-msg";
    /* 홈: 공지·일정 목록 id */
    const cards = $$("#view-home .pcard");
    cards.forEach((c) => {
      const t = (c.querySelector(".pcard-h b") || {}).textContent || "";
      if (t === "공지") {
        c.querySelectorAll(".notice").forEach((n) => n.remove());
        c.insertAdjacentHTML("beforeend", '<div id="noticeList"></div>');
      }
      if (t === "다가오는 일정") {
        c.querySelectorAll(".sched").forEach((n) => n.remove());
        c.insertAdjacentHTML("beforeend", '<div id="schedList"></div>');
      }
    });
    /* 보드 홈 카드 → 현재 상태로 */
    $$("#view-home [data-card]").forEach((b) => {
      const id = b.dataset.card; const d = S.cards[id];
      if (d && b.querySelector("b")) b.querySelector("b").textContent = d.title;
    });
    /* 채팅 메시지 목록 id */
    const msgs = $("#view-chat .msgs");
    if (msgs) msgs.id = "msgList";
    /* 채널 추가 버튼, 검색/명패, 첨부 */
    const clAdd = $("#view-chat .cl-h .add");
    if (clAdd) clAdd.dataset.act = "chan-new";
    $$("#view-chat .convo-h .btn").forEach((b) => {
      const t = b.textContent.trim();
      if (t === "검색") b.dataset.act = "chat-search";
      if (t === "명패") b.dataset.go = "members";
    });
    $$("#view-chat .composer .mini").forEach((b, i) => { b.dataset.act = i === 0 ? "attach-file" : "attach-link"; });
    const field = $("#view-chat .composer .field");
    if (field) {
      field.dataset.act = "composer";
      field.dataset.ph = field.textContent.trim();
      field.setAttribute("tabindex", "0");
      field.setAttribute("contenteditable", "true");
      field.addEventListener("focus", () => { if (field.textContent.trim() === field.dataset.ph) field.textContent = ""; });
      field.addEventListener("blur", () => { if (!field.textContent.trim()) field.textContent = field.dataset.ph; });
      field.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); sendMsg(); } });
    }
    /* 홈 채팅 미리보기 */
    const cin = $("#view-home .cin");
    if (cin) {
      cin.querySelector("button").dataset.act = "mini-send";
      const inp = cin.querySelector("input");
      if (inp) inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); miniSend(); } });
    }
    /* 홈: 공지 쓰기·일정 넣기 */
    $$("#view-home .pcard").forEach((c) => {
      const t = (c.querySelector(".pcard-h b") || {}).textContent || "";
      const btn = c.querySelector(".pcard-h .btn");
      if (!btn) return;
      if (t === "공지") btn.dataset.act = "notice-write";
      if (t === "다가오는 일정") btn.dataset.act = "sched-add";
    });
    /* 보드: 할 일 추가 */
    $$("#view-board .bhead .right .btn.primary").forEach((b) => (b.dataset.act = "card-new"));
    $$("#view-board .kcol h4 .add").forEach((b) => (b.dataset.act = "card-new"));
    $$("#view-board .bhead .chips button").forEach((b) => {
      b.dataset.act = "board-filter";
      b.style.height = ""; b.style.fontSize = "";
    });
    /* 서랍 */
    const dmsg = $(".dmsg button"); if (dmsg) dmsg.dataset.act = "comment-add";
    const dinp = $(".dmsg input"); if (dinp) dinp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addComment(); } });
    const dgreen = $(".dacts .btn.green"); if (dgreen) dgreen.dataset.act = "card-move";
    /* 모임원 명패: 링크로 초대 / 초대하기 / 빈 자리 */
    $$("#view-members .mhead .btn").forEach((b) => (b.dataset.act = "invite"));
    $$("#view-members .mplate.blank .btn").forEach((b) => (b.dataset.act = "invite"));
    /* 모임 만들기: 안내 문구 정정 + 저장 버튼 */
    const fnameline = $$("#view-new .fnameline");
    if (fnameline.length) fnameline[fnameline.length - 1].textContent = "모임을 열면 찾기와 내 모임에 바로 추가됩니다. (이 브라우저에 저장)";
    /* 보드 안내 문구 */
    const bhint = $("#view-board .gpanel > div > p.hint");
    if (bhint) bhint.textContent = "카드를 누르면 설명·체크리스트·댓글이 열립니다. 「끝남으로 옮기기」로 상태를 바꿀 수 있습니다.";
    /* 놀이: id 붙이기 */
    const play = $("#view-play");
    if (play) {
      const wide = $$(".playcard.wide", play);
      const voteCard = wide[0];
      if (voteCard) {
        const btn = voteCard.querySelector(".vfoot .btn");
        if (btn) btn.id = "vote-finish";
        const tg = voteCard.querySelector(".ph .tag");
        if (tg) tg.id = "vote-tag";
        const vfoot = voteCard.querySelector(".vfoot");
        if (vfoot) vfoot.insertAdjacentHTML("afterend", '<div id="vote-note" style="margin-top:10px"></div>');
      }
      const balCard = $$(".playcard", play).find((c) => c.querySelector("h3") && c.querySelector("h3").textContent.indexOf("밸런스") >= 0);
      if (balCard) {
        const ph = balCard.querySelector(".ph");
        if (ph) ph.insertAdjacentHTML("beforeend", '<span class="tag" id="balstep">1/3</span>');
        balCard.querySelectorAll(".vfoot .btn").forEach((b) => (b.dataset.act = "bal-result"));
      }
      const nameCard = $$(".playcard", play).find((c) => c.querySelector("h3") && c.querySelector("h3").textContent.indexOf("이름") >= 0);
      if (nameCard) {
        const vf = nameCard.querySelector(".vfoot span");
        if (vf) vf.id = "names-count";
        nameCard.querySelectorAll(".vfoot .btn").forEach((b) => (b.dataset.act = "name-add"));
        const inp = nameCard.querySelector("input");
        if (inp) inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addName(); } });
      }
      const pastCard = $$(".playcard.wide", play)[1];
      if (pastCard) {
        pastCard.querySelectorAll(".past").forEach((p) => p.remove());
        const ph = pastCard.querySelector(".ph");
        if (ph) ph.insertAdjacentHTML("afterend", '<div id="pastList"></div>');
        else pastCard.insertAdjacentHTML("afterbegin", '<div id="pastList"></div>');
        const hint = pastCard.querySelector("p.hint");
        if (hint) { hint.id = "play-hint"; hint.textContent = "투표·놀이·이름은 이 브라우저에 저장됩니다. (시안)"; }
      }
    }
    /* 연결 안내 문구 */
    $$("#view-connect .crule .rc").forEach((rc) => {
      const b = rc.querySelector("b");
      if (b && b.textContent.indexOf("아직 화면뿐인 것") >= 0) {
        rc.querySelector("p").textContent = "가입·초대·채팅·투표는 이 브라우저에 저장됩니다. 서버와 로그인은 연결하지 않았습니다.";
      }
    });
  }

  /* ────────── 동작 ────────── */
  let PENDING = null;
  function miniSend() {
    const inp = $("#view-home .cin input");
    if (!inp || !inp.value.trim()) { if (inp) inp.focus(); return; }
    (S.msgs.all = S.msgs.all || []).push({ who: "나", t: nowHM(), text: inp.value.trim() });
    save();
    const cp = $("#view-home .cprev");
    if (cp) {
      const bub = D.createElement("div");
      bub.className = "msg mine";
      bub.innerHTML = `<div class="bub"><div class="mh"><b>나</b><span class="tm">${nowHM()}</span></div>${esc(inp.value.trim())}</div>`;
      cp.insertBefore(bub, cp.querySelector(".cin"));
    }
    inp.value = "";
    toast("모임 채팅에 보냈습니다");
  }

  function addComment() {
    const d = S.cards[curCard]; if (!d) return;
    const inp = $(".dmsg input");
    const text = inp.value.trim();
    if (!text) { inp.focus(); return; }
    d.cmts.push(["나", "t-terra", text, today() + " " + nowHM()]);
    save(); renderChecks(); inp.value = "";
    toast("댓글을 남겼어요");
  }

  function moveCard(to) {
    const d = S.cards[curCard]; if (!d) return;
    const target = to || (d.col === "done" ? "doing" : "done");
    if (target === d.col) { toast("이미 「" + (target === "done" ? "끝남" : target === "doing" ? "진행 중" : "할 일") + "」에 있어요"); return; }
    d.col = target;
    if (target === "done") d.checks = d.checks.map((c) => [c[0], 1]);
    save(); renderChecks(); renderBoard(); renderHome();
    toast("「" + (target === "done" ? "끝남" : target === "doing" ? "진행 중" : "할 일") + "」으로 옮겼어요");
  }

  function newCard(col) {
    modal("할 일 추가", `<div class="fl">할 일</div><input class="bfinput" id="nc-title" placeholder="예: 타이틀 화면 색 고르기">
      <div class="fl" style="margin-top:12px">맡는 사람</div><input class="bfinput" id="nc-owner" value="나">
      <div class="fl" style="margin-top:12px">마감</div><input class="bfinput" id="nc-due" value="12-15">
      <div class="fl" style="margin-top:12px">분야</div>
      <div class="radios" id="nc-field"><button class="on" data-f="기획">기획</button><button data-f="아트">아트</button><button data-f="코드">코드</button><button data-f="소리">소리</button><button data-f="기록">기록</button></div>`,
      [{ label: "추가", act: "card-create", cls: "primary" }, { label: "취소", act: "modal-close" }],
      (m) => {
        m.querySelectorAll("#nc-field button").forEach((b) => (b.onclick = () => {
          m.querySelectorAll("#nc-field button").forEach((x) => x.classList.toggle("on", x === b));
        }));
        m.dataset.col = col || "todo";
        setTimeout(() => m.querySelector("#nc-title").focus(), 30);
      });
  }
  function createCard() {
    const t = $("#nc-title");
    const title = (t && t.value.trim()) || "";
    if (!title) { if (t) t.focus(); return; }
    const fieldBtn = $("#nc-field button.on");
    const field = fieldBtn ? fieldBtn.dataset.f : "기획";
    const owner = ($("#nc-owner").value || "나").trim();
    const due = ($("#nc-due").value || "12-15").trim();
    const col = (scrim && scrim.dataset.col) || "todo";
    const id = "c" + Date.now();
    S.cards[id] = { field, fcls: field === "기획" ? "t" : field === "기록" ? "s" : field === "코드" ? "g" : "", col,
      title, owner, av: owner === "나" ? "무" : owner.slice(0, 1), avc: owner === "나" ? "t-terra" : "t-slate", due, desc: "아직 설명이 없습니다. 카드에서 적어 보세요.", checks: [], cmts: [] };
    save(); closeModal(); renderBoard(); renderHome();
    toast("할 일을 추가했어요");
  }

  function inviteModal() {
    modal("사람 초대하기", `
      <div class="fl">초대 링크</div>
      <div class="bfline"><input class="bfinput" id="gi-link" readonly value="https://beyondfolk.example/join/indie?invite=jangmua5">
        <button class="btn" data-act="gi-copy">링크 복사</button></div>
      <div class="fl" style="margin-top:14px">이메일이나 핸들로 보내기</div>
      <div class="bfline"><input class="bfinput" id="gi-to" placeholder="mirr@example.com 또는 @mirr">
        <button class="btn primary" data-act="gi-send">보내기</button></div>
      <div class="fhint" style="margin-top:8px">시안이라 실제로 발송되지는 않습니다.</div>
      <div id="gi-flash" style="margin-top:10px"></div>
      <div id="gi-sent" style="margin-top:6px"></div>`,
      [{ label: "닫기", act: "modal-close" }],
      () => renderInvites());
  }
  function renderInvites() {
    const host = $("#gi-sent");
    if (!host) return;
    host.innerHTML = (S.invites || []).map((i, k) => `<div class="bfrow" style="padding:8px 0">
      <span class="avatar xs t-plank">${esc((i.to || "?")[0])}</span>
      <div class="tx"><div class="nm">${esc(i.to)}</div><div class="last">${esc(i.when)} · 승인 기다리는 중</div></div>
      <span class="tag g">보냄</span></div>`).join("");
  }

  /* ────────── 클릭 라우터 ────────── */
  function onClick(e) {
    const t = e.target;

    /* 화면 전환 */
    const g = t.closest("[data-go]");
    if (g) {
      e.preventDefault();
      show(g.getAttribute("data-go"), true);
      return;
    }

    /* 지정 동작 */
    const a = t.closest("[data-act]");
    if (a) {
      const act = a.dataset.act;
      switch (act) {
        case "modal-close": closeModal(); return;
        case "card-new": newCard(a.closest(".kcol") ? (a.closest(".kcol").className.indexOf("doing") >= 0 ? "doing" : a.closest(".kcol").className.indexOf("done") >= 0 ? "done" : "todo") : "todo"); return;
        case "card-create": createCard(); return;
        case "toggle-check": {
          const i = Number(a.dataset.i), d = S.cards[curCard];
          d.checks[i][1] = d.checks[i][1] ? 0 : 1; save(); renderChecks(); renderBoard(); renderHome(); return;
        }
        case "comment-add": addComment(); return;
        case "card-move": moveCard(); return;
        case "move-to": moveCard(a.dataset.col); return;
        case "board-filter": {
          $$("#view-board .bhead .chips button").forEach((b) => b.classList.toggle("on", b === a));
          const mode = a.textContent.trim();
          $$("#view-board .kcard").forEach((c) => {
            const d = S.cards[c.dataset.card];
            c.hidden = mode === "마감 임박" ? !(d && (d.due.indexOf("오늘") >= 0 || d.due.indexOf("12-12") >= 0)) : (mode === "내 일만" ? !(d && d.owner === "나") : false);
          });
          return;
        }
        case "composer": { const f = $(".composer .field"); if (f) f.setAttribute("contenteditable", "true"); a.focus(); return; }
        case "attach-file": case "attach-link": {
          PENDING = act === "attach-file" ? "pixel-title.png" : "우주 정원 효과음 폴더";
          let pend = $(".pending");
          if (!pend) { pend = D.createElement("div"); pend.className = "pending attach"; const cp = $(".convo"); cp.insertBefore(pend, $(".composer")); }
          pend.innerHTML = `<span class="ic">${act === "attach-file" ? "PNG" : "URL"}</span><div class="tx"><b>${esc(PENDING)}</b><span>보내기를 누르면 함께 갑니다</span></div>`;
          const f = $(".composer .field"); if (f) f.textContent = "한마디 덧붙이기 (선택)";
          toast(act === "attach-file" ? "파일을 붙였습니다 (예시)" : "링크를 붙였습니다 (예시)");
          return;
        }
        case "mini-send": miniSend(); return;
        case "chan-new": {
          modal("채널 만들기", `<div class="fl">채널 이름</div><input class="bfinput" id="ch-name" placeholder="예: 이번 판 회고">`,
            [{ label: "만들기", act: "chan-create", cls: "primary" }, { label: "취소", act: "modal-close" }],
            (m) => setTimeout(() => m.querySelector("#ch-name").focus(), 30));
          return;
        }
        case "chan-create": {
          const inp = $("#ch-name"), nm = inp.value.trim();
          if (!nm) { inp.focus(); return; }
          const key = "c" + Date.now();
          S.chans = S.chans || []; S.chans.push({ key: key, name: nm });
          S.msgs[key] = [];
          save(); closeModal(); renderChanList(); chan = key; renderChat();
          toast("채널을 만들었어요");
          return;
        }
        case "chat-search": {
          modal("채팅 검색", `<div class="bfline"><input class="bfinput" id="cs-q" placeholder="찾을 말"><button class="btn" data-act="cs-run">찾기</button></div><div id="cs-res" style="margin-top:10px"></div>`,
            [{ label: "닫기", act: "modal-close" }],
            (m) => setTimeout(() => m.querySelector("#cs-q").focus(), 30));
          return;
        }
        case "cs-run": {
          const q = ($("#cs-q").value || "").trim();
          const host = $("#cs-res");
          if (!q) { host.innerHTML = `<div class="bfempty" style="padding:14px"><b>찾을 말을 적어 주세요</b></div>`; return; }
          const hits = [];
          Object.keys(S.msgs).forEach((k) => (S.msgs[k] || []).forEach((msg, i) => {
            if (msg.text.indexOf(q) >= 0) hits.push({ k, i, text: msg.text });
          }));
          host.innerHTML = hits.length ? hits.map((h) => `<button class="bfrow" style="width:100%" data-act="cs-go" data-ch="${h.k}" data-mid="${h.i}">
            <span class="avatar xs t-plank">#</span><div class="tx"><div class="nm">${esc(h.text.slice(0, 24))}</div><div class="last">#${esc(h.k)}</div></div></button>`).join("")
            : `<div class="bfempty" style="padding:14px"><b>「${esc(q)}」가 들어간 글은 없습니다</b></div>`;
          return;
        }
        case "cs-go": {
          chan = a.dataset.ch; S.chans = S.chans || [];
          closeModal(); show("chat", true); renderChanList(); renderChat();
          const el = $('[data-mid="' + chan + "-" + a.dataset.mid + '"]');
          if (el) { el.scrollIntoView({ block: "center" }); el.classList.add("hit"); setTimeout(() => el.classList.remove("hit"), 1600); }
          return;
        }
        case "invite": inviteModal(); return;
        case "gi-copy": {
          const link = $("#gi-link").value;
          const done = () => { a.textContent = "복사했어요 ✓"; const f = $("#gi-flash"); if (f) f.innerHTML = `<div class="bfnote green"><b>초대 링크를 복사했습니다.</b> 붙여 넣어 보내면 됩니다.</div>`; };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(done, done);
          else { const ta = D.createElement("textarea"); ta.value = link; D.body.appendChild(ta); ta.select(); try { D.execCommand("copy"); } catch (err) {} ta.remove(); done(); }
          return;
        }
        case "gi-send": {
          const inp = $("#gi-to"), to = inp.value.trim(), flash = $("#gi-flash");
          if (!to) { inp.focus(); flash.innerHTML = `<div class="bfnote">보낼 이메일이나 핸들을 적어 주세요.</div>`; return; }
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to) && !/^@?[a-zA-Z0-9._-]{2,}$/.test(to)) { flash.innerHTML = `<div class="bfnote">이메일이나 핸들 모양으로 적어 주세요.</div>`; return; }
          S.invites = S.invites || []; S.invites.push({ to: to, when: "방금" });
          save(); inp.value = "";
          flash.innerHTML = `<div class="bfnote green"><b>${esc(to)}</b> 님께 초대를 보냈습니다. (시안 — 실제 발송 없음)</div>`;
          renderInvites();
          return;
        }
        case "join-group": {
          const name = a.dataset.group || "모임";
          modal("가입 신청", `<div class="fl">${esc(name)}</div>
            <div class="fhint" style="margin-bottom:8px">승인되면 모임 홈이 열립니다. 한 줄이면 충분합니다.</div>
            <input class="bfinput" id="jg-msg" placeholder="예: 게임 기획을 배우고 싶습니다.">`,
            [{ label: "신청", act: "join-send", cls: "primary" }, { label: "취소", act: "modal-close" }],
            (m) => { m.dataset.card = a.dataset.card || ""; setTimeout(() => m.querySelector("#jg-msg").focus(), 30); });
          return;
        }
        case "join-send": {
          const card = scrim && scrim.dataset.card;
          closeModal();
          if (card) {
            const c = $('.fcard[data-cardid="' + card + '"]');
            if (c) {
              const btn = c.querySelector(".ffoot .btn");
              if (btn) { btn.textContent = "신청함 ✓"; btn.classList.add("green"); btn.classList.remove("primary"); btn.dataset.act = "join-cancel"; }
              c.dataset.state = "open";
            }
          }
          toast("가입을 신청했어요 · 승인을 기다립니다");
          return;
        }
        case "join-cancel": { a.textContent = "가입하기"; a.classList.remove("green"); a.classList.add("primary"); a.dataset.act = "join-group"; toast("가입 신청을 취소했어요"); return; }
        case "vote": return;
        case "bal-result": {
          if (!S.bal.done) {
            modal("밸런스 게임 결과", `<div class="bfnote">아직 세 문항을 다 고르지 않았습니다. 두 선택지 중 하나를 눌러 주세요.</div>`, [{ label: "닫기", act: "modal-close" }]);
            return;
          }
          const aN = S.bal.picks.filter((x) => x === "a").length, bN = S.bal.picks.filter((x) => x === "b").length;
          modal("밸런스 게임 결과", `<div class="bfdoc"><h3>세 문항 결과</h3>
            <div class="past"><span class="tm">1</span><span><b>${esc(BAL[0].q)}</b></span><span class="res">${S.bal.picks[0] === "a" ? BAL[0].a[0] : BAL[0].b[0]}</span></div>
            <div class="past"><span class="tm">2</span><span><b>${esc(BAL[1].q)}</b></span><span class="res">${S.bal.picks[1] === "a" ? BAL[1].a[0] : BAL[1].b[0]}</span></div>
            <div class="past"><span class="tm">3</span><span><b>${esc(BAL[2].q)}</b></span><span class="res">${S.bal.picks[2] === "a" ? BAL[2].a[0] : BAL[2].b[0]}</span></div>
            <p class="hint" style="margin-top:10px">내 선택 ${aN} : ${bN} · 모임에는 이 결과가 기록으로 남습니다.</p></div>`,
            [{ label: "닫기", act: "modal-close" }]);
          return;
        }
        case "vote-finish": {
          if (S.votes.done) { toast("이미 마감한 투표입니다"); return; }
          S.votes.done = true;
          const label = S.votes.mine === "a" ? "물 주기" : S.votes.mine === "b" ? "씨앗 고르기" : "밤낮 바꾸기";
          S.past.unshift({ tm: today(), kind: "아이디어 투표", q: "다음 판에 넣을 것", res: label + " " + (S.votes.counts[S.votes.mine] || 0) + "표" });
          save(); renderPlay();
          toast("투표를 마감했어요 · 지난 놀이에 기록했습니다");
          return;
        }
        case "create-group": createGroup(); return;
        case "send-msg": sendMsg(); return;
        case "join-preview": {
          const on = a.textContent.indexOf("신청함") < 0;
          a.textContent = on ? "신청함 ✓" : "가입하기";
          a.classList.toggle("green", on);
          toast(on ? "가입을 신청했어요 (미리보기)" : "가입 신청을 취소했어요");
          return;
        }
        case "notice-write": {
          modal("공지 쓰기", `<div class="fl">공지 내용</div><textarea class="bfinput area" id="nw-text" style="height:90px;padding:10px 12px;line-height:1.6"></textarea>
            <div class="fl" style="margin-top:12px">고정</div><div class="radios" id="nw-pin"><button class="on">맨 위에 고정</button><button>보통 공지</button></div>`,
            [{ label: "올리기", act: "notice-save", cls: "primary" }, { label: "취소", act: "modal-close" }],
            (m) => { m.querySelectorAll("#nw-pin button").forEach((b) => (b.onclick = () => m.querySelectorAll("#nw-pin button").forEach((x) => x.classList.toggle("on", x === b)))); setTimeout(() => m.querySelector("#nw-text").focus(), 30); });
          return;
        }
        case "notice-save": {
          const t = $("#nw-text"), text = (t.value || "").trim();
          if (!text) { t.focus(); return; }
          const pinBtn = $("#nw-pin button.on");
          S.notices.unshift({ text: text, by: "장무아", tm: today(), pin: pinBtn ? pinBtn.textContent.indexOf("고정") >= 0 : false });
          save(); closeModal(); renderHome(); toast("공지를 올렸어요");
          return;
        }
        case "sched-add": {
          modal("일정 넣기", `<div class="fl">일정 이름</div><input class="bfinput" id="sd-name" placeholder="예: 다음 판 킥오프">
            <div style="display:flex;gap:8px;margin-top:12px"><div style="flex:1"><div class="fl">날짜</div><input class="bfinput" id="sd-date" value="2026-12-20"></div>
            <div style="flex:1"><div class="fl">시간</div><input class="bfinput" id="sd-time" value="밤 10시"></div></div>`,
            [{ label: "넣기", act: "sched-save", cls: "primary" }, { label: "취소", act: "modal-close" }],
            (m) => setTimeout(() => m.querySelector("#sd-name").focus(), 30));
          return;
        }
        case "sched-save": {
          const nm = ($("#sd-name").value || "").trim();
          if (!nm) { $("#sd-name").focus(); return; }
          const date = ($("#sd-date").value || "").trim();
          const tm = ($("#sd-time").value || "").trim();
          const d = (date.match(/(\d{2})-(\d{2})/) || [null, "12", "20"]);
          const dow = ["일", "월", "화", "수", "목", "금", "토"][new Date("2026-" + d[1] + "-" + d[2]).getDay()] || "";
          S.scheds.push({ d: d[2], dow: dow, name: nm, sub: tm + " · 온라인", tag: "새 일정", cls: "t" });
          save(); closeModal(); renderHome(); toast("일정을 넣었어요");
          return;
        }
        case "group-settings": {
          modal("모임 설정", `<div class="fl">모임 이름</div><input class="bfinput" id="gs-name" value="${esc(($(".ghero h1") || {}).textContent || "인디게임 4인 제작소")}">
            <div class="fl" style="margin-top:12px">공개 범위</div><div class="radios" id="gs-open"><button class="on">공개</button><button>비공개</button></div>
            <div class="fl" style="margin-top:12px">가입 방식</div><div class="radios" id="gs-join"><button>누구나</button><button class="on">승인 후</button><button>초대만</button></div>
            <div class="fhint" style="margin-top:12px">시안입니다. 저장하면 이 브라우저에만 남습니다.</div>`,
            [{ label: "저장", act: "group-settings-save", cls: "primary" }, { label: "취소", act: "modal-close" }],
            (m) => m.querySelectorAll("#gs-open button,#gs-join button").forEach((b) => (b.onclick = () => b.parentElement.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)))));
          return;
        }
        case "group-settings-save": {
          const nm = ($("#gs-name").value || "").trim();
          const open = ($("#gs-open button.on") || {}).textContent;
          closeModal();
          if (nm) { const h = $(".ghero h1"); if (h) h.textContent = nm; const sw = $(".gswitch .tx b"); if (sw) sw.textContent = nm; }
          if (open) { const t = $(".ghero .hg .tag:nth-child(3)"); }
          toast("모임 설정을 저장했어요");
          return;
        }
        case "name-add": addName(); return;
        case "past-add": return;
        default: toast("연결 중입니다"); return;
      }
    }

    /* 채널 고르기 */
    const ch = t.closest(".chan");
    if (ch) {
      $$(".chan").forEach((c) => c.classList.toggle("on", c === ch));
      const key = ch.dataset.chan;
      if (key === "dm") {
        const nm = ch.dataset.name || "미르";
        chan = "dm";
      } else chan = key || "all";
      renderChat();
      if (W.matchMedia("(max-width:900px)").matches) D.body.classList.add("chat-read");
      return;
    }
    if (t.closest("#chatback")) { D.body.classList.remove("chat-read"); return; }

    /* 찾기 필터 */
    const ff = t.closest("#ff button");
    if (ff) { $$("#ff button").forEach((b) => b.classList.toggle("on", b === ff)); applyFilter(); return; }
    const fs = t.closest("#fs button");
    if (fs) { $$("#fs button").forEach((b) => b.classList.toggle("on", b === fs)); applyFilter(); return; }
    const fi = t.closest("#fi button");
    if (fi) { $$("#fi button").forEach((b) => b.classList.toggle("on", b === fi)); applyFilter(); return; }

    /* 보드 카드 */
    const kc = t.closest("[data-card]");
    if (kc) { if (dragJustEnded) return; openCard(kc.dataset.card); return; }
    if (t.closest("#dclose") || t.id === "cardscrim") { closeCard(); return; }

    /* 모임원 명패 */
    const mp = t.closest("[data-member]");
    if (mp) { openMem(mp.dataset.member); return; }
    if (t.closest("#mdclose") || t.closest("#mdclose2") || t.id === "memscrim") { closeMem(); return; }

    /* 라디오 */
    const rb = t.closest(".radios button");
    if (rb) {
      $$("button", rb.parentElement).forEach((b) => b.classList.toggle("on", b === rb));
      if (rb.parentElement.id === "ni-field") updatePreview();
      return;
    }

    /* 놀이: 투표 */
    const vr = t.closest("#vote .vrow");
    if (vr && !S.votes.done) {
      const k = vr.dataset.vote;
      if (S.votes.mine && S.votes.mine !== k) S.votes.counts[S.votes.mine] = Math.max(0, (S.votes.counts[S.votes.mine] || 1) - 1);
      if (S.votes.mine !== k) S.votes.counts[k] = (S.votes.counts[k] || 0) + 1;
      S.votes.mine = k; save(); renderPlay();
      toast("표를 골랐습니다 · 「투표 마치기」로 마감할 수 있어요");
      return;
    }

    /* 놀이: 밸런스 */
    const bb = t.closest("#bal button");
    if (bb) {
      if (S.bal.done) { toast("이미 끝난 놀이입니다. 결과 보기를 눌러 보세요"); return; }
      const pick = bb.dataset.bal;
      S.bal.picks[S.bal.q] = pick;
      S.bal.picks = S.bal.picks.slice(0, S.bal.q + 1);
      save();
      const last = S.bal.q >= BAL.length - 1;
      if (last) {
        S.bal.done = true;
        S.past.unshift({ tm: today(), kind: "밸런스 게임", q: "이번 판에 넣는다면?", res: q0names() });
        save();
        renderPlay();
        toast("세 문항을 다 골랐어요 · 결과 보기를 눌러 보세요");
      } else {
        S.bal.q += 1; save(); renderPlay();
        toast("다음 문항으로 넘어갑니다");
      }
      return;
    }

    /* 놀이: 이름 */
    const nb = t.closest("#names button");
    if (nb) { S.namePick = nb.dataset.name; save(); renderPlay(); return; }

    /* 모임 만들기 미리보기 */
    if (t.closest("#ni-name") || t.closest("#ni-intro")) return;
  }

  function addName() {
    const card = $$("#view-play .playcard").find((c) => c.querySelector("h3") && c.querySelector("h3").textContent.indexOf("이름") >= 0);
    const inp = card && card.querySelector("input");
    const v = (inp && inp.value.trim()) || "";
    if (!v) {
      if (inp) inp.focus();
      let note = card && card.querySelector(".bfnote.mini");
      if (card && !note) { note = D.createElement("div"); note.className = "bfnote mini"; note.style.marginTop = "8px"; card.appendChild(note); }
      if (note) note.innerHTML = "이름을 적어 주세요. 한두 글자도 좋습니다.";
      return;
    }
    const old = card && card.querySelector(".bfnote.mini"); if (old) old.remove();
    if (S.names.includes(v)) { S.namePick = v; save(); renderPlay(); toast("이미 올라온 이름입니다"); return; }
    S.names.push(v); S.namePick = v; save(); renderPlay(); inp.value = "";
    toast("이름을 올렸어요");
  }

  /* 모임 만들기 */
  const FIELDNAME = { game: "게임", dev: "개발", design: "디자인", music: "음악", write: "글쓰기", biz: "사업" };
  const FIELDCLS = { game: "t", dev: "g", design: "s", music: "t", write: "s", biz: "a" };
  function updatePreview() {
    const nameEl = $("#ni-name"), introEl = $("#ni-intro");
    if (!nameEl || !introEl) return;
    const name = nameEl.value.trim() || "이름 없는 모임";
    const intro = introEl.value.trim() || "한 줄 소개를 적어 주세요.";
    $("#pv-name").textContent = name;
    $("#pv-intro").textContent = intro;
    $("#pv-em").textContent = name.slice(0, 1);
    const f = ($("#ni-field button.on") || {}).dataset ? $("#ni-field button.on").dataset.f : "game";
    const tag = $("#pv-field");
    if (tag) { tag.textContent = FIELDNAME[f] || "게임"; tag.className = "tag " + (FIELDCLS[f] || "t"); }
  }
  function createGroup() {
    const nameEl = $("#ni-name"), introEl = $("#ni-intro");
    const name = nameEl.value.trim();
    if (!name) { nameEl.focus(); return; }
    const intro = introEl.value.trim() || "한 줄 소개를 아직 적지 않았습니다.";
    const f = ($("#ni-field button.on") || {}).dataset ? $("#ni-field button.on").dataset.f : "game";
    const field = FIELDNAME[f] || "게임";
    const grid = $("#fgrid");
    const id = "g" + Date.now();
    const card = D.createElement("article");
    card.className = "fcard";
    card.dataset.field = f; card.dataset.state = "open"; card.dataset.mine = "1"; card.dataset.int = "biz";
    card.innerHTML = `<div class="fh"><span class="em">${esc(name[0])}</span>
      <div class="tx"><b>${esc(name)}</b><i>${esc(intro)}</i></div></div>
      <div class="ftags"><span class="tag ${FIELDCLS[f] || "t"}">${esc(field)}</span><span class="tag">승인제</span><span class="tag g">내가 만든 모임</span></div>
      <div class="fmeta"><span>멤버 <b>1</b>/6명</span><span>·</span><span>방금 만듦</span></div>
      <div class="ffoot"><span class="fprog"><i style="width:8%"></i></span><span class="state num">0%</span>
        <button class="btn sm primary" data-go="home">모임 열기</button></div>`;
    if (grid) grid.insertBefore(card, grid.querySelector(".empty"));
    /* 왼쪽 내 모임 목록에도 */
    const glist = $("#grailList");
    if (glist) {
      const a = D.createElement("a");
      a.className = "gitem"; a.dataset.go = "home";
      a.innerHTML = `<span class="em">${esc(name[0])}</span><div class="tx"><b>${esc(name)}</b><i>모집 중 · 1/6명</i>
        <div class="gprog"><i class="t" style="width:8%"></i></div></div><span class="pct num">0%</span>`;
      glist.appendChild(a);
    }
    const cnt = $("#fcount");
    applyFilter();
    save();
    show("home", true);
    toast("모임을 열었어요 · 찾기와 내 모임에 추가했습니다");
  }

  /* ────────── 시작 ────────── */
  function init() {
    injectCSS();
    decorate();
    /* 모임 만들기: 첫 입력칸·분야 버튼 */
    const nameEl = $("#ni-name"), introEl = $("#ni-intro");
    if (nameEl) nameEl.addEventListener("input", updatePreview);
    if (introEl) introEl.addEventListener("input", updatePreview);
    /* 왼쪽 내 모임 목록 id */
    const gl = $(".grail .glist"); if (gl) gl.id = "grailList";
    /* 찾기 카드에 id */
    $$("#fgrid .fcard").forEach((c, i) => { c.dataset.cardid = "f" + i; c.querySelectorAll(".ffoot .btn").forEach((b) => {
      if (b.textContent.trim() === "가입하기" || b.textContent.trim() === "가입 신청") {
        b.dataset.act = "join-group"; b.dataset.card = c.dataset.cardid;
        b.dataset.group = (c.querySelector(".fh b") || {}).textContent || "모임";
      }
    }); });
    /* 모임 만들기 버튼 */
    const fbtns = $("#view-new .fbtns .btn.primary");
    if (fbtns) { fbtns.dataset.act = "create-group"; fbtns.removeAttribute("data-go"); }
    /* 투표 마치기 */
    const vf = $("#vote-finish");
    if (vf) vf.dataset.act = "vote-finish";
    renderBoard(); initBoardDrag(); renderHome(); renderPlay();
    if (S.chans && S.chans.length) renderChanList();
    renderChanExtra();
    const start = location.hash.slice(1);
    show(VIEWS.includes(start) ? start : "home", false);
    W.addEventListener("hashchange", () => show(location.hash.slice(1), false));
    D.addEventListener("click", onClick);
    D.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); closeCard(); closeMem(); } });
  }

  function renderChanList() {
    const foot = $(".chanlist .cl-foot");
    $$(".chanlist .chan.extra").forEach((x) => x.remove());
    (S.chans || []).forEach((c) => {
      const a = D.createElement("a");
      a.className = "chan extra"; a.dataset.chan = c.key; a.dataset.name = "# " + c.name;
      a.innerHTML = `<span class="h">#</span>${esc(c.name)}<span class="n num">0</span>`;
      if (foot) foot.parentElement.insertBefore(a, foot);
    });
  }
  function renderChanExtra() {}

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", init);
  else init();
})();
