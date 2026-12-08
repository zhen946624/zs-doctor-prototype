(function () {
  const D = window.PROTO;
  const app = document.getElementById("app");
  const blankHerbs = () => [
    { name: "生黄芪", dose: 30, decoct: "" },
    { name: "当归", dose: 10, decoct: "" },
    { name: "川芎", dose: 10, decoct: "" },
    { name: "赤芍", dose: 10, decoct: "" },
    { name: "丹参", dose: 15, decoct: "" },
    { name: "桃仁", dose: 8, decoct: "" },
    { name: "枳壳", dose: 10, decoct: "" },
    { name: "甘草", dose: 6, decoct: "" }
  ];
  const S = {
    auth: sessionStorage.getItem("zs-m") === "1",
    login: { phone: "", code: "", agree: false, sent: false },
    toast: "",
    modal: null,
    notifySeen: false,
    range: "本周",
    certOn: true,
    cloneOn: true,
    consultTab: "ing",
    consultChip: "all",
    consultRead: "all",
    consultId: "p1",
    draft: "",
    patients: D.patients.map((p) => ({ ...p, tags: p.tags.slice() })),
    rx: {
      patientId: "p1", disease: "胃脘痛", syndrome: "脾胃虚弱", record: "饭后胃胀，大便偏溏。",
      form: "中药饮片", pharmacy: "cd", usage: "内服", decoct: "代煎",
      perDay: 1, times: 2, days: 7, fee: 0, visible: "皆可见", revisit: "药用完当天",
      note: "忌生冷油腻，饭后温服。", herbs: blankHerbs(), herbQ: "", signed: false
    },
    rxSet: { usageReady: false, pharmacy: "cd", fee: 0, revisit: "药用完当天", visible: "皆可见", priceMode: "默认药价", granule: "自动转化", lockPharmacy: false, decoctAllow: true, decoctMl: 150, priceTier: "默认价（86折）", serviceFee: 3 },
    studioSet: { freeConsult: false, qr: true, advance: false, autoReply: true, quiet: "22:00-07:00", gift: true, giftFee: false },
    inquirySet: { textFee: 0, textCap: "不限", videoFee: 20, videoCap: "不限", revisitOff: "减10元", newOff: "首诊免费", minutes: 15 },
    articles: D.articles.map((a) => ({ ...a })),
    notices: D.notices.map((n) => ({ ...n })),
    appointments: D.appointments.map((a) => ({ ...a })),
    orders: D.orders.map((o) => ({ ...o })),
    prescriptions: D.prescriptions.map((x) => ({ ...x })),
    reports: D.reports.map((r) => ({ ...r })),
    coupons: D.coupons.map((c) => ({ ...c })),
    plans: D.plans.map((p) => ({ ...p })),
    commons: D.commons.map((c) => ({ ...c, herbs: c.herbs.map((h) => h.slice()) })),
    bills: D.bills.map((b) => ({ ...b })),
    follows: [{ day: 7, patient: "李超", text: "询问饭后胀是否减轻", done: false }],
    followDay: 7,
    tags: ["复诊", "妇科", "失眠", "初诊", "骨伤"],
    groups: ["重点随访", "膏方意向"],
    photo: { ready: false, remark: "" },
    west: [{ name: "铝碳酸镁咀嚼片", spec: "0.5g×20", usage: "一次2片，一日3次" }],
    examsOn: ["肝功能"],
    goodsOn: [],
    cases: [{ id: "mc1", name: "脾胃虚弱胃胀案", patient: "李超", symptom: "饭后胀，大便偏溏。", rx: "黄芪建中意加减。", summary: "一诊后胀减，仍便溏。" }],
    caseDraft: { name: "", symptom: "", rx: "", summary: "" },
    skill: "",
    intro: "",
    wallet: 1860,
    patientQ: "",
    classicQ: "",
    classicType: "全部",
    orderTab: "问诊",
    ai: { draft: "", msgs: [{ me: false, text: "我是小家。可以说说主诉和舌象，我帮你整理辨证要点。处方仍由你确认。" }] },
    serverTab: "业务",
    msgs: {
      p1: [
        { me: false, text: "医生，上次的药吃完还是饭后胀。", time: "09:12" },
        { me: true, text: "把舌苔照片发我，这几天大便怎样？", time: "09:18" },
        { me: false, text: "舌淡，大便偏溏，一天一次。", time: "09:21" }
      ],
      p2: [{ me: false, text: "这个月月经又推迟了，方便视频吗？", time: "11:02" }],
      p3: [{ me: true, text: "昨晚按医嘱服药了吗？", time: "昨天" }],
      p4: [{ me: false, text: "想请您开个方。", time: "10:40" }],
      p5: [{ me: true, text: "膝部注意保暖。", time: "上周" }]
    }
  };
  S.patients.forEach((p) => { if (p.id === "p2") p.status = "待接诊"; });

  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function route() {
    const p = (location.hash || "#/login").replace(/^#/, "").split("/").filter(Boolean);
    return { name: p[0] || "login", rest: p.slice(1) };
  }
  function go(hash) { location.hash = hash; }
  function toast(msg) {
    S.toast = msg;
    render();
    setTimeout(() => { if (S.toast === msg) { S.toast = ""; const el = document.querySelector(".app-toast"); if (el) el.remove(); } }, 1800);
  }
  function patient(id) { return S.patients.find((p) => p.id === (id || S.rx.patientId)) || S.patients[0]; }
  function pharmacy() { return D.pharmacies.find((x) => x.id === S.rx.pharmacy) || D.pharmacies[0]; }
  function setPath(path, value, num) {
    const parts = path.split(".");
    let cur = S;
    for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]];
    cur[parts[parts.length - 1]] = num ? Number(value) : value;
  }
  function tag(status) {
    const cls = /已|通过|问诊中|发放/.test(status) ? "ok" : /待|审核|草稿/.test(status) ? "warn" : /拒|未|取消|结束/.test(status) ? "danger" : "brand";
    return `<span class="tag ${cls}">${esc(status)}</span>`;
  }
  function kv(pairs) { return pairs.map(([k, v]) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`).join(""); }
  function herbCost() {
    return S.rx.herbs.reduce((sum, h) => sum + ((D.catalog.find((c) => c.name === h.name) || { price: 0.3 }).price) * h.dose * Number(S.rx.days || 1), 0);
  }
  function overLimit() {
    return S.rx.herbs.filter((h) => { const item = D.catalog.find((c) => c.name === h.name); return item && item.limit && h.dose > item.limit; });
  }
  function waitCount() { return S.patients.filter((p) => p.status === "待接诊" || p.flag === "reply").length; }
  function openModal(title, body, footer, kind) {
    S.modal = { title, body, footer: footer || "", kind: kind === true || kind === "center" ? "center" : "sheet" };
    render();
  }
  function picks(list, current, act) {
    return `<div class="picks">${list.map((n) => `<button class="pick${String(n) === String(current) ? " on" : ""}" data-act="${act}" data-v="${esc(String(n))}"><span>${esc(String(n))}</span>${String(n) === String(current) ? "<i>已选</i>" : ""}</button>`).join("")}</div>`;
  }
  function sheetUsage() {
    const s = S.rxSet;
    openModal("默认用法设置", `<div class="between sheet-line"><span>患者可更改煎药方式</span><button class="switch${s.decoctAllow ? " on" : ""}" data-act="toggle-decoct">${s.decoctAllow ? "允许" : "不允许"}</button></div><p class="sub">成人默认代煎液规格</p><div class="choice">${[80, 100, 150, 200].map((n) => `<button class="btn btn-ghost${Number(s.decoctMl) === n ? " on" : ""}" data-act="set-ml" data-n="${n}">${n}ml/包</button>`).join("")}</div>`);
  }
  function overlay() {
    const t = S.toast ? `<div class="app-toast">${esc(S.toast)}</div>` : "";
    if (!S.modal) return t;
    const center = S.modal.kind === "center";
    return `${t}<div class="modal-mask${center ? " center" : ""}" data-act="mask"><div class="${center ? "dialog" : "sheet"}" data-stop><header><span>${esc(S.modal.title)}</span><button class="x" data-act="close">×</button></header><div class="body">${S.modal.body}</div>${S.modal.footer ? `<footer>${S.modal.footer}</footer>` : ""}</div></div>`;
  }
  function tabSvg(kind) {
    const open = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">';
    const paths = {
      studio: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5.2v-6.2H10.2V21H5a1 1 0 0 1-1-1z"/>',
      consult: '<path d="M5 6.5h14a1.5 1.5 0 0 1 1.5 1.5v7.2a1.5 1.5 0 0 1-1.5 1.5H10l-3.4 2.8v-2.8H5A1.5 1.5 0 0 1 3.5 15.2V8A1.5 1.5 0 0 1 5 6.5z"/>',
      classic: '<path d="M12 5.5v13"/><path d="M12 6.4C10.6 5 8.4 4.4 5.5 4.4v11.6c2.9 0 5.1.6 6.5 2"/><path d="M12 6.4c1.4-1.4 3.6-2 6.5-2v11.6c-2.9 0-5.1.6-6.5 2"/>',
      mine: '<circle cx="12" cy="8" r="3"/><path d="M5.5 19.2c.8-2.8 3.1-4.2 6.5-4.2s5.7 1.4 6.5 4.2"/>'
    };
    return open + (paths[kind] || "") + "</svg>";
  }
  function tabbar(on) {
    const items = [["studio", "工作室"], ["consult", "咨询"], ["classic", "经典"], ["mine", "我的"]];
    return `<nav class="tabbar">${items.map(([id, name]) => `<a class="${on === id ? "on" : ""}" href="#/${id}">${id === "consult" && waitCount() ? `<em class="badge">${waitCount()}</em>` : ""}<i>${tabSvg(id)}</i>${name}</a>`).join("")}</nav>`;
  }
  function frame(opts) {
    const head = opts.tab
      ? `<div class="statusbar"><span>9:41</span><b style="color:var(--ink);font-size:16px">${esc(opts.title || "")}</b><span>5G</span></div>`
      : `<div class="navbar"><a class="back" href="#${opts.back || "/studio"}">‹</a><b>${esc(opts.title || "")}</b><span class="side">${opts.side || ""}</span></div>`;
    return `<div class="stage"><div class="phone">${head}<div class="screen${opts.fill ? " fill" : ""}">${opts.body}</div>${opts.foot || ""}${opts.tab ? tabbar(opts.tab) : ""}${overlay()}</div></div>`;
  }

  function loginView() {
    const L = S.login;
    return `<div class="stage"><div class="phone"><div class="statusbar"><span>9:41</span><span>仲圣医生端</span><span>5G</span></div><div class="screen"><div class="login-hero"><div class="mark">仲</div><div class="h1">仲圣中医</div><p>幸遥 · 桐君堂 · 执业医师</p></div><div class="card login-card"><div class="field"><input class="control" data-bind="login.phone" placeholder="手机号" value="${esc(L.phone)}"/></div><div class="field"><input class="control" data-bind="login.code" placeholder="验证码，原型可留空" value="${esc(L.code)}"/><button class="btn btn-primary" data-act="send-code">${L.sent ? "已发送" : "获取"}</button></div><label class="agree"><input type="checkbox" data-bind="login.agree" ${L.agree ? "checked" : ""}/>已阅读并同意《用户协议》《隐私政策》</label><button class="btn btn-primary btn-block" data-act="login-ok" ${L.agree ? "" : "disabled"}>进入仲圣中医</button><p class="note">原型不发送短信。勾选协议后即可进入。</p><p class="note"><a href="web.html">打开网页端</a></p></div></div>${overlay()}</div></div>`;
  }

  function viewStudio() {
    const total = D.ranges["月"];
    const week = D.ranges["周"];
    const last = { patients: 2, consult: 4, solution: 1 };
    const line = S.range === "上周" ? last : { patients: week.patients, consult: week.consult, solution: week.solution };
    const shortcuts = [
      ["patient", "添加患者", "/patient/add"], ["form", "问诊单", "/form"], ["rx", "开方", "/rx"], ["follow", "发起随访", "/follow"],
      ["notice", "编辑公告", "/article"], ["clinic", "门诊预约", "/clinic"], ["article", "患教文章", "/article"], ["set", "工作室设置", "/studio-set"],
      ["face", "面对面开方", "/rx/face"], ["coupon", "问诊优惠券", "/coupon"], ["case", "医案", "/case"], ["ai", "AI助手", "/clone"]
    ];
    const grid = shortcuts.map(([key, name, href], i) => `<a href="#${href}"><span class="tile t${i % 6}">${D.glyph(key)}</span><em>${name}</em></a>`).join("");
    const today = S.patients.filter((p) => p.status !== "已结束").slice(0, 3).map((p) => `<a class="cell" href="#/chat/${p.id}"><span class="pav">${esc(p.name.slice(0, 1))}</span><div style="flex:1"><b>${esc(p.name)}</b> ${tag(p.status)}<div class="sub">${esc(p.type)} · ${esc(p.complaint)}</div></div><span class="sub">${esc(p.left || "")}</span></a>`).join("");
    const body = `<div class="studio-head"><div class="row"><span class="avatar">${esc(D.doctor.name.slice(0, 1))}</span><div><b>${esc(D.doctor.name)}的工作室</b><div class="pills"><span>${esc(D.doctor.level)}</span><span class="${D.doctor.cert === "已通过" ? "ok" : ""}">${D.doctor.cert === "已通过" ? "已认证" : "未认证"}</span></div></div></div><div class="head-tools"><button class="switch${S.cloneOn ? " on" : ""}" data-act="clone-toggle">${S.cloneOn ? "分身开" : "分身关"}</button><a class="qrbtn" href="#/qrcode" aria-label="工作室码"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h2v2h-2zM18 14h1v3h-3v-1M14 18h2v1"/></svg></a></div></div><div class="card stats-card"><div class="stats"><div><b>${total.patients}</b><span>患者</span></div><div><b>${total.solution}</b><span>处方</span></div><div><b>${total.follow}</b><span>随访</span></div><div><b>${total.thanks}</b><span>感谢</span></div></div><div class="ratio"><div class="seg">${["本周", "上周"].map((k) => `<button class="${S.range === k ? "on" : ""}" data-act="range" data-k="${k}">${k}</button>`).join("")}</div><span>患者 <b>${line.patients}</b></span><span>咨询 <b>${line.consult}</b></span><span>开方 <b>${line.solution}</b></span></div></div><div class="duo"><a class="duo-card a" href="#/consult"><span>进行中</span><b>今日问诊</b><small>查看患者回复</small></a><a class="duo-card b" href="#/rx"><span>待处理</span><b>去开方</b><small>药房、药材、诊金</small></a></div>${S.certOn && D.doctor.cert !== "已通过" ? `<div class="alert"><div style="flex:1"><b>身份和证照资料${D.doctor.cert === "审核中" ? "审核中" : "未提交"}</b><div class="sub">为了能顺利开通线上工作室，请完成认证和证照上传。</div></div><a class="btn btn-primary" href="#/certs">立即处理</a><button class="x" data-act="dismiss-cert">×</button></div>` : ""}<div class="sec"><b>常用功能</b></div><div class="card"><div class="grid4">${grid}</div></div><div class="sec"><b>今日问诊</b><a href="#/consult">全部</a></div><div class="card">${today}</div><div class="sec"><b>通知</b><a href="#/notify">全部</a></div><div class="card">${S.notices.slice(0, 2).map((item) => `<a class="cell" href="#/notify"><div style="flex:1"><b>${esc(item.title)}</b><div class="sub">${esc(item.body)}</div></div><span class="sub">${esc(item.time)}</span></a>`).join("")}</div><div class="pair"><a class="pair-card warm" href="#/campaign"><b>膏方节</b><span>把合适的膏方分享给正在调理的患者</span></a><a class="pair-card cool" href="#/protocol/m1"><b>立冬膏方</b><span>扶正固本，补气养血</span></a></div>`;
    return frame({ title: "工作室", tab: "studio", body });
  }

  function consultList() {
    return S.patients.filter((p) => {
      if (S.consultTab === "ing" && p.status !== "问诊中") return false;
      if (S.consultTab === "wait" && p.status !== "待接诊") return false;
      if (S.consultTab === "end" && p.status !== "已结束") return false;
      if (S.consultChip === "phone" && p.type !== "电话问诊") return false;
      if (S.consultChip === "video" && p.flag !== "video" && p.type !== "视频问诊") return false;
      if (S.consultChip === "rx" && p.flag !== "rx") return false;
      if (S.consultRead === "unread" && !p.unread) return false;
      if (S.consultRead === "marked" && !p.marked) return false;
      return true;
    });
  }
  function viewConsult() {
    const list = consultList();
    const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const quick = [
      ["wait", "待接诊", icon('<circle cx="12" cy="8" r="3"/><path d="M6 19c.7-2.6 2.8-4 6-4s5.3 1.4 6 4"/>')],
      ["phone", "待通话", icon('<path d="M7 4.5h3l1.2 3-1.8 1.1a12 12 0 0 0 5 5l1.1-1.8 3 1.2v3A1.5 1.5 0 0 1 17 17.5 13 13 0 0 1 6.5 7 1.5 1.5 0 0 1 8 5.5"/>')],
      ["video", "待视频", icon('<rect x="3.5" y="6.5" width="12" height="11" rx="2"/><path d="M15.5 10.5 20.5 8v8l-5-2.5z"/>')],
      ["rx", "待开方", icon('<rect x="6" y="3.5" width="12" height="17" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>')]
    ];
    const quickOn = (k) => (k === "wait" ? S.consultTab === "wait" : S.consultChip === k);
    const body = `<div class="card consult-card"><div class="qgrid">${quick.map(([k, n, g], i) => `<button class="${quickOn(k) ? "on" : ""}" data-act="cquick" data-k="${k}"><span class="tile t${i}">${g}</span>${n}</button>`).join("")}</div><div class="utabs">${[["ing", "问诊中"], ["wait", "待接诊"], ["end", "已结束"]].map(([k, n]) => `<button class="${S.consultTab === k ? "on" : ""}" data-act="ctab" data-k="${k}">${n}${k === "wait" && S.patients.filter((p) => p.status === "待接诊").length ? " " + S.patients.filter((p) => p.status === "待接诊").length : ""}</button>`).join("")}</div><div class="utabs subline">${[["all", "全部"], ["unread", "未读"], ["marked", "已标记"]].map(([k, n]) => `<button class="${S.consultRead === k ? "on" : ""}" data-act="cread" data-k="${k}">${n}</button>`).join("")}</div>${list.length ? list.map((p) => `<button class="consult-row" data-act="cpick" data-id="${p.id}"><span class="pav">${esc(p.name.slice(0, 1))}</span><div class="grow"><div class="between"><b>${esc(p.name)}</b><span class="sub">${esc(p.left || "")}</span></div><div class="sub">${esc(p.gender)} ${p.age}岁 · ${esc(p.complaint)}</div><div class="row" style="margin-top:6px">${tag(p.status)} ${p.flag === "rx" ? '<span class="tag brand">待开方</span>' : ""} ${p.unread ? '<span class="tag danger">未读</span>' : ""}</div></div>${p.status === "待接诊" ? `<span class="btn btn-primary" data-act="accept" data-id="${p.id}">接诊</span>` : ""}</button>`).join("") : `<div class="empty">暂无新咨询</div>`}</div>`;
    return frame({ title: "咨询", tab: "consult", body });
  }
  function viewChat(id) {
    const p = patient(id);
    S.consultId = p.id;
    const msgs = S.msgs[p.id] || [];
    const body = `<div class="stream">${msgs.map((m) => `<div class="bubble${m.me ? " me" : ""}">${esc(m.text)}<span class="time">${esc(m.time)}</span></div>`).join("") || `<div class="empty">还没有消息</div>`}</div>`;
    const foot = `<div class="composer"><div class="tools">${[["问诊单", "inquiry"], ["中药", "tcm"], ["西药", "west"], ["检查", "exam"], ["方案", "plan"], ["商品", "goods"], ["常用语", "phrase"], ["随访", "follow"], ["电话", "phone"], ["视频", "video"]].map(([n, k]) => `<button class="chip" data-act="ctool" data-k="${k}">${n}</button>`).join("")}</div><div class="between"><textarea data-bind="draft" placeholder="输入消息">${esc(S.draft)}</textarea><button class="btn btn-primary" data-act="send-msg">发送</button></div></div>`;
    const side = p.status === "待接诊" ? `<button class="btn btn-text" data-act="accept" data-id="${p.id}">接诊</button>` : `<button class="btn btn-text" data-act="end-consult">结束</button>`;
    return frame({ title: p.name, back: "/consult", side, body, foot, fill: true });
  }

  function viewRxHub() {
    const items = [
      ["面对面开方", "先选线下患者", "/rx/face"], ["线上开方", "药房、药材、诊金", "/rx/online"],
      ["拍方", "上传照片给药房划价", "/rx/photo"], ["明医好方", "膏方成方", "/protocol"],
      ["常用方", "调用或保存", "/rx/common"], ["开方设置", "默认诊金和可见范围", "/rx/settings"],
      ["AI辅助", "先整理辨证要点", "/clone"], ["选患者", "从患者列表开方", "/patient"]
    ];
    return frame({ title: "开方", back: "/studio", body: `<div class="card">${items.map(([n, d, h]) => `<a class="cell" href="#${h}"><span class="ico">${n.slice(0, 1)}</span><div style="flex:1"><b>${n}</b><div class="sub">${d}</div></div></a>`).join("")}</div><div class="card"><b>待开方</b>${S.patients.filter((p) => p.flag === "rx").map((p) => `<button class="cell" data-act="rx-for" data-id="${p.id}"><div style="flex:1"><b>${esc(p.name)}</b><div class="sub">${esc(p.complaint)}</div></div><span class="sub">去开方</span></button>`).join("") || `<div class="empty">当前没有待开方患者</div>`}</div>` });
  }
  function viewRxOnline() {
    const p = patient();
    const ph = pharmacy();
    const sug = (S.rx.herbQ || "").trim();
    const hits = sug ? D.catalog.filter((c) => c.name.includes(sug)).slice(0, 5) : [];
    const cost = herbCost();
    const body = `<div class="card"><div class="between"><b>${esc(p.name)}</b><a href="#/patient">更换</a></div><p class="sub">${esc(p.gender)} · ${p.age}岁 · ${esc(p.phone)}</p><input class="control" data-bind="rx.disease" value="${esc(S.rx.disease)}" style="margin:8px 0"/><input class="control" data-bind="rx.syndrome" value="${esc(S.rx.syndrome)}"/></div><div class="card"><div class="sub">剂型和药房</div><select class="control" data-bind="rx.form" data-render="1" style="margin:8px 0">${D.forms.map((f) => `<option ${S.rx.form === f ? "selected" : ""}>${f}</option>`).join("")}</select><select class="control" data-bind="rx.pharmacy" data-render="1">${D.pharmacies.map((x) => `<option value="${x.id}" ${S.rx.pharmacy === x.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select><p class="sub">${esc(ph.ship)} · ${ph.decoct ? "可代煎" : "不代煎"}</p></div><div class="card"><div class="between"><b>Rp ${S.rx.herbs.length} 味</b><a href="#/rx/common">常用方</a></div>${S.rx.herbs.map((h, i) => `<div class="herb"><b>${esc(h.name)}</b><span class="stepper"><button data-act="dose" data-i="${i}" data-d="-1">−</button>${h.dose}g<button data-act="dose" data-i="${i}" data-d="1">+</button></span><button class="btn btn-text" data-act="del-herb" data-i="${i}">删</button></div>`).join("")}<div class="field"><input class="control" data-bind="rx.herbQ" data-render="1" placeholder="输入药材" value="${esc(S.rx.herbQ)}"/></div><div class="row">${hits.map((c) => `<button class="btn btn-ghost" data-act="pick-herb" data-name="${esc(c.name)}">${esc(c.name)}</button>`).join("")}</div></div><div class="card"><div class="row"><button class="btn btn-ghost${S.rx.usage === "内服" ? " on" : ""}" data-act="usage" data-v="内服">内服</button><button class="btn btn-ghost${S.rx.usage === "外用" ? " on" : ""}" data-act="usage" data-v="外用">外用</button><button class="btn btn-ghost${S.rx.decoct === "代煎" ? " on" : ""}" data-act="decoct" data-v="代煎">代煎</button><button class="btn btn-ghost${S.rx.decoct === "自煎" ? " on" : ""}" data-act="decoct" data-v="自煎">自煎</button></div><div class="kv"><span>每日帖 / 分次 / 天数</span><b>${S.rx.perDay} / ${S.rx.times} / ${S.rx.days}</b></div><button class="cell" data-act="open-fee"><span>诊金</span><b>${S.rx.fee ? "¥" + S.rx.fee : "免费"}</b></button><button class="cell" data-act="open-visible"><span>患者在线查看</span><b>${esc(S.rx.visible)}</b></button><button class="cell" data-act="open-follow"><span>复诊及随访</span><b>${esc(S.rx.revisit)}</b></button><button class="cell" data-act="open-price"><span>其他设置</span><b>${esc(S.rxSet.priceTier)}</b></button><button class="cell" data-act="open-service"><span>诊后服务</span><b>¥${S.rxSet.serviceFee}</b></button><button class="cell" data-act="open-ship"><span>配送安排</span><b>查看</b></button><label class="sub">医嘱</label><textarea class="control" data-bind="rx.note">${esc(S.rx.note)}</textarea><div class="kv"><span>药材费用</span><b>¥${cost.toFixed(0)}</b></div><p class="note">桃仁超过 10g、细辛超过 3g、附片超过 15g，需要签字后才能发出。</p></div>`;
    return frame({ title: "线上开方", back: "/rx", side: `<button class="btn btn-text" data-act="clear-herbs">清空</button>`, body, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="send-rx">确认并发送给患者</button></div>` });
  }
  function viewPhoto() {
    const body = `<div class="card"><b>拍方三步</b><p class="sub">1. 上传处方照片。2. 药房划价后用消息提醒。3. 确认后再发给患者。</p><div class="shot">${S.photo.ready ? "<b>已选择处方照片</b>" : "<b>点击拍方</b><p class=\"sub\">需包含姓名、性别、年龄、辨病辨证、药方和用法。</p>"}<button class="btn btn-primary" data-act="photo-upload">${S.photo.ready ? "重新选择" : "选择照片"}</button></div><p class="sub">患者 ${esc(patient().name)} · 药房 ${esc(pharmacy().name)}</p><textarea class="control" data-bind="photo.remark" placeholder="备注">${esc(S.photo.remark)}</textarea><button class="cell" data-act="open-fee"><span>诊金</span><b>${S.rx.fee ? "¥" + S.rx.fee : "免费"}</b></button><button class="cell" data-act="open-visible"><span>患者在线查看</span><b>${esc(S.rx.visible)}</b></button><button class="cell" data-act="open-other"><span>其他设置</span><b>${esc(S.rxSet.priceMode)}</b></button><button class="cell" data-act="open-ship"><span>配送安排</span><b>查看</b></button><p class="note">生成时间每日 10:00–21:00。一次照片只支持一个处方类型。</p></div>`;
    return frame({ title: "拍方", back: "/rx", body, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="photo-send">发送给药房划价</button></div>` });
  }
  function viewFace() {
    return frame({ title: "面对面开方", back: "/rx", body: `<div class="card"><p class="sub">选择已有患者，或用手机号录入。</p>${S.patients.map((p) => `<button class="cell" data-act="rx-for" data-id="${p.id}"><span class="pav">${esc(p.name.slice(0, 1))}</span><div style="flex:1"><b>${esc(p.name)}</b><div class="sub">${esc(p.phone)}</div></div></button>`).join("")}<a class="btn btn-ghost btn-block" href="#/patient/add">手机号录入</a></div>` });
  }
  function viewProtocols(id) {
    if (!id) return frame({ title: "明医好方", back: "/studio", body: `<div class="card">${D.protocols.map((m) => `<a class="cell" href="#/protocol/${m.id}"><div style="flex:1"><b>${esc(m.name)}</b><div class="sub">${esc(m.fit)}</div></div></a>`).join("")}</div>` });
    const m = D.protocols.find((x) => x.id === id);
    if (!m) return frame({ title: "明医好方", back: "/protocol", body: `<div class="empty">没有这张方</div>` });
    return frame({ title: m.name, back: "/protocol", body: `<div class="card"><span class="tag brand">${esc(m.group)}</span><p>${esc(m.fit)}</p><div class="kv"><span>组方思路</span><b>${esc(m.idea)}</b></div><p class="note">购药前不展示克数。直接开方后剂量仍由你确认。</p><div class="row"><button class="btn btn-primary" data-act="use-protocol" data-id="${m.id}">直接开方</button><button class="btn btn-ghost" data-act="poster" data-id="${m.id}">生成海报</button></div></div>` });
  }
  function viewCommon() {
    return frame({ title: "常用方", back: "/rx", side: `<button class="btn btn-text" data-act="leave-common">完成</button>`, body: `<div class="card"><button class="btn btn-primary btn-block" data-act="save-common">把当前处方存为常用方</button>${S.commons.map((c) => `<div class="cell"><div style="flex:1"><b>${esc(c.name)}</b><div class="sub">${c.herbs.map((h) => h[0] + h[1] + "g").join(" ")}</div></div><button class="btn btn-ghost" data-act="use-common" data-id="${c.id}">调用</button></div>`).join("")}</div>` });
  }
  function viewRxSettings() {
    const s = S.rxSet;
    const rows = [
      ["饮片默认用法", s.usageReady ? s.decoctMl + "ml/包" : "未设置", "set-usage"],
      ["默认药房", (D.pharmacies.find((x) => x.id === s.pharmacy) || D.pharmacies[0]).name, "set-pharmacy"],
      ["默认诊金", s.fee ? "¥" + s.fee : "免费", "set-fee-default"],
      ["随访时间", s.revisit, "open-follow"],
      ["患者查看", s.visible, "open-visible"],
      ["默认药价", s.priceTier, "open-price"],
      ["颗粒剂量", s.granule, "open-granule"]
    ];
    return frame({ title: "开方设置", back: "/rx", body: `<div class="card">${rows.map(([k, v, act]) => `<button class="cell" data-act="${act}"><span>${k}</span><b>${esc(v)}</b></button>`).join("")}<div class="kv"><span>锁定患者购药药房</span><button class="btn btn-ghost${s.lockPharmacy ? " on" : ""}" data-act="lock-pharmacy">${s.lockPharmacy ? "开" : "关"}</button></div></div>` });
  }

  function viewPatients() {
    if (!S.notifySeen) {
      S.notifySeen = true;
      setTimeout(() => {
        if (!S.modal) openModal("请开启消息通知", `<p>第一时间收到患者发给你的消息。</p><div class="between sheet-line"><span>允许通知</span><span class="switch on">允许</span></div>`, `<button class="btn btn-primary btn-block" data-act="allow-notify">立即开启</button>`, "center");
      }, 40);
    }
    const q = S.patientQ.trim();
    const list = S.patients.filter((p) => !q || (p.name + p.phone).includes(q));
    return frame({ title: "全部患者", back: "/studio", side: `<a href="#/patient/tags">签</a>`, body: `<input class="control" data-bind="patientQ" data-render="1" placeholder="搜索患者" value="${esc(S.patientQ)}"/><div class="card"><a class="cell" href="#/patient/add"><b>手机号录入患者</b></a><a class="cell" href="#/patient/tags"><b>患者标签 / 分组</b></a></div><div class="card">${list.map((p) => `<a class="cell" href="#/patient/${p.id}"><span class="pav">${esc(p.name.slice(0, 1))}</span><div style="flex:1"><b>${esc(p.name)}</b> <span class="sub">${esc(p.gender)} ${p.age}岁</span><div class="sub">${esc(p.phone)} · ${esc(p.source)}</div></div></a>`).join("")}</div>` });
  }
  function viewPatient(id) {
    const p = S.patients.find((x) => x.id === id);
    if (!p) return frame({ title: "患者", back: "/patient", body: `<div class="empty">没有这位患者</div>` });
    const rxs = S.prescriptions.filter((x) => x.patient === p.name);
    return frame({ title: p.name, back: "/patient", body: `<div class="card"><b>${esc(p.name)}</b><p class="sub">${esc(p.gender)} · ${p.age}岁 · ${esc(p.phone)}</p>${kv([["辨病", esc(p.disease)], ["辨证", esc(p.syndrome)], ["主诉", esc(p.complaint)], ["渠道", esc(p.channel)], ["来源", esc(p.source)]])}<div class="row">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div><div class="row" style="margin-top:10px"><button class="btn btn-primary" data-act="rx-for" data-id="${p.id}">开方</button><a class="btn btn-ghost" href="#/chat/${p.id}">发消息</a></div></div><div class="card"><b>处方与病历</b>${rxs.map((x) => `<div class="cell"><div><b>${esc(x.disease)}</b><div class="sub">${esc(x.herbs)}</div></div>${tag(x.status)}</div>`).join("") || `<p class="sub">还没有处方</p>`}</div>` });
  }
  function viewPatientAdd() {
    return frame({ title: "录入患者", back: "/patient", body: `<div class="card"><input class="control" id="np-name" placeholder="姓名" style="margin-bottom:8px"/><input class="control" id="np-phone" placeholder="手机号" style="margin-bottom:8px"/><select class="control" id="np-gender" style="margin-bottom:8px"><option>女</option><option>男</option></select><input class="control" id="np-age" value="30" style="margin-bottom:12px"/><button class="btn btn-primary btn-block" data-act="add-patient">保存并开方</button></div>` });
  }
  function viewTags() {
    return frame({ title: "标签", back: "/patient", body: `<div class="card"><div class="between"><b>标签</b><button class="btn btn-text" data-act="ask-tag">新建</button></div><div class="row">${S.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>${S.patients.map((p) => `<div class="cell"><b style="width:72px">${esc(p.name)}</b><div class="row">${S.tags.slice(0, 4).map((t) => `<button class="chip${p.tags.includes(t) ? " on" : ""}" data-act="toggle-tag" data-id="${p.id}" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div></div>`).join("")}</div><div class="card"><div class="between"><b>分组</b><button class="btn btn-text" data-act="ask-group">添加</button></div>${S.groups.map((g) => `<div class="kv"><span>${esc(g)}</span></div>`).join("")}</div>` });
  }
  function viewFollow() {
    const days = ["日", "一", "二", "三", "四", "五", "六"];
    return frame({ title: "随访", back: "/studio", body: `<div class="card"><b>2026年12月</b><div class="cal" style="margin-top:8px">${days.map((d) => `<span class="sub">${d}</span>`).join("")}${Array.from({ length: 31 }, (_, i) => i + 1).map((d) => `<button class="${S.followDay === d ? "on" : ""} ${S.follows.some((f) => f.day === d) ? "mark" : ""}" data-act="follow-day" data-d="${d}">${d === 7 ? "今" : d}</button>`).join("")}</div></div><div class="card"><b>${S.followDay} 日</b>${S.follows.filter((f) => f.day === S.followDay).map((f) => `<div class="cell"><div style="flex:1"><b>${esc(f.patient)}</b><div class="sub">${esc(f.text)}</div></div><button class="btn btn-text" data-act="follow-done" data-day="${f.day}" data-text="${esc(f.text)}">${f.done ? "已完成" : "完成"}</button></div>`).join("") || `<p class="sub">这一天还没有随访。</p>`}<input class="control" id="follow-text" placeholder="随访说明" style="margin:8px 0"/><button class="btn btn-primary btn-block" data-act="follow-add">加到这一天</button><p class="note">患者填写部分在患者端完成。</p></div>` });
  }
  function viewForms() {
    return frame({ title: "问诊单", back: "/studio", body: `<div class="card">${D.formsTpl.map((f) => `<div class="cell"><div style="flex:1"><b>${esc(f.name)}</b><div class="sub">${f.questions.join(" · ")}</div></div><button class="btn btn-primary" data-act="send-form" data-id="${f.id}">发送</button></div>`).join("")}</div>` });
  }
  function viewClinic() {
    return frame({ title: "门诊预约", back: "/studio", body: `<div class="card">${S.appointments.map((a) => `<a class="cell" href="#/clinic/${a.id}"><div style="flex:1"><b>${esc(a.who)}</b><div class="sub">${esc(a.when)} · ${esc(a.complaint)}</div></div>${tag(a.status)}</a>`).join("")}</div>` });
  }
  function viewClinicDetail(id) {
    const a = S.appointments.find((x) => x.id === id);
    if (!a) return frame({ title: "预约", back: "/clinic", body: `<div class="empty">预约不存在</div>` });
    return frame({ title: "预约详情", back: "/clinic", body: `<div class="card">${kv([["机构", esc(a.org)], ["时间", esc(a.when)], ["患者", esc(a.who)], ["主诉", esc(a.complaint)], ["费用", esc(a.fee)], ["状态", tag(a.status)]])}<div class="row" style="margin-top:12px">${a.status === "已约" ? `<button class="btn btn-danger" data-act="cancel-apt" data-id="${a.id}">取消</button><button class="btn btn-ghost" data-act="noshow" data-id="${a.id}">未就诊</button>` : ""}<button class="btn btn-primary" data-act="rx-by-name" data-name="${esc(a.who)}">开方</button></div></div>` });
  }
  function viewArticles() {
    return frame({ title: "患教文章", back: "/mine", body: `<div class="card"><button class="btn btn-ghost" data-act="article-new">写一篇</button>${S.articles.map((a) => `<div class="cell"><div style="flex:1"><b>${esc(a.title)}</b><div class="sub">${esc(a.body)}</div></div><button class="btn btn-text" data-act="article-toggle" data-id="${a.id}">${a.status === "已发布" ? "下架" : "发布"}</button></div>`).join("")}</div>` });
  }
  function viewStudioSet() {
    const s = S.studioSet;
    return frame({ title: "工作室设置", back: "/mine", body: `<div class="card"><a class="cell" href="#/inquiry-set"><b>问诊设置</b><span>费用和时长</span></a><a class="cell" href="#/rx/settings"><b>开方设置</b><span>诊金、药房</span></a>${[["freeConsult", "免费咨询"], ["autoReply", "关注后自动回复"], ["gift", "接受实物锦旗"], ["giftFee", "电子锦旗可附费用"], ["advance", "预支绩效"]].map(([k, n]) => `<div class="kv"><span>${n}</span><button class="btn btn-ghost${s[k] ? " on" : ""}" data-act="studio-toggle" data-k="${k}">${s[k] ? "开" : "关"}</button></div>`).join("")}<div class="kv"><span>免打扰</span><b>${esc(s.quiet)}</b></div></div>` });
  }
  function viewInquirySet() {
    const s = S.inquirySet;
    return frame({ title: "问诊设置", back: "/studio-set", body: `<div class="card"><div class="kv"><span>图文问诊</span><b>¥${s.textFee} · ${esc(s.textCap)}</b></div><button class="btn btn-ghost" data-act="text-fee">切换图文费用</button><div class="kv"><span>视频问诊</span><b>¥${s.videoFee}</b></div><button class="btn btn-ghost" data-act="video-fee">切换视频费用</button>${kv([["复诊优惠", esc(s.revisitOff)], ["新患者", esc(s.newOff)], ["单次时长", s.minutes + " 分钟"]])}<button class="btn btn-ghost" data-act="minutes">调整时长</button></div>` });
  }
  function viewText(title, key, back) {
    const val = key === "skill" ? S.skill : S.intro;
    return frame({ title, back, side: `<button class="btn btn-text" data-act="save-text" data-k="${key}">保存</button>`, body: `<div class="card"><textarea class="control" id="long-text" style="min-height:180px">${esc(val)}</textarea><div class="between"><button class="btn btn-text" data-act="clear-text">清空</button><span class="sub">${val.length}/1000</span></div></div>` });
  }
  function viewCerts() {
    return frame({ title: "证照资料", back: "/mine", body: `<div class="card"><p class="sub">线上执业需要提交证照。当前：${esc(D.doctor.cert)}</p>${kv([["姓名", esc(D.doctor.name)], ["性别", esc(D.doctor.gender)], ["地区", esc(D.doctor.region)], ["机构", esc(D.doctor.org)]])}<button class="btn btn-primary btn-block" data-act="submit-cert" ${D.doctor.cert === "已通过" ? "disabled" : ""}>${D.doctor.cert === "未提交" ? "提交审核" : D.doctor.cert}</button></div>` });
  }
  function viewMine() {
    const groups = [
      ["执业资料", [["擅长", "/profile/skill"], ["简介", "/profile/intro"], ["证照资料", "/certs"], ["工作室设置", "/studio-set"], ["问诊设置", "/inquiry-set"]]],
      ["业务", [["我的绩效", "/income"], ["订单", "/order"], ["钱包账单", "/wallet"], ["药师审方", "/pharmacist"], ["报告解读", "/report"], ["诊疗方案", "/plan"], ["检查检验", "/exam"], ["服务设置", "/server"], ["数字分身", "/clone"]]],
      ["内容", [["问诊优惠券", "/coupon"], ["个人医案", "/case"], ["患教文章", "/article"], ["通知", "/notify"], ["经典", "/classic"]]]
    ];
    const n = D.ranges["月"];
    return frame({ title: "我的", tab: "mine", body: `<div class="profile"><div class="studio-head"><div class="row"><span class="avatar">${esc(D.doctor.name.slice(0, 1))}</span><div><b>${esc(D.doctor.name)}</b><div class="sub">${esc(D.doctor.title)} · ${esc(D.doctor.org)}</div></div></div>${tag(D.doctor.cert)}</div><div class="stats"><div><b>${n.patients}</b><span>患者</span></div><div><b>${n.solution}</b><span>处方</span></div><div><b>¥${n.income}</b><span>收入</span></div></div></div>${groups.map(([title, items]) => `<div class="sec"><b>${title}</b></div><div class="card menu">${items.map(([name, href]) => `<a href="#${href}">${name}<span>›</span></a>`).join("")}</div>`).join("")}<div class="card menu"><a href="web.html">网页端<span>›</span></a><button data-act="logout">退出登录<span>›</span></button></div>` });
  }
  function viewCoupon() {
    return frame({ title: "优惠券", back: "/mine", body: `<div class="card"><button class="btn btn-ghost" data-act="coupon-new">新建</button>${S.coupons.map((c) => `<div class="cell"><div style="flex:1"><b>${esc(c.name)}</b><div class="sub">${esc(c.off)} · 剩 ${c.stock}</div></div><button class="btn btn-primary" data-act="coupon-send" data-id="${c.id}">发给患者</button></div>`).join("")}</div>` });
  }
  function viewCases() {
    return frame({ title: "医案", back: "/mine", body: `<div class="card">${S.cases.map((c) => `<a class="cell" href="#/case/${c.id}"><div><b>${esc(c.name)}</b><div class="sub">${esc(c.patient)} · ${esc(c.symptom)}</div></div></a>`).join("")}</div><div class="card"><b>新建</b><input class="control" data-bind="caseDraft.name" placeholder="医案名" value="${esc(S.caseDraft.name)}" style="margin:8px 0"/><textarea class="control" data-bind="caseDraft.symptom" placeholder="症状">${esc(S.caseDraft.symptom)}</textarea><button class="btn btn-primary btn-block" data-act="save-case">保存</button></div>` });
  }
  function viewCase(id) {
    const c = S.cases.find((x) => x.id === id);
    if (!c) return frame({ title: "医案", back: "/case", body: `<div class="empty">没有这篇医案</div>` });
    return frame({ title: c.name, back: "/case", body: `<div class="card">${kv([["患者", esc(c.patient)], ["症状", esc(c.symptom)], ["处方", esc(c.rx)], ["小结", esc(c.summary)]])}</div>` });
  }
  function viewNotify() {
    return frame({ title: "通知", back: "/studio", side: `<button class="btn btn-text" data-act="read-all">已读</button>`, body: `<div class="card">${S.notices.map((n) => `<div class="cell"><div style="flex:1"><b>${esc(n.title)}</b> ${n.read ? "" : '<span class="tag danger">未读</span>'}<div class="sub">${esc(n.body)}</div></div></div>`).join("")}</div>` });
  }
  function viewClassic() {
    const list = D.classic.filter((c) => (S.classicType === "全部" || c.type === S.classicType) && (!S.classicQ || c.name.includes(S.classicQ)));
    return frame({ title: "经典", tab: "classic", body: `<div class="between"><input class="control" style="width:58%" data-bind="classicQ" data-render="1" placeholder="搜索" value="${esc(S.classicQ)}"/><a class="btn btn-ghost" href="#/wuyun">五运六气</a></div><div class="chips" style="margin-top:8px">${["全部", "药材", "方剂", "腧穴"].map((t) => `<button class="chip${S.classicType === t ? " on" : ""}" data-act="ctype" data-k="${t}">${t}</button>`).join("")}</div><div class="card">${list.map((c) => `<a class="cell" href="#/classic/${c.id}"><div><b>${esc(c.name)}</b><div class="sub">${esc(c.type)} · ${esc(c.brief)}</div></div></a>`).join("") || `<div class="empty">没有内容</div>`}</div>` });
  }
  function viewClassicDetail(id) {
    const c = D.classic.find((x) => x.id === id);
    if (!c) return frame({ title: "经典", back: "/classic", body: `<div class="empty">未找到</div>` });
    return frame({ title: c.name, back: "/classic", body: `<div class="card"><span class="tag">${esc(c.type)}</span><p>${esc(c.brief)}</p><p class="note">原型只保留条目说明。</p>${c.type === "方剂" ? `<button class="btn btn-primary" data-act="classic-rx" data-name="${esc(c.name)}">写入处方医嘱</button>` : ""}</div>` });
  }
  function viewWuyun() {
    return frame({ title: "五运六气", back: "/classic", body: `<div class="card"><p class="sub">2026年12月7日 · 丙午年 · 示意，不作为临床依据</p><div class="wheel"></div>${kv([["司天", "少阴君火"], ["在泉", "阳明燥金"], ["岁运", "示意"]])}</div>` });
  }
  function viewOrders() {
    const rows = S.orders.filter((o) => S.orderTab === "全部" || (S.orderTab === "问诊" ? o.kind.includes("问诊") : !o.kind.includes("问诊")));
    return frame({ title: "订单", back: "/mine", body: `<div class="chips">${["问诊", "处方", "全部"].map((t) => `<button class="chip${S.orderTab === t ? " on" : ""}" data-act="otab" data-k="${t}">${t}</button>`).join("")}</div><div class="card">${rows.map((o) => `<div class="cell"><div style="flex:1"><b>${esc(o.patient)} · ${esc(o.kind)}</b><div class="sub">${esc(o.no)} · ${esc(o.time)}</div></div><div>${tag(o.status)}<div class="sub">¥${o.amount}</div></div></div>`).join("") || `<div class="empty">没有订单</div>`}</div>` });
  }
  function viewIncome() {
    const n = D.ranges["月"];
    return frame({ title: "我的绩效", back: "/mine", body: `<div class="card"><div class="stats"><div><b>¥${Math.round(n.income * 0.35)}</b><span>问诊</span></div><div><b>¥${Math.round(n.income * 0.25)}</b><span>诊金</span></div><div><b>¥${S.wallet}</b><span>可提现</span></div></div><button class="btn btn-primary btn-block" data-act="withdraw">提现 ¥100</button>${S.bills.map((b) => `<div class="kv"><span>${esc(b.name)}</span><b>${b.dir === "收入" ? "+" : "-"}${b.amount}</b></div>`).join("")}</div>` });
  }
  function viewWallet() {
    return frame({ title: "钱包", back: "/mine", body: `<div class="card"><div class="h1">¥${S.wallet.toFixed(2)}</div><p class="sub">招商银行尾号 1024</p>${S.bills.map((b) => `<div class="kv"><span>${esc(b.time)} ${esc(b.name)}</span><b>${esc(b.dir)} ${b.amount}</b></div>`).join("")}</div>` });
  }
  function viewPharmacist() {
    return frame({ title: "药师审方", back: "/mine", body: `<div class="card">${S.prescriptions.map((x) => `<div class="cell"><div style="flex:1"><b>${esc(x.patient)} · ${esc(x.disease)}</b><div class="sub">${esc(x.herbs)}</div>${tag(x.status)}</div>${x.status === "待审方" ? `<button class="btn btn-primary" data-act="pharm-pass" data-id="${x.id}">通过</button>` : ""}</div>`).join("")}</div>` });
  }
  function viewReports() {
    return frame({ title: "报告解读", back: "/mine", body: `<div class="card">${S.reports.map((r) => `<a class="cell" href="#/report/${r.id}"><div style="flex:1"><b>${esc(r.patient)} · ${esc(r.name)}</b><div class="sub">${esc(r.summary)}</div></div>${tag(r.status)}</a>`).join("")}</div>` });
  }
  function viewReport(id) {
    const r = S.reports.find((x) => x.id === id);
    if (!r) return frame({ title: "报告", back: "/report", body: `<div class="empty">没有这份报告</div>` });
    return frame({ title: r.name, back: "/report", body: `<div class="card">${kv([["患者", esc(r.patient)], ["摘要", esc(r.summary)]])}<textarea class="control" id="report-note" placeholder="解读意见">${esc(r.note)}</textarea><button class="btn btn-primary btn-block" data-act="save-report" data-id="${r.id}">发送解读</button></div>` });
  }
  function viewClone() {
    const body = `<div class="stream">${S.ai.msgs.map((m) => `<div class="bubble${m.me ? " me" : ""}">${esc(m.text)}</div>`).join("")}</div>`;
    const foot = `<div class="composer"><div class="tools"><button class="chip" data-act="ai-quick" data-m="饭后胃胀、舌淡齿痕、大便偏溏，帮我整理辨证要点。">辅助开方</button><button class="chip" data-act="ai-quick" data-m="归脾汤适合什么情况？">经典</button><button class="chip" data-act="ai-quick" data-m="本月问诊和开方有多少？">经营</button></div><div class="between"><textarea data-bind="ai.draft" placeholder="问小家">${esc(S.ai.draft)}</textarea><button class="btn btn-primary" data-act="ai-send">发送</button></div></div>`;
    return frame({ title: "小家", back: "/mine", body, foot, fill: true });
  }
  function viewServer() {
    let body = "";
    if (S.serverTab === "业务") body = `<p class="sub">已开通：图文、视频、中药、西药建议、检查、商品推荐、报告解读、面对面开方。</p><a class="btn btn-ghost" href="#/inquiry-set">问诊设置</a>`;
    else if (S.serverTab === "话术") body = D.phrases.map((p, i) => `<button class="cell" data-act="use-phrase" data-i="${i}">${esc(p)}</button>`).join("") + `<button class="btn btn-ghost" data-act="add-phrase">加一条</button>`;
    else body = S.plans.map((p) => `<div class="cell"><div style="flex:1"><b>${esc(p.name)}</b><div class="sub">${esc(p.items)}</div></div><button class="btn btn-text" data-act="plan-use" data-id="${p.id}">引用</button></div>`).join("") + `<button class="btn btn-ghost" data-act="plan-new">新建方案</button>`;
    return frame({ title: "服务设置", back: "/mine", body: `<div class="chips">${["业务", "话术", "方案"].map((t) => `<button class="chip${S.serverTab === t ? " on" : ""}" data-act="server-tab" data-k="${t}">${t}</button>`).join("")}</div><div class="card">${body}</div>` });
  }
  function viewPlan() { S.serverTab = "方案"; return viewServer(); }
  function viewExam() {
    return frame({ title: "检查检验", back: "/mine", body: `<div class="card"><p class="sub">发给 ${esc(patient().name)}</p>${D.exams.map((n) => `<label class="kv"><span>${n}</span><input type="checkbox" data-act="exam-toggle" data-name="${esc(n)}" ${S.examsOn.includes(n) ? "checked" : ""}/></label>`).join("")}<button class="btn btn-primary btn-block" data-act="exam-send">发送</button></div>` });
  }
  function viewCampaign() {
    return frame({ title: "膏方节", back: "/studio", body: `<a class="banner" href="#/protocol"><b>膏方节</b><span>把合适的膏方分享给正在调理的患者</span></a><div class="row"><button class="btn btn-primary" data-act="toast" data-m="已记下，助理会联系你">联系助理</button><button class="btn btn-ghost" data-act="toast" data-m="分享海报已生成">分享给患者</button></div>` });
  }
  function viewQr() {
    return frame({ title: "工作室名片", back: "/studio", body: `<div class="namecard"><div class="namecard-top">欢迎关注我的中医工作室</div><div class="namecard-body"><span class="avatar">${esc(D.doctor.name.slice(0, 1))}</span><b>${esc(D.doctor.name)}</b><div class="qrbox" aria-hidden="true"></div><p class="sub">扫码关注后进入问诊。原型不生成真实二维码。</p></div></div><div class="share-row"><button data-act="share-card" data-m="分享到微信">微信</button><button data-act="share-card" data-m="分享到朋友圈">朋友圈</button><button data-act="share-card" data-m="保存到相册">保存</button></div>` });
  }

  function render() {
    const r = route();
    if (r.name !== "login" && !S.auth) { if ((location.hash || "") !== "#/login") location.hash = "#/login"; return; }
    const active = document.activeElement;
    const bind = active && active.dataset ? active.dataset.bind : "";
    const sel = active && typeof active.selectionStart === "number" ? active.selectionStart : null;
    const id = r.rest[0];
    let html = "";
    if (r.name === "login") html = loginView();
    else if (r.name === "studio") html = viewStudio();
    else if (r.name === "consult") html = viewConsult();
    else if (r.name === "chat") html = viewChat(id || S.consultId);
    else if (r.name === "rx" && id === "online") html = viewRxOnline();
    else if (r.name === "rx" && id === "photo") html = viewPhoto();
    else if (r.name === "rx" && id === "face") html = viewFace();
    else if (r.name === "rx" && id === "common") html = viewCommon();
    else if (r.name === "rx" && id === "settings") html = viewRxSettings();
    else if (r.name === "rx") html = viewRxHub();
    else if (r.name === "patient" && id === "add") html = viewPatientAdd();
    else if (r.name === "patient" && id === "tags") html = viewTags();
    else if (r.name === "patient" && id) html = viewPatient(id);
    else if (r.name === "patient") html = viewPatients();
    else if (r.name === "follow") html = viewFollow();
    else if (r.name === "form") html = viewForms();
    else if (r.name === "clinic" && id) html = viewClinicDetail(id);
    else if (r.name === "clinic") html = viewClinic();
    else if (r.name === "article") html = viewArticles();
    else if (r.name === "studio-set") html = viewStudioSet();
    else if (r.name === "inquiry-set") html = viewInquirySet();
    else if (r.name === "profile") html = viewText(id === "skill" ? "擅长" : "简介", id === "skill" ? "skill" : "intro", "/mine");
    else if (r.name === "certs") html = viewCerts();
    else if (r.name === "mine") html = viewMine();
    else if (r.name === "coupon") html = viewCoupon();
    else if (r.name === "case" && id) html = viewCase(id);
    else if (r.name === "case") html = viewCases();
    else if (r.name === "notify") html = viewNotify();
    else if (r.name === "classic" && id) html = viewClassicDetail(id);
    else if (r.name === "classic") html = viewClassic();
    else if (r.name === "wuyun") html = viewWuyun();
    else if (r.name === "order") html = viewOrders();
    else if (r.name === "income") html = viewIncome();
    else if (r.name === "wallet") html = viewWallet();
    else if (r.name === "pharmacist") html = viewPharmacist();
    else if (r.name === "report" && id) html = viewReport(id);
    else if (r.name === "report") html = viewReports();
    else if (r.name === "clone") html = viewClone();
    else if (r.name === "server") html = viewServer();
    else if (r.name === "plan") html = viewPlan();
    else if (r.name === "exam") html = viewExam();
    else if (r.name === "campaign") html = viewCampaign();
    else if (r.name === "protocol") html = viewProtocols(id);
    else if (r.name === "qrcode") html = viewQr();
    else html = viewStudio();
    app.innerHTML = html;
    if (bind) {
      const el = app.querySelector(`[data-bind="${CSS.escape(bind)}"]`);
      if (el) { el.focus(); try { if (sel != null) el.setSelectionRange(sel, sel); } catch (e) {} }
    }
  }

  function pushMsg(text) {
    const id = S.consultId;
    S.msgs[id] = S.msgs[id] || [];
    S.msgs[id].push({ me: true, text, time: "刚刚" });
  }
  function sendRx() {
    const p = patient();
    const over = overLimit();
    if (over.length && !S.rx.signed) {
      openModal("特殊药材签字确认", `<p>以下药材剂量已超过药典建议：</p><p class="danger-line">${over.map((h) => esc(h.name) + " " + h.dose + "g").join("、")}</p><label class="agree"><input type="checkbox" id="sign-box"/>我确认以上药材无需修改</label><p class="note">勾选后即可按此开方。</p><p class="note" id="sign-hint"></p>`, `<button class="btn btn-ghost" data-act="close">修改药材</button><button class="btn btn-primary" data-act="confirm-sign">确认开方</button>`, "center");
      return;
    }
    S.prescriptions.unshift({ id: "rx" + Date.now(), patient: p.name, disease: S.rx.disease, syndrome: S.rx.syndrome, form: S.rx.form, pharmacy: pharmacy().name, status: "待审方", fee: Number(S.rx.fee) || 0, drug: Math.round(herbCost()), time: "刚刚", herbs: S.rx.herbs.map((h) => h.name + h.dose + "g").join(" ") });
    S.orders.unshift({ id: "o" + Date.now(), no: "CF" + String(Date.now()).slice(-8), patient: p.name, kind: "中药处方", amount: Math.round(herbCost() + Number(S.rx.fee || 0)), status: "待审方", time: "刚刚", pay: "待支付" });
    p.flag = "reply";
    S.rx.signed = false;
    pushMsg("已发送处方：" + S.rx.disease + " · " + S.rx.form);
    toast("处方已发送，进入审方");
    go("/chat/" + p.id);
  }

  document.body.addEventListener("click", (e) => {
    const raw = e.target.closest("[data-act]");
    if (!raw) return;
    if (raw.dataset.act === "mask") { if (e.target.classList.contains("modal-mask")) { S.modal = null; render(); } return; }
    const act = raw.dataset.act;
    const id = raw.dataset.id;
    if (act === "close") { S.modal = null; render(); return; }
    if (act === "toast") { toast(raw.dataset.m || "已记录"); return; }
    if (act === "send-code") { S.login.sent = true; toast("验证码仅作演示"); return; }
    if (act === "login-ok") { if (!S.login.agree) return; S.auth = true; sessionStorage.setItem("zs-m", "1"); go("/studio"); return; }
    if (act === "logout") { S.auth = false; sessionStorage.removeItem("zs-m"); go("/login"); return; }
    if (act === "range") { S.range = raw.dataset.k; render(); return; }
    if (act === "dismiss-cert") { S.certOn = false; render(); return; }
    if (act === "clone-toggle") { S.cloneOn = !S.cloneOn; toast(S.cloneOn ? "数字分身已开启" : "数字分身已关闭"); return; }
    if (act === "ctab") { S.consultTab = raw.dataset.k; render(); return; }
    if (act === "cchip") { S.consultChip = raw.dataset.k; render(); return; }
    if (act === "cread") { S.consultRead = raw.dataset.k; render(); return; }
    if (act === "cquick") {
      const k = raw.dataset.k;
      if (k === "wait") { S.consultTab = "wait"; S.consultChip = "all"; }
      else { S.consultChip = S.consultChip === k ? "all" : k; if (S.consultTab === "end") S.consultTab = "ing"; }
      render(); return;
    }
    if (act === "cpick") { S.consultId = id; S.rx.patientId = id; patient(id).unread = false; go("/chat/" + id); return; }
    if (act === "accept") { const p = patient(id || S.consultId); p.status = "问诊中"; p.flag = "reply"; toast("已接诊"); go("/chat/" + p.id); return; }
    if (act === "end-consult") { openModal("结束问诊", `<p>结束后，患者不能在这次会话里继续追问。</p>`, `<button class="btn btn-ghost" data-act="close">再看看</button><button class="btn btn-primary" data-act="end-yes">结束</button>`, "center"); return; }
    if (act === "end-yes") { patient(S.consultId).status = "已结束"; patient(S.consultId).flag = "done"; S.modal = null; toast("问诊已结束"); return; }
    if (act === "call-go") { const k = raw.dataset.k; S.modal = null; toast(k === "video" ? "已发起视频（原型不接通）" : "已发起电话（原型不接通）"); return; }
    if (act === "send-msg") { const text = (S.draft || "").trim(); if (!text) { toast("先写一句"); return; } pushMsg(text); S.draft = ""; render(); return; }
    if (act === "ctool") {
      const k = raw.dataset.k;
      if (k === "inquiry") { pushMsg("已发送问诊单"); toast("已发到会话"); return; }
      if (k === "phone" || k === "video") { openModal(k === "phone" ? "电话问诊" : "视频问诊", `<p>向 ${esc(patient().name)} 发起${k === "phone" ? "电话" : "视频"}。原型不会真正接通。</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="call-go" data-k="${k}">发起</button>`, "center"); return; }
      if (k === "follow") { go("/follow"); return; }
      if (k === "phrase") { openModal("常用语", D.phrases.map((p, i) => `<button class="cell" data-act="pick-phrase" data-i="${i}">${esc(p)}</button>`).join("")); return; }
      if (k === "tcm") { go("/rx/online"); return; }
      if (k === "west") { openModal("西药建议", S.west.map((d, i) => `<div class="cell"><div><b>${esc(d.name)}</b><div class="sub">${esc(d.usage)}</div></div><button class="btn btn-text" data-act="west-del" data-i="${i}">删</button></div>`).join("") + `<button class="btn btn-ghost" data-act="west-add">加一条</button>`, `<button class="btn btn-primary" data-act="west-send">发送</button>`); return; }
      if (k === "exam") { openModal("检查", D.exams.map((n) => `<label class="kv"><span>${n}</span><input type="checkbox" data-act="exam-toggle" data-name="${esc(n)}" ${S.examsOn.includes(n) ? "checked" : ""}/></label>`).join(""), `<button class="btn btn-primary" data-act="exam-send">发送</button>`); return; }
      if (k === "plan") { openModal("诊疗方案", S.plans.map((p) => `<button class="cell" data-act="plan-use" data-id="${p.id}"><b>${esc(p.name)}</b></button>`).join("")); return; }
      if (k === "goods") { openModal("推荐商品", D.goods.map((g) => `<button class="cell" data-act="goods-add" data-id="${g.id}"><b>${esc(g.name)}</b><span>¥${g.price}</span></button>`).join(""), `<button class="btn btn-primary" data-act="goods-send">发给患者</button>`); return; }
      return;
    }
    if (act === "pick-phrase" || act === "use-phrase") { S.draft = D.phrases[Number(raw.dataset.i)]; S.modal = null; if (act === "pick-phrase") go("/chat/" + S.consultId); else { toast("已插入输入框"); go("/chat/" + S.consultId); } return; }
    if (act === "add-phrase") { D.phrases.push("今晚先按这个方案观察。"); toast("已添加"); return; }
    if (act === "dose") { const h = S.rx.herbs[Number(raw.dataset.i)]; h.dose = Math.max(1, h.dose + Number(raw.dataset.d)); S.rx.signed = false; render(); return; }
    if (act === "del-herb") { S.rx.herbs.splice(Number(raw.dataset.i), 1); render(); return; }
    if (act === "pick-herb") {
      const item = D.catalog.find((c) => c.name === raw.dataset.name);
      if (!item) return;
      S.rx.herbs.push({ name: item.name, dose: item.limit ? Math.min(6, item.limit) : 10, decoct: item.decoct || "" });
      S.rx.herbQ = ""; S.rx.signed = false; render(); return;
    }
    if (act === "usage") { S.rx.usage = raw.dataset.v; render(); return; }
    if (act === "decoct") { S.rx.decoct = raw.dataset.v; render(); return; }
    if (act === "clear-herbs") { openModal("清空处方", `<p>药材和医嘱会清掉，患者和辨病保留。</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="clear-yes">清空</button>`, "center"); return; }
    if (act === "clear-yes") { S.rx.herbs = []; S.rx.note = ""; S.modal = null; render(); return; }
    if (act === "open-fee") { openModal("诊金", `<div class="fee-grid">${[0, 50, 100, 200].map((n) => `<button class="btn btn-ghost${Number(S.rx.fee) === n ? " on" : ""}" data-act="set-fee" data-n="${n}">${n ? "¥" + n : "免费"}</button>`).join("")}</div><div class="field" style="margin-top:8px"><input id="fee-custom" class="control" placeholder="自定义"/><button class="btn btn-primary" data-act="set-fee-custom">确定</button></div>`); return; }
    if (act === "set-fee") { S.rx.fee = Number(raw.dataset.n); S.rxSet.fee = S.rx.fee; S.modal = null; render(); return; }
    if (act === "set-fee-custom") { const v = Number(document.getElementById("fee-custom").value); if (Number.isNaN(v)) { toast("请输入数字"); return; } S.rx.fee = v; S.modal = null; render(); return; }
    if (act === "send-rx") { sendRx(); return; }
    if (act === "confirm-sign") { const box = document.getElementById("sign-box"); if (!box || !box.checked) { const hint = document.getElementById("sign-hint"); if (hint) hint.textContent = "请先勾选确认"; return; } S.rx.signed = true; S.modal = null; sendRx(); return; }
    if (act === "rx-for") { S.rx.patientId = id; S.consultId = id; const p = patient(id); S.rx.disease = p.disease; S.rx.syndrome = p.syndrome; go("/rx/online"); return; }
    if (act === "rx-by-name") { const p = S.patients.find((x) => x.name === raw.dataset.name); if (!p) { toast("不在患者列表"); return; } S.rx.patientId = p.id; go("/rx/online"); return; }
    if (act === "use-common") { const c = S.commons.find((x) => x.id === id); S.rx.herbs = c.herbs.map(([name, dose]) => ({ name, dose, decoct: "" })); S.rx.disease = c.disease; S.rx.syndrome = c.syndrome; toast("已调用"); go("/rx/online"); return; }
    if (act === "save-common") { if (!S.rx.herbs.length) { toast("处方是空的"); return; } S.commons.unshift({ id: "c" + Date.now(), name: S.rx.disease + "常用方", disease: S.rx.disease, syndrome: S.rx.syndrome, herbs: S.rx.herbs.map((h) => [h.name, h.dose]) }); toast("已保存"); return; }
    if (act === "use-protocol") { const m = D.protocols.find((x) => x.id === id); S.rx.form = "膏方"; S.rx.disease = m.group; S.rx.syndrome = m.name; S.rx.note = m.fit; toast("请确认剂量"); go("/rx/online"); return; }
    if (act === "poster") { const m = D.protocols.find((x) => x.id === id); openModal("分享海报", `<div class="namecard"><div class="namecard-top">${esc(m.name)}</div><div class="namecard-body"><b>${esc(D.doctor.name)}</b><p>${esc(m.fit)}</p><p class="sub">${esc(D.doctor.org)}</p></div></div>`, `<button class="btn btn-ghost" data-act="close">关闭</button><button class="btn btn-primary" data-act="toast" data-m="海报已保存（原型）">保存</button>`, "center"); return; }
    if (act === "photo-upload") { S.photo.ready = true; toast("已选择照片"); return; }
    if (act === "photo-send") { if (!S.photo.ready) { toast("请先选择照片"); return; } S.orders.unshift({ id: "o" + Date.now(), no: "PF" + String(Date.now()).slice(-6), patient: patient().name, kind: "拍方", amount: 0, status: "待划价", time: "刚刚", pay: "待支付" }); S.notices.unshift({ id: "n" + Date.now(), kind: "工作室", title: "拍照开方已提交", body: "请在 48 小时内确认电子处方。", time: "刚刚", read: false }); toast("已交给药房划价"); go("/notify"); return; }
    if (act === "set-usage") { sheetUsage(); return; }
    if (act === "toggle-decoct") { S.rxSet.decoctAllow = !S.rxSet.decoctAllow; S.rxSet.usageReady = true; sheetUsage(); return; }
    if (act === "set-ml") { S.rxSet.decoctMl = Number(raw.dataset.n); S.rxSet.usageReady = true; sheetUsage(); return; }
    if (act === "set-pharmacy") { const cur = (D.pharmacies.find((x) => x.id === S.rxSet.pharmacy) || D.pharmacies[0]).name; openModal("选择药房", picks(D.pharmacies.map((x) => x.name), cur, "pick-pharm")); return; }
    if (act === "pick-pharm") { const hit = D.pharmacies.find((x) => x.name === raw.dataset.v); if (hit) { S.rxSet.pharmacy = hit.id; S.rx.pharmacy = hit.id; } S.modal = null; render(); return; }
    if (act === "set-fee-default") { openModal("默认诊金", `<div class="fee-grid">${[0, 50, 100, 200].map((n) => `<button class="btn btn-ghost${Number(S.rxSet.fee) === n ? " on" : ""}" data-act="set-fee-base" data-n="${n}">${n ? "¥" + n : "免费"}</button>`).join("")}</div>`); return; }
    if (act === "set-fee-base") { S.rxSet.fee = Number(raw.dataset.n); S.rx.fee = S.rxSet.fee; S.modal = null; render(); return; }
    if (act === "open-follow") { openModal("自动随访", `<p class="sub">用药完当天 = 患者收到药后，再加上服药天数。</p>` + picks(["用药完当天", "用药完前1天", "用药完前2天", "用药完前7天"], S.rx.revisit, "pick-revisit")); return; }
    if (act === "pick-revisit") { S.rx.revisit = raw.dataset.v; S.rxSet.revisit = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "open-visible") { openModal("患者在线查看处方", picks(["皆可见", "仅购药后可见", "购药前隐藏药名"], S.rx.visible, "pick-visible")); return; }
    if (act === "pick-visible") { S.rx.visible = raw.dataset.v; S.rxSet.visible = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "open-price") { openModal("药价", picks(["亲友价（65折）", "帮扶价（74折）", "默认价（86折）", "调节价（92折）", "原价"], S.rxSet.priceTier, "pick-tier")); return; }
    if (act === "pick-tier") { S.rxSet.priceTier = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "open-other") { openModal("其他设置", picks(["亲友药价", "帮扶药价", "默认药价"], S.rxSet.priceMode, "pick-mode")); return; }
    if (act === "pick-mode") { S.rxSet.priceMode = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "open-service") { openModal("诊后服务", `<p class="sub">按当前药价档，选择本次诊后服务费。</p><div class="choice">${[1, 2, 3, 4, 5].map((n) => `<button class="btn btn-ghost${S.rxSet.serviceFee === n ? " on" : ""}" data-act="set-service" data-n="${n}">¥${n}</button>`).join("")}</div>`, `<button class="btn btn-primary btn-block" data-act="close">保存</button>`); return; }
    if (act === "set-service") { S.rxSet.serviceFee = Number(raw.dataset.n); openModal("诊后服务", `<p class="sub">按当前药价档，选择本次诊后服务费。</p><div class="choice">${[1, 2, 3, 4, 5].map((n) => `<button class="btn btn-ghost${S.rxSet.serviceFee === n ? " on" : ""}" data-act="set-service" data-n="${n}">¥${n}</button>`).join("")}</div>`, `<button class="btn btn-primary btn-block" data-act="close">保存</button>`); return; }
    if (act === "open-ship") { openModal("查看配送安排", `<p>饮片：15:00 前订单，当日发出。</p><p>代煎：15:00 前订单，当日熬制发出。</p><p class="note">节假日顺延。原型不查询真实物流。</p>`, `<button class="btn btn-primary btn-block" data-act="close">知道了</button>`, "center"); return; }
    if (act === "open-granule") { openModal("颗粒剂量转化", picks(["自动转化", "不转化"], S.rxSet.granule, "pick-granule")); return; }
    if (act === "pick-granule") { S.rxSet.granule = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "leave-common") { openModal("提示", `<p>保存本次修改内容？</p>`, `<button class="btn btn-ghost" data-act="discard-edit">不保存</button><button class="btn btn-primary" data-act="keep-edit">保存</button>`, "center"); return; }
    if (act === "discard-edit") { S.modal = null; go("/rx"); return; }
    if (act === "keep-edit") { if (S.rx.herbs.length) S.commons.unshift({ id: "c" + Date.now(), name: S.rx.disease + "常用方", disease: S.rx.disease, syndrome: S.rx.syndrome, herbs: S.rx.herbs.map((h) => [h.name, h.dose]) }); S.modal = null; toast("已保存"); go("/rx"); return; }
    if (act === "allow-notify") { S.modal = null; toast("已开启消息通知"); return; }
    if (act === "share-card") { openModal(raw.dataset.m || "分享", `<p class="sub">${esc(D.doctor.name)}的工作室名片已准备好。原型不会唤起微信。</p>`, `<button class="btn btn-primary btn-block" data-act="close">知道了</button>`, "center"); return; }
    if (act === "lock-pharmacy") { S.rxSet.lockPharmacy = !S.rxSet.lockPharmacy; render(); return; }
    if (act === "add-patient") {
      const name = document.getElementById("np-name").value.trim();
      if (!name) { toast("请填写姓名"); return; }
      const p = { id: "p" + Date.now(), name, gender: document.getElementById("np-gender").value, age: Number(document.getElementById("np-age").value) || 30, phone: document.getElementById("np-phone").value.trim() || "未填写", complaint: "面对面新患者", disease: "待辨病", syndrome: "待辨证", tags: ["初诊"], source: "手机号录入", channel: "桐君堂", type: "面对面", status: "问诊中", pay: "已支付", flag: "rx", unread: false, marked: false, left: "" };
      S.patients.unshift(p); S.rx.patientId = p.id; toast("已录入"); go("/rx/online"); return;
    }
    if (act === "ask-tag") { openModal("新建标签", `<input class="control" id="tag-name" placeholder="标签名"/>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="save-tag">确定</button>`, "center"); return; }
    if (act === "save-tag") { const name = document.getElementById("tag-name").value.trim(); if (name && !S.tags.includes(name)) S.tags.push(name); S.modal = null; render(); return; }
    if (act === "ask-group") { openModal("添加分组", `<input class="control" id="group-name" placeholder="请输入分组名称"/>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="save-group">确定</button>`, "center"); return; }
    if (act === "save-group") { const name = document.getElementById("group-name").value.trim(); if (name) S.groups.push(name); S.modal = null; render(); return; }
    if (act === "toggle-tag") { const p = patient(id); const t = raw.dataset.tag; p.tags = p.tags.includes(t) ? p.tags.filter((x) => x !== t) : p.tags.concat(t); render(); return; }
    if (act === "follow-day") { S.followDay = Number(raw.dataset.d); render(); return; }
    if (act === "follow-add") { const text = (document.getElementById("follow-text").value || "随访复诊情况").trim(); S.follows.push({ day: S.followDay, patient: patient().name, text, done: false }); toast("已加入"); return; }
    if (act === "follow-done") { const item = S.follows.find((f) => f.day === Number(raw.dataset.day) && f.text === raw.dataset.text); if (item) item.done = !item.done; render(); return; }
    if (act === "send-form") { const f = D.formsTpl.find((x) => x.id === id); pushMsg("已发送《" + f.name + "》"); toast("问诊单已发送"); go("/chat/" + S.consultId); return; }
    if (act === "cancel-apt") { S.appointments.find((x) => x.id === id).status = "已取消"; toast("已取消"); return; }
    if (act === "noshow") { S.appointments.find((x) => x.id === id).status = "未就诊"; toast("已标记"); return; }
    if (act === "article-new") { S.articles.unshift({ id: "ar" + Date.now(), title: "未命名患教", status: "草稿", time: "刚刚", body: "症状加重请线下就诊。" }); toast("已生成草稿"); return; }
    if (act === "article-toggle") { const a = S.articles.find((x) => x.id === id); a.status = a.status === "已发布" ? "草稿" : "已发布"; toast(a.status); return; }
    if (act === "studio-toggle") { S.studioSet[raw.dataset.k] = !S.studioSet[raw.dataset.k]; render(); return; }
    if (act === "text-fee") { S.inquirySet.textFee = S.inquirySet.textFee ? 0 : 30; render(); return; }
    if (act === "video-fee") { S.inquirySet.videoFee = S.inquirySet.videoFee === 20 ? 40 : 20; render(); return; }
    if (act === "minutes") { S.inquirySet.minutes = S.inquirySet.minutes === 15 ? 20 : 15; render(); return; }
    if (act === "save-text") { const val = document.getElementById("long-text").value.slice(0, 1000); if (raw.dataset.k === "skill") S.skill = val; else S.intro = val; toast("已保存"); return; }
    if (act === "clear-text") { const area = document.getElementById("long-text"); if (area) area.value = ""; return; }
    if (act === "submit-cert") { D.doctor.cert = "审核中"; toast("已提交审核"); return; }
    if (act === "coupon-new") { S.coupons.unshift({ id: "cp" + Date.now(), name: "调理关怀券", off: "减20元", scope: "诊金", stock: 30, status: "发放中" }); toast("已新建"); return; }
    if (act === "coupon-send") { const c = S.coupons.find((x) => x.id === id); if (c.stock <= 0) { toast("发完了"); return; } c.stock -= 1; pushMsg("送你一张" + c.name); toast("已发给" + patient().name); return; }
    if (act === "save-case") { if (!S.caseDraft.name) { toast("先写医案名"); return; } S.cases.unshift({ id: "mc" + Date.now(), ...S.caseDraft, patient: patient().name }); S.caseDraft = { name: "", symptom: "", rx: "", summary: "" }; toast("已保存"); return; }
    if (act === "read-all") { S.notices.forEach((n) => { n.read = true; }); render(); return; }
    if (act === "ctype") { S.classicType = raw.dataset.k; render(); return; }
    if (act === "classic-rx") { S.rx.note = "参考方剂：" + raw.dataset.name + "。剂量由医师酌定。"; toast("已写入医嘱"); go("/rx/online"); return; }
    if (act === "otab") { S.orderTab = raw.dataset.k; render(); return; }
    if (act === "withdraw") { if (S.wallet < 100) { toast("不足 100"); return; } S.wallet -= 100; S.bills.unshift({ id: "b" + Date.now(), name: "提现", amount: 100, time: "刚刚", dir: "支出" }); toast("已提交提现"); return; }
    if (act === "pharm-pass") { const x = S.prescriptions.find((i) => i.id === id); x.status = "已通过"; toast("已通过"); return; }
    if (act === "save-report") { const r = S.reports.find((x) => x.id === id); r.note = document.getElementById("report-note").value.trim(); r.status = "已解读"; toast("解读已发送"); return; }
    if (act === "ai-quick") { S.ai.draft = raw.dataset.m; render(); return; }
    if (act === "ai-send") {
      const text = (S.ai.draft || "").trim(); if (!text) return;
      S.ai.msgs.push({ me: true, text });
      let reply = "我先按主诉整理舌象、饮食和二便。处方请你亲自确认。";
      if (text.includes("归脾")) reply = "归脾汤多用于心脾两虚、食少乏力。是否适用要看这次舌脉。";
      if (text.includes("本月")) reply = "原型数据：本月咨询 " + D.ranges["月"].consult + " 人次，开方 " + D.ranges["月"].solution + " 张。";
      if (text.includes("胃胀")) reply = "饭后胀、舌淡齿痕、便溏，可先从脾虚来整理，再决定是否健脾行气。";
      S.ai.msgs.push({ me: false, text: reply }); S.ai.draft = ""; render(); return;
    }
    if (act === "server-tab") { S.serverTab = raw.dataset.k; render(); return; }
    if (act === "plan-use") { const p = S.plans.find((x) => x.id === id); pushMsg("诊疗方案：" + p.name); S.modal = null; toast("已发到问诊"); go("/chat/" + S.consultId); return; }
    if (act === "plan-new") { S.plans.unshift({ id: "tp" + Date.now(), name: "新方案", items: "待补充", scope: "通用" }); toast("已新建"); return; }
    if (act === "west-add") { S.west.push({ name: "维生素B1片", spec: "10mg", usage: "一次1片，一日3次" }); toast("已添加，可再次打开西药"); return; }
    if (act === "west-del") { S.west.splice(Number(raw.dataset.i), 1); toast("已删除"); return; }
    if (act === "west-send") { pushMsg("西药建议：" + S.west.map((d) => d.name).join("、")); S.modal = null; toast("已发送"); go("/chat/" + S.consultId); return; }
    if (act === "exam-toggle") { const name = raw.dataset.name; S.examsOn = S.examsOn.includes(name) ? S.examsOn.filter((x) => x !== name) : S.examsOn.concat(name); return; }
    if (act === "exam-send") { pushMsg("建议检查：" + (S.examsOn.join("、") || "暂无")); S.modal = null; toast("已发送"); return; }
    if (act === "goods-add") { const g = D.goods.find((x) => x.id === id); if (!S.goodsOn.find((x) => x.id === id)) S.goodsOn.push(g); toast("已选中"); return; }
    if (act === "goods-send") { if (!S.goodsOn.length) { toast("先选商品"); return; } pushMsg("推荐：" + S.goodsOn.map((g) => g.name).join("、")); S.goodsOn = []; S.modal = null; toast("已推荐"); return; }
  });
  document.body.addEventListener("input", (e) => {
    const el = e.target;
    if (!el.dataset || !el.dataset.bind) return;
    setPath(el.dataset.bind, el.type === "checkbox" ? el.checked : el.value, el.dataset.type === "num");
    if (el.dataset.render) render();
  });
  document.body.addEventListener("change", (e) => {
    const el = e.target;
    if (!el.dataset || !el.dataset.bind) return;
    setPath(el.dataset.bind, el.type === "checkbox" ? el.checked : el.value, false);
    render();
  });
  window.addEventListener("hashchange", () => { S.modal = null; render(); });
  if (!location.hash) location.hash = "#/login";
  render();
})();
