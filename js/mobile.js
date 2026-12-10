(function () {
  const D = window.PROTO;
  D.doctor.name = "幸运";
  (D.notices || []).forEach((n) => { if (n.body) n.body = n.body.replaceAll("幸遥", "幸运"); });
  if (D.catalog && !D.catalog.some((x) => x.name === "蝉蜕")) {
    const at = D.catalog.findIndex((x) => x.name === "党参");
    D.catalog.splice(at < 0 ? D.catalog.length : at + 1, 0, { name: "蝉蜕", price: 0.9, decoct: "", limit: 0 });
  }
  if (D.notices && !D.notices.some((n) => n.id === "n4")) {
    D.notices.push({ id: "n4", kind: "平台公告", title: "拍方确认提醒", body: "照片提交后请在 48 小时内确认方案，患者才能购药。", time: "12-05", read: true });
  }
  [
    { id: "n5", kind: "工作室消息", title: "拍照开方提交成功", body: "平台会尽快生成电子处方。请留意确认提醒，确认后患者才能购药。", time: "08:29", read: true },
    { id: "n6", kind: "工作室消息", title: "收入管理调整通知", body: "收入结算将按劳务报酬处理。历史收入不受影响。如有疑问可联系助理。", time: "06-24", read: true }
  ].forEach((n) => { if (D.notices && !D.notices.some((x) => x.id === n.id)) D.notices.push(n); });
  [
    { id: "m5", name: "四物膏", group: "立冬膏方", idea: "熟地、当归、白芍、川芎", fit: "血虚，面色少华，经量偏少。", form: "膏方" },
    { id: "m6", name: "乌发黑豆膏", group: "立冬膏方", idea: "黑豆、制何首乌、熟地", fit: "须发早白，阴血不足。", form: "膏方" }
  ].forEach((m) => { if (D.protocols && !D.protocols.some((x) => x.id === m.id)) D.protocols.push(m); });
  if (D.orders && !D.orders.some((o) => o.status === "已签收")) {
    D.orders.push({ id: "o4", no: "CF20260829002", patient: "李超", kind: "中药处方", amount: 186, status: "已签收", time: "2026-08-29 10:18", pay: "已支付", signed: "2026-08-31 14:06" });
  }
  const phMeta = {
    cd: { missing: [], decoctFee: 2, realName: false, price: 1, forms: ["中药饮片", "免煎颗粒"], minBag: 1, cutSlice: "15:00", cutDecoct: "15:00", pack: true, from: "四川成都", region: "四川", flash: false, areas: ["成都", "绵阳", "德阳"] },
    gd: { missing: ["桃仁"], decoctFee: 2.5, realName: true, price: 3, forms: ["中药饮片", "膏方"], minBag: 3, cutSlice: "19:30", cutDecoct: "19:00", pack: false, from: "广州从化", region: "广东", flash: true, areas: ["广州", "佛山", "东莞", "深圳"] },
    hz: { missing: ["蝉蜕"], decoctFee: 3, realName: false, price: 2, forms: ["中药饮片", "免煎颗粒", "水丸"], minBag: 1, cutSlice: "16:00", cutDecoct: "16:00", pack: true, from: "浙江杭州", region: "浙江", flash: false, areas: ["杭州", "宁波", "嘉兴"] }
  };
  (D.pharmacies || []).forEach((p) => Object.assign(p, phMeta[p.id] || { missing: [], decoctFee: 2, realName: false, price: 1 }));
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
    login: { phone: "", code: "", password: "", agree: false, sent: false, mode: "code" },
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
    rxSet: { usageReady: false, pharmacy: "cd", fee: 0, revisit: "药用完当天", visible: "皆可见", priceMode: "默认药价", granule: "自动转化", lockPharmacy: false, decoctAllow: true, decoctMl: 150, priceTier: "默认价（86折）", serviceFee: 3, multi: false, applyWhen: "新开空白处方时应用" },
    studioSet: { freeConsult: false, qr: true, advance: false, autoReply: true, quiet: "22:00-07:00", gift: true, giftFee: false },
    inquirySet: { textFee: 20, textCap: "不限", videoFee: 20, videoCap: "不限", revisitOff: "减10元", newOff: "首诊免费", tagOff: "未设置", minutes: 15, askAround: true, infoRequired: true, freeCount: "不限", paidFee: "未设置", paidDays: "7天", recommend: "图文问诊" },
    certs: { idCard: false, license: false, qual: false, sign: true, title: false },
    certPreview: {},
    certForm: { name: "幸运", org: "桐君堂", idType: "身份证", idNo: "", slide: 0 },
    chatTab: "talk",
    followAuto: true,
    followFeel: "",
    followNote: "",
    consultTip: true,
    fontScale: "正常",
    pushSet: { consult: true, rx: true, follow: true },
    themeMode: sessionStorage.getItem("zs-m-theme") || "跟随系统",
    password: sessionStorage.getItem("zs-m-pwd") || "123456",
    cancelled: sessionStorage.getItem("zs-m-cancel") === "1",
    paycode: { amount: "", note: "" },
    bank: { name: "幸运", bank: "招商银行", no: "6225880012341024" },
    wechatBound: true,
    caseTab: "list",
    caseSort: "new",
    cardStyle: "poster",
    cardLook: "classic",
    addQ: "",
    announce: "顺冬藏之机，守温暖通脉。出现持续疼痛请线下就诊。",
    historyForm: "全部",
    historyDisease: "全部",
    historyOne: false,
    chartNote: {},
    editingCommon: "",
    commonDraft: null,
    cancelReason: "",
    complainReason: "",
    examAllergy: "无",
    consultQ: "",
    face: { patientId: "p1", region: "河南省郑州市中原区", address: "" },
    serviceDraft: "",
    serviceBack: "/studio",
    serviceStick: false,
    showOrg: true,
    waitType: "问诊未开方",
    bookQ: "",
    posterTpl: 0,
    posterOrg: true,
    posterPrice: true,
    blacklist: [],
    phSort: "full",
    followEdit: null,
    serviceMsgs: [
      { kind: "time", text: "2026-12-01 21:56" },
      { kind: "card", id: "s1", tone: "warm", title: "仲圣医生端已经可以用了", body: "问诊、开方和随访都可以在手机上处理。用着不顺手，直接在这里告诉助理。", more: "当前可以处理工作室、咨询、开方和证照上传。这里是原型，不会真正联系人工。", ask: "开方时诊金怎么改？" },
      { kind: "time", text: "2026-12-06 12:58" },
      { kind: "card", id: "s2", tone: "cool", title: "这一年的执业小结可以看了", body: "接诊、处方和随访都记在工作室里。需要核对数字时，助理可以帮你看。", more: "小结按工作室里的示例数据汇总，用来对照，不是正式年报。", ask: "绩效什么时候到账？" }
    ],
    orgQ: "",
    orgs: [
      { id: "tj", name: "桐君堂", status: "已通过", section: "中医科" },
      { id: "zs", name: "仲圣互联网医院", status: "审核中", section: "中医科" }
    ],
    broker: { name: "周助理", phone: "139****8888", bound: true },
    symptoms: { p1: [{ name: "饭后胃胀", key: true }, { name: "大便偏溏", key: false }], p2: [{ name: "经期延后", key: true }] },
    planDraft: { complaint: "", diagnosis: "", advice: "忌生冷油腻。症状加重请线下就诊。", tcm: true, west: false, exam: false, goods: false },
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
    groupMembers: { "重点随访": [], "膏方意向": [] },
    protocolWait: [],
    here: (location.hash || "#/login").replace(/^#/, "") || "/login",
    trail: [],
    returnTo: { article: "/mine", coupon: "/studio-set", case: "/mine", "studio-set": "/mine", plan: "", notify: "/mine", patient: "/mine", clone: "/studio", report: "/care", rxSettings: "/rx" },
    formulaGroups: [],
    diffs: { p1: [{ id: "d1", name: "食积胃胀", feature: "饭后胃胀", desc: "胀在上腹，按之稍缓，和寒热往来不同。" }] },
    diffEdit: null,
    trainItems: [
      { id: "t1", group: "社交性格", name: "语气", from: "直接给结论", to: "先追问舌象，再给结论", status: "待更新" },
      { id: "t2", group: "脾胃病问诊", name: "胃胀追问", from: "只问饭后胀", to: "补充大便和口苦", status: "待更新" }
    ],
    cancelRead: false,
    convertQian: "",
    commonQ: "",
    commonFilter: "全部",
    herbPick: "",
    photo: { ready: false, remark: "", gender: "男", age: 42, sampleOpen: true, rulesOpen: true },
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
    classicTab: "classic",
    agentAssist: true,
    agentAuto: false,
    agentSocial: [],
    agentFiles: [],
    agentTab: "recommend",
    agentAbilities: [{ id: "ab1", name: "脾胃病问诊", level: 3 }],
    orderTab: "问诊",
    historyTab: "all",
    ai: { draft: "", msgs: [{ me: false, text: "我是数字分身。可以说说主诉和舌象，我帮你整理辨证要点。处方仍由你确认。" }] },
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
  function go(hash, mode) {
    const next = String(hash || "").replace(/^#/, "");
    const cur = (location.hash || "").replace(/^#/, "");
    if (next === cur) { S.replaceNav = false; render(); return; }
    if (mode === "replace") {
      const at = S.trail.lastIndexOf(next);
      if (at >= 0) S.trail.splice(at);
      S.replaceNav = true;
    } else S.replaceNav = false;
    location.hash = hash;
  }
  function finishForm(fallback) {
    const here = (location.hash || "").replace(/^#/, "") || S.here;
    if (String(here).indexOf("/chat/") === 0) return;
    const opener = S.trail.length ? S.trail[S.trail.length - 1] : (fallback || "/studio");
    if (!opener || opener === here) return;
    go(opener, "replace");
  }
  function toast(msg) {
    S.toast = msg;
    render();
    setTimeout(() => { if (S.toast === msg) { S.toast = ""; const el = document.querySelector(".app-toast"); if (el) el.remove(); } }, 1800);
  }
  function patient(id) { return S.patients.find((p) => p.id === (id || S.rx.patientId)) || S.patients[0]; }
  function bindChat(who) {
    const p = who || patient();
    if (!p) return p;
    S.rx.patientId = p.id;
    S.consultId = p.id;
    return p;
  }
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
  function openHerbGram(i) {
    const h = S.rx.herbs[i];
    if (!h) return;
    S.herbGram = i;
    openModal(h.name, `<p class="sub">${esc(pharmacy().name)} · 点保存回到处方</p><div class="between sheet-line"><span>剂量</span><span class="stepper"><button data-act="dose" data-i="${i}" data-d="-1">−</button><b>${h.dose} g</b><button data-act="dose" data-i="${i}" data-d="1">+</button></span></div>`, `<button class="btn btn-primary btn-block" data-act="herb-gram-save">保存</button>`);
  }
  function openCancel() {
    const reasons = ["【科室错误】患者选错科室", "【线下就诊】该病情不适合线上诊疗", "【长时间未回复】患者长时间未回复", "其他"];
    const extra = S.cancelReason === "其他" ? `<textarea class="control" id="cancel-note" placeholder="请注明原因" style="margin-top:8px"></textarea>` : "";
    openModal("退诊", `<p class="sub">请选择退诊原因。确认后本次问诊结束，患者会收到通知。</p>${reasons.map((r) => `<button class="pick${S.cancelReason === r ? " on" : ""}" data-act="cancel-reason" data-v="${esc(r)}"><span>${esc(r)}</span>${S.cancelReason === r ? "<i>已选</i>" : ""}</button>`).join("")}${extra}`, `<button class="btn btn-ghost" data-act="complain-open">投诉</button><button class="btn btn-primary" data-act="end-yes">确认</button>`, "center");
  }
  function openComplain() {
    const reasons = ["该用户发言不当", "恶意骚扰 / 反复纠缠", "提供虚假信息", "其他"];
    const extra = S.complainReason === "其他" ? `<textarea class="control" id="complain-note" placeholder="请注明原因" style="margin-top:8px"></textarea>` : "";
    openModal("投诉", `<p class="sub">选择原因后提交。原型只做记录，不会真正送出。</p>${reasons.map((r) => `<button class="pick${S.complainReason === r ? " on" : ""}" data-act="complain-reason" data-v="${esc(r)}"><span>${esc(r)}</span>${S.complainReason === r ? "<i>已选</i>" : ""}</button>`).join("")}${extra}`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="complain-yes">确认</button>`, "center");
  }
  function sheetDose() {
    const r = S.rx;
    const step = (k, label) => `<div class="between sheet-line"><span>${label}</span><span class="stepper"><button data-act="dose-field" data-k="${k}" data-d="-1">−</button>${r[k]}<button data-act="dose-field" data-k="${k}" data-d="1">+</button></span></div>`;
    openModal("用法用量", step("perDay", "每日帖数") + step("times", "每帖分次") + step("days", "服用天数"), `<button class="btn btn-primary btn-block" data-act="close">完成</button>`);
  }
  function sheetExam() {
    const pay = examPay();
    openModal("检查", D.exams.map((n) => `<label class="kv"><span>${esc(n)}</span><input type="checkbox" data-act="exam-toggle" data-name="${esc(n)}" ${S.examsOn.includes(n) ? "checked" : ""}/></label>`).join("") + `<div class="kv"><span>预计支付</span><b>¥${pay}</b></div>`, `<button class="btn btn-primary" data-act="exam-send">发送</button>`);
  }
  function sheetWest() {
    const rows = S.west.map((d, i) => `<div class="cell"><div style="flex:1"><b>${esc(d.name)}</b><div class="sub">${esc(d.spec || "")} · ${esc(d.usage)}</div></div><button class="btn btn-text" data-act="west-del" data-i="${i}">删</button></div>`).join("") || `<p class="sub">还没有药品</p>`;
    openModal("西药建议", rows + `<button class="btn btn-ghost btn-block" data-act="west-add">添加药品</button>`, `<button class="btn btn-primary" data-act="west-send">发送</button>`);
  }
  function sheetGoods() {
    const rows = D.goods.map((g) => {
      const on = S.goodsOn.some((x) => x.id === g.id);
      return `<button class="cell" data-act="goods-add" data-id="${g.id}"><div style="flex:1"><b>${esc(g.name)}</b><div class="sub">${esc(g.spec || "")} · ¥${g.price}</div></div>${on ? '<span class="tag ok">已选</span>' : ""}</button>`;
    }).join("");
    openModal("推荐商品", rows, `<button class="btn btn-primary" data-act="goods-send">发给患者</button>`);
  }
  function syncAnnounce() {
    const text = (S.announce || "").trim();
    S.notices = S.notices.filter((n) => n.id !== "announce");
    if (!text) return;
    S.notices.unshift({ id: "announce", kind: "工作室", title: "工作室公告", body: text, time: "刚刚", read: false });
  }
  function sheetUsage() {
    const s = S.rxSet;
    openModal("默认用法设置", `<div class="between sheet-line"><span>患者可更改煎药方式</span><span class="row"><span class="sub">${s.decoctAllow ? "允许" : "不允许"}</span><button class="switch${s.decoctAllow ? " on" : ""}" data-act="toggle-decoct" aria-label="患者可更改煎药方式"></button></span></div><p class="sub">成人默认代煎液规格</p><div class="choice">${[80, 100, 150, 200].map((n) => `<button class="btn btn-ghost${Number(s.decoctMl) === n ? " on" : ""}" data-act="set-ml" data-n="${n}">${n}ml/包</button>`).join("")}</div>`);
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
  function iosStatus() {
    return `<div class="island" aria-hidden="true"></div><div class="statusbar"><span class="ios-time">9:41</span><span class="ios-sys" aria-hidden="true"><svg viewBox="0 0 17 12" width="17" height="12"><rect x="0" y="7" width="3" height="5" rx=".6" fill="currentColor"/><rect x="4.6" y="4.6" width="3" height="7.4" rx=".6" fill="currentColor"/><rect x="9.2" y="2.4" width="3" height="9.6" rx=".6" fill="currentColor"/><rect x="13.8" y="0" width="3" height="12" rx=".6" fill="currentColor"/></svg><svg viewBox="0 0 16 12" width="15" height="12"><path d="M1 4.4C3.1 2.3 5.4 1.3 8 1.3s4.9 1 7 3.1" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M3.3 6.6c1.3-1.2 2.9-1.9 4.7-1.9s3.4.7 4.7 1.9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M5.6 8.7c.6-.6 1.5-.9 2.4-.9s1.8.3 2.4.9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="8" cy="10.7" r="1" fill="currentColor"/></svg><svg viewBox="0 0 27 13" width="25" height="12"><rect x=".6" y=".6" width="22" height="11.8" rx="2.6" fill="none" stroke="currentColor"/><rect x="2" y="2" width="16.5" height="9" rx="1.3" fill="currentColor"/><path d="M24.2 4.3v4.4c.9-.4 1.5-1.1 1.5-2.2s-.6-1.8-1.5-2.2z" fill="currentColor"/></svg></span></div>`;
  }
  function homeBar() { return `<div class="homebar" aria-hidden="true"></div>`; }
  function serviceFace(n) {
    return `<svg class="svc-face" viewBox="0 0 64 64" width="${n}" height="${n}" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#fff6f1"/><path d="M1 66c12-18 20-20 31-20s19 2 31 20v6H1z" fill="#e15d4c"/><path d="M26.5 49.5c1.8 4.2 3.6 5.8 5.5 5.8s3.7-1.6 5.5-5.8c-1.5 1.3-3.3 2-5.5 2s-4-.7-5.5-2z" fill="#fff"/><path d="M29.4 47.5h5.2c.4 2.6 0 5.2-.8 7.2h-3.6c-.8-2-1.2-4.6-.8-7.2z" fill="#ffe4d2"/><path d="M18 35.5c.4-12.2 5.8-20 14-20s13.6 7.8 14 20c-.8 2.2-2.6 5.2-4.6 6.4 1.2 2.2 1.4 4.8.6 7-3.4-1.4-6.4-1.6-10-1.6s-6.6.2-10 1.6c-.8-2.2-.6-4.8.6-7-2-1.2-3.8-4.2-4.6-6.4z" fill="#7a4a34"/><ellipse cx="32" cy="38.2" rx="11.4" ry="12.2" fill="#ffe6d4"/><path d="M21.2 34.8c1.8-8.2 5.6-13 10.8-13s9 4.8 10.8 13c-2.8-3.4-6.4-5-10.8-5s-8 1.6-10.8 5z" fill="#7a4a34"/><path d="M21.4 36c-.6 5.6.2 10.2 1.8 13.4-1.8-1.4-2.2-6.6-1.2-13.4z" fill="#7a4a34"/><path d="M42.6 36c.6 5.6-.2 10.2-1.8 13.4 1.8-1.4 2.2-6.6 1.2-13.4z" fill="#7a4a34"/><ellipse cx="25.6" cy="42.6" rx="2.3" ry="1.25" fill="#f6b5a6"/><ellipse cx="38.4" cy="42.6" rx="2.3" ry="1.25" fill="#f6b5a6"/><circle cx="28.2" cy="38.4" r="1.25" fill="#3a2a24"/><circle cx="35.8" cy="38.4" r="1.25" fill="#3a2a24"/><path d="M29.6 44.6c.8 1 1.6 1.45 2.4 1.45s1.6-.45 2.4-1.45" fill="none" stroke="#e08a6a" stroke-width="1.15" stroke-linecap="round"/><path d="M16 35c1-16 7-23 16-23s15 7 16 23" fill="none" stroke="#5c4036" stroke-width="2.5" stroke-linecap="round"/><circle cx="16" cy="35" r="5.2" fill="#5c4036"/><circle cx="16" cy="35" r="2.6" fill="#f6e4d6"/><circle cx="48" cy="35" r="5.2" fill="#5c4036"/><circle cx="48" cy="35" r="2.6" fill="#f6e4d6"/><path d="M48 39.2c2.2 2.4 2.4 4.6.8 6.2" fill="none" stroke="#5c4036" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  }
  function frame(opts) {
    const backSvg = `<svg viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2 2 10l8 8"/></svg>`;
    const back = opts.tab
      ? `<span class="back"></span>`
      : (opts.backAct
        ? `<button class="back" data-act="${opts.backAct}" aria-label="返回">${backSvg}</button>`
        : `<button class="back" data-act="nav-back" data-fallback="${esc(opts.back || "/studio")}" aria-label="返回">${backSvg}</button>`);
    const center = opts.center || `<b>${esc(opts.title || "")}</b>`;
    const head = `${iosStatus()}<div class="navbar${opts.navClass ? " " + opts.navClass : ""}">${back}${center}<span class="side">${opts.side || ""}</span></div>`;
    const fab = opts.tab ? `<button class="svc-fab" data-act="open-cs" aria-label="专属客服">${serviceFace(58)}<em>专属客服</em></button>` : "";
    return `<div class="stage"><div class="${phoneClass()}">${head}<div class="screen${opts.fill ? " fill" : ""}">${opts.body}</div>${opts.foot || ""}${opts.tab ? tabbar(opts.tab) : ""}${fab}${homeBar()}${overlay()}</div></div>`;
  }

  function loginView() {
    const L = S.login;
    const mode = L.mode === "password" ? "password" : "code";
    const credential = mode === "password"
      ? `<div class="field"><input class="control" data-bind="login.password" type="password" placeholder="密码" value="${esc(L.password)}"/></div><div class="login-links"><button class="btn btn-text" data-act="forgot-password">忘记密码</button><button class="btn btn-text" data-act="login-mode" data-mode="code">验证码登录</button></div>`
      : `<div class="field"><input class="control" data-bind="login.code" placeholder="验证码，原型可留空" value="${esc(L.code)}"/><button class="btn btn-primary" data-act="send-code" data-code-wait="login" ${codeLeft("login") > 0 ? "disabled" : ""}>${codeText("login")}</button></div>`;
    const pwdLink = mode === "code" ? `<button class="btn btn-text" data-act="login-mode" data-mode="password">密码登录</button>` : "";
    const note = S.cancelled ? "账户已注销，不能再进入。" : (mode === "password" ? (S.password === "123456" ? "初始密码 123456。" : "请输入修改后的密码。") : "原型不发送短信，验证码可留空。");
    return `<div class="stage"><div class="${phoneClass()}">${iosStatus()}<div class="screen"><div class="login-hero"><div class="mark">仲</div><div class="h1">仲圣中医</div><p>幸运 · 桐君堂 · 执业医师</p></div><div class="card login-card"><div class="field"><input class="control" data-bind="login.phone" placeholder="手机号" value="${esc(L.phone)}"/></div>${credential}<div class="login-bar"><label class="agree"><input type="checkbox" data-bind="login.agree" ${L.agree ? "checked" : ""}/>已阅读并同意《用户协议》《隐私政策》</label>${pwdLink}</div><button class="btn btn-primary btn-block" data-act="login-ok" ${L.agree && !S.cancelled ? "" : "disabled"}>进入仲圣中医</button><p class="note">${note}</p></div></div>${homeBar()}${overlay()}</div></div>`;
  }

  function viewStatPatient() {
    const extra = [
      { name: "方东云", gender: "女", age: 63, how: "好友关注", complaint: "通讯录里的患者，还没有开始问诊", href: "#/patient/book" },
      { name: "付素雅", gender: "女", age: 29, how: "好友关注", complaint: "通讯录里的患者，还没有开始问诊", href: "#/patient/book" }
    ];
    const rows = S.patients.map((p) => ({ name: p.name, gender: p.gender, age: p.age, how: p.source || "问诊", complaint: p.complaint, href: "#/patient/" + p.id })).concat(extra);
    const body = `<p class="note">累计 ${D.ranges["月"].patients} 位。下面是最近问诊、扫码关注和好友关注的患者。</p><div class="card">${rows.map((p) => `<a class="cell" href="${p.href}"><span class="pav">${esc(p.name.slice(0, 1))}</span><div style="flex:1"><b>${esc(p.name)}</b> <span class="sub">${esc(p.gender)} ${p.age}岁</span><div class="sub">${esc(p.complaint)}</div></div><span class="tag">${esc(p.how)}</span></a>`).join("")}</div><a class="btn btn-ghost btn-block" href="#/patient/book">患者通讯录</a>`;
    return frame({ title: "患者", back: "/studio", body });
  }
  function viewStatRx() {
    const cards = S.prescriptions.map((x) => {
      const who = S.patients.find((p) => p.name === x.patient);
      const order = rxOrder(x);
      const label = order ? order.status : x.status;
      const why = (order && order.reject) || x.reject;
      return `<div class="card"><div class="between"><b>${esc(x.patient)}</b>${tag(label)}</div>${why ? `<p class="sub">驳回：${esc(why)}</p>` : ""}<p class="sub">${who ? esc(who.gender) + " " + who.age + "岁 · " : ""}${esc(x.time)}</p><div class="kv"><span>辨病</span><b>${esc(x.disease)} · ${esc(x.syndrome)}</b></div><div class="kv"><span>剂型</span><b>${esc(x.form)}</b></div><p class="sub">${esc(x.herbs)}</p><div class="row"><button class="btn btn-primary" data-act="use-history" data-id="${x.id}">再次开方</button>${order ? `<a class="btn btn-ghost" href="#/order/${order.id}">查看订单</a>` : ""}</div></div>`;
    }).join("");
    return frame({ title: "处方", back: "/studio", body: `<p class="note">累计开出 ${D.ranges["月"].solution} 张。下面是最近的处方，可再按辨病查看全部。</p>${cards}<a class="btn btn-ghost btn-block" href="#/history">历史处方</a>` });
  }
  function viewStatThanks() {
    return frame({ title: "感谢", back: "/studio", body: `<div class="card empty"><b>暂无感谢</b><p>问诊结束后，患者发来的感谢会记在这里。当前累计是 0。</p></div>` });
  }
  function weekStats() {
    const week = { patients: D.ranges["周"].patients, consult: D.ranges["周"].consult, solution: D.ranges["周"].solution };
    const last = { patients: 2, consult: 4, solution: 1 };
    return { week, last };
  }
  function viewStudio() {
    const total = D.ranges["月"];
    const stat = weekStats();
    const shortcuts = [
      ["patient", "添加患者", "/patient/add"], ["form", "问诊单", "/form"], ["rx", "开方", "/rx"], ["face", "面对面开方", "/rx/face"],
      ["follow", "发起随访", "/follow"], ["clinic", "门诊预约", "/clinic"], ["article", "患教文章", "/article"], ["coupon", "问诊优惠券", "/coupon"],
      ["case", "医案", "/case"], ["set", "工作室设置", "/studio-set"], ["ai", "AI助手", "/clone"]
    ].filter(([key]) => key !== "ai" || S.cloneOn !== false);
    const grid = shortcuts.map(([key, name, href], i) => `<a href="#${href}"><span class="tile t${i % 3}">${D.glyph(key)}</span><em>${name}</em></a>`).join("");
    const today = S.patients.filter((p) => p.status !== "已结束").slice(0, 3).map((p) => `<a class="cell" href="#/chat/${p.id}"><span class="pav">${esc(p.name.slice(0, 1))}</span><div style="flex:1"><b>${esc(p.name)}</b> ${tag(p.status)}<div class="sub">${esc(p.type)} · ${esc(p.complaint)}</div></div><span class="sub">${esc(p.left || "")}</span></a>`).join("");
    const body = `<div class="studio-head"><div class="row"><span class="avatar">${esc(D.doctor.name.slice(0, 1))}</span><div><b>${esc(D.doctor.name)}的工作室</b><div class="pills"><span class="${D.doctor.cert === "已通过" ? "ok" : ""}">${D.doctor.cert === "已通过" ? "已认证" : "未认证"}</span></div></div></div><div class="head-tools"><a class="qrbtn" href="#/qrcode" aria-label="工作室码"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h2v2h-2zM18 14h1v3h-3v-1M14 18h2v1"/></svg></a></div></div><div class="card stats-card"><div class="stats"><a href="#/stat/patient"><b>${total.patients}</b><span>患者</span></a><a href="#/stat/rx"><b>${total.solution}</b><span>处方</span></a><a href="#/follow"><b>${total.follow}</b><span>随访</span></a><a href="#/stat/thanks"><b>${total.thanks}</b><span>感谢</span></a></div><div class="ratio"><div class="ratio-switch"><button class="${S.range === "本周" ? "on" : ""}" data-act="range" data-k="本周">本周</button><span>/</span><button class="${S.range === "上周" ? "on" : ""}" data-act="range" data-k="上周">上周</button></div><span class="ratio-cell"><em>患者</em><b class="${S.range === "本周" ? "on" : ""}">${stat.week.patients}</b><i class="${S.range === "上周" ? "on" : ""}">/${stat.last.patients}</i></span><span class="ratio-cell"><em>咨询</em><b class="${S.range === "本周" ? "on" : ""}">${stat.week.consult}</b><i class="${S.range === "上周" ? "on" : ""}">/${stat.last.consult}</i></span><span class="ratio-cell"><em>开方</em><b class="${S.range === "本周" ? "on" : ""}">${stat.week.solution}</b><i class="${S.range === "上周" ? "on" : ""}">/${stat.last.solution}</i></span><button class="ratio-go" data-act="range-detail" aria-label="查看对照"><svg viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1l6 6-6 6"/></svg></button></div></div>${S.certOn && D.doctor.cert !== "已通过" ? `<div class="alert"><div style="flex:1"><b>身份和证照资料${D.doctor.cert === "审核中" ? "审核中" : "未提交"}</b><div class="sub">为了能顺利开通线上工作室，请完成认证和证照上传。</div></div><a class="btn btn-primary" href="#/certs">立即处理</a><button class="x" data-act="dismiss-cert">×</button></div>` : ""}<div class="card"><div class="grid4">${grid}</div></div><div class="card">${today}</div><div class="sec"><b>通知</b><a href="#/notify">${S.notices.some((n) => !n.read) ? "未读通知" : "近30日无新通知"}</a></div><div class="card">${S.notices.slice(0, 2).map((item) => `<a class="cell" href="#/notify/${item.id}"><div style="flex:1"><b>${esc(item.title)}</b><div class="sub note-line">${esc(item.body)}</div></div><span class="sub">${esc(item.time)}</span></a>`).join("")}</div><div class="pair"><a class="pair-card warm" href="#/campaign"${(S.campaign && S.campaign.on === false) ? " hidden" : ""}><b>${esc((S.campaign && S.campaign.title) || "膏方节")}</b><span>${esc((S.campaign && S.campaign.body) || "把合适的膏方分享给正在调理的患者")}</span><svg class="illu" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><circle cx="58" cy="78" r="42" fill="#fff" opacity=".42"/><path d="M58 16h16c1 6 1 10 0 15H58c-1-5-1-9 0-15z" fill="#f08a4b"/><rect x="62" y="11" width="8" height="5" rx="1.6" fill="#c45c24"/><path d="M66 31v6" stroke="#e07a32" stroke-width="1.6" stroke-linecap="round"/><path d="M12 40c14-5 22 7 13 20-14 1-22-9-13-20z" fill="#f6b15c"/><path d="M20 48c2 5 2 8 1 11" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/><path d="M76 42c9 1 12 10 4 14-8-1-12-9-4-14z" fill="#e9893d"/><ellipse cx="52" cy="124" rx="26" ry="5" fill="#e7b48a" opacity=".28"/><path d="M26 72h52c1.6 0 2.8 1.4 2.8 3v32c0 12-13 21-28.8 21S23.2 119 23.2 107V75c0-1.6 1.2-3 2.8-3z" fill="#fffaf4" stroke="#e2ae80" stroke-width="1.7"/><path d="M30 72c3-12 8-18 22-18s19 6 22 18" fill="#ffd7b4" stroke="#e2ae80" stroke-width="1.7"/><ellipse cx="52" cy="72" rx="26" ry="6.5" fill="#fff7f0" stroke="#e2ae80" stroke-width="1.6"/><path d="M52 58c-9 7-16 5-17-2 7 1 12 5 17 2 5 3 10 0 17-2-2 7-8 9-17 2z" fill="#f08a4b"/><path d="M40 88h24M40 98h14" stroke="#f0c4a4" stroke-width="1.8" stroke-linecap="round"/></svg></a><a class="pair-card cool" href="#/protocol/m1"><b>立冬膏方</b><span>扶正固本，补气养血</span><svg class="illu" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><circle cx="58" cy="82" r="42" fill="#fff" opacity=".5"/><circle cx="22" cy="22" r="2.2" fill="#fff"/><circle cx="84" cy="20" r="1.8" fill="#fff"/><circle cx="72" cy="30" r="1.5" fill="#d7f0e2"/><path d="M16 46c18 7 36 7 54 1" stroke="#5f9470" stroke-width="1.8" stroke-linecap="round"/><circle cx="34" cy="40" r="6" fill="#f6c5cc"/><circle cx="50" cy="32" r="4.8" fill="#f0b4be"/><circle cx="64" cy="42" r="3.8" fill="#fff"/><circle cx="35" cy="40" r="1.3" fill="#e07a8a"/><path d="M10 70c12-14 18-12 20 2-12 3-18 1-20-2z" fill="#6fbf86"/><ellipse cx="52" cy="126" rx="26" ry="5" fill="#86b896" opacity=".22"/><path d="M26 78h52c1.6 0 2.8 1.4 2.8 3v30c0 12-13 20-28.8 20S23.2 123 23.2 111V81c0-1.6 1.2-3 2.8-3z" fill="#f6fff8" stroke="#86b896" stroke-width="1.7"/><path d="M30 78c3-12 8-18 22-18s19 6 22 18" fill="#d4f0dc" stroke="#86b896" stroke-width="1.7"/><ellipse cx="52" cy="78" rx="26" ry="6.2" fill="#fff" stroke="#86b896" stroke-width="1.6"/><path d="M40 94h24M40 104h14" stroke="#b7dcc4" stroke-width="1.8" stroke-linecap="round"/></svg></a></div>`;
    return frame({ title: "工作室", tab: "studio", body });
  }
  function serviceBanner(tone) {
    if (tone === "cool") {
      return `<svg class="svc-banner" viewBox="0 0 320 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="112" fill="#e7f4ea"/><path d="M0 78c40-18 70-8 110 4s70 10 110-6 70-4 100 10v26H0z" fill="#cfe6d6"/><path d="M0 92c50-10 80 4 130 2s70-16 110-6 50 8 80 4v20H0z" fill="#b7d7c4"/><circle cx="46" cy="28" r="10" fill="#fff" opacity=".8"/><path d="M168 24h78c2 0 4 2 4 4v46c0 16-18 28-43 28s-43-12-43-28V28c0-2 2-4 4-4z" fill="#fffaf4" stroke="#86b896" stroke-width="2"/><path d="M176 24c4-14 12-20 31-20s27 6 31 20" fill="#d4f0dc" stroke="#86b896" stroke-width="2"/><path d="M188 48h40M188 60h26" stroke="#b7dcc4" stroke-width="2" stroke-linecap="round"/></svg>`;
    }
    return `<svg class="svc-banner" viewBox="0 0 320 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="112" fill="#ffe4c8"/><circle cx="250" cy="64" r="46" fill="#fff" opacity=".4"/><rect x="28" y="16" width="64" height="80" rx="10" fill="#fffaf4" stroke="#e2ae80" stroke-width="2"/><rect x="36" y="26" width="48" height="36" rx="6" fill="#fff1dc"/><circle cx="60" cy="78" r="4" fill="#e07a32"/><path d="M132 62h52c2 0 3 1.4 3 3v28c0 12-13 20-29 20s-29-8-29-20V65c0-1.6 1-3 3-3z" fill="#fffaf4" stroke="#e2ae80" stroke-width="2"/><path d="M140 62c4-14 10-20 26-20s22 6 26 20" fill="#ffd7b4" stroke="#e2ae80" stroke-width="2"/><path d="M148 78h28M148 90h16" stroke="#f0c4a4" stroke-width="2" stroke-linecap="round"/><path d="M214 34c16 2 22 16 8 24-16-2-22-14-8-24z" fill="#f6b15c"/></svg>`;
  }
  function viewService() {
    const draft = S.serviceDraft || "";
    const mic = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3.5"/></svg>`;
    const smile = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8"/><path d="M8.5 13.5c.8 1.4 2 2.1 3.5 2.1s2.7-.7 3.5-2.1" stroke-linecap="round"/><circle cx="9" cy="10" r=".8" fill="currentColor"/><circle cx="15" cy="10" r=".8" fill="currentColor"/></svg>`;
    const plus = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 8.5v7M8.5 12h7"/></svg>`;
    const body = `<div class="stream svc-stream">${S.serviceMsgs.map((m) => {
      if (m.kind === "time") return `<div class="svc-time">${esc(m.text)}</div>`;
      if (m.kind === "card") return `<button class="svc-card" data-act="svc-card" data-id="${m.id}">${serviceBanner(m.tone)}<div class="txt"><b>${esc(m.title)}</b><p>${esc(m.body)}</p></div></button>`;
      return `<div class="bubble${m.me ? " me" : ""}">${esc(m.text)}</div>`;
    }).join("")}</div>`;
    const send = draft.trim()
      ? `<button class="btn btn-primary svc-send" data-act="svc-send">发送</button>`
      : `<button class="ico-btn" data-act="svc-plus" aria-label="更多">${plus}</button>`;
    const foot = `<div class="composer svc-compose"><button class="ico-btn" data-act="svc-voice" aria-label="语音">${mic}</button><input class="svc-input" data-bind="serviceDraft" data-render="1" placeholder="输入消息" value="${esc(draft)}"/><button class="ico-btn" data-act="svc-emoji" aria-label="表情">${smile}</button>${send}</div>`;
    const center = `<div class="svc-id">${serviceFace(36)}<div><b>仲圣助理</b><div class="sub">${esc(S.assistantHours || "9:00-21:00")}</div></div></div>`;
    return frame({ back: S.serviceBack || "/studio", navClass: "svc", center, body, foot, fill: true });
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
      const q = (S.consultQ || "").trim();
      if (q && !(p.name + p.complaint).includes(q)) return false;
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
    const body = `<input class="control" data-bind="consultQ" data-render="1" placeholder="搜索患者或主诉" value="${esc(S.consultQ)}"/><div class="card consult-card"><div class="qgrid">${quick.map(([k, n, g], i) => `<button class="${quickOn(k) ? "on" : ""}" data-act="cquick" data-k="${k}"><span class="tile t${i}">${g}</span>${n}</button>`).join("")}</div><div class="utabs">${[["ing", "问诊中"], ["wait", "待接诊"], ["end", "已结束"]].map(([k, n]) => `<button class="${S.consultTab === k ? "on" : ""}" data-act="ctab" data-k="${k}">${n}${k === "wait" && S.patients.filter((p) => p.status === "待接诊").length ? " " + S.patients.filter((p) => p.status === "待接诊").length : ""}</button>`).join("")}</div><div class="utabs subline">${[["all", "全部"], ["unread", "未读"], ["marked", "已标记"]].map(([k, n]) => `<button class="${S.consultRead === k ? "on" : ""}" data-act="cread" data-k="${k}">${n}</button>`).join("")}</div>${list.length ? list.map((p) => `<button class="consult-row" data-act="cpick" data-id="${p.id}"><span class="pav">${esc(p.name.slice(0, 1))}</span><div class="grow"><div class="between"><b>${esc(p.name)}</b><span class="sub">${esc(p.left || "")}</span></div><div class="sub">${esc(p.gender)} ${p.age}岁 · ${esc(p.complaint)}</div><div class="row" style="margin-top:6px">${tag(p.status)} ${p.flag === "rx" ? '<span class="tag brand">待开方</span>' : ""} ${p.unread ? '<span class="tag danger">未读</span>' : ""} ${p.marked ? '<span class="tag brand">已标记</span>' : ""}</div></div>${p.status === "待接诊" ? `<span class="btn btn-primary" data-act="accept" data-id="${p.id}">接诊</span>` : ""}</button>`).join("") : `<div class="empty">暂无新咨询</div>`}</div>`;
    const searchIco = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/></svg>`;
    const bookIco = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 5.5h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a1.5 1.5 0 0 1-1.5-1.5v-12A1.5 1.5 0 0 1 6 5.5z"/><path d="M6 5.5v13"/><circle cx="13.2" cy="10.2" r="1.7"/><path d="M10.6 14.6c.4-1.3 1.3-2 2.6-2s2.2.7 2.6 2"/></svg>`;
    return frame({ title: "咨询", tab: "consult", side: `<a class="nav-ico" href="#/search" aria-label="搜索">${searchIco}</a><a class="nav-ico" href="#/patient/book" aria-label="通讯录">${bookIco}</a>`, body });
  }
  function viewChat(id) {
    const p = patient(id);
    S.consultId = p.id;
    const msgs = S.msgs[p.id] || [];
    const rxs = S.prescriptions.filter((x) => x.patient === p.name);
    const tabs = `<div class="utabs subline" style="padding:0 14px;background:#fff">${[["talk", "会话"], ["record", "病历"]].map(([k, n]) => `<button class="${S.chatTab === k ? "on" : ""}" data-act="chat-tab" data-k="${k}">${n}</button>`).join("")}</div>`;
    const cards = rxs.slice(0, 1).map((x) => `<div class="bubble"><b>处方</b><div class="sub">${esc(p.name)} · ${esc(x.disease)}</div><div class="sub">${esc(x.form)} · ${esc(x.herbs)}</div><a href="#/rx/detail/${x.id}">查看处方</a></div>`).join("");
    const bought = S.orders.find((o) => o.patient === p.name && !o.kind.includes("问诊"));
    const orderCard = bought ? `<div class="bubble">患者已按方购药，<a href="#/order/${bought.id}">点击查看订单</a></div>` : "";
    const talk = `<div class="stream">${msgs.map((m) => `<div class="bubble${m.me ? " me" : ""}">${esc(m.text)}<span class="time">${esc(m.time)}</span></div>`).join("") || `<div class="empty">还没有消息</div>`}${cards}${orderCard}</div>`;
    const record = `<div class="stream"><div class="card"><b>${esc(p.name)}</b><p class="sub">${esc(p.gender)} ${p.age}岁 · ${esc(p.phone)}</p><div class="kv"><span>整体情况</span><b>${esc(S.chartNote[p.id] || "无")}</b></div><p>${esc(p.complaint)}</p><button class="btn btn-ghost btn-block" data-act="chart-add" data-id="${p.id}">补充病历</button>${rxs.map((x) => `<a class="cell" href="#/rx/detail/${x.id}"><div style="flex:1"><b>${esc(x.form)}</b><div class="sub">${esc(x.herbs)}</div></div>${tag(x.status)}</a>`).join("") || `<p class="sub">暂无病历信息</p>`}</div></div>`;
    const markBar = `<div class="between" style="padding:8px 14px 0"><span class="sub">${p.marked ? "已标记，可在咨询里筛选" : "标记后可在咨询里筛选"}</span><button class="btn btn-text" data-act="toggle-mark" data-id="${p.id}">${p.marked ? "取消标记" : "标记"}</button></div>`;
    const body = markBar + tabs + (S.chatTab === "record" ? record : talk);
    const toolMap = { inquiry: "inquiry", tcm: "tcm", phone: "phone", "gift-msg": "gift", feedback: "feedback", west: "west", exam: "exam", "plan-edit": "plan", goods: "goods", phrase: "phrase", file: "file", summary: "summary", sum: "sum", ai: "ai", report: "report", gene: "gene", "face-report": "face", image: "image", location: "location", video: "video", cancel: "cancel" };
    const toolOn = S.toolOn || {};
    const tools = [["问诊单", "inquiry"], ["开具处方", "tcm"], ["电话", "phone"], ["赠送消息", "gift-msg"], ["用药反馈", "feedback"], ["西药建议", "west"], ["检查检验", "exam"], ["诊疗方案", "plan-edit"], ["商品推荐", "goods"], ["快捷话术", "phrase"], ["患者档案", "file"], ["智能总结", "summary"], ["问诊小结", "sum"], ["数字分身", "ai"], ["检验报告", "report"], ["基因报告", "gene"], ["舌面诊", "face-report"], ["图片", "image"], ["患者定位", "location"], ["视频通话", "video"], ["退诊", "cancel"]].filter(([, k]) => toolOn[toolMap[k]] !== false);
    const ended = p.status === "已结束";
    const foot = ended
      ? `<div class="dock"><p class="note">这次问诊已结束，患者不能继续追问。</p><button class="btn btn-primary btn-block" data-act="rx-for" data-id="${p.id}">再次开方</button></div>`
      : `<div class="composer"><div class="tool-row">${tools.map(([n, k]) => `<button class="chip" data-act="ctool" data-k="${k}">${n}</button>`).join("")}</div><div class="between"><textarea data-bind="draft" placeholder="输入消息">${esc(S.draft)}</textarea><button class="btn btn-primary" data-act="send-msg">发送</button></div></div>`;
    const side = p.status === "待接诊" ? `<button class="btn btn-text" data-act="accept" data-id="${p.id}">接诊</button>` : (ended ? `<span class="sub">已结束</span>` : `<button class="btn btn-text" data-act="end-consult">结束</button>`);
    return frame({ title: p.name, back: "/consult", side, body, foot, fill: true });
  }

  function viewRxHub() {
    const hubOn = S.rxHub || {};
    const hubKey = { "面对面开方": "face", "线上开方": "online", "西药开方": "west", "拍方": "photo", "常用方": "common", "开方设置": "settings", "AI辅助": "ai", "选患者": "patient" };
    const items = [
      ["面对面开方", "先选线下患者", "/rx/face"], ["线上开方", "药房、药材、诊金", "/rx/online"], ["西药开方", "诊断、药品和用法", "/rx/west"],
      ["拍方", "上传照片给药房划价", "/rx/photo"], ["常用方", "调用或保存", "/rx/common"],
      ["开方设置", "默认诊金和可见范围", "/rx/settings"],
      ["AI辅助", "先整理辨证要点", "/clone"], ["选患者", "从患者列表开方", "/patient"]
    ].filter(([n]) => hubOn[hubKey[n]] !== false);
    return frame({ title: "开方", back: "/studio", body: `<div class="card">${items.map(([n, d, h]) => `<a class="cell" href="#${h}"><span class="ico">${n.slice(0, 1)}</span><div style="flex:1"><b>${n}</b><div class="sub">${d}</div></div></a>`).join("")}</div><div class="card"><a class="cell" href="#/rx/wait"><b>待开方</b><span>查看</span></a><p class="sub">开方后患者会从列表移出。不需要开方时，可以在列表里移出。</p></div>` });
  }
  function waitRows() {
    const type = S.waitType;
    const rows = [];
    if (!type || type === "问诊未开方") S.patients.filter((p) => p.flag === "rx").forEach((p) => rows.push({ kind: "rx", id: p.id, title: p.name, sub: p.complaint }));
    if (!type || type === "最新随访单") S.follows.filter((f) => !f.done).forEach((f) => rows.push({ kind: "follow", title: f.patient, sub: f.text, day: f.day }));
    if (!type || type === "明医好方待开方") (S.protocolWait || []).forEach((pid) => { const m = D.protocols.find((x) => x.id === pid); if (m) rows.push({ kind: "protocol", id: m.id, title: m.name, sub: m.fit }); });
    return rows;
  }
  function viewRxWait() {
    const rows = waitRows();
    const types = ["问诊未开方", "最新随访单", "明医好方待开方"];
    const line = (r) => {
      if (r.kind === "rx") return `<div class="cell"><div style="flex:1"><b>${esc(r.title)}</b><div class="sub">${esc(r.sub)}</div></div><button class="btn btn-primary" data-act="rx-for" data-id="${r.id}">开方</button><button class="btn btn-text" data-act="wait-remove" data-id="${r.id}">移出</button></div>`;
      if (r.kind === "protocol") return `<div class="cell"><div style="flex:1"><b>${esc(r.title)}</b><div class="sub">${esc(r.sub)}</div></div><button class="btn btn-primary" data-act="use-protocol" data-id="${r.id}">开方</button><button class="btn btn-text" data-act="protocol-out" data-id="${r.id}">移出</button></div>`;
      return `<a class="cell" href="#/follow"><div style="flex:1"><b>${esc(r.title)}</b><div class="sub">${esc(r.sub)}</div></div><span class="sub">随访</span></a>`;
    };
    const empty = S.waitType === "明医好方待开方" ? `<div class="empty">还没有待开的明医好方</div><a class="btn btn-ghost btn-block" href="#/protocol">从明医好方加入</a>` : `<div class="empty">您当前没有待开方患者</div>`;
    const body = `<p class="note">开方后患者将移出。如无需开方，可移出患者。</p><div class="filter-bar"><div class="chips">${types.map((t) => `<button class="chip${S.waitType === t ? " on" : ""}" data-act="wait-type" data-k="${t}">${t}</button>`).join("")}</div><button class="btn btn-text" data-act="wait-filter">筛选</button></div><div class="card">${rows.length ? rows.map(line).join("") : empty}</div>`;
    return frame({ title: "待开方", back: "/rx", body });
  }
  function viewRxOnline() {
    const p = patient();
    const ph = pharmacy();
    const sug = (S.rx.herbQ || "").trim();
    const hits = sug ? D.catalog.filter((c) => c.name.includes(sug)).slice(0, 5) : [];
    const cost = herbCost();
    const body = `<div class="card"><div class="between"><b>${esc(p.name)}</b><a href="#/patient">更换</a></div><p class="sub">${esc(p.gender)} · ${p.age}岁 · ${esc(p.phone)}</p><input class="control" data-bind="rx.disease" value="${esc(S.rx.disease)}" style="margin:8px 0"/><input class="control" data-bind="rx.syndrome" value="${esc(S.rx.syndrome)}"/><label class="sub">问诊记录 · 选填，患者不可见</label><textarea class="control" data-bind="rx.record">${esc(S.rx.record)}</textarea></div><div class="card"><div class="sub">剂型和药房</div><select class="control" data-bind="rx.form" data-render="1" style="margin:8px 0">${D.forms.map((f) => `<option ${S.rx.form === f ? "selected" : ""}>${f}</option>`).join("")}</select><button class="cell" data-act="open-pharmacy"><span>${esc(ph.name)}</span><b>更换</b></button><p class="sub">${esc(ph.ship)} · ${ph.decoct ? "代煎 ¥" + (ph.decoctFee || 0) + "/帖" : "不代煎"} · ${(ph.missing || []).some((n) => S.rx.herbs.some((h) => h.name === n)) ? "当前方有缺药" : "当前方药全"}</p></div><div class="card"><div class="between"><b>Rp ${S.rx.herbs.length} 味</b><span class="row"><button class="btn btn-text" data-act="compare-rx">对比</button><a href="#/rx/common">常用方</a></span></div><p class="sub">¥${(cost / (Number(S.rx.days) || 1)).toFixed(2)}/帖 · 共 ${S.rx.days} 帖 · <button class="btn btn-text" data-act="open-detail">查看明细</button></p><div class="row rx-tools"><button class="btn btn-ghost" data-act="open-scale">按倍改量</button><button class="btn btn-ghost" data-act="open-smart">智能录入</button></div>${S.rx.herbs.map((h, i) => `<div class="herb"><button class="btn btn-text" data-act="open-herb-decoct" data-i="${i}">${esc(h.name)}${h.decoct ? " · " + esc(h.decoct) : ""}</button><span class="stepper"><button data-act="dose" data-i="${i}" data-d="-1">−</button><button class="gram" data-act="open-herb-gram" data-i="${i}">${h.dose}g</button><button data-act="dose" data-i="${i}" data-d="1">+</button></span><button class="btn btn-text" data-act="del-herb" data-i="${i}">删</button></div>`).join("")}<div class="field"><input class="control" data-bind="rx.herbQ" data-render="1" placeholder="输入药材" value="${esc(S.rx.herbQ)}"/></div><div class="row">${hits.map((c) => `<button class="btn btn-ghost" data-act="pick-herb" data-name="${esc(c.name)}">${esc(c.name)}</button>`).join("")}</div><a class="btn btn-primary btn-block" href="#/rx/picker">编辑药材</a></div><div class="card"><div class="row"><button class="btn btn-ghost${S.rx.usage === "内服" ? " on" : ""}" data-act="usage" data-v="内服">内服</button><button class="btn btn-ghost${S.rx.usage === "外用" ? " on" : ""}" data-act="usage" data-v="外用">外用</button><button class="btn btn-ghost${S.rx.decoct === "代煎" ? " on" : ""}" data-act="decoct" data-v="代煎">代煎</button><button class="btn btn-ghost${S.rx.decoct === "自煎" ? " on" : ""}" data-act="decoct" data-v="自煎">自煎</button></div><button class="cell" data-act="open-dose"><span>每日帖 / 分次 / 天数</span><b>${S.rx.perDay} / ${S.rx.times} / ${S.rx.days}</b></button><button class="cell" data-act="open-fee"><span>诊金</span><b>${S.rx.fee ? "¥" + S.rx.fee : "免费"}</b></button><button class="cell" data-act="open-visible"><span>患者在线查看</span><b>${esc(visibleShort(S.rx.visible))}</b></button><button class="cell" data-act="open-follow"><span>复诊及随访</span><b>${esc(S.rx.revisit)}</b></button><button class="cell" data-act="open-price"><span>其他设置</span><b>${esc(S.rxSet.priceTier)}</b></button><button class="cell" data-act="open-service"><span>诊后服务</span><b>¥${S.rxSet.serviceFee}</b></button><button class="cell" data-act="open-ship"><span>配送安排</span><b>查看</b></button><label class="sub">医嘱</label><textarea class="control" data-bind="rx.note">${esc(S.rx.note)}</textarea><div class="kv"><span>药材费用</span><b>¥${cost.toFixed(0)}</b></div><p class="note">桃仁超过 10g、细辛超过 3g、附片超过 15g，需要签字后才能发出。</p></div><div class="card"><div class="between"><b>总计</b><b>¥${(cost + Number(S.rx.fee || 0)).toFixed(2)}</b></div><div class="kv"><span>诊金</span><b>${S.rx.fee ? "¥" + Number(S.rx.fee).toFixed(1) : "¥0.0"}</b></div><div class="kv"><span>药价</span><b>单帖 ¥${(cost / (Number(S.rx.days) || 1)).toFixed(2)} × ${S.rx.days} 帖</b></div><p class="note">药费 ¥${cost.toFixed(2)}。${cost < 80 ? "未满 80 元不包邮。" : "已满 80 元，可按药房规则包邮。"}同一药房同一次发出算一单。</p><p class="note">若与用法设置冲突，药房以用法设置为准。药房留言请写在医嘱里。</p></div>`;
    return frame({ title: "线上开方", back: "/rx", side: `<a class="btn btn-text" href="#/history">历史</a><button class="btn btn-text" data-act="clear-herbs">清空</button>`, body, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="send-rx">确认并发送给患者</button></div>` });
  }
  function viewRxPicker() {
    const ph = pharmacy();
    const q = (S.rx.herbQ || "").trim();
    const hits = q ? D.catalog.filter((c) => c.name.includes(q)).slice(0, 8) : [];
    const grams = S.rx.herbs.reduce((sum, h) => sum + Number(h.dose || 0), 0);
    const cost = herbCost();
    const per = cost / (Number(S.rx.days) || 1);
    const del = `<button class="icon-del" data-act="del-herb" data-i="IDX" aria-label="删除"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14"/><path d="M9.5 7V5.6A1.6 1.6 0 0 1 11.1 4h1.8a1.6 1.6 0 0 1 1.6 1.6V7"/><path d="M7.4 7.2 8.1 19a1.4 1.4 0 0 0 1.4 1.3h5a1.4 1.4 0 0 0 1.4-1.3l.7-11.8"/></svg></button>`;
    const rows = S.rx.herbs.map((h, i) => `<div class="herb">${del.replace("IDX", String(i))}<b>${esc(h.name)}${h.decoct ? " · " + esc(h.decoct) : ""}</b><button class="gram" data-act="open-herb-gram" data-i="${i}">${h.dose} g</button></div>`).join("") || `<div class="empty hint">点击下方输入框添加药材</div>`;
    const sug = hits.length ? `<div class="chips">${hits.map((c) => `<button class="chip" data-act="pick-herb" data-name="${esc(c.name)}">${esc(c.name)}</button>`).join("")}</div>` : (q ? `<p class="note">没有这种药材</p>` : "");
    const tools = `<div class="tool-row"><a class="chip" href="#/rx/common">调用常用方</a><button class="chip" data-act="compare-rx">对比处方</button><button class="chip" data-act="open-scale">按倍改量</button><button class="chip" data-act="clear-herbs">清空药材</button></div>`;
    return frame({ title: ph.name, back: "/rx/online", side: `<a class="btn btn-text" href="#/rx/online">保存</a>`, body: `<p class="sub">¥${per.toFixed(2)}/帖 · 共 ${S.rx.herbs.length} 味 ${grams}g · <button class="btn btn-text" data-act="open-detail">查看明细</button></p>${rows}${sug}${tools}`, foot: `<div class="dock herb-dock"><input class="control" data-bind="rx.herbQ" data-render="1" placeholder="请输入药材名、方名" value="${esc(S.rx.herbQ)}"/><button class="btn btn-ghost" data-act="open-smart">智能录入</button></div>` });
  }
  function viewPhoto() {
    const ph = pharmacy();
    const sample = S.photo.sampleOpen ? `<div class="card"><div class="between"><b>拍方图片必须包含</b><button class="btn btn-text" data-act="toggle-sample">收起</button></div><p>患者信息：姓名、性别、年龄</p><p>处方信息：辨病及辨证、药方、用法用量</p><button class="btn btn-ghost" data-act="photo-sample">查看示例</button></div>` : `<button class="btn btn-text" data-act="toggle-sample">展开拍方要求</button>`;
    const body = `<div class="card"><p class="sub">1. 上传处方照片并设置。2. 药房划价后用消息提醒。3. 确认后再发给患者。</p></div><div class="card"><b>患者信息</b><div class="between" style="margin-top:8px"><b>${esc(patient().name)}</b><span class="row"><button class="btn btn-ghost" data-act="open-photo-gender">${esc(S.photo.gender)}</button><button class="btn btn-ghost" data-act="open-photo-age">${S.photo.age} 岁</button></span></div></div><div class="card"><b>选择剂型和药房</b><p style="margin:8px 0">${esc(S.rx.form)} · ${esc(ph.name)}</p><p class="sub">共 ${D.pharmacies.length} 家药房 · ${esc(ph.ship)}</p><button class="btn btn-text" data-act="open-ship">查看配送安排</button><div class="shot">${S.photo.ready ? "<b>已选择处方照片</b>" : "<b>点击拍方</b>"}<button class="btn btn-primary" data-act="photo-upload">${S.photo.ready ? "重新选择" : "选择照片"}</button></div></div>${sample}<div class="card"><label class="sub">备注</label><textarea class="control" data-bind="photo.remark" placeholder="请输入备注">${esc(S.photo.remark)}</textarea></div><div class="card"><div class="between"><b>处方设置</b><button class="btn btn-text" data-act="photo-reset">恢复默认</button></div><button class="cell" data-act="open-fee"><span>诊金</span><b>${S.rx.fee ? "¥" + S.rx.fee : "免费"}</b></button><button class="cell" data-act="open-visible"><span>患者在线查看</span><b>${esc(visibleShort(S.rx.visible))}</b></button><button class="cell" data-act="open-other"><span>其他设置</span><b>${esc(S.rxSet.priceMode)}</b></button>${S.photo.rulesOpen ? `<div class="between"><span class="sub">拍方说明</span><button class="btn btn-text" data-act="toggle-photo-rules">收起</button></div><p class="note">1. 电子处方生成时间为每日 10:00–21:00，过了当天会顺延。2. 照片里的字要能看清；十八反、十九畏和超剂量药材需要签字。3. 一次照片只支持一个处方类型。4. 提交后请在 48 小时内确认，再发给患者。</p>` : `<button class="btn btn-text" data-act="toggle-photo-rules">展开说明</button>`}</div>`;
    return frame({ title: "拍方", back: "/rx", body, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="photo-send">发送给药房划价</button></div>` });
  }
  function viewFace() {
    const who = S.patients.find((p) => p.id === S.face.patientId);
    return frame({ title: "面对面开方", back: "/rx", body: `<div class="card"><b>就诊人</b><p class="sub">选中一位患者，再填写就诊地点。患者也可以先扫码进入工作室。</p><button class="btn btn-ghost btn-block" data-act="face-qr">患者扫码进入</button>${S.patients.map((p) => `<button class="cell" data-act="face-pick" data-id="${p.id}"><span class="pav">${esc(p.name.slice(0, 1))}</span><div style="flex:1"><b>${esc(p.name)}</b><div class="sub">${esc(p.phone)}</div></div>${p.id === S.face.patientId ? '<span class="tag ok">已选</span>' : ""}</button>`).join("")}<a class="btn btn-ghost btn-block" href="#/patient/add">手机号录入</a></div><div class="card"><b>就诊地点</b><p class="sub">当前患者 ${who ? esc(who.name) : "未选择"}</p><button class="cell" data-act="open-region"><span>所在地址</span><b>${esc(S.face.region || "选择地址")}</b></button><label class="sub">详细地址</label><input class="control" data-bind="face.address" value="${esc(S.face.address)}" placeholder="街道、楼牌号等"/></div>`, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="face-ask">确认创建并接诊</button></div>` });
  }
  function viewProtocols(id) {
    if (!id) return frame({ title: "明医好方", back: "/studio", body: `<div class="card">${D.protocols.map((m) => `<a class="cell" href="#/protocol/${m.id}"><div style="flex:1"><b>${esc(m.name)}</b><div class="sub">${esc(m.fit)}</div></div></a>`).join("")}</div>` });
    const m = D.protocols.find((x) => x.id === id);
    if (!m) return frame({ title: "明医好方", back: "/protocol", body: `<div class="empty">没有这张方</div>` });
    return frame({ title: m.name, back: "/protocol", side: `<button class="btn btn-text" data-act="protocol-switch" data-id="${m.id}">切换</button>`, body: `<div class="card"><span class="tag brand">${esc(m.group)}</span><p>${esc(m.fit)}</p><div class="kv"><span>组方思路</span><b>${esc(m.idea)}</b></div><p class="note">购药前不展示克数。直接开方后剂量仍由你确认。</p><div class="row"><button class="btn btn-primary" data-act="use-protocol" data-id="${m.id}">直接开方</button><button class="btn btn-ghost" data-act="poster" data-id="${m.id}">生成海报</button><button class="btn btn-ghost" data-act="${(S.protocolWait || []).includes(m.id) ? "protocol-out" : "protocol-wait"}" data-id="${m.id}">${(S.protocolWait || []).includes(m.id) ? "移出待开方" : "加入待开方"}</button></div></div>` });
  }
  function commonForm(d) {
    const herbs = d.herbs.length ? `<div class="rp-grid">${d.herbs.map((h) => `<span>${esc(h[0])} ${h[1]} g</span>`).join("")}</div>` : "";
    return `<div class="card"><div class="common-line"><span class="sub">方名</span><input class="plain" id="common-name" maxlength="30" placeholder="输入常用方名称，不能超过30个字符" value="${esc(d.name || "")}"/></div><button class="cell" data-act="common-group"><span>分组</span><b class="${d.group ? "val" : "go"}">${esc(d.group || "请选择分组")}</b></button><p class="sub">Rp</p>${herbs}<button class="btn btn-primary btn-block" data-act="edit-common-herbs">${d.herbs.length ? "编辑药材" : "添加药材"}</button><p class="note">特殊煎法只在饮片这类可煎的剂型里生效。</p><div class="common-line"><span class="sub">备注</span><textarea class="plain" id="common-note" rows="1" placeholder="请输入处方备注">${esc(d.note || "")}</textarea></div></div>`;
  }
  function viewCommon() {
    const q = (S.commonQ || "").trim();
    const filter = S.commonFilter || "全部";
    const list = S.commons.filter((c) => {
      if (filter !== "全部" && (c.group || "") !== filter) return false;
      const blob = c.name + (c.note || "") + c.herbs.map((h) => h[0]).join("");
      return !q || blob.includes(q);
    });
    const chips = ["全部"].concat(S.formulaGroups).map((g) => `<button class="chip${filter === g ? " on" : ""}" data-act="common-filter" data-v="${esc(g)}">${esc(g)}</button>`).join("");
    const cards = list.map((c) => `<div class="card common-card"><div class="between"><a href="#/rx/edit/${c.id}"><b>${esc(c.name)}</b></a><button class="btn btn-text" data-act="use-common" data-id="${c.id}">调用</button></div><a href="#/rx/edit/${c.id}"><p>${esc(c.herbs.map((h) => h[0] + " " + h[1] + "g").join("，"))}</p></a></div>`).join("") || `<div class="empty"><b>没有匹配的常用方</b></div>`;
    return frame({ title: "管理常用方", back: "/rx", body: `<input class="control" data-bind="commonQ" data-render="1" placeholder="搜索方名、备注" value="${esc(S.commonQ)}"/><div class="chips">${chips}</div>${cards}`, foot: `<div class="dock stack"><button class="btn btn-ghost btn-block" data-act="save-common">把当前处方存为常用方</button><button class="btn btn-primary btn-block" data-act="common-new">添加常用方</button></div>` });
  }
  function syncCommonDraft() {
    if (!S.commonDraft) return;
    const name = document.getElementById("common-name");
    const note = document.getElementById("common-note");
    if (name) S.commonDraft.name = name.value.trim().slice(0, 30);
    if (note) S.commonDraft.note = note.value;
  }
  function commonBack() { return S.editingCommon === "new" ? "/rx/new" : "/rx/edit/" + (S.editingCommon || ""); }
  function viewCommonHerbsPage() {
    if (!S.commonDraft) S.commonDraft = { name: "", group: "", syndrome: "", note: "", herbs: [] };
    const d = S.commonDraft;
    const q = (S.herbPick || "").trim();
    const hits = q ? D.catalog.filter((c) => c.name.includes(q)).slice(0, 8) : [];
    const del = `<button class="icon-del" data-act="common-del-herb" data-i="IDX" aria-label="删除"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14"/><path d="M9.5 7V5.6A1.6 1.6 0 0 1 11.1 4h1.8a1.6 1.6 0 0 1 1.6 1.6V7"/><path d="M7.4 7.2 8.1 19a1.4 1.4 0 0 0 1.4 1.3h5a1.4 1.4 0 0 0 1.4-1.3l.7-11.8"/><path d="M10.2 11v6M13.8 11v6"/></svg></button>`;
    const rows = d.herbs.map((h, i) => `<div class="herb">${del.replace("IDX", i)}<b>${esc(h[0])}</b><button class="gram" data-act="common-dose-open" data-i="${i}">${h[1]} g</button></div>`).join("") || `<div class="empty"><b>点击下方输入框添加药材</b></div>`;
    const sug = hits.length ? `<div class="chips">${hits.map((c) => `<button class="chip" data-act="common-add-herb" data-name="${esc(c.name)}">${esc(c.name)}</button>`).join("")}</div>` : (q ? `<p class="note">没有这种药材</p>` : "");
    return frame({ title: "常用方药材", back: commonBack(), side: `<button class="btn btn-text" data-act="save-common-herbs">保存</button>`, body: `${rows}${sug}`, foot: `<div class="dock herb-dock"><input class="control" data-bind="herbPick" data-render="1" placeholder="请输入药材名、方名" value="${esc(S.herbPick)}"/><button class="btn btn-ghost" data-act="common-smart">智能录入</button></div>` });
  }
  function viewFormulaGroup() {
    if (!S.commonDraft) S.commonDraft = { name: "", group: "", syndrome: "", note: "", herbs: [] };
    const cur = S.commonDraft.group || "";
    const list = S.formulaGroups.length ? S.formulaGroups.map((g) => `<button class="cell" data-act="pick-formula-group" data-v="${esc(g)}"><span>${esc(g)}</span>${cur === g ? `<span class="tag ok">已选</span>` : ""}</button>`).join("") : `<div class="empty hint">您还没有分组</div>`;
    return frame({ title: "分组", back: commonBack(), side: `<button class="btn btn-text" data-act="save-formula-group">保存</button>`, body: `<div class="card">${list}</div>`, foot: `<div class="dock"><button class="btn btn-ghost btn-block" data-act="ask-formula-group">添加分组</button></div>` });
  }
  function viewCommonNew() {
    if (!S.commonDraft || S.commonDraft.fromId) S.commonDraft = { name: "", group: "", syndrome: "", note: "", herbs: [] };
    S.editingCommon = "new";
    return frame({ title: "添加常用方", backAct: "leave-common", side: `<button class="btn btn-text" data-act="leave-common">保存</button>`, body: commonForm(S.commonDraft) });
  }
  function openCancel() {
    const reasons = (S.cancelReasons && S.cancelReasons.length) ? S.cancelReasons : ["【科室错误】患者选错科室", "【线下就诊】该病情不适合线上诊疗", "【长时间未回复】患者长时间未回复", "其他"];
    const cur = S.cancelReason || reasons[0];
    openModal("退诊", `<p class="sub">选择退诊原因，患者会收到通知。</p>` + picks(reasons, cur, "pick-cancel-reason") + (cur === "其他" ? `<textarea class="control" id="cancel-note" placeholder="请注明原因"></textarea>` : ""), `<button class="btn btn-ghost" data-act="open-complaint">投诉</button><button class="btn btn-primary" data-act="end-yes">确认退诊</button>`, "center");
  }
  function openComplaint() {
    const reasons = (S.complainReasons && S.complainReasons.length) ? S.complainReasons : ["该用户发言不当", "恶意骚扰 / 反复纠缠", "提供虚假信息", "其他"];
    const cur = S.complaintReason || reasons[0];
    const extra = cur === "其他" ? `<textarea class="control" id="complain-note" placeholder="请注明原因" style="margin-top:8px"></textarea>` : "";
    openModal("投诉", `<p class="sub">选择原因后记在这次会话里。</p>` + picks(reasons, cur, "pick-complaint") + extra, `<button class="btn btn-ghost" data-act="open-cancel">返回退诊</button><button class="btn btn-primary" data-act="complaint-yes">确认</button>`, "center");
  }
  function viewRxSettings() {
    const s = S.rxSet;
    const rows = [
      ["饮片默认用法", s.usageReady ? s.decoctMl + "ml/包" : "未设置", "set-usage", "新开空白处方时按此作为默认规格"],
      ["默认药房", (D.pharmacies.find((x) => x.id === s.pharmacy) || D.pharmacies[0]).name, "set-pharmacy", "患者购药时优先使用这家药房"],
      ["默认诊金", s.fee ? "¥" + s.fee : "免费", "set-fee-default", "患者查看处方时需要支付的诊金"],
      ["随访时间", s.revisit, "open-follow", "设置自动随访和复诊提醒"],
      ["患者查看", s.visible, "open-visible", "设置购药前后处方可见性"],
      ["默认药价", s.priceTier, "open-price", "亲友、帮扶和默认药价"],
      ["颗粒剂量", s.granule, "open-granule", "饮片换成颗粒时是否自动换算"]
    ];
    return frame({ title: "开方设置", back: S.returnTo.rxSettings || "/rx", body: `<div class="card"><div class="kv"><span>可同时开具多个处方</span><button class="switch${s.multi ? " on" : ""}" data-act="toggle-multi" aria-label="可同时开具多个处方"></button></div><p class="note">开方页可以同时准备多张处方。</p>${rows.map(([k, v, act, hint]) => `<button class="cell" data-act="${act}"><span>${k}<span class="sub" style="display:block">${hint}</span></span><b>${esc(String(v))}</b></button>`).join("")}<button class="cell" data-act="open-apply"><span>开方默认应用<span class="sub" style="display:block">新开空白处方时应用，或每次开方都应用</span></span><b>${esc(s.applyWhen)}</b></button><div class="kv"><span>患者须按我选的药房购药</span><button class="switch${s.lockPharmacy ? " on" : ""}" data-act="lock-pharmacy" aria-label="锁定药房"></button></div></div>` });
  }

  function viewPatients() {
    if (!S.notifySeen) {
      S.notifySeen = true;
      setTimeout(() => {
        if (!S.modal) openModal("请开启消息通知", `<p>第一时间收到患者发给你的消息。</p><div class="between sheet-line"><span>允许通知</span><span class="switch on" aria-hidden="true"></span></div>`, `<button class="btn btn-primary btn-block" data-act="allow-notify">立即开启</button>`, "center");
      }, 40);
    }
    const q = S.patientQ.trim();
    const list = S.patients.filter((p) => !q || (p.name + p.phone).includes(q));
    return frame({ title: "全部患者", back: S.returnTo.patient || "/mine", side: `<a class="nav-ico" href="#/patient/tags" aria-label="标签"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10.2 3.8h6.2a2 2 0 0 1 2 2v6.2L11.2 19.2a2 2 0 0 1-2.8 0l-3.6-3.6a2 2 0 0 1 0-2.8L10.2 3.8z"/><circle cx="15.1" cy="8.5" r="1.15" fill="currentColor" stroke="none"/></svg></a>`, body: `<input class="control" data-bind="patientQ" data-render="1" placeholder="搜索患者" value="${esc(S.patientQ)}"/><div class="card"><a class="cell" href="#/patient/book"><b>患者通讯录</b><span class="sub">按姓名查找</span></a><a class="cell" href="#/patient/add"><b>手机号录入患者</b></a><a class="cell" href="#/patient/tags"><b>患者标签 / 分组</b></a></div><div class="card">${list.map((p) => `<div class="cell"><a href="#/patient/${p.id}" style="display:flex;gap:10px;flex:1;color:inherit"><span class="pav">${esc(p.name.slice(0, 1))}</span><span style="flex:1"><b>${esc(p.name)}</b> <span class="sub">${esc(p.gender)} ${p.age}岁</span><span class="sub" style="display:block">${esc(p.phone)}</span></span></a><button class="btn btn-text" data-act="scan-follow" data-name="${esc(p.name)}">扫码关注</button></div>`).join("")}</div>` });
  }
  function viewPatient(id) {
    const p = S.patients.find((x) => x.id === id);
    if (!p) return frame({ title: "患者", back: "/patient", body: `<div class="empty">没有这位患者</div>` });
    const rxs = S.prescriptions.filter((x) => x.patient === p.name);
    return frame({ title: p.name, back: "/patient", side: `<a href="#/patient/edit/${p.id}">编辑</a>`, body: `<div class="card kv-plain"><b>${esc(p.name)}</b><p class="sub">${esc(p.gender)} · ${p.age}岁 · ${esc(p.relation || "本人")} · ${esc(p.phone)}</p>${kv([["身份证", esc(p.idNo || "未填写")], ["辨病", esc(p.disease)], ["辨证", esc(p.syndrome)], ["主诉", esc(p.complaint)], ["体重", esc(p.weight || "—")], ["身高", esc(p.height || "—")], ["常住地", esc(p.city || "—")], ["BMI", p.height && p.weight ? (Number(p.weight) / Math.pow(Number(p.height) / 100, 2)).toFixed(1) : "—"], ["渠道", esc(p.channel)], ["过往史", p.historyCheck === "有" ? esc(p.historyDisease || "有") : (p.historyCheck || "未填写")], ["过敏史", p.allergyCheck === "有" ? esc(p.allergyDisease || "有") : (p.allergyCheck || "未填写")]])}<div class="row">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div><div class="row" style="margin-top:10px"><button class="btn btn-primary" data-act="rx-for" data-id="${p.id}">开方</button><a class="btn btn-ghost" href="#/chat/${p.id}">发消息</a></div></div><div class="card link-plain"><a class="cell" href="#/symptom/${p.id}"><b>病史与关键症状</b><span>›</span></a><a class="cell" href="#/patient/diff/${p.id}"><b>鉴别诊断</b><span>›</span></a><a class="cell" href="#/tongue-report/${p.id}"><b>舌面诊报告</b><span>›</span></a><a class="cell" href="#/order/for/${p.id}"><b>问诊与处方订单</b><span>›</span></a><button class="cell" data-act="black-ask" data-id="${p.id}"><b>${S.blacklist.includes(p.id) ? "已在黑名单" : "加入黑名单"}</b><span>›</span></button></div><div class="card"><b>处方与病历</b>${rxs.map((x) => `<a class="cell" href="#/rx/detail/${x.id}"><div style="flex:1"><b>${esc(x.disease)}</b><div class="sub">${esc(x.herbs)}</div></div>${tag(x.status)}</a>`).join("") || `<p class="sub">还没有处方</p>`}</div>` });
  }
  function ensureVisit(p) {
    if (p.historyCheck) return;
    Object.assign(p, { historyCheck: "无", historyDisease: "", allergyCheck: "无", allergyDisease: "", familyCheck: "无", familyDisease: "", liver: "正常", kidney: "正常", conceive: "无", hospital: "", visitResult: "", visitDate: "", illDesc: "" });
  }
  function visitFlag(p, key, label) {
    return `<div class="between sheet-line"><span>${label}</span><span class="row">${["无", "有"].map((v) => `<button class="btn btn-ghost${p[key] === v ? " on" : ""}" data-act="visit-flag" data-id="${p.id}" data-k="${key}" data-v="${v}">${v}</button>`).join("")}</span></div>`;
  }
  function viewPatientEdit(id) {
    const p = patient(id);
    ensureVisit(p);
    const chips = (key, items) => p[key.replace("Disease", "Check")] === "有" ? `<div class="row">${items.map((t) => `<button class="chip" data-act="visit-chip" data-id="${p.id}" data-k="${key}" data-v="${t}">${t}</button>`).join("")}</div><textarea class="control" id="ed-${key}" style="margin:8px 0">${esc(p[key])}</textarea>` : "";
    const history = optList("historyOpts", ["高血压", "糖尿病", "手术", "外伤"]);
    const allergy = optList("allergyOpts", ["青霉素", "花粉", "海鲜"]);
    const family = optList("familyOpts", ["高血压", "糖尿病", "肿瘤"]);
    const organs = optList("organOpts", ["正常", "异常"]);
    const conceive = optList("conceiveOpts", ["无", "备孕", "妊娠", "哺乳"]);
    const choice = (key, label, list) => `<div class="between sheet-line"><span>${label}</span><span class="row">${list.map((v) => `<button class="btn btn-ghost${p[key] === v ? " on" : ""}" data-act="visit-flag" data-id="${p.id}" data-k="${key}" data-v="${v}">${v}</button>`).join("")}</span></div>`;
    return frame({ title: "编辑资料", back: "/patient/" + p.id, body: `<div class="card form-sec"><b>基本信息</b>${[["姓名", "ed-name", p.name], ["手机号", "ed-phone", p.phone], ["身份证号", "ed-id", p.idNo || ""], ["关系", "ed-rel", p.relation || "本人"], ["体重", "ed-weight", p.weight || ""], ["身高 cm", "ed-height", p.height || ""], ["常住地", "ed-city", p.city || ""]].map(([lab, fid, val]) => `<label class="sub">${lab}</label><input class="control" id="${fid}" value="${esc(val)}" style="margin:6px 0 10px"/>`).join("")}</div><div class="card"><b>就诊信息</b>${visitFlag(p, "historyCheck", "过往史")}${chips("historyDisease", history)}${visitFlag(p, "allergyCheck", "过敏史")}${chips("allergyDisease", allergy)}${visitFlag(p, "familyCheck", "家族史")}${chips("familyDisease", family)}${choice("liver", "肝功能", organs)}${choice("kidney", "肾功能", organs)}${p.gender === "女" ? choice("conceive", "妊娠哺乳", conceive) : ""}<label class="sub">病情描述</label><textarea class="control" id="ed-ill" placeholder="请输入病情描述" style="margin:6px 0 10px">${esc(p.illDesc || "")}</textarea></div><div class="card revisit"><b>复诊信息</b><label class="sub">就诊医院</label><input class="control" id="ed-hospital" value="${esc(p.hospital)}" style="margin:6px 0 10px"/><label class="sub">就诊结果</label><input class="control" id="ed-result" value="${esc(p.visitResult)}" placeholder="请输入就诊结果" style="margin:6px 0 10px"/><label class="sub">就诊时间</label><button class="cell" data-act="open-visit-date" data-id="${p.id}"><span>${esc(p.visitDate || "请选择就诊时间")}</span></button><button class="btn btn-primary btn-block" data-act="save-patient" data-id="${p.id}">保存</button></div>` });
  }
  function viewPatientAdd() {
    const q = (S.addQ || "").trim();
    const list = q ? S.patients.filter((p) => (p.name + p.phone).includes(q)) : [];
    const body = `<input class="control" data-bind="addQ" data-render="1" placeholder="搜索患者" value="${esc(q)}"/>${list.length ? `<div class="card">${list.map((p) => `<a class="cell" href="#/patient/${p.id}"><span class="pav">${esc(p.name.slice(0, 1))}</span><div style="flex:1"><b>${esc(p.name)}</b><div class="sub">${esc(p.phone)}</div></div></a>`).join("")}</div>` : `<div class="card empty"><b>暂无数据</b><p>搜不到就点右上角添加。</p></div>`}`;
    return frame({ title: "手机号录入患者", back: "/patient", side: `<button class="btn btn-text" data-act="add-patient-open">添加</button>`, body });
  }
  function viewSearch() {
    const q = (S.findQ || "").trim();
    const scope = S.findScope || "";
    const cats = [["patient", "患者档案"], ["chat", "会话记录"], ["record", "各类病历"], ["voice", "问诊录音"]];
    const show = (k) => !scope || scope === k;
    const people = S.patients.filter((p) => show("patient") && (!q || (p.name + p.complaint + p.phone).includes(q)));
    const talks = S.patients.filter((p) => {
      if (!show("chat")) return false;
      const blob = p.name + p.complaint + (S.msgs[p.id] || []).map((m) => m.text).join("");
      return q ? blob.includes(q) : true;
    });
    const files = S.prescriptions.filter((x) => show("record") && (!q || (x.patient + x.disease + x.syndrome + x.herbs).includes(q)));
    const voices = S.patients.map((p) => {
      const hits = (S.msgs[p.id] || []).filter((m) => /已发起|未接听|语音/.test(m.text));
      return { p, hits };
    }).filter((x) => show("voice") && x.hits.length && (!q || (x.p.name + x.hits.map((m) => m.text).join("")).includes(q)));
    const catRow = `<div class="qgrid">${cats.map(([k, n], i) => `<button class="${scope === k ? "on" : ""}" data-act="find-scope" data-k="${k}"><span class="tile t${i % 3}">${n.slice(0, 1)}</span>${n}</button>`).join("")}</div>`;
    const blocks = [];
    if (show("patient")) blocks.push(`<div class="card"><b>患者档案</b>${people.map((p) => `<a class="cell" href="#/patient/${p.id}"><span class="pav">${esc(p.name.slice(0, 1))}</span><span style="flex:1"><b>${esc(p.name)}</b><span class="sub" style="display:block">${esc(p.complaint)}</span></span></a>`).join("") || `<p class="sub">没有匹配的患者</p>`}</div>`);
    if (show("chat")) blocks.push(`<div class="card"><b>会话记录</b>${talks.map((p) => `<a class="cell" href="#/chat/${p.id}"><span style="flex:1"><b>${esc(p.name)}</b><span class="sub" style="display:block">${esc((S.msgs[p.id] || []).slice(-1)[0] ? (S.msgs[p.id] || []).slice(-1)[0].text : p.complaint)}</span></span></a>`).join("") || `<p class="sub">没有匹配的会话</p>`}</div>`);
    if (show("record")) blocks.push(`<div class="card"><b>各类病历</b>${files.map((x) => `<a class="cell" href="#/rx/detail/${x.id}"><span style="flex:1"><b>${esc(x.patient)} · ${esc(x.disease)}</b><span class="sub" style="display:block">${esc(x.herbs)}</span></span></a>`).join("") || `<p class="sub">没有匹配的病历</p>`}</div>`);
    if (show("voice")) blocks.push(`<div class="card"><b>问诊录音</b>${voices.map((x) => `<a class="cell" href="#/chat/${x.p.id}"><span style="flex:1"><b>${esc(x.p.name)}</b><span class="sub" style="display:block">${esc(x.hits[x.hits.length - 1].text)}</span></span></a>`).join("") || `<p class="sub">还没有问诊录音。电话或视频未接通时，会记在对应会话里。</p>`}</div>`);
    const idle = !q && !scope;
    const body = `<input class="control" data-bind="findQ" data-render="1" placeholder="患者、会话、病历、录音" value="${esc(S.findQ || "")}"/>${catRow}${idle ? `<p class="note" style="text-align:center">在这里可以搜索到患者档案、会话记录、各类病历和问诊录音。</p>` : blocks.join("")}`;
    return frame({ title: "搜索", back: "/consult", side: `<button class="btn btn-text" data-act="find-clear">取消</button>`, body });
  }
  function viewQueue(kind) {
    if (kind === "wait") {
      const list = S.patients.filter((p) => p.status === "待接诊");
      const note = "以下患者已购买你的问诊，或仅支付了问诊费，或尚未开始问诊，或已发消息等你回复。回复一条消息后，算接诊成功。";
      const body = `<p class="note">${note}</p>${list.length ? `<div class="card">${list.map((p) => `<div class="cell"><span class="pav">${esc(p.name.slice(0, 1))}</span><div style="flex:1"><b>${esc(p.name)}</b><div class="sub">${esc(p.complaint)}</div></div><button class="btn btn-primary" data-act="accept" data-id="${p.id}">接诊</button></div>`).join("")}</div>` : `<div class="card empty"><b>暂无待接诊患者</b></div>`}`;
      return frame({ title: "待接诊", back: "/consult", body });
    }
    const video = kind === "video";
    const title = video ? "待视频" : "待通话";
    const match = (p) => video ? (p.type === "视频问诊" || p.flag === "video") : p.type === "电话问诊";
    const waiting = S.patients.filter((p) => p.status !== "已结束" && match(p));
    const done = S.patients.filter((p) => p.status === "已结束" && match(p));
    const note = video
      ? "发起后记在会话里。原型不会真正接通，未接听可以改用文字继续。"
      : "发起后记在会话里。原型不会真正接通，未接听可以改用文字继续。";
    const row = (p, live) => `<div class="cell"><span class="pav">${esc(p.name.slice(0, 1))}</span><div style="flex:1"><b>${esc(p.name)}</b><div class="sub">${esc(p.complaint)}</div></div>${live ? `<button class="btn btn-primary" data-act="call-go" data-k="${video ? "video" : "phone"}" data-id="${p.id}">发起</button>` : `<a class="btn btn-ghost" href="#/chat/${p.id}">查看会话</a>`}</div>`;
    const body = `<p class="note">${note}</p>${waiting.length ? `<div class="card">${waiting.map((p) => row(p, true)).join("")}</div>` : `<div class="card empty"><b>暂无${title}患者</b><p>没有等待中的患者时，可以先看已结束的会话。</p></div>`}${done.length ? `<div class="sec"><b>已结束</b></div><div class="card">${done.map((p) => row(p, false)).join("")}</div>` : ""}`;
    return frame({ title, back: "/consult", body });
  }
  function viewAnnounce() {
    return frame({ title: "编辑公告", back: "/studio-set", side: `<button class="btn btn-text" data-act="save-announce">保存</button>`, body: `<div class="card"><p class="sub">公告会出现在患者打开工作室的时候。</p><textarea class="control" id="announce-text" style="min-height:140px">${esc(S.announce || "")}</textarea></div>` });
  }
  function viewFollowAdd() {
    const who = S.patients.find((p) => p.id === (S.followWho || S.consultId)) || patient();
    const day = "2026-12-" + String(S.followDay).padStart(2, "0") + (S.followDay === 7 ? "（今天）" : "");
    const options = S.patients.map((p) => `<option value="${p.id}" ${p.id === who.id ? "selected" : ""}>${esc(p.name)}</option>`).join("");
    return frame({ title: "添加随访计划", back: "/follow", body: `<div class="card">${kv([["日期", day]])}<label class="sub">随访对象</label><select class="control" id="follow-who" style="margin:6px 0 10px">${options}</select><label class="sub">随访内容</label><textarea class="control" id="follow-text" placeholder="例如：询问饭后胀是否减轻" style="min-height:88px">${esc(S.followPlanText || "")}</textarea><div class="kv"><span>系统自动发送随访</span><button class="switch${S.followAuto ? " on" : ""}" data-act="toggle-follow-auto-page" aria-label="系统自动发送随访"></button></div></div>`, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="follow-plan-save">添加</button></div>` });
  }
  function viewTags() {
    return frame({ title: "标签", back: "/patient", body: `<div class="card"><div class="between"><b>标签</b><button class="btn btn-text" data-act="ask-tag">新建</button></div><div class="row">${S.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>${S.patients.map((p) => `<div class="cell"><b style="width:72px">${esc(p.name)}</b><div class="row">${S.tags.slice(0, 4).map((t) => `<button class="chip${p.tags.includes(t) ? " on" : ""}" data-act="toggle-tag" data-id="${p.id}" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div></div>`).join("")}</div><div class="card"><div class="between"><b>分组</b><button class="btn btn-text" data-act="ask-group">添加</button></div>${S.groups.map((g) => `<a class="cell" href="#/patient/group/${encodeURIComponent(g)}"><span style="flex:1"><b>${esc(g)}</b></span><span class="sub">${(S.groupMembers[g] || []).length} 人</span></a>`).join("")}</div>` });
  }
  function viewFollow() {
    const days = ["日", "一", "二", "三", "四", "五", "六"];
    const who = patient();
    const feels = (S.feels && S.feels.length) ? S.feels : ["基本痊愈", "部分好转", "几乎无变化", "我未按医嘱服药"];
    const form = `<div class="card"><p class="follow-split">以下为患者填写部分</p><b>随访对象</b><p class="sub">患者姓名、性别、年龄</p><p>${esc(who.name)} · ${esc(who.gender)} · ${who.age}岁</p><b>服药后的诊疗对您是否有帮助？</b><div class="choice">${feels.map((n) => `<button class="btn btn-ghost${S.followFeel === n ? " on" : ""}" data-act="follow-feel" data-v="${n}">${n}</button>`).join("")}</div><label class="sub">补充用药后身体情况或症状</label><textarea class="control" id="follow-note" maxlength="200" placeholder="可补充自上一次看诊用药后的身体情况或症状变化（选填）">${esc(S.followNote || "")}</textarea><div class="between"><span></span><span class="sub" id="follow-count">${(S.followNote || "").length}/200</span></div>${S.followNeedPhoto === false ? "" : `<p>请上传您当前的舌苔和舌底照片</p><button class="btn btn-ghost" data-act="follow-photo">${S.followPhoto ? "已选择舌苔照片" : "选择照片"}</button>${S.followPhoto ? `<p class="sub">照片只留在这次预览里，发送随访单时会一起说明。</p>` : ""}`}${S.followAsk ? `<p class="note">${esc(S.followAsk)}</p>` : ""}</div>`;
    return frame({ title: "随访", back: "/studio", body: `<div class="card"><b>2026年12月</b><div class="cal" style="margin-top:8px">${days.map((d) => `<span class="sub">${d}</span>`).join("")}${Array.from({ length: 31 }, (_, i) => i + 1).map((d) => `<button class="${S.followDay === d ? "on" : ""} ${S.follows.some((f) => f.day === d) ? "has" : ""}" data-act="follow-day" data-d="${d}">${d === 7 ? "今" : d}</button>`).join("")}</div></div><div class="card"><b>${S.followDay} 日</b>${S.follows.filter((f) => f.day === S.followDay).map((f) => `<div class="cell"><div style="flex:1"><b>${esc(f.patient)}</b><div class="sub">${esc(f.text)}</div></div><button class="btn btn-text" data-act="follow-edit" data-day="${f.day}" data-text="${esc(f.text)}">编辑</button><button class="btn btn-text" data-act="follow-done" data-day="${f.day}" data-text="${esc(f.text)}">${f.done ? "已完成" : "完成"}</button></div>`).join("") || `<p class="sub">这一天还没有随访。</p>`}<button class="btn btn-primary btn-block" data-act="open-follow-plan">添加随访计划</button></div>${form}`, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="send-follow-ask">现在发送随访单</button></div>` });
  }
  function viewFollowEdit() {
    const hit = S.followEdit;
    const f = hit && S.follows.find((x) => x.day === hit.day && x.text === hit.text);
    if (!f) return frame({ title: "编辑随访计划", back: "/follow", body: `<div class="empty">没有这条随访</div>` });
    const day = "2026-12-" + String(f.day).padStart(2, "0");
    return frame({ title: "编辑随访计划", back: "/follow", side: `<button class="btn btn-text" data-act="follow-save">保存</button>`, body: `<div class="card">${kv([["主档案", esc(f.patient)], ["就诊人", esc(f.patient)], ["日期", day]])}<label class="sub">随访内容</label><textarea class="control" id="follow-edit-text" style="min-height:88px;margin:6px 0 10px">${esc(f.text)}</textarea><div class="kv"><span>系统自动发送随访</span><button class="switch${f.auto !== false ? " on" : ""}" data-act="follow-auto" aria-label="系统自动发送随访"></button></div><button class="btn btn-danger btn-block" data-act="follow-del-ask">删除</button></div>` });
  }
  function viewBook() {
    const extra = [
      { name: "方东云", gender: "女", age: 63, phone: "15639933331", how: "好友关注" },
      { name: "付素雅", gender: "女", age: 29, phone: "15538186293", how: "好友关注" }
    ];
    const mine = S.patients.map((p) => ({ name: p.name, gender: p.gender, age: p.age, phone: p.phone, how: p.source === "扫码关注" ? "扫码关注" : "好友关注", id: p.id }));
    const q = (S.bookQ || "").trim();
    const list = extra.concat(mine).filter((p) => !q || (p.name + p.phone).includes(q));
    const letter = (name) => ({ 李: "L", 荆: "J", 孙: "S", 小: "X", 远: "Y", 方: "F", 付: "F", 张: "Z", 王: "W", 赵: "Z" }[name.slice(0, 1)] || "#");
    const groups = {};
    list.forEach((p) => { const k = letter(p.name); (groups[k] || (groups[k] = [])).push(p); });
    const allKeys = Object.keys(groups).sort();
    const keys = allKeys.filter((k) => !S.bookLetter || k === S.bookLetter);
    const body = `<input class="control" data-bind="bookQ" data-render="1" placeholder="搜索患者" value="${esc(S.bookQ)}"/><div class="row" style="margin-bottom:8px">${allKeys.map((k) => `<button class="chip${S.bookLetter === k ? " on" : ""}" data-act="book-letter" data-k="${k}">${k}</button>`).join("")}</div><div class="card">${keys.map((k) => `<div class="sub">${k}</div>${groups[k].map((p) => `<button class="cell" data-act="open-book" data-id="${esc(p.id || "")}" data-name="${esc(p.name)}" data-phone="${esc(p.phone)}" data-how="${esc(p.how)}"><span class="pav">${esc(p.name.slice(0, 1))}</span><span style="flex:1"><b>${esc(p.name)}</b><span class="sub" style="display:block">${esc(p.gender)} ${p.age}岁 · ${esc(p.phone)}</span></span><span class="tag">${esc(p.how)}</span></button>`).join("")}`).join("") || `<div class="empty">没有匹配的联系人</div>`}</div>`;
    return frame({ title: "患者通讯录", back: "/patient", body });
  }
  function viewProfile() {
    return frame({ title: "个人信息", back: "/mine", side: `<button class="btn btn-text" data-act="preview-home">预览主页</button>`, body: `<div class="card"><div class="row"><span class="avatar">${esc(D.doctor.name.slice(0, 1))}</span><div><b>${esc(D.doctor.name)}</b><div class="sub">${esc(D.doctor.title)}</div></div></div>${kv([["性别", esc(D.doctor.gender)], ["地区", esc(D.doctor.region)]])}<div class="kv"><span>医疗机构</span><b>${esc(D.doctor.org)}</b></div><div class="kv"><span>对患者展示机构</span><button class="switch${S.showOrg ? " on" : ""}" data-act="toggle-org-show" aria-label="对患者展示机构"></button></div><p class="note">基本信息不在这里改。需要改姓名、地区或机构，请联系助理。</p><button class="btn btn-text" data-act="open-cs">联系助理修改</button></div><div class="card"><b>完善证照资料</b><p class="sub">根据互联网诊疗管理办法，线上执业需要提交相关证照。</p><a class="btn btn-primary btn-block" href="#/certs">去完善</a></div><div class="card"><b>简介</b><p class="sub">${esc(S.intro || "完善个人介绍，能让患者更信任你。")}</p><a class="btn btn-ghost btn-block" href="#/profile/intro">${S.intro ? "编辑简介" : "添加简介"}</a></div><div class="card"><b>擅长</b><p class="sub">${esc(S.skill || "添加专业领域，让患者更快了解你。")}</p><a class="btn btn-ghost btn-block" href="#/profile/skill">${S.skill ? "编辑擅长" : "添加擅长"}</a></div>` });
  }
  function viewPoster(id) {
    const m = D.protocols.find((x) => x.id === id) || D.protocols[0];
    const tpls = (S.posterNames && S.posterNames.length) ? S.posterNames : ["暖杏", "新绿", "澄蓝", "麦黄"];
    return frame({ title: "生成海报", back: "/protocol/" + m.id, body: `<div class="chips">${tpls.map((n, i) => `<button class="chip${S.posterTpl === i ? " on" : ""}" data-act="poster-tpl" data-i="${i}">模版${["一", "二", "三", "四"][i]}</button>`).join("")}</div><div class="poster-card poster-t${S.posterTpl}"><div class="sub">${esc(tpls[S.posterTpl])}</div><b>${esc(m.name)}</b><p>${esc(m.fit)}</p>${S.posterOrg ? `<p class="sub">${esc(D.doctor.name)} · ${esc(D.doctor.org)} · 中医科</p>` : ""}<p class="sub">${S.posterPrice ? "价格在患者购药时显示" : "海报不展示价格"}</p></div><div class="card"><b>展示以下信息</b><div class="kv"><span>机构及科室</span><button class="switch${S.posterOrg ? " on" : ""}" data-act="poster-flag" data-k="posterOrg" aria-label="机构及科室"></button></div><div class="kv"><span>价格</span><button class="switch${S.posterPrice ? " on" : ""}" data-act="poster-flag" data-k="posterPrice" aria-label="价格"></button></div></div><div class="row"><button class="btn btn-primary" data-act="share-card" data-m="发送到微信">发送到微信</button><button class="btn btn-ghost" data-act="share-card" data-m="保存到相册">保存到相册</button></div>` });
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
    const rows = S.articles.map((a) => `<a class="cell" href="#/article/${a.id}"><div style="flex:1"><b>${esc(a.title)}</b><div class="sub">${esc(a.body)}</div></div></a>`).join("") || `<div class="empty hint">还没有患教文章</div>`;
    return frame({ title: "患教文章", back: S.returnTo.article || "/mine", body: `<div class="card">${rows}</div>`, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="article-new">写一篇</button></div>` });
  }
  function viewArticle(id) {
    const a = S.articles.find((x) => x.id === id);
    if (!a) return frame({ title: "患教文章", back: "/article", body: `<div class="empty">没有这篇文章</div>` });
    return frame({ title: a.title, back: "/article", side: `<a href="#/article/edit/${a.id}">编辑</a>`, body: `<div class="card"><div class="between"><span class="tag${a.status === "已发布" ? " ok" : " warn"}">${esc(a.status)}</span><span class="sub">${esc(a.time || "")}</span></div><p>${esc(a.body)}</p><button class="btn btn-ghost btn-block" data-act="article-toggle" data-id="${a.id}">${a.status === "已发布" ? "下架" : "发布"}</button></div>` });
  }
  function viewArticleEdit(id) {
    const a = id ? S.articles.find((x) => x.id === id) : null;
    if (id && !a) return frame({ title: "编辑文章", back: "/article", body: `<div class="empty">没有这篇文章</div>` });
    const key = id || "new";
    if (!S.articleDraft || S.articleDraft.fromId !== key) S.articleDraft = { fromId: key, title: a ? a.title : "", body: a ? a.body : "" };
    const d = S.articleDraft;
    return frame({ title: a ? "编辑文章" : "写文章", back: a ? "/article/" + a.id : "/article", body: `<div class="card form-sec"><b>${a ? "编辑" : "新文章"}</b><label class="sub">标题</label><input class="control" id="article-title" maxlength="40" placeholder="文章标题" value="${esc(d.title)}" style="margin:6px 0 10px"/><label class="sub">正文</label><textarea class="control" id="article-body" maxlength="1000" placeholder="写给患者看的调理说明" style="min-height:160px">${esc(d.body)}</textarea></div>`, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="save-article" data-id="${esc(key)}">保存</button></div>` });
  }
  function viewStudioSet() {
    const s = S.studioSet;
    const toggles = [
      ["freeConsult", "免费咨询", "线上义诊时不再收取问诊费"],
      ["autoReply", "关注后自动回复", "患者关注后自动发送欢迎语"],
      ["gift", "接受实物锦旗", "患者可以赠送实物锦旗"],
      ["giftFee", "电子锦旗可附费用", "关闭后只能赠送免费的电子锦旗"],
      ["advance", "预支绩效", "可选择提前预支，到账仍以结算为准"]
    ];
    return frame({ title: "工作室设置", back: S.returnTo["studio-set"] || "/mine", body: `<div class="card"><a class="cell" href="#/inquiry-set"><b>问诊设置</b><span>费用和时长</span></a><a class="cell" href="#/paycode"><b>收款码</b><span>线下收款</span></a><a class="cell" href="#/rx/settings"><b>开方设置</b><span>诊金、药房</span></a><a class="cell" href="#/server"><b>服务设置</b><span>话术和方案</span></a><a class="cell" href="#/broker"><b>绑定经纪人</b><span>预约和对账</span></a><a class="cell" href="#/coupon"><b>问诊优惠券</b><span>发给患者</span></a>${toggles.map(([k, n, hint]) => `<div class="kv"><span>${n}<span class="sub" style="display:block">${hint}</span></span><button class="switch${s[k] ? " on" : ""}" data-act="studio-toggle" data-k="${k}" aria-label="${n}"></button></div>`).join("")}<div class="kv"><span>接诊提示</span><button class="switch${S.consultTip ? " on" : ""}" data-act="toggle-tip" aria-label="接诊提示"></button></div><a class="cell" href="#/announce"><span>公告<span class="sub" style="display:block">患者打开工作室时看到</span></span><b class="${S.announce ? "val" : "go"}">${S.announce ? "已填写" : "去填写"}</b></a><button class="cell" data-act="open-welcome"><span>欢迎语<span class="sub" style="display:block">关注后自动发给患者</span></span><b class="${S.welcome ? "val" : "go"}">${S.welcome ? "已填写" : "去填写"}</b></button><button class="cell" data-act="open-quiet"><span>免打扰时间<span class="sub" style="display:block">这段时间不收消息提醒</span></span><b>${esc(s.quiet)}</b></button></div>` });
  }
  function viewInquirySet() {
    const s = S.inquirySet;
    return frame({ title: "问诊方式和费用", back: "/studio-set", body: `<div class="card"><button class="cell" data-act="open-text-fee"><span>问诊费用</span><b>¥${s.textFee}</b></button><button class="cell" data-act="open-cap"><span>每日接诊上限</span><b>${esc(s.textCap)}</b></button><div class="kv"><span>诊前、诊后提问</span><button class="switch${s.askAround ? " on" : ""}" data-act="toggle-ask" aria-label="诊前诊后提问"></button></div><p class="note">问诊前和问诊后的沟通、指导。</p><div class="kv"><span>就诊人信息必填</span><button class="switch${s.infoRequired ? " on" : ""}" data-act="toggle-info" aria-label="就诊人信息必填"></button></div><button class="cell" data-act="open-free"><span>免费提问条数</span><b>${esc(s.freeCount)}</b></button><button class="cell" data-act="open-paid-fee"><span>付费提问<span class="sub" style="display:block">免费提问用完后，需付费提问</span></span><b>${s.paidFee === "未设置" ? "去设置" : esc(s.paidFee)}</b></button><button class="cell" data-act="open-paid-days"><span>付费提问有效期</span><b>${esc(s.paidDays)}</b></button><p class="note">设置后将在患者选择问诊方式时优先推荐</p>${["图文问诊", "电话问诊", "视频问诊"].map((n) => `<button class="cell" data-act="pick-recommend" data-v="${n}"><span>${n}</span>${s.recommend === n ? '<span class="tag ok">已选</span>' : ""}</button>`).join("")}<div class="kv"><span>视频问诊</span><b>¥${s.videoFee}</b></div><button class="btn btn-ghost" data-act="video-fee">切换视频费用</button><button class="cell" data-act="open-revisit-off"><span>复诊问诊优惠<span class="sub" style="display:block">为复诊患者设置优惠</span></span><b>${esc(s.revisitOff)}</b></button><button class="cell" data-act="open-new-off"><span>新患者优惠<span class="sub" style="display:block">为首诊设置不同优惠</span></span><b>${esc(s.newOff)}</b></button><button class="cell" data-act="open-tag-off"><span>个性化标签优惠<span class="sub" style="display:block">按患者标签分别设置</span></span><b>${esc(s.tagOff)}</b></button><button class="cell" data-act="open-minutes"><span>接诊时长</span><b>${s.minutes} 分钟</b></button></div>` });
  }
  function viewText(title, key, back) {
    const val = key === "skill" ? S.skill : S.intro;
    const ph = key === "skill" ? "填写擅长病种和诊疗方向，方便患者了解" : "介绍您的学术背景、从医经历、所获荣誉等信息";
    return frame({ title: "编辑" + title, back, side: `<button class="btn btn-text" data-act="save-text" data-k="${key}">保存</button>`, body: `<div class="card"><textarea class="control" id="long-text" maxlength="1000" placeholder="${ph}" style="min-height:180px">${esc(val)}</textarea><div class="between"><button class="btn btn-text" data-act="clear-text">清空</button><span class="sub" id="text-count">${val.length}/1000</span></div></div>` });
  }
  function certArt(kind) {
    if (kind === "papers") return `<svg viewBox="0 0 280 120" aria-hidden="true"><rect width="280" height="120" fill="none"/><rect x="78" y="22" width="58" height="76" rx="8" fill="#fffaf4" stroke="#e2ae80" stroke-width="2"/><path d="M90 40h34M90 52h24M90 64h28" stroke="#f0c4a4" stroke-width="2" stroke-linecap="round"/><rect x="146" y="30" width="58" height="76" rx="8" fill="#fff" stroke="#e07a32" stroke-width="2"/><circle cx="175" cy="58" r="10" fill="#ffe7cf"/><path d="M168 78h14" stroke="#e2ae80" stroke-width="2" stroke-linecap="round"/></svg>`;
    if (kind === "ready") return `<svg viewBox="0 0 280 120" aria-hidden="true"><rect width="280" height="120" fill="none"/><circle cx="140" cy="58" r="28" fill="#fff" stroke="#86b896" stroke-width="2"/><path d="M128 58l8 8 16-18" fill="none" stroke="#3d8c5a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    return `<svg viewBox="0 0 280 120" aria-hidden="true"><rect width="280" height="120" fill="none"/><path d="M36 96h208" stroke="#f0d7c0" stroke-width="2" stroke-linecap="round"/><rect x="48" y="62" width="28" height="34" rx="3" fill="#f6d7bc"/><rect x="84" y="48" width="22" height="48" rx="3" fill="#f3c9a4"/><rect x="176" y="54" width="26" height="42" rx="3" fill="#f6d7bc"/><rect x="208" y="66" width="20" height="30" rx="3" fill="#f3c9a4"/><circle cx="118" cy="46" r="14" fill="#ffe7cf"/><path d="M104 96V72c0-8 6-12 14-12s14 4 14 12v24" fill="#fff" stroke="#e2ae80" stroke-width="2"/><circle cx="168" cy="42" r="14" fill="#e7f4ea"/><path d="M154 96V70c0-8 6-12 14-12s14 4 14 12v26" fill="#fffaf4" stroke="#86b896" stroke-width="2"/><circle cx="210" cy="40" r="8" fill="none" stroke="#e07a32" stroke-width="2"/><path d="M216 46l8 8" stroke="#e07a32" stroke-width="2" stroke-linecap="round"/></svg>`;
  }
  function viewCerts() {
    const f = S.certForm;
    const arts = ["clinic", "papers", "ready"];
    const slides = (S.certSlides && S.certSlides.length ? S.certSlides : [
      { title: "开通中医工作室", lead: "完成认证后即可在线接诊", caption: "完成认证，开通线上工作室" },
      { title: "提交执业证照", lead: "身份证件、执业证和资格证", caption: "证照齐了再提交审核" },
      { title: "审核后即可接诊", lead: "资料一般在 24 小时内看完", caption: "通过后工作室就可以接诊" }
    ]).map((s, i) => ({ title: s.title, lead: s.lead, caption: s.caption, art: arts[i] || "clinic" }));
    const slide = slides[f.slide] || slides[0];
    const src = S.certPreview.avatar || "";
    const face = src ? `<img src="${src}" alt="">` : esc((f.name || D.doctor.name).slice(0, 1));
    const locked = D.doctor.cert === "审核中" || D.doctor.cert === "已通过";
    const body = `<div class="cert-hero"><h2>${esc(slide.title)}</h2><p class="lead">${esc(slide.lead)}</p><div class="cert-art">${certArt(slide.art)}</div><p class="cert-count">${esc(slide.caption)}</p><div class="cert-dots">${slides.map((_, i) => `<button class="${f.slide === i ? "on" : ""}" data-act="cert-slide" data-i="${i}" aria-label="第${i + 1}张"></button>`).join("")}</div></div><div class="card cert-card"><h3><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="10" cy="11" r="2"/><path d="M7 16c.6-1.4 1.6-2 3-2s2.4.6 3 2"/></svg>身份认证</h3><p class="sub">提交个人信息，开通属于你的个人工作室。</p><div class="cert-line"><span><i>*</i>头像</span><button class="cert-face" data-act="upload-cert" data-k="avatar"><span class="hint">点击更换</span><span class="cert-ava">${face}</span></button></div><div class="cert-line"><span><i>*</i>姓名</span><input class="plain" data-bind="certForm.name" value="${esc(f.name)}"/></div><button class="cert-line" data-act="pick-cert-org"><span><i>*</i>执业机构</span><b>${esc(f.org)}</b></button><div class="cert-line"><button class="id-type" data-act="pick-id-type"><i>*</i>${esc(f.idType)}<svg viewBox="0 0 12 8" width="10" height="8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M1 1.5 6 6l5-4.5"/></svg></button><input class="plain" data-bind="certForm.idNo" placeholder="输入您的证件号码" value="${esc(f.idNo)}"/></div><button class="cert-help" data-act="open-cs">认证遇到问题？助理辅助认证 ›</button></div>`;
    const foot = `<div class="dock cert-dock"><button class="btn btn-primary btn-block" data-act="submit-identity" ${locked ? "disabled" : ""}>${locked ? D.doctor.cert : "提交信息开启认证"}</button><p class="note">个人信息仅用于系统认证，将严格保密。</p></div>`;
    return frame({ title: "开通工作室", back: "/mine", body, foot });
  }
  function viewCertDocs() {
    const c = S.certs;
    const need = S.certNeed || { idCard: true, license: true, qual: true, sign: true, title: false };
    const row = (key, name, ok) => {
      const src = S.certPreview[key] || "";
      const thumb = src ? `<img class="cert-thumb" src="${src}" alt="">` : "";
      return `<button class="cell" data-act="upload-cert" data-k="${key}">${thumb}<span>${name}${need[key] ? "" : "（选填）"}</span><b class="${ok ? "done" : "go"}">${ok ? "已上传" : "去上传"}</b></button>`;
    };
    const note = S.certNote && D.doctor.cert === "已退回" ? `<p class="note">退回说明：${esc(S.certNote)}</p>` : "";
    const locked = D.doctor.cert === "已通过" || D.doctor.cert === "审核中";
    const label = D.doctor.cert === "未提交" ? "提交审核" : D.doctor.cert === "已退回" ? "重新提交" : D.doctor.cert;
    return frame({ title: "证照资料", back: "/certs", body: `<div class="card"><b>上传证照</b><p class="sub">根据互联网诊疗管理办法，线上执业需要提交相关证照。</p>${row("idCard", "身份证件", c.idCard)}${row("license", "执业医师证", c.license)}${row("qual", "医师资格证", c.qual)}${row("sign", "电子签名", c.sign)}${row("title", "职称证明", c.title)}${note}</div>`, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="submit-cert" ${locked ? "disabled" : ""}>${label}</button></div>` });
  }
  function viewMine() {
    S.cloneBack = "";
    const groups = [
      [["个人信息", "/profile"], ["我的资质", "/aptitude"], ["工作室设置", "/studio-set"]],
      [["我的患者", "/patient"], ["我的订单", "/order"], ["我的绩效", "/income"], ["个人医案", "/case"], ["诊疗工具", "/care"], ["患教内容", "/article"], ["通知", "/notify"], ["系统设置", "/setting"]]
    ];
    const n = D.ranges["月"];
    return frame({ title: "我的", tab: "mine", body: `<div class="profile"><div class="studio-head"><a class="row" href="#/profile" style="color:inherit"><span class="avatar">${esc(D.doctor.name.slice(0, 1))}</span><div><b>${esc(D.doctor.name)}</b><div class="sub">${esc(D.doctor.title)} · ${esc(D.doctor.org)} · 中医科</div></div>${tag(D.doctor.cert)}</a></div><div class="stats"><a href="#/stat/patient"><b>${n.patients}</b><span>患者</span></a><a href="#/stat/rx"><b>${n.solution}</b><span>处方</span></a><a href="#/income"><b>¥${n.income}</b><span>收入</span></a></div></div>${groups.map((items) => `<div class="card"><div class="menu">${items.map(([name, href]) => `<a href="#${href}">${name}<span>›</span></a>`).join("")}</div></div>`).join("")}` });
  }
  function menuPage(title, back, items) {
    return frame({ title, back, body: `<div class="card"><div class="menu">${items.map(([name, href]) => `<a href="#${href}">${name}<span>›</span></a>`).join("")}</div></div>` });
  }
  function viewCare() {
    const items = [["药师审方", "/pharmacist"], ["报告解读", "/report"], ["诊疗方案", "/plan/edit"], ["检查检验", "/exam"]];
    if (S.cloneOn !== false) items.push(["数字分身", "/clone"]);
    return menuPage("诊疗工具", "/mine", items);
  }
  function viewCoupon() {
    return frame({ title: "优惠券", back: S.returnTo.coupon || "/mine", body: `<div class="card"><button class="btn btn-ghost" data-act="coupon-new">新建</button>${S.coupons.map((c) => `<div class="cell"><div style="flex:1"><b>${esc(c.name)}</b><div class="sub">${esc(c.off)} · 剩 ${c.stock}</div></div><button class="btn btn-primary" data-act="coupon-send" data-id="${c.id}">发给患者</button></div>`).join("")}</div>` });
  }
  function viewCases() {
    const tab = S.caseTab === "folder" ? "folder" : "list";
    const shown = S.caseSort === "old" ? S.cases.slice().reverse() : S.cases.slice();
    const tabs = `<div class="utabs">${[["list", "医案"], ["folder", "医案夹"]].map(([k, n]) => `<button class="${tab === k ? "on" : ""}" data-act="case-tab" data-k="${k}">${n}</button>`).join("")}</div>`;
    const sort = `<div class="between" style="margin:8px 2px"><button class="btn btn-text" data-act="case-sort">${S.caseSort === "old" ? "最早" : "最近更新"}</button></div>`;
    const list = shown.map((c) => `<a class="cell" href="#/case/${c.id}"><span style="flex:1"><b>${esc(c.name)}</b><span class="sub" style="display:block">${esc(c.patient)} · ${esc(c.symptom)}</span></span></a>`).join("") || `<div class="empty hint">还没有医案</div>`;
    const folders = {};
    shown.forEach((c) => { (folders[c.patient] || (folders[c.patient] = [])).push(c); });
    const folder = Object.keys(folders).map((name) => `<div class="card"><b>${esc(name)}</b>${folders[name].map((c) => `<a class="cell" href="#/case/${c.id}"><span>${esc(c.name)}</span></a>`).join("")}</div>`).join("") || `<div class="empty hint">医案夹是空的</div>`;
    const form = tab === "list" ? `<a class="btn btn-primary btn-block" href="#/case/new">新建医案</a>` : "";
    return frame({ title: "医案", back: S.returnTo.case || "/mine", body: `${tabs}${sort}${tab === "folder" ? folder : `<div class="card">${list}</div>${form}`}` });
  }
  function viewCase(id) {
    const c = S.cases.find((x) => x.id === id);
    if (!c) return frame({ title: "医案", back: "/case", body: `<div class="empty">没有这篇医案</div>` });
    return frame({ title: c.name, back: "/case", side: `<a href="#/case/edit/${c.id}">编辑</a>`, body: `<div class="card">${kv([["患者", esc(c.patient)], ["症状", esc(c.symptom)], ["处方", esc(c.rx || "未填写")], ["小结", esc(c.summary || "未填写")]])}</div>` });
  }
  function viewCaseEdit(id) {
    const c = id ? S.cases.find((x) => x.id === id) : null;
    if (id && !c) return frame({ title: "编辑医案", back: "/case", body: `<div class="empty">没有这篇医案</div>` });
    const key = id || "new";
    if (!S.caseEdit || S.caseEdit.fromId !== key) S.caseEdit = { fromId: key, patient: c ? c.patient : patient().name, name: c ? c.name : "", symptom: c ? c.symptom : "", rx: c ? c.rx : "", summary: c ? c.summary : "" };
    const d = S.caseEdit;
    const options = S.patients.map((p) => `<option ${d.patient === p.name ? "selected" : ""}>${esc(p.name)}</option>`).join("");
    return frame({ title: c ? "编辑医案" : "新建医案", back: c ? "/case/" + c.id : "/case", body: `<div class="card form-sec"><b>医案</b><label class="sub">患者</label><select class="control" id="case-patient" style="margin:6px 0 10px">${options}</select><label class="sub">医案名</label><input class="control" id="case-name" maxlength="40" placeholder="医案名" value="${esc(d.name)}" style="margin:6px 0 10px"/><label class="sub">症状</label><textarea class="control" id="case-symptom" placeholder="主要症状">${esc(d.symptom)}</textarea><label class="sub">处方</label><textarea class="control" id="case-rx" placeholder="方名或药味">${esc(d.rx)}</textarea><label class="sub">小结</label><textarea class="control" id="case-summary" placeholder="诊疗经过">${esc(d.summary)}</textarea></div>`, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="save-case" data-id="${esc(key)}">保存</button></div>` });
  }
  function viewNotify() {
    const plat = S.notices.filter((n) => n.kind === "平台公告");
    const room = S.notices.filter((n) => n.kind !== "平台公告");
    const shown = S.noticeMore ? plat : plat.slice(0, 1);
    const cards = shown.map((n) => `<a class="card" href="#/notify/${n.id}" style="display:block;color:inherit"><div class="between"><b>${esc(n.title)}</b>${n.read ? "" : '<span class="tag danger">未读</span>'}</div><p class="sub">${esc(n.body)}</p><span class="sub">${esc(n.time || "")}</span></a>`).join("") || `<div class="card empty"><b>暂无平台公告</b></div>`;
    const rows = room.map((n) => `<a class="cell" href="#/notify/${n.id}"><div style="flex:1"><b>${esc(n.title)}</b> ${n.read ? "" : '<span class="tag danger">未读</span>'}<div class="sub note-line">${esc(n.body)}</div></div><span class="sub">${esc(n.time || "")}</span></a>`).join("") || `<div class="empty hint">没有工作室消息</div>`;
    const more = plat.length > 1 ? `<button class="btn btn-text" data-act="notice-more">${S.noticeMore ? "收起" : "查看更多"}</button>` : "";
    return frame({ title: "通知", back: S.returnTo.notify || "/mine", side: `<button class="btn btn-text" data-act="read-all">全部已读</button>`, body: `<div class="between"><b>平台公告</b>${more}</div>${cards}<div class="between head"><b>工作室消息</b></div><div class="card">${rows}</div>` });
  }
  function viewNotifyDetail(nid) {
    const n = S.notices.find((x) => x.id === nid);
    if (!n) return frame({ title: "通知", back: "/notify", body: `<div class="empty">没有这条通知</div>` });
    n.read = true;
    const blob = (n.title || "") + (n.body || "");
    const priced = S.orders.find((o) => o.status === "待划价");
    const confirmHref = priced ? `#/order/${priced.id}` : "#/history";
    const confirmText = priced ? "去确认方案" : "去确认处方";
    const next = /收入|绩效|结算/.test(blob) ? `<a class="btn btn-primary btn-block" href="#/income">去看绩效</a>` : (/已提交|提交成功|确认电子处方/.test(blob) ? `<a class="btn btn-primary btn-block" href="${confirmHref}">${confirmText}</a>` : (/拍方/.test(blob) ? `<a class="btn btn-primary btn-block" href="#/rx/photo">去拍方</a>` : (/处方|确认方案/.test(blob) ? `<a class="btn btn-primary btn-block" href="#/history">去确认处方</a>` : (/明医|膏方|立冬/.test(blob) ? `<a class="btn btn-primary btn-block" href="#/protocol">查看膏方</a>` : (/语音|记录/.test(blob) ? `<a class="btn btn-ghost btn-block" href="#/consult">去咨询</a>` : "")))));
    return frame({ title: "通知", back: "/notify", body: `<div class="card"><b>${esc(n.title)}</b><p class="sub">${esc(n.kind || "通知")} · ${esc(n.time || "")}</p><p>${esc(n.body)}</p>${next}</div>` });
  }
  function libTabs() {
    const on = S.classicTab === "digit" ? "digit" : "classic";
    return `<div class="lib-tabs"><button class="${on === "classic" ? "on" : ""}" data-act="classic-tab" data-k="classic">经典</button><i></i><button class="${on === "digit" ? "on" : ""}" data-act="classic-tab" data-k="digit">数字</button></div>`;
  }
  function libIcon(kind) {
    const s = `viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"`;
    const icons = {
      case: `<svg ${s}><path d="M10 34c4-14 8-20 14-20s10 6 14 20"/><path d="M16 16v16M22 12v20M28 14v18M34 18v12"/><path d="M12 30l22-16"/></svg>`,
      formula: `<svg ${s}><path d="M8 16h20v6H8zM10 22h20v6H10zM12 28h20v6H12z"/><circle cx="34" cy="30" r="6"/><path d="M38.2 34.2L43 39"/></svg>`,
      child: `<svg ${s}><circle cx="18" cy="14" r="5"/><path d="M10 34c1-8 4-12 8-12s7 4 8 12"/><circle cx="31" cy="20" r="3.2"/><path d="M26 34c.6-5 2.4-8 5-8s4.4 3 5 8"/></svg>`,
      point: `<svg ${s}><path d="M24 8c6 2 8 8 8 14v16c0 4-3 6-8 6s-8-2-8-6V22c0-6 2-12 8-14z"/><path d="M24 12v28" stroke-dasharray="2 2"/><circle cx="24" cy="20" r="1.6" fill="currentColor"/><circle cx="24" cy="28" r="2.4"/><circle cx="20" cy="26" r="1.3" fill="currentColor"/><circle cx="28" cy="26" r="1.3" fill="currentColor"/></svg>`,
      herb: `<svg ${s}><path d="M16 40c8-2 14-10 16-22"/><path d="M18 28c6-1 10-6 12-12M22 34c6 0 10-4 12-8M14 24c5 2 8 6 8 12"/></svg>`,
      orbit: `<svg ${s}><circle cx="24" cy="26" r="4"/><path d="M18 38c1-6 3-8 6-8s5 2 6 8"/><path d="M34 14a14 14 0 0 1 4 20"/><path d="M38 12l-2 4h4"/><path d="M14 36a14 14 0 0 1-2-16"/><path d="M10 22l2-4H8"/></svg>`,
      meridian: `<svg ${s}><circle cx="24" cy="8" r="3"/><path d="M24 11v6M16 20h16M24 20v16M18 36l6 6 6-6M24 28v4"/><path d="M16 20c-4 4-6 10-4 16M32 20c4 4 6 10 4 16"/></svg>`,
      dong: `<svg ${s}><circle cx="24" cy="22" r="12"/><circle cx="24" cy="22" r="5"/><path d="M24 10v4M24 30v4M12 22h4M32 22h4M15 13l3 3M30 28l3 3M15 31l3-3M30 16l3-3"/><text x="24" y="24" text-anchor="middle" font-size="7" fill="currentColor" stroke="none">童</text></svg>`,
      shanghan: `<svg ${s}><path d="M12 12h22c2 8 2 14 0 24H12c2-10 2-16 0-24z"/><path d="M16 18h12M16 24h12M16 30h8"/></svg>`,
      jingui: `<svg ${s}><path d="M8 14h14c2 8 2 14 0 20H8V14zM40 14H26c-2 8-2 14 0 20h14V14z"/><path d="M28 30c4-6 8-8 12-8"/></svg>`
    };
    return icons[kind] || icons.case;
  }
  function viewDigit() {
    const bars = [["服务", 22, 44], ["特质", 18, 36], ["学术", 16, 32], ["诊疗", 30, 60]];
    return `<div class="card digit-hero"><div class="digit-num"><b>86</b><span>分</span></div><p>超过了 72% 的医师</p><div class="digit-bars">${bars.map(([n, v, h]) => `<span><i style="height:${h}px"></i><em>${n}</em><b>${v}</b></span>`).join("")}</div></div><div class="card"><b>控制台</b><div class="digit-pair"><div><strong>AI<em>「辅助」</em>回复</strong><p>接诊后，数字分身可以自动代替您与患者交流</p></div><div><strong>AI<em>「自动」</em>回复</strong><p>功能开启后，数字分身可以自动接单代替您与患者交流</p></div></div><div class="digit-line"></div><div class="digit-pair digit-switches"><button class="switch${S.agentAssist ? " on" : ""}" data-act="agent-assist" aria-label="辅助回复"></button><button class="switch${S.agentAuto ? " on" : ""}" data-act="agent-auto" aria-label="自动回复"></button></div></div><div class="card"><b>服务能力</b><div class="sub">今日 +2</div><div class="digit-service"><div><span>今日服务人数</span><b>6</b><div class="sub">2026-12-08</div></div><div><span>累计服务人数</span><b>128</b></div><div><span>好评率</span><b>96%</b></div></div></div><div class="card"><b>个人特质</b><p class="sub">由三个维度的得分相加组成</p><a class="cell" href="#/agent/social" style="color:inherit"><div style="flex:1"><b>社交性格</b><div class="sub">社交性格是影响患者是否愿意继续交流的重要因素。得分越高，越容易把问诊进行下去。</div></div><span class="sub">›</span></a></div><div class="card"><b>学术能力</b><p class="sub">上传历史处方或文献，可提升分身的诊疗能力</p>${S.agentFiles.length ? S.agentFiles.map((f) => `<div class="cell"><div style="flex:1"><b>${esc(f.name)}</b><div class="sub">${esc(f.time)}</div></div></div>`).join("") : `<div class="empty" style="padding:20px 8px"><b>暂无诊疗知识文件</b><p>上传成功可获得相应积分</p></div>`}<p class="note">当前数字分身通过已上传文件学习诊疗能力。</p><a class="btn btn-primary btn-block" href="#/agent/knowledge">上传诊疗知识文件</a></div><div class="card"><b>诊疗能力</b><div class="sub">今日 +4</div><div class="digit-ability"><div class="between"><span class="tag">诊疗能力</span><b>脾胃病问诊</b></div><div class="kv"><span>训练难度</span><b class="digit-diff"><i></i><i></i><i></i><i class="off"></i></b></div><div class="kv"><span>今日得分</span><b>4</b></div><div class="row"><button class="btn btn-ghost" data-act="agent-try">体验一下</button><a class="btn btn-ghost" href="#/agent/ability">开启新能力</a><button class="btn btn-primary" data-act="agent-train">前往训练</button></div></div></div>`;
  }
  function viewClassic() {
    const q = (S.classicQ || "").trim();
    const fromAdmin = (S.libs || []).filter((x) => x.on !== false).map((x) => [x.id === "wuyun" ? "orbit" : x.id, x.name]);
    const items = (fromAdmin.length ? fromAdmin : [
      ["case", "涂师医案"], ["formula", "方剂查询"], ["child", "儿童轻抚"],
      ["point", "元气寻穴"], ["herb", "中药知识"], ["orbit", "元气运行轨迹"],
      ["meridian", "十二经络"], ["dong", "董氏奇穴"], ["shanghan", "学伤寒"],
      ["jingui", "金匮要略"]
    ]).filter(([, name]) => !q || name.includes(q));
    const lastRow = items.length - ((items.length % 3) || 3);
    const grid = items.map(([id, name], i) => `<a class="${i < lastRow ? "line" : ""}" href="#${id === "orbit" ? "/wuyun" : "/classic/" + id}"><span class="lib-ico">${libIcon(id)}</span><em>${name}</em></a>`).join("");
    const classic = `<label class="lib-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/></svg><input data-bind="classicQ" data-render="1" placeholder="请输入需要的内容" value="${esc(S.classicQ)}"/></label><div class="lib-board"><div class="lib-grid">${grid || `<div class="empty">没有内容</div>`}</div></div>`;
    return frame({ center: libTabs(), tab: "classic", body: S.classicTab === "digit" ? viewDigit() : classic });
  }
  function viewLibDetail(id) {
    const pages = {
      case: ["涂师医案", "按病证查阅涂师临证思路。原型只保留目录，不替代医案原文。"],
      formula: ["方剂查询", "归脾汤：益气补血，健脾养心。用于心脾两虚之不寐、心悸。剂量由医师酌定。"],
      child: ["儿童轻抚", "小儿推拿常用手法示意。定位和操作以教材为准，不在这里替代手法教学。"],
      point: ["元气寻穴", "足三里，足阳明胃经。健脾和胃。定位与操作以教材为准。"],
      herb: ["中药知识", "黄芪，甘，微温。补气升阳，固表利水。常用参考 10–30g，由医师酌定。"],
      meridian: ["十二经络", "手三阴、手三阳、足三阴、足三阳。此处只标循行名称，不画临床取穴。"],
      dong: ["董氏奇穴", "董氏奇穴按部位分区取穴。此处只作目录，具体穴位以教材为准。"],
      shanghan: ["学伤寒", "《伤寒论》六经辨证的阅读入口。太阳、阳明、少阳、太阴、少阴、厥阴。"],
      jingui: ["金匮要略", "《金匮要略》杂病辨治的阅读入口。原型只保留书名和阅读说明。"]
    };
    const lib = (S.libs || []).find((x) => x.id === id);
    const hit = pages[id];
    if (!hit && !lib) return viewClassicDetail(id);
    const title = (lib && lib.name) || (hit && hit[0]) || "经典";
    const brief = (lib && lib.brief) || (hit && hit[1]) || "";
    const extra = id === "formula" ? `<button class="btn btn-primary" data-act="classic-rx" data-name="归脾汤">写入处方医嘱</button>` : (id === "herb" ? `<a class="btn btn-ghost" href="#/convert">剂量换算</a>` : "");
    return frame({ title: title, back: "/classic", body: `<div class="card"><p>${esc(brief)}</p><p class="note">原型只保留条目说明。</p>${extra}</div>` });
  }
  function viewClassicDetail(id) {
    const c = D.classic.find((x) => x.id === id);
    if (!c) return frame({ title: "经典", back: "/classic", body: `<div class="empty">未找到</div>` });
    return frame({ title: c.name, back: "/classic", body: `<div class="card"><span class="tag">${esc(c.type)}</span><p>${esc(c.brief)}</p><p class="note">原型只保留条目说明。</p>${c.type === "方剂" ? `<button class="btn btn-primary" data-act="classic-rx" data-name="${esc(c.name)}">写入处方医嘱</button>` : ""}</div>` });
  }
  function viewConvert() {
    const rows = (S.convert && S.convert.length) ? S.convert : [{ name: "1分", gram: 0.3 }, { name: "1钱", gram: 3 }, { name: "1两", gram: 30 }, { name: "1斤", gram: 500 }];
    const qian = rows.find((r) => r.name === "1钱");
    const rate = qian ? Number(qian.gram) || 3 : 3;
    const raw = String(S.convertQian || "").trim();
    const n = Number(raw);
    const gram = raw === "" || Number.isNaN(n) ? "" : String(Math.round(n * rate * 10) / 10);
    return frame({ title: "剂量换算", back: "/classic/herb", body: `<div class="card"><b>钱换克</b><p class="sub">古方里的钱、两，换成现在开方用的克。只作参考，剂量仍由你确认。</p><label class="sub">钱</label><input class="control" data-bind="convertQian" data-render="1" inputmode="decimal" placeholder="例如 2" value="${esc(S.convertQian || "")}"/><label class="sub">克</label><p>${gram === "" ? "—" : gram + " g"}</p></div><div class="card">${kv(rows.map((r) => [r.name, r.gram + " g"]))}</div>` });
  }
  function viewWuyun() {
    const tab = S.wuyunTab || "qi";
    const tabs = [["five", "运气五行图"], ["yun", "五运图"], ["qi", "六气图"]].map(([k, n]) => `<button class="chip${tab === k ? " on" : ""}" data-act="wuyun-tab" data-k="${k}">${n}</button>`).join("");
    const w = S.wuyunCfg || { year: "丙午", sitian: "少阴君火", zaiquan: "阳明燥金", suiyun: "水运不及", zhuqi: "太阳寒水" };
    const qiRows = (S.qiCfg && S.qiCfg.length) ? S.qiCfg.map((q) => [q.name, q.range]) : [["厥阴风木", "大寒—春分"], ["少阴君火", "春分—小满"], ["少阳相火", "小满—大暑"], ["太阴湿土", "大暑—秋分"], ["阳明燥金", "秋分—小雪"], ["太阳寒水", "小雪—大寒"]];
    const five = `<div class="card"><p class="sub">2026年12月7日 · ${esc(w.year)}年 · 只作阅读对照，不作为临床依据</p>${kv([["年柱", esc(w.year)], ["司天", esc(w.sitian)], ["在泉", esc(w.zaiquan)], ["岁运", esc(w.suiyun)], ["主气", esc(w.zhuqi)]])}</div>`;
    const yun = `<div class="card"><b>五运</b>${[["木", "风"], ["火", "热"], ["土", "湿"], ["金", "燥"], ["水", "寒"]].map(([n, q]) => `<div class="kv"><span>${n}运</span><b>${q}</b></div>`).join("")}<p class="note">${esc(w.year)}年岁运${esc(w.suiyun)}，这里只标名称。</p></div>`;
    const qi = `<div class="card"><div class="wheel" aria-hidden="true"></div><b>六气</b>${qiRows.map(([n, d]) => `<div class="kv"><span>${esc(n)}</span><b>${esc(d)}</b></div>`).join("")}<p class="note">当前示意落在${esc(w.zhuqi)}。节气交司以历法为准。</p></div>`;
    const body = tab === "five" ? five : tab === "yun" ? yun : qi;
    return frame({ title: "五运六气", back: "/classic", body: `<div class="chips">${tabs}</div>${body}` });
  }
  function viewOrders(pid) {
    const who = pid ? S.patients.find((p) => p.id === pid) : null;
    const rows = S.orders.filter((o) => {
      if (who && o.patient !== who.name) return false;
      return S.orderTab === "全部" || (S.orderTab === "问诊" ? o.kind.includes("问诊") : !o.kind.includes("问诊"));
    });
    return frame({ title: who ? who.name + "的订单" : "订单", back: who ? "/patient/" + who.id : "/mine", body: `<div class="chips">${["问诊", "处方", "全部"].map((t) => `<button class="chip${S.orderTab === t ? " on" : ""}" data-act="otab" data-k="${t}">${t}</button>`).join("")}</div><div class="card">${rows.map((o) => `<a class="cell" href="#/order/${o.id}"><div style="flex:1"><b>${esc(o.patient)} · ${esc(o.kind)}</b><div class="sub">${esc(o.no)} · ${esc(o.time)}</div></div><div>${tag(o.status)}<div class="sub">¥${o.amount}</div></div></a>`).join("") || `<div class="empty">没有订单</div>`}${who ? "" : `<a class="btn btn-ghost btn-block" href="#/history">历史处方</a>`}</div>` });
  }
  function viewRxDetail(id) {
    const x = S.prescriptions.find((item) => item.id === id);
    if (!x) return frame({ title: "处方", back: "/history", body: `<div class="empty">没有这张处方</div>` });
    const who = S.patients.find((p) => p.name === x.patient);
    const order = rxOrder(x);
    return frame({ title: "处方详情", back: who ? "/patient/" + who.id : "/history", body: `<div class="card"><div class="between"><b>${esc(x.patient)}</b>${tag(x.status)}</div><p class="sub">${esc(x.time)}</p>${kv([["辨病", esc(x.disease)], ["辨证", esc(x.syndrome)], ["剂型", esc(x.form)], ["药房", esc(x.pharmacy || "—")], ["诊金", x.fee ? "¥" + x.fee : "免费"], ["药费", "¥" + (x.drug || 0)]])}<p>${esc(x.herbs)}</p><div class="row">${`<button class="btn btn-primary" data-act="use-history" data-id="${x.id}">再次开方</button>`}${order ? `<a class="btn btn-ghost" href="#/order/${order.id}">查看订单</a>` : ""}</div></div>` });
  }
  function viewGroup(name) {
    if (!S.groups.includes(name)) return frame({ title: "分组", back: "/patient/tags", body: `<div class="empty">没有这个分组</div>` });
    const members = S.groupMembers[name] || (S.groupMembers[name] = []);
    const inside = S.patients.filter((p) => members.includes(p.id));
    const outside = S.patients.filter((p) => !members.includes(p.id));
    const rows = inside.map((p) => `<div class="cell"><span class="pav">${esc(p.name.slice(0, 1))}</span><span style="flex:1"><b>${esc(p.name)}</b></span><button class="btn btn-text" data-act="group-remove" data-id="${p.id}" data-name="${esc(name)}">移出</button></div>`).join("") || `<p class="sub">组里还没有患者</p>`;
    const add = outside.map((p) => `<button class="chip" data-act="group-add" data-id="${p.id}" data-name="${esc(name)}">${esc(p.name)}</button>`).join("");
    return frame({ title: name, back: "/patient/tags", body: `<div class="card"><b>组内患者</b>${rows}</div><div class="card"><b>加入患者</b><div class="chips">${add || `<span class="sub">患者都在这个组里了</span>`}</div></div><button class="btn btn-danger btn-block" data-act="group-del-ask" data-name="${esc(name)}">删除分组</button>` });
  }
  function viewIncome() {
    const n = D.ranges["月"];
    return frame({ title: "我的绩效", back: "/mine", body: `<div class="card"><div class="stats cols3"><div><b>¥${Math.round(n.income * 0.35)}</b><span>问诊</span></div><div><b>¥${Math.round(n.income * 0.25)}</b><span>诊金</span></div><a href="#/wallet"><b>¥${S.wallet}</b><span>可提现</span></a></div><button class="btn btn-primary btn-block" data-act="withdraw">提现 ¥100</button>${S.bills.map((b) => `<div class="kv"><span>${esc(b.name)}</span><b>${b.dir === "收入" ? "+" : "-"}${b.amount}</b></div>`).join("")}</div>` });
  }
  function viewWallet() {
    const wds = (S.withdraws || []).map((w) => `<div class="kv"><span>提现 ¥${w.amount}${w.reason ? " · " + esc(w.reason) : ""}</span><b>${esc(w.status)}</b></div>`).join("");
    return frame({ title: "钱包", back: "/income", body: `<div class="card"><div class="h1">¥${S.wallet.toFixed(2)}</div><button class="btn btn-primary btn-block" data-act="withdraw">提现 ¥100</button><p class="note">提交后等后台审核。通过后从余额扣款，驳回时余额不变。</p><a class="cell" href="#/bank"><b>收款卡</b><span>${esc(S.bank.bank)}尾号 ${esc(String(S.bank.no).replace(/\s/g, "").slice(-4))}</span></a>${wds}${S.bills.map((b) => `<div class="kv"><span>${esc(b.time)} ${esc(b.name)}</span><b>${esc(b.dir)} ${b.amount}</b></div>`).join("")}</div>` });
  }
  function viewPharmacist() {
    return frame({ title: "药师审方", back: "/care", body: `<div class="card">${S.prescriptions.map((x) => `<div class="cell"><div style="flex:1"><b>${esc(x.patient)} · ${esc(x.disease)}</b><div class="sub">${esc(x.herbs)}</div>${x.reject ? `<div class="sub">驳回：${esc(x.reject)}</div>` : ""}${tag(x.status)}</div>${x.status === "待审方" ? `<button class="btn btn-primary" data-act="pharm-pass" data-id="${x.id}">通过</button>` : ""}</div>`).join("")}</div>` });
  }
  function viewReports() {
    return frame({ title: "报告解读", back: S.returnTo.report || "/care", body: `<div class="card">${S.reports.map((r) => `<a class="cell" href="#/report/${r.id}"><div style="flex:1"><b>${esc(r.patient)} · ${esc(r.name)}</b><div class="sub">${esc(r.summary)}</div></div>${tag(r.status)}</a>`).join("")}</div>` });
  }
  function viewReport(id) {
    const r = S.reports.find((x) => x.id === id);
    if (!r) return frame({ title: "报告", back: "/report", body: `<div class="empty">没有这份报告</div>` });
    const done = r.status === "已解读";
    return frame({ title: r.name, back: "/report", body: `<div class="card">${kv([["患者", esc(r.patient)], ["摘要", esc(r.summary)], ["状态", tag(r.status)]])}${done ? `<p>${esc(r.note || "")}</p>` : `<textarea class="control" id="report-note" placeholder="解读意见">${esc(r.note || "")}</textarea><button class="btn btn-primary btn-block" data-act="save-report" data-id="${r.id}">发送解读</button>`}</div>` });
  }
  function viewAgentSocial() {
    S.classicTab = "digit";
    const list = S.agentSocial;
    const rows = list.length ? list.map((f) => `<div class="cell"><div style="flex:1"><b>${esc(f.name)}</b><div class="sub">${esc(f.time)}</div></div><button class="btn btn-text" data-act="agent-social-del" data-id="${f.id}">删除</button></div>`).join("") : `<div class="empty"><b>还没有聊天记录</b><p>上传后可以解析语言习惯。</p></div>`;
    return frame({ title: "社交性格", back: "/classic", side: `<span class="sub">+18分</span>`, body: `<div class="card"><b>社交性格</b><p class="sub">内容由分身整理，仅供参考。</p><p>${list.length ? "说话偏温和，少堆术语，会先追问舌象和大便。" : "上传会话后，这里会整理出说话习惯。"}</p><button class="btn btn-ghost" data-act="agent-parse">解析</button></div><p class="note">系统每 24 小时解析一次，也可以随时手动解析。</p><div class="card">${rows}</div>`, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="agent-social-add">上传聊天记录</button></div>` });
  }
  function viewAgentKnowledge() {
    S.classicTab = "digit";
    const list = S.agentFiles;
    const rows = list.length ? list.map((f) => `<div class="cell"><div style="flex:1"><b>${esc(f.name)}</b><div class="sub">上传时间 ${esc(f.time)} · +3分</div></div><button class="btn btn-text" data-act="agent-file-del" data-id="${f.id}">删除</button></div>`).join("") : `<div class="empty"><b>点击下方按钮上传诊疗知识文件</b><p>上传成功可获得相应积分。</p></div>`;
    return frame({ title: "诊疗知识库", back: "/classic", side: `<span class="sub">+16分</span>`, body: `<div class="card"><p>上传历史处方或文献，可提升分身的诊疗能力。</p></div><div class="card">${rows}</div>`, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="agent-file-add">上传诊疗知识文件</button></div>` });
  }
  function viewAgentAbility() {
    S.classicTab = "digit";
    const tab = S.agentTab === "mine" ? "mine" : "recommend";
    const recommend = (S.abilities && S.abilities.length) ? S.abilities.filter((a) => a.on !== false).map((a) => [a.name, a.brief || ""]) : [["脾胃病问诊", "围绕胃胀、纳差整理主诉和辨证要点。"], ["妇科调经", "围绕月经后期整理问诊顺序。"], ["不寐调理", "围绕入睡困难整理舌脉和作息。"]];
    const bodyList = tab === "mine"
      ? (S.agentAbilities.map((a) => `<div class="card"><div class="between"><b>${esc(a.name)}</b><span class="tag">已开通</span></div><div class="kv"><span>训练难度</span><b>${a.level} / 4</b></div><button class="btn btn-primary" data-act="agent-train" data-name="${esc(a.name)}">前往训练</button></div>`).join("") || `<div class="card empty"><b>还没有开通的能力</b></div>`)
      : recommend.map(([n, d]) => `<div class="card"><b>${esc(n)}</b><p class="sub">${esc(d)}</p><button class="btn btn-ghost" data-act="agent-use" data-name="${esc(n)}">开通</button></div>`).join("");
    return frame({ title: "诊疗能力", back: "/classic", body: `<div class="chips">${[["recommend", "推荐能力"], ["mine", "我的能力"]].map(([k, n]) => `<button class="chip${tab === k ? " on" : ""}" data-act="agent-tab" data-k="${k}">${n}</button>`).join("")}</div><div class="card"><p class="sub">先选一个方向，再上传病历，最后做一次模拟问诊。</p></div>${bodyList}`, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="agent-ability-open">创建更多诊疗能力</button></div>` });
  }
  function viewClone() {
    const body = `<div class="stream">${S.ai.msgs.map((m) => `<div class="bubble${m.me ? " me" : ""}">${esc(m.text)}</div>`).join("")}</div>`;
    const foot = `<div class="composer"><div class="tools"><button class="chip" data-act="ai-quick" data-m="饭后胃胀、舌淡齿痕、大便偏溏，帮我整理辨证要点。">辅助开方</button><button class="chip" data-act="ai-quick" data-m="归脾汤适合什么情况？">经典</button><button class="chip" data-act="ai-quick" data-m="本月问诊和开方有多少？">经营</button><button class="chip" data-act="ai-quick" data-m="我的工作室现在有多少患者和处方？">我的</button></div><div class="between"><textarea data-bind="ai.draft" placeholder="问数字分身">${esc(S.ai.draft)}</textarea><button class="btn btn-primary" data-act="ai-send">发送</button></div></div>`;
    return frame({ title: "数字分身", back: S.returnTo.clone || S.cloneBack || "/studio", body, foot, fill: true });
  }
  function viewServer() {
    let body = "";
    if (S.serverTab === "业务") {
      const biz = S.biz || {};
      const opened = [["text", "图文"], ["phone", "电话"], ["video", "视频"], ["face", "面对面开方"], ["photo", "拍方"], ["tcm", "中药"], ["west", "西药建议"], ["exam", "检查"], ["goods", "商品推荐"], ["report", "报告解读"], ["clone", "数字分身"]].filter(([k]) => (k === "clone" ? S.cloneOn !== false : biz[k] !== false)).map(([, n]) => n);
      body = `<p class="sub">已开通：${opened.join("、") || "暂无"}。</p><p class="note">问诊费用和接诊时长在工作室设置里调整。这里的开关以后台配置为准。</p>`;
    }
    else if (S.serverTab === "话术") body = D.phrases.map((p, i) => `<button class="cell" data-act="use-phrase" data-i="${i}">${esc(p)}</button>`).join("") + `<button class="btn btn-ghost" data-act="add-phrase">加一条</button>`;
    else body = S.plans.map((p) => `<div class="cell"><div style="flex:1"><b>${esc(p.name)}</b><div class="sub">${esc(p.items)}</div></div><button class="btn btn-text" data-act="plan-use" data-id="${p.id}">引用</button></div>`).join("") + `<button class="btn btn-ghost" data-act="plan-new">新建方案</button>`;
    return frame({ title: "服务设置", back: "/studio-set", body: `<div class="chips">${["业务", "话术", "方案"].map((t) => `<button class="chip${S.serverTab === t ? " on" : ""}" data-act="server-tab" data-k="${t}">${t}</button>`).join("")}</div><div class="card">${body}</div>` });
  }
  function viewPlan() { S.serverTab = "方案"; return viewServer(); }
  function viewExam() {
    const pay = examPay();
    return frame({ title: "检查检验", back: "/care", body: `<div class="card"><div class="between"><b>${esc(patient().name)}</b><button class="btn btn-text" data-act="pick-who">更换</button></div><div class="kv"><span>过敏史</span><b>${esc(S.examAllergy)}</b></div><button class="btn btn-text" data-act="open-allergy">修改过敏史</button>${D.exams.map((n) => `<label class="kv"><span>${esc(n)} · ¥${examPrice(n)}</span><input type="checkbox" data-act="exam-toggle" data-name="${esc(n)}" ${S.examsOn.includes(n) ? "checked" : ""}/></label>`).join("")}${kv([["患者预计支付", "¥" + pay], ["当前预计收入", "¥" + examIncome()]])}<p class="note">所有支付以患者实际支付情况为准。</p><button class="btn btn-primary btn-block" data-act="exam-send">提交</button></div>` });
  }
  function viewCampaign() {
    const c = S.campaign || {};
    const title = c.title || "膏方节";
    const body = c.body || "把合适的膏方分享给正在调理的患者";
    if (c.on === false) return frame({ title: title, back: "/studio", body: `<div class="card empty"><b>活动未开启</b><p>后台关闭后，工作室不再展示这个入口。</p></div>` });
    return frame({ title: title, back: "/studio", body: `<a class="banner" href="#/protocol"><b>${esc(title)}</b><span>${esc(body)}</span></a><div class="row"><button class="btn btn-primary" data-act="open-cs">联系助理</button><button class="btn btn-ghost" data-act="campaign-share">分享给患者</button></div>` });
  }
  function viewHistory() {
    const forms = ["全部", "中药饮片", "免煎颗粒", "膏方"];
    let list = S.historyTab === "bought" ? S.prescriptions.filter((x) => x.status === "已通过") : S.prescriptions.slice();
    if (S.historyForm !== "全部") list = list.filter((x) => x.form === S.historyForm);
    if (S.historyDisease && S.historyDisease !== "全部") list = list.filter((x) => x.disease === S.historyDisease);
    if (S.historyOne) { const who = patient(); list = list.filter((x) => x.patient === who.name); }
    const hq = (S.historyQ || "").trim();
    if (hq) list = list.filter((x) => (x.patient + x.disease + x.syndrome + x.herbs).includes(hq));
    return frame({ title: "历史处方", back: "/rx", side: `<button class="btn btn-text" data-act="history-tab">${S.historyTab === "bought" ? "全部" : "已购药"}</button>`, body: `<input class="control" data-bind="historyQ" data-render="1" placeholder="搜索患者、辨病或药材" value="${esc(S.historyQ || "")}"/><div class="row" style="margin-bottom:8px"><button class="btn btn-ghost" data-act="open-history-disease">辨病 · ${esc(S.historyDisease || "全部")}</button><button class="chip${S.historyOne ? " on" : ""}" data-act="history-one">一人一方</button></div><div class="chips">${forms.map((f) => `<button class="chip${S.historyForm === f ? " on" : ""}" data-act="history-form" data-k="${f}">${f}</button>`).join("")}</div><div class="card">${list.map((x) => { const who = S.patients.find((p) => p.name === x.patient); const order = rxOrder(x); const tastes = x.herbs.split(/\s+/).filter(Boolean).length; return `<div class="cell"><div style="flex:1"><b>${esc(x.patient)}</b> <span class="sub">${who ? esc(who.gender) + " " + who.age + "岁" : ""}</span> ${tag(x.status)}${x.reject ? `<div class="sub">驳回：${esc(x.reject)}</div>` : ""}<div class="sub">诊断 ${esc(x.disease)} · ${esc(x.syndrome)}</div><div class="sub">处方 ${esc(x.form)} · ${S.rx.days}帖 · 共${tastes}味</div><div class="sub">诊金 ${x.fee ? "¥" + x.fee : "免费"} · ${esc(x.time)}</div><div class="row">${`<button class="btn btn-text" data-act="use-history" data-id="${x.id}">再次开方</button>`}${order ? `<a class="btn btn-text" href="#/order/${order.id}">查看订单</a>` : ""}</div></div></div>`; }).join("") || `<div class="empty">没有处方</div>`}</div>` });
  }
  function orderRx(o) {
    if (!o || String(o.kind || "").indexOf("处方") < 0) return null;
    if (o.rxId) {
      const linked = S.prescriptions.find((x) => x.id === o.rxId);
      if (linked) return linked;
    }
    const byId = S.prescriptions.find((x) => x.id === "rx" + String(o.id || "").replace(/^o/, ""));
    if (byId && byId.patient === o.patient) return byId;
    const same = S.prescriptions.filter((x) => x.patient === o.patient && x.time && x.time === o.time);
    const orders = S.orders.filter((ord) => ord.patient === o.patient && ord.time === o.time && String(ord.kind || "").indexOf("处方") >= 0);
    return same.length === 1 && orders.length === 1 ? same[0] : null;
  }
  function rxOrder(x) {
    if (!x) return null;
    if (x.orderId) {
      const linked = S.orders.find((o) => o.id === x.orderId);
      if (linked) return linked;
    }
    const byId = S.orders.find((o) => o.rxId === x.id || o.id === "o" + String(x.id || "").replace(/^rx/, ""));
    if (byId && String(byId.kind || "").indexOf("处方") >= 0) return byId;
    const same = S.orders.filter((o) => o.patient === x.patient && o.time && o.time === x.time && String(o.kind || "").indexOf("处方") >= 0);
    return same.length === 1 ? same[0] : null;
  }
  function viewOrderDetail(id) {
    const o = S.orders.find((x) => x.id === id);
    if (!o) return frame({ title: "订单", back: "/order", body: `<div class="empty">没有这张订单</div>` });
    const who = S.patients.find((p) => p.name === o.patient);
    const back = S.orderFor && who && who.id === S.orderFor ? "/order/for/" + who.id : "/order";
    const rx = orderRx(o);
    const next = `${o.status === "待划价" ? `<button class="btn btn-primary btn-block" data-act="price-confirm" data-id="${o.id}">确认方案</button>` : ""}${rx ? `<a class="btn btn-primary btn-block" href="#/rx/detail/${rx.id}">查看处方</a>` : ""}${o.status === "待审方" ? `<a class="btn btn-ghost btn-block" href="#/pharmacist">去审方</a>` : ""}`;
    const herbOrder = o.kind.includes("处方") || o.kind.includes("拍方");
    const shipNote = o.status === "待发货" ? "药房已接单，等待发出。" : o.status === "已发货" ? "已发出，等待签收。" : o.status === "已驳回" ? ("审方未通过。" + (o.reject ? " " + o.reject : "")) : (o.status === "待划价" ? "药房正在划价。确认方案后等待患者支付。" : o.status === "待支付" ? "已确认方案，等待患者支付。支付后进入审方。" : o.status === "已签收" ? "已签收。" : "药师审方通过后才会发货。");
    const track = !herbOrder ? "" : (o.status === "已签收"
      ? `<div class="card"><b>已签收 · 顺丰</b><p class="sub">签收时间：${esc(o.signed || o.time)}</p><p>药房已发货</p><p>快件到达郑州转运中心</p><p>已签收，收件人${esc(o.patient)}</p><p class="sub">河南省郑州市中原区 · 示意地址</p><div class="kv"><span>实际支付</span><b>¥${o.amount}</b></div></div>`
      : `<div class="card"><b>物流</b><p class="sub">${shipNote}</p><div class="kv"><span>实际支付</span><b>¥${o.amount}</b></div></div>`);
    return frame({ title: "订单详情", back, body: `<div class="card"><b>${esc(o.patient)}</b><p class="sub">${esc(o.no)}</p>${kv([["类型", esc(o.kind)], ["金额", "¥" + o.amount], ["支付", esc(o.pay)], ["状态", tag(o.status)], ["时间", esc(o.time)]])}${next}</div>${track}<div class="card"><b>发货信息</b>${kv([["发货药房", "成都·药知然"], ["代煎方式", herbOrder ? "代煎" : "不涉及"], ["快递", herbOrder ? "顺丰" : "不涉及"], ["收货人", esc(o.patient)]])}<p class="note">处方订单可查看药房回传的调配照片。原型不展示真实图片。</p><div class="row">${[1, 2, 3].map((n) => `<span class="tile t${n}">${n}</span>`).join("")}</div></div>` });
  }
  function viewTongue() {
    const tab = S.tongueTab === "now" ? "now" : "old";
    const grouped = (era, fallback) => {
      const cfg = (S.tongueCfg || []).filter((t) => t.era === era);
      if (!cfg.length) return fallback;
      return cfg.map((t) => [t.group, String(t.items || "").split(/[、,，]/).map((s) => s.trim()).filter(Boolean)]);
    };
    const old = grouped("古舌诊", [["白苔类", ["微白薄苔", "白苔略厚", "薄白苔", "厚白滑苔", "白腻苔", "白滑苔"]], ["黄苔类", ["薄黄苔", "黄厚苔", "黄腻苔"]], ["苔质", ["燥苔", "润苔", "剥苔"]]]);
    const now = grouped("现代舌诊", [["舌色", ["淡白舌", "淡红舌", "红舌", "绛舌", "紫舌"]], ["舌形", ["齿痕舌", "裂纹舌", "胖大舌", "瘦薄舌", "地图舌"]], ["舌态", ["强硬", "痿软", "颤动", "歪斜"]]]);
    const groups = tab === "now" ? now : old;
    const tabs = `<div class="utabs">${[["old", "古舌诊"], ["now", "现代舌诊"]].map(([k, n]) => `<button class="${tab === k ? "on" : ""}" data-act="tongue-tab" data-k="${k}">${n}</button>`).join("")}</div>`;
    return frame({ title: "舌诊", back: "/classic", body: tabs + groups.map(([name, items]) => `<div class="sec"><b>${name}</b></div><div class="card">${items.map((n) => `<button class="cell" data-act="tongue-item" data-name="${n}"><b>${n}</b></button>`).join("")}</div>`).join("") + `<p class="note">只作对照，不替代辨证。</p>` });
  }
  function viewPaycode() {
    const p = S.paycode;
    const amount = p.amount ? "¥" + p.amount : "金额面议";
    const note = p.note || "患者扫码后按你说的金额付款。";
    return frame({ title: "收款码", back: "/studio-set", body: `<div class="card"><b>${esc(D.doctor.name)}</b><p class="sub">${esc(D.doctor.org)} · 线下收款</p><div class="qrbox" aria-hidden="true"></div><p>${esc(amount)}</p><p class="sub">${esc(note)}</p></div><div class="card form-sec"><b>收款说明</b><label class="sub">收款金额（元，可留空）</label><input class="control" id="pay-amount" inputmode="decimal" placeholder="例如 50" value="${esc(p.amount)}" style="margin:6px 0 10px"/><label class="sub">展示给患者的说明</label><textarea class="control" id="pay-note" maxlength="80" placeholder="例如：诊金当面付">${esc(p.note)}</textarea><p class="note">原型不生成真实收款码，也不会入账。保存后，上面的金额和说明会留下来。</p></div>`, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="save-paycode">保存</button></div>` });
  }
  function maskCard(no) {
    const s = String(no || "").replace(/\s/g, "");
    return s.length >= 4 ? "**** **** **** " + s.slice(-4) : "未填写";
  }
  function viewBank() {
    const b = S.bank;
    return frame({ title: "收款卡", back: "/wallet", body: `<div class="card">${kv([["开户名", esc(b.name)], ["银行", esc(b.bank)], ["卡号", esc(maskCard(b.no))], ["用途", "问诊与诊金提现"]])}<a class="btn btn-ghost btn-block" href="#/bank/edit">更换银行卡</a></div>` });
  }
  function viewBankEdit() {
    const b = S.bank;
    const banks = (S.bankNames && S.bankNames.length) ? S.bankNames : ["招商银行", "工商银行", "建设银行", "农业银行", "中国银行"];
    return frame({ title: "更换银行卡", back: "/bank", body: `<div class="card form-sec"><b>新的收款卡</b><p class="sub">提交后，钱包和提现会改用这张卡。原型不会向银行打款。</p><label class="sub">开户名</label><input class="control" id="bank-name" value="${esc(b.name)}" style="margin:6px 0 10px"/><label class="sub">银行</label><select class="control" id="bank-bank" style="margin:6px 0 10px">${banks.map((n) => `<option ${b.bank === n ? "selected" : ""}>${esc(n)}</option>`).join("")}</select><label class="sub">卡号</label><input class="control" id="bank-no" inputmode="numeric" placeholder="16 到 19 位卡号" style="margin:6px 0 10px"/><p class="note">当前是${esc(b.bank)}尾号 ${esc(String(b.no).replace(/\s/g, "").slice(-4))}。填写新卡号后才会替换。</p></div>`, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="save-bank">提交</button></div>` });
  }
  function viewCommonEdit(id) {
    const c = S.commons.find((x) => x.id === id);
    if (!c) return frame({ title: "编辑常用方", back: "/rx/common", body: `<div class="empty">没有这张常用方</div>` });
    if (!S.commonDraft || S.commonDraft.fromId !== id) S.commonDraft = { name: c.name, group: c.group || "", syndrome: c.syndrome || "", note: c.note || "", herbs: c.herbs.map((h) => [h[0], h[1]]), fromId: id };
    S.editingCommon = id;
    return frame({ title: "编辑常用方", backAct: "leave-common", side: `<button class="btn btn-text" data-act="leave-common">保存</button>`, body: commonForm(S.commonDraft) });
  }
  function viewWest() {
    return frame({ title: "西药开方", back: "/rx", body: `<div class="card"><div class="between"><b>${esc(patient().name)}</b><button class="btn btn-text" data-act="pick-who">更换</button></div><p class="sub">${esc(patient().disease)} · ${esc(patient().syndrome)}</p><input class="control" data-bind="rx.disease" value="${esc(S.rx.disease)}" style="margin-top:8px"/></div><div class="card"><b>药品</b>${S.west.map((d, i) => `<div class="cell"><div style="flex:1"><b>${esc(d.name)}</b><div class="sub">${esc(d.spec || "")} · ${esc(d.usage)}</div></div><button class="btn btn-text" data-act="west-del" data-i="${i}">删</button></div>`).join("")}<button class="btn btn-ghost btn-block" data-act="west-add">添加药品</button></div><p class="note">所有支付以患者实际支付情况为准。</p>`, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="west-send">发送给患者</button></div>` });
  }
  function viewPlanEdit() {
    const d = S.planDraft;
    const p = patient();
    if (!d.complaint) d.complaint = p.complaint;
    if (!d.diagnosis) d.diagnosis = p.disease + " · " + p.syndrome;
    const box = (k, n) => `<div class="kv"><span>${n}</span><button class="switch${d[k] ? " on" : ""}" data-act="plan-toggle" data-k="${k}" aria-label="${n}"></button></div>`;
    return frame({ title: "诊疗方案", back: S.returnTo.plan || ("/chat/" + p.id), body: `<div class="card"><div class="between"><b>${esc(p.name)}</b><button class="btn btn-text" data-act="pick-who">更换</button></div><label class="sub">主诉</label><textarea class="control" data-bind="planDraft.complaint">${esc(d.complaint)}</textarea><label class="sub">诊断</label><input class="control" data-bind="planDraft.diagnosis" value="${esc(d.diagnosis)}"/></div><div class="card"><b>具体方案</b>${box("tcm", "中药")}${box("west", "西药")}${box("exam", "检查检验")}${box("goods", "商品")}<label class="sub">医嘱事项</label><textarea class="control" data-bind="planDraft.advice">${esc(d.advice)}</textarea></div><div class="card">${kv([["患者预计支付", "¥186"], ["当前预计收入", "¥42"]])}<p class="note">所有支付以患者实际支付情况为准。</p></div>`, foot: `<div class="dock row"><button class="btn btn-ghost" data-act="plan-send" data-to="assistant">发送医助</button><button class="btn btn-primary" data-act="plan-send" data-to="patient">发送患者</button></div>` });
  }
  function viewAptitude() {
    const q = S.orgQ.trim();
    const list = S.orgs.filter((o) => !q || o.name.includes(q));
    return frame({ title: "我的资质", back: "/mine", body: `<input class="control" data-bind="orgQ" data-render="1" placeholder="请输入执业机构" value="${esc(S.orgQ)}"/><div class="card">${list.map((o) => `<a class="cell" href="#/aptitude/${o.id}"><div style="flex:1"><b>${esc(o.name)}</b><div class="sub">${esc(o.section)}</div></div>${tag(o.status)}</a>`).join("") || `<div class="empty">暂无执业机构</div>`}</div>` });
  }
  function viewAptitudeDetail(id) {
    const o = S.orgs.find((x) => x.id === id);
    if (!o) return frame({ title: "资质", back: "/aptitude", body: `<div class="empty">没有这个机构</div>` });
    return frame({ title: o.name, back: "/aptitude", body: `<div class="card">${kv([["机构", esc(o.name)], ["科室", esc(o.section)], ["医师", esc(D.doctor.name)], ["职称", esc(D.doctor.title)], ["审核", tag(o.status)]])}<p class="note">${o.status === "已通过" ? "资质已通过，可在该机构开展互联网诊疗。" : "资料审核中，通过前不能在该机构接诊。"}</p><a class="btn btn-ghost btn-block" href="#/certs/docs">查看证照</a></div>` });
  }
  function viewBroker() {
    const b = S.broker || {};
    if (b.status === "审核中") return frame({ title: "绑定经纪人", back: "/studio-set", body: `<div class="card"><div class="between"><b>绑定申请</b>${tag("审核中")}</div>${kv([["手机", esc(b.phone)]])}<p class="sub">提交后等后台审核。通过后姓名和手机号会显示在这里。</p></div>` });
    return frame({ title: "绑定经纪人", back: "/studio-set", body: b.bound ? `<div class="card"><div class="between"><b>绑定信息</b>${tag("已绑定")}</div>${kv([["姓名", esc(b.name)], ["手机", esc(b.phone)]])}<p class="sub">经纪人协助处理患者预约、回访和绩效对账。原型不发起真实绑定。</p><button class="btn btn-ghost btn-block" data-act="unbind-ask">解绑经纪人</button></div>` : `<div class="card"><b>绑定说明</b><p class="sub">填写经纪人手机号后提交审核。审核通过后显示在这里。</p><input class="control" id="broker-phone" placeholder="经纪人手机号" style="margin:8px 0"/><button class="btn btn-primary btn-block" data-act="broker-submit">提交审核</button></div>` });
  }
  function viewDiff(pid) {
    const p = patient(pid);
    const list = S.diffs[p.id] || [];
    const cards = list.map((d) => `<div class="card"><div class="between"><b>${esc(d.name)}</b><button class="btn btn-text" data-act="diff-more" data-id="${d.id}" data-pid="${p.id}">更多</button></div><p class="sub">${esc(d.feature)}</p><p>${esc(d.desc)}</p></div>`).join("") || `<div class="empty hint">还没有鉴别诊断</div>`;
    return frame({ title: "鉴别诊断", back: "/patient/" + p.id, body: cards, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="diff-new" data-pid="${p.id}">新增鉴别诊断</button></div>` });
  }
  function viewDiffEdit(pid) {
    const p = patient(pid);
    if (!S.diffEdit || S.diffEdit.pid !== p.id) S.diffEdit = { pid: p.id, id: "", name: "", feature: "饭后胃胀", desc: "" };
    const d = S.diffEdit;
    const features = optList("diffFeatures", ["饭后胃胀", "咽痛剧烈伴高热", "鼻塞流清涕", "入睡困难"]);
    return frame({ title: d.id ? "编辑鉴别诊断" : "新增鉴别诊断", back: "/patient/diff/" + p.id, body: `<div class="card form-sec"><b>症状特征</b><select class="control" data-bind="diffEdit.feature" data-render="1">${features.map((f) => `<option ${d.feature === f ? "selected" : ""}>${esc(f)}</option>`).join("")}</select></div><div class="card form-sec"><b>特征描述</b><label class="sub">诊断名称</label><input class="control" id="diff-name" maxlength="20" placeholder="例如食积胃胀" value="${esc(d.name)}"/><label class="sub">描述</label><textarea class="control" id="diff-desc" maxlength="300" placeholder="请输入鉴别诊断症状描述">${esc(d.desc)}</textarea></div>`, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="diff-save">保存</button></div>` });
  }
  function viewTrain() {
    S.classicTab = "digit";
    const groups = [];
    S.trainItems.forEach((item) => { if (!groups.includes(item.group)) groups.push(item.group); });
    const body = `<div class="card"><b>训练步骤</b><p class="sub">1. 看一段示例会话</p><p class="sub">2. 对照辨证要点</p><p class="sub">3. 选择下面的更新，或先忽略</p><p class="note">原型不开始真实训练。</p></div>` + groups.map((g) => `<div class="card"><b>${esc(g)}</b>${S.trainItems.filter((item) => item.group === g).map((item) => `<div class="cell"><div style="flex:1"><b>${esc(item.name)}</b><div class="sub">当前值：${esc(item.from)}</div><div class="sub">更新值：${esc(item.to)}</div></div>${item.status === "待更新" ? `<button class="btn btn-text" data-act="train-ignore" data-id="${item.id}">忽略</button><button class="btn btn-primary" data-act="train-update" data-id="${item.id}">更新</button>` : `<span class="tag ok">${esc(item.status)}</span>`}</div>`).join("")}</div>`).join("");
    return frame({ title: "待训练", back: "/classic", side: `<span class="sub">+4分</span>`, body });
  }
  function viewCancel() {
    const notes = (S.cancelNotes && S.cancelNotes.length) ? S.cancelNotes : ["您将无法继续使用此账号登录", "钱包余额会清空，且不能恢复", "已发布的内容和患者资料会清空", "确认后立即退出，这个原型账号不能再进入"];
    return frame({ title: "注销账户", back: "/setting", body: `<div class="card"><b>当前正在注销账户</b><p class="sub">注销后不能恢复，请先看完下面的须知。</p></div><div class="card"><b>注销须知</b>${notes.map((n, i) => `<p>${i + 1}. ${n}</p>`).join("")}</div><label class="agree"><input type="checkbox" data-bind="cancelRead" data-render="1" ${S.cancelRead ? "checked" : ""}/>已阅读并同意《注销账户须知》</label>`, foot: `<div class="dock stack"><button class="btn btn-primary btn-block" data-act="cancel-yes" ${S.cancelRead ? "" : "disabled"}>注销账户</button><button class="btn btn-ghost btn-block" data-act="open-cs">联系客服</button></div>` });
  }
  function forgotVals() {
    const phoneEl = document.getElementById("fp-phone");
    return {
      phone: phoneEl ? phoneEl.value.trim() : "",
      code: ((document.getElementById("fp-code") || {}).value || "").trim(),
      next: ((document.getElementById("fp-new") || {}).value || "").trim(),
      again: ((document.getElementById("fp-again") || {}).value || "").trim()
    };
  }
  function openForgot(v) {
    const d = v || {};
    const phone = v ? (d.phone || "") : (D.doctor.phone || "");
    const wait = codeLeft("forgot");
    openModal("忘记密码", `<label class="sub">原手机号</label><input class="control" id="fp-phone" inputmode="numeric" placeholder="原手机号" value="${esc(phone)}"/><label class="sub">验证码</label><div class="field"><input class="control" id="fp-code" placeholder="原型可留空" value="${esc(d.code || "")}"/><button class="btn btn-primary" data-act="forgot-code" data-code-wait="forgot" ${wait > 0 ? "disabled" : ""}>${wait > 0 ? wait + "秒" : "获取"}</button></div><label class="sub">新密码</label><input class="control" id="fp-new" type="password" placeholder="至少 6 位" value="${esc(d.next || "")}"/><label class="sub">确认新密码</label><input class="control" id="fp-again" type="password" placeholder="再输入一次" value="${esc(d.again || "")}"/><p class="note">原型不发送短信。获取后验证码可留空，重置后请用新密码登录。</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="reset-password">重置</button>`, "center");
  }
  function codeLeft(key) { return (S.codeWait && S.codeWait[key]) || 0; }
  function codeText(key) { const n = codeLeft(key); return n > 0 ? n + "秒" : "获取"; }
  let codeTimer = null;
  function armCodeWait(key) {
    if (!S.codeWait) S.codeWait = { login: 0, forgot: 0 };
    S.codeWait[key] = 60;
    if (codeTimer) return;
    codeTimer = setInterval(() => {
      ["login", "forgot"].forEach((k) => {
        if (!S.codeWait[k]) return;
        S.codeWait[k] -= 1;
        const btn = document.querySelector('[data-code-wait="' + k + '"]');
        if (!btn) return;
        btn.textContent = S.codeWait[k] > 0 ? S.codeWait[k] + "秒" : "获取";
        btn.disabled = S.codeWait[k] > 0;
      });
      if (!S.codeWait.login && !S.codeWait.forgot) { clearInterval(codeTimer); codeTimer = null; }
    }, 1000);
  }
  function maskPhone(phone) {
    const s = String(phone || "");
    return s.length >= 7 ? s.slice(0, 3) + "****" + s.slice(-4) : (s || "未绑定");
  }
  function themeOn() {
    if (S.themeMode === "深色") return true;
    if (S.themeMode === "浅色") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function phoneClass() { return "phone" + (S.fontScale === "大" ? " font-lg" : S.fontScale === "小" ? " font-sm" : "") + (themeOn() ? " theme-dark" : ""); }
  function viewSetting() {
    const phone = maskPhone(D.doctor.phone);
    const wechat = S.wechatBound ? D.doctor.name : "未绑定";
    return frame({ title: "设置", back: "/mine", body: `<div class="card"><button class="cell" data-act="open-phone"><span>手机号码</span><b class="val">${phone}</b></button><button class="cell" data-act="open-wechat"><span>微信</span><b class="val">${esc(wechat)}</b></button><button class="cell" data-act="open-password"><span>修改密码</span><span class="sub">›</span></button><button class="cell" data-act="open-font"><span>正文字号</span><b class="val">${esc(S.fontScale)}</b></button><button class="cell" data-act="open-push"><span>推送消息设置</span><span class="sub">›</span></button><button class="cell" data-act="open-theme"><span>深色模式</span><b class="val">${esc(S.themeMode)}</b></button><a class="cell" href="#/setting/black"><span>黑名单</span><span class="sub">›</span></a><a class="cell" href="#/setting/feedback"><span>我要反馈问题</span><span class="sub">›</span></a><button class="cell" data-act="clear-cache-ask"><span>清除缓存</span><span class="sub">›</span></button><a class="cell" href="#/setting/about"><span>关于</span><span class="sub">›</span></a></div><div class="card"><button class="cell" data-act="cancel-account"><span>注销账户</span><span class="sub">›</span></button><button class="btn btn-ghost btn-block set-logout" data-act="logout">退出登录</button></div>` });
  }
  function viewBlack() {
    const rows = S.blacklist.map((id) => S.patients.find((p) => p.id === id)).filter(Boolean);
    const body = rows.length ? rows.map((p) => `<div class="cell"><span class="pav">${esc(p.name.slice(0, 1))}</span><span style="flex:1"><b>${esc(p.name)}</b><span class="sub" style="display:block">${esc(p.phone)}</span></span><button class="btn btn-text" data-act="black-yes" data-id="${p.id}">移出</button></div>`).join("") : `<div class="empty hint">黑名单是空的</div>`;
    return frame({ title: "黑名单", back: "/setting", body: `<div class="card">${body}</div><p class="note">加入后不再接收这位患者的新问诊。原型只在列表里标记。</p>` });
  }
  function viewFeedback() {
    return frame({ title: "我要反馈问题", back: "/setting", body: `<div class="card"><p class="sub">说说卡顿、开方或患者消息上的问题。原型只记下内容，不会提交到服务器。</p><textarea class="control" id="feedback-text" maxlength="300" placeholder="请描述你遇到的问题" style="min-height:140px"></textarea><div class="between"><span></span><span class="sub" id="feedback-count">0/300</span></div></div>`, foot: `<div class="dock"><button class="btn btn-primary btn-block" data-act="feedback-send">提交</button></div>` });
  }
  function viewAbout() {
    const ag = S.agreements || {};
    return frame({ title: "关于", back: "/setting", body: `<div class="card"><b>仲圣医生端</b><p class="sub">当前版本 ${esc(S.appVersion || "1.0.0")}</p><p>面向执业医师的问诊、开方和随访原型。</p></div><div class="card"><b>用户协议</b><p>${esc(ag.user || "使用本原型即表示你了解：页面里的患者、处方和支付都是示意，不会产生真实诊疗。")}</p></div><div class="card"><b>隐私政策</b><p>${esc(ag.privacy || "原型不上传证件照片，不保存真实身份证号，也不会把会话发到外部服务。")}</p></div><div class="card"><b>数字证书服务协议</b><p>${esc(ag.cert || "处方签字只在本机演示。不会申请真实数字证书。")}</p><button class="btn btn-text" data-act="open-cs">联系客服</button></div>` });
  }
  function viewSymptom(id) {
    const p = patient(id);
    const list = S.symptoms[p.id] || (S.symptoms[p.id] = []);
    return frame({ title: "病史", back: "/patient/" + p.id, body: `<div class="card"><b>${esc(p.name)}</b><p class="sub">关键症状会优先出现在智能总结里。</p>${list.map((s, i) => `<div class="cell"><div style="flex:1"><b>${esc(s.name)}</b>${s.key ? '<span class="tag brand">关键</span>' : ""}</div><button class="btn btn-text" data-act="symptom-key" data-id="${p.id}" data-i="${i}">${s.key ? "取消关键" : "标为关键"}</button><button class="btn btn-text" data-act="symptom-del" data-id="${p.id}" data-i="${i}">删除</button></div>`).join("") || `<p class="sub">还没有症状</p>`}<div class="field" style="margin-top:8px"><input class="control" id="symptom-name" placeholder="添加症状"/><button class="btn btn-primary" data-act="symptom-add" data-id="${p.id}">添加</button></div></div>` });
  }
  function viewTongueReport(id) {
    const p = patient(id);
    return frame({ title: "舌面诊报告", back: "/patient/" + p.id, body: `<div class="card"><b>${esc(p.name)}</b><p class="sub">2026-12-06 09:20 · 图文问诊采集</p><div class="row" style="margin:10px 0">${["舌面", "舌底", "面色"].map((n, i) => `<span class="tile t${i}" style="width:72px;height:72px;border-radius:16px">${n}</span>`).join("")}</div>${kv([["舌质", "淡红，边有齿痕"], ["舌苔", "薄白"], ["面色", "少华"], ["提示", "脾胃气虚，供医师参考"]])}<p class="note">报告只作对照，不替代辨证。原型不展示真实照片。</p></div>` });
  }
  function viewQr() {
    const daily = S.cardStyle === "daily";
    const guide = S.cardLook === "guide";
    return frame({ title: "工作室名片", back: "/studio", body: `<div class="chips">${[["poster", "名片海报"], ["daily", "日签海报"]].map(([k, n]) => `<button class="chip${S.cardStyle === k ? " on" : ""}" data-act="card-style" data-k="${k}">${n}</button>`).join("")}</div><div class="namecard"><div class="namecard-top">${daily ? "今日宜温补，忌生冷" : "欢迎关注我的中医工作室"}</div><div class="namecard-body"><span class="avatar">${esc(D.doctor.name.slice(0, 1))}</span><b>${esc(D.doctor.name)}</b><div class="qrbox" aria-hidden="true"></div><p class="sub">${guide ? "1. 长按识别上方二维码<br>2. 关注后进入问诊" : daily ? "把今日调理提示发给正在服药的患者。" : "扫码关注后进入问诊。原型不生成真实二维码。"}</p></div></div><div class="chips">${[["classic", "经典样式"], ["guide", "图文指引"]].map(([k, n]) => `<button class="chip${S.cardLook === k ? " on" : ""}" data-act="card-look" data-k="${k}">${n}</button>`).join("")}</div><div class="share-row"><button data-act="share-card" data-m="分享到微信">微信</button><button data-act="share-card" data-m="分享到朋友圈">朋友圈</button><button data-act="share-card" data-m="保存到相册">保存</button></div>` });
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
    else if (r.name === "stat" && id === "patient") html = viewStatPatient();
    else if (r.name === "stat" && id === "rx") html = viewStatRx();
    else if (r.name === "stat" && id === "thanks") html = viewStatThanks();
    else if (r.name === "service") html = viewService();
    else if (r.name === "search") html = viewSearch();
    else if (r.name === "consult") html = viewConsult();
    else if (r.name === "chat") html = viewChat(id || S.consultId);
    else if (r.name === "rx" && id === "detail") html = viewRxDetail(r.rest[1]);
    else if (r.name === "rx" && id === "online") html = viewRxOnline();
    else if (r.name === "rx" && id === "west") html = viewWest();
    else if (r.name === "rx" && id === "photo") html = viewPhoto();
    else if (r.name === "rx" && id === "face") html = viewFace();
    else if (r.name === "rx" && id === "common") html = viewCommon();
    else if (r.name === "rx" && id === "group") html = viewFormulaGroup();
    else if (r.name === "rx" && id === "picker") html = viewRxPicker();
    else if (r.name === "rx" && id === "herbs") html = viewCommonHerbsPage();
    else if (r.name === "rx" && id === "new") html = viewCommonNew();
    else if (r.name === "rx" && id === "edit") html = viewCommonEdit(r.rest[1]);
    else if (r.name === "rx" && id === "settings") html = viewRxSettings();
    else if (r.name === "rx" && id === "wait") html = viewRxWait();
    else if (r.name === "rx") html = viewRxHub();
    else if (r.name === "patient" && id === "diff") html = viewDiff(r.rest[1]);
    else if (r.name === "patient" && id === "diff-edit") html = viewDiffEdit(r.rest[1]);
    else if (r.name === "patient" && id === "add") html = viewPatientAdd();
    else if (r.name === "patient" && id === "book") html = viewBook();
    else if (r.name === "patient" && id === "edit") html = viewPatientEdit(r.rest[1]);
    else if (r.name === "patient" && id === "tags") html = viewTags();
    else if (r.name === "patient" && id === "group") html = viewGroup((() => { try { return decodeURIComponent(r.rest[1] || ""); } catch (e) { return r.rest[1] || ""; } })());
    else if (r.name === "patient" && id) html = viewPatient(id);
    else if (r.name === "patient") html = viewPatients();
    else if (r.name === "follow" && id === "add") html = viewFollowAdd();
    else if (r.name === "follow" && id === "edit") html = viewFollowEdit();
    else if (r.name === "follow") html = viewFollow();
    else if (r.name === "form") html = viewForms();
    else if (r.name === "clinic" && id) html = viewClinicDetail(id);
    else if (r.name === "clinic") html = viewClinic();
    else if (r.name === "article" && id === "new") html = viewArticleEdit();
    else if (r.name === "article" && id === "edit") html = viewArticleEdit(r.rest[1]);
    else if (r.name === "article" && id) html = viewArticle(id);
    else if (r.name === "article") html = viewArticles();
    else if (r.name === "studio-set") html = viewStudioSet();
    else if (r.name === "inquiry-set") html = viewInquirySet();
    else if (r.name === "profile" && (id === "skill" || id === "intro")) html = viewText(id === "skill" ? "擅长" : "简介", id === "skill" ? "skill" : "intro", "/profile");
    else if (r.name === "profile") html = viewProfile();
    else if (r.name === "certs" && id === "docs") html = viewCertDocs();
    else if (r.name === "certs") html = viewCerts();
    else if (r.name === "mine") html = viewMine();
    else if (r.name === "care") html = viewCare();
    else if (r.name === "content") html = viewArticles();
    else if (r.name === "coupon") html = viewCoupon();
    else if (r.name === "case" && id === "new") html = viewCaseEdit();
    else if (r.name === "case" && id === "edit") html = viewCaseEdit(r.rest[1]);
    else if (r.name === "case" && id) html = viewCase(id);
    else if (r.name === "case") html = viewCases();
    else if (r.name === "notify" && id) html = viewNotifyDetail(id);
    else if (r.name === "notify") html = viewNotify();
    else if (r.name === "convert") html = viewConvert();
    else if (r.name === "classic" && id) html = viewLibDetail(id);
    else if (r.name === "classic") html = viewClassic();
    else if (r.name === "wuyun") html = viewWuyun();
    else if (r.name === "history") html = viewHistory();
    else if (r.name === "tongue") html = viewTongue();
    else if (r.name === "bank" && id === "edit") html = viewBankEdit();
    else if (r.name === "bank") html = viewBank();
    else if (r.name === "paycode") html = viewPaycode();
    else if (r.name === "order" && id === "for") { if (S.orderFor !== r.rest[1]) { S.orderFor = r.rest[1]; S.orderTab = "全部"; } html = viewOrders(r.rest[1]); }
    else if (r.name === "order" && id) html = viewOrderDetail(id);
    else if (r.name === "order") { S.orderFor = ""; html = viewOrders(); }
    else if (r.name === "income") html = viewIncome();
    else if (r.name === "wallet") html = viewWallet();
    else if (r.name === "pharmacist") html = viewPharmacist();
    else if (r.name === "report" && id) html = viewReport(id);
    else if (r.name === "report") html = viewReports();
    else if (r.name === "agent" && id === "train") html = viewTrain();
    else if (r.name === "agent" && id === "social") html = viewAgentSocial();
    else if (r.name === "agent" && id === "knowledge") html = viewAgentKnowledge();
    else if (r.name === "agent" && id === "ability") html = viewAgentAbility();
    else if (r.name === "clone") html = viewClone();
    else if (r.name === "server") html = viewServer();
    else if (r.name === "plan" && id === "edit") html = viewPlanEdit();
    else if (r.name === "plan") html = viewPlan();
    else if (r.name === "aptitude" && id) html = viewAptitudeDetail(id);
    else if (r.name === "aptitude") html = viewAptitude();
    else if (r.name === "broker") html = viewBroker();
    else if (r.name === "setting" && id === "black") html = viewBlack();
    else if (r.name === "setting" && id === "feedback") html = viewFeedback();
    else if (r.name === "setting" && id === "about") html = viewAbout();
    else if (r.name === "setting" && id === "cancel") html = viewCancel();
    else if (r.name === "setting") html = viewSetting();
    else if (r.name === "symptom") html = viewSymptom(id);
    else if (r.name === "tongue-report") html = viewTongueReport(id);
    else if (r.name === "exam") html = viewExam();
    else if (r.name === "campaign") html = viewCampaign();
    else if (r.name === "poster") html = viewPoster(id);
    else if (r.name === "protocol") html = viewProtocols(id);
    else if (r.name === "qrcode") html = viewQr();
    else if (r.name === "queue") html = viewQueue(id);
    else if (r.name === "announce") html = viewAnnounce();
    else html = viewStudio();
    app.innerHTML = html;
    if (r.name === "service" && S.serviceMsgs.some((m) => m.kind === "text")) {
      const stream = app.querySelector(".svc-stream");
      if (stream) stream.scrollTop = stream.scrollHeight;
    }
    if (bind) {
      const el = app.querySelector(`[data-bind="${CSS.escape(bind)}"]`);
      if (el) { el.focus(); try { if (sel != null) el.setSelectionRange(sel, sel); } catch (e) {} }
    }
    pingPreview(r);
  }
  function previewInfo(r) {
    const id = r.rest[0] || "";
    if (r.name === "classic" && !id) return S.classicTab === "digit" ? "classic-digit" : "classic";
    if (r.name === "classic") return "classic-detail";
    if (r.name === "stat") return "stat-" + (id || "patient");
    if (r.name === "rx") return id ? (id === "detail" ? "rx-detail" : "rx-" + id) : "rx";
    if (r.name === "patient") {
      if (!id) return "patient";
      if (id === "diff" || id === "diff-edit" || id === "add" || id === "book" || id === "edit" || id === "tags" || id === "group") return "patient-" + id;
      return "patient-detail";
    }
    if (r.name === "follow") return id === "add" || id === "edit" ? "follow-" + id : "follow";
    if (r.name === "article") return !id ? "article" : (id === "new" || id === "edit" ? "article-edit" : "article-detail");
    if (r.name === "case") return !id ? "case" : (id === "new" || id === "edit" ? "case-edit" : "case-detail");
    if (r.name === "notify") return id ? "notify-detail" : "notify";
    if (r.name === "order") return !id ? "order" : (id === "for" ? "order-for" : "order-detail");
    if (r.name === "report") return id ? "report-detail" : "report";
    if (r.name === "agent") return "agent-" + (id || "ability");
    if (r.name === "plan") return id === "edit" ? "plan-edit" : "server";
    if (r.name === "aptitude") return id ? "aptitude-detail" : "aptitude";
    if (r.name === "setting") return id ? "setting-" + id : "setting";
    if (r.name === "profile") return id === "skill" || id === "intro" ? "profile-text" : "profile";
    if (r.name === "certs") return id === "docs" ? "certs-docs" : "certs";
    if (r.name === "bank") return id === "edit" ? "bank-edit" : "bank";
    if (r.name === "clinic") return id ? "clinic-detail" : "clinic";
    if (r.name === "protocol") return id ? "protocol-detail" : "protocol";
    if (r.name === "queue") return "queue-" + (id || "phone");
    if (r.name === "content") return "article";
    return r.name || "studio";
  }
  function pingPreview(r) {
    const view = previewInfo(r);
    window.__doctorDocView = view;
    if (typeof window.showDoctorDoc === "function") window.showDoctorDoc(view);
    if (window.parent !== window) window.parent.postMessage({ source: "doctor-app", type: "view-change", view: view }, "*");
  }

  function serviceSay(text) {
    const msg = (text || "").trim();
    if (!msg) return;
    let reply = "收到。每天 9:00–21:00 会尽快回复。这里是原型，不会真正联系人工。";
    if (/证照|认证|资质/.test(msg)) reply = "证照在「我的 - 个人信息」里提交。资料齐了，一般 24 小时内审核。";
    else if (/开方|诊金|药材|药房/.test(msg)) reply = "从工作室进入开方。诊金、药房和每一味的煎法，都可以在开方页里改。";
    else if (/绩效|钱包|到账/.test(msg)) reply = "绩效在「我的 - 我的绩效」，进出账在钱包账单。到账时间以账单为准。";
    else if (/图片|拍照/.test(msg)) reply = "图片收到了。需要的话再补一句具体问题。";
    S.serviceMsgs.push({ kind: "text", me: true, text: msg });
    S.serviceMsgs.push({ kind: "text", me: false, text: reply });
    S.serviceDraft = "";
    S.serviceStick = true;
    S.modal = null;
    render();
  }
  function pushMsg(text) {
    const id = S.consultId;
    S.msgs[id] = S.msgs[id] || [];
    S.msgs[id].push({ me: true, text, time: "刚刚" });
  }
  function sendRx() {
    const p = bindChat();
    const over = overLimit();
    if (over.length && !S.rx.signed) {
      openModal("特殊药材签字确认", `<p>以下药材剂量已超过药典建议：</p><p class="danger-line">${over.map((h) => esc(h.name) + " " + h.dose + "g").join("、")}</p><label class="agree"><input type="checkbox" id="sign-box"/>我确认以上药材无需修改</label><p class="note">勾选后即可按此开方。</p><p class="note" id="sign-hint"></p>`, `<button class="btn btn-ghost" data-act="close">修改药材</button><button class="btn btn-primary" data-act="confirm-sign">确认开方</button>`, "center");
      return;
    }
    const stamp = Date.now();
    const rxId = "rx" + stamp;
    const orderId = "o" + stamp;
    S.prescriptions.unshift({ id: rxId, orderId, patient: p.name, disease: S.rx.disease, syndrome: S.rx.syndrome, form: S.rx.form, pharmacy: pharmacy().name, status: "待审方", fee: Number(S.rx.fee) || 0, drug: Math.round(herbCost()), time: "刚刚", herbs: S.rx.herbs.map((h) => h.name + h.dose + "g").join(" ") });
    S.orders.unshift({ id: orderId, rxId, no: "CF" + String(stamp).slice(-8), patient: p.name, kind: "中药处方", amount: Math.round(herbCost() + Number(S.rx.fee || 0)), status: "待审方", time: "刚刚", pay: "待支付" });
    p.flag = "reply";
    S.rx.signed = false;
    pushMsg("已发送处方：" + S.rx.disease + " · " + S.rx.form);
    shareSnapshot();
    toast("处方已发送，进入审方");
    finishForm("/chat/" + p.id);
  }

  function visibleShort(v) {
    if (!v || v === "皆可见" || v === "购药前后药材和克数皆可见") return "皆可见";
    if (v === "购药前克数不可见，购药后皆可见") return "购药前隐藏克数";
    if (v === "购药前皆不可见，购药后皆可见" || v === "仅购药后可见" || v === "购药前隐藏药名") return "购药后可见";
    if (v === "购药前皆不可见，购药后克数不可见") return "购药后隐藏克数";
    if (v === "购药前后仅药材可见，克数不可见") return "只看药名";
    return v;
  }
  function openPharmacySheet() {
    const sorts = [["full", "优先药全"], ["price", "价格倒高"], ["decoct", "代煎"]];
    const places = ["全部"].concat([...new Set(D.pharmacies.map((x) => x.place).filter(Boolean))]);
    const forms = ["全部"].concat([...new Set(D.pharmacies.flatMap((x) => x.forms || []))]);
    const form = S.phForm || S.rx.form || "全部";
    const q = (S.phQ || "").trim();
    const names = S.rx.herbs.map((h) => h.name);
    let list = D.pharmacies.filter((x) => (!S.phPlace || S.phPlace === "全部" || x.place === S.phPlace) && (form === "全部" || (x.forms || []).includes(form)) && (!q || (x.name + x.place + (x.from || "")).includes(q)));
    const lackOf = (x) => names.filter((n) => (x.missing || []).includes(n)).length;
    if (S.phSort === "full") list.sort((a, b) => lackOf(a) - lackOf(b));
    if (S.phSort === "price") list.sort((a, b) => (b.price || 0) - (a.price || 0));
    if (S.phSort === "decoct") list = list.filter((x) => x.decoct);
    const cards = list.map((x) => {
      const lack = lackOf(x);
      const paused = x.status === "暂停接单";
      return `<div class="card" style="margin:8px 0"><button class="cell" ${paused ? "" : `data-act="pick-pharmacy" data-id="${x.id}"`} style="align-items:flex-start"><div style="flex:1"><b>${esc(x.name)}</b><div class="sub">${esc(x.place)} · ${esc(x.ship)} · ${x.minBag || 1}帖起购</div><div class="sub">${lack ? "当前处方缺 " + lack + " 味" : "当前处方药全"} · 代煎 ¥${x.decoctFee || 0}/帖</div><div class="sub">${x.realName ? "需实名后购药" : "不要求实名"} · ${x.pack ? "支持分包" : "不支持单包"}</div><div class="sub">饮片 ${esc(x.cutSlice || "15:00")} 前下单，当天发出</div><div class="sub">代煎 ${esc(x.cutDecoct || "15:00")} 前下单，当天发出</div><div class="sub">发货地 ${esc(x.from || x.place)}${x.flash ? " · 支持当日达" : ""}${x.pack ? "" : " · 单味药不接单"}</div></div>${paused ? '<span class="tag">暂停接单</span>' : (S.rx.pharmacy === x.id ? '<span class="tag ok">已选</span>' : "")}</button><button class="btn btn-text" data-act="ph-region" data-id="${x.id}">查看代煎区域</button></div>`;
    }).join("") || `<p class="sub">没有符合条件的药房</p>`;
    openModal("选择药房", `<div class="field"><input class="control" id="ph-q" placeholder="搜索药房" value="${esc(q)}"/><button class="btn btn-primary" data-act="ph-find">搜索</button></div><div class="chips">${forms.map((n) => `<button class="chip${form === n ? " on" : ""}" data-act="ph-form" data-k="${esc(n)}">${esc(n)}</button>`).join("")}</div><div class="chips">${places.map((n) => `<button class="chip${(S.phPlace || "全部") === n ? " on" : ""}" data-act="ph-place" data-k="${esc(n)}">${esc(n)}</button>`).join("")}</div><div class="chips">${sorts.map(([k, n]) => `<button class="chip${S.phSort === k ? " on" : ""}" data-act="ph-sort" data-k="${k}">${n}</button>`).join("")}<button class="chip" data-act="ph-reset">不限条件</button></div>${cards}`);
  }
  function optList(key, fallback) {
    const list = S.loopOpt && S.loopOpt[key];
    return (list && list.length ? list : fallback).map(String);
  }
  function examPrice(name) {
    const item = (S.examItems || []).find((x) => x.name === name);
    return item ? Number(item.price) || 0 : 48;
  }
  function examPay() {
    return S.examsOn.reduce((sum, n) => sum + examPrice(n), 0);
  }
  function examIncome() {
    return S.examsOn.reduce((sum, n) => {
      const item = (S.examItems || []).find((x) => x.name === n);
      const price = item ? Number(item.price) || 0 : 48;
      const share = item && item.share != null ? Number(item.share) / 100 : 0.2;
      return sum + Math.round(price * share);
    }, 0);
  }
  function syncPatientsFromOrders() {
    (S.patients || []).forEach((p) => {
      const mine = (S.orders || []).filter((o) => o.patient === p.name && String(o.kind || "").indexOf("问诊") >= 0);
      if (!mine.length) return;
      if (mine.some((o) => o.status === "问诊中")) {
        p.status = "问诊中";
        if (p.flag === "done") p.flag = "reply";
        return;
      }
      if (mine.every((o) => o.status === "已结束" || o.status === "已驳回" || o.status === "已签收")) {
        p.status = "已结束";
        p.flag = "done";
      }
    });
  }
  function markConsult(who, status) {
    (S.orders || []).forEach((o) => {
      if (o.patient !== who.name || String(o.kind || "").indexOf("问诊") < 0) return;
      if (status === "问诊中" && (o.status === "待支付" || o.status === "已支付" || o.status === "待接诊")) o.status = "问诊中";
      if (status === "已结束" && o.status !== "已驳回" && o.status !== "已签收") o.status = "已结束";
    });
  }
  function applyLoop(dump) {
    if (!dump || dump.ver !== 1) return;
    const first = S._loopRev == null;
    if (dump.doc) {
      if (dump.doc.cert) D.doctor.cert = dump.doc.cert;
      if (dump.doc.name) D.doctor.name = dump.doc.name;
      if (dump.doc.org) D.doctor.org = dump.doc.org;
      if (dump.doc.title) D.doctor.title = dump.doc.title;
      if (dump.doc.region) D.doctor.region = dump.doc.region;
      if (dump.doc.skill) S.skill = dump.doc.skill;
      if (dump.doc.intro) S.intro = dump.doc.intro;
      if (dump.doc.welcome) S.welcome = dump.doc.welcome;
      if (dump.doc.announce) S.announce = dump.doc.announce;
    }
    if (dump.certs) S.certs = Object.assign({}, S.certs, dump.certs);
    S.certNote = dump.certNote || "";
    if (dump.certNeed) S.certNeed = dump.certNeed;
    if (Array.isArray(dump.certSlides) && dump.certSlides.length) S.certSlides = dump.certSlides;
    if (Array.isArray(dump.idTypes) && dump.idTypes.length) S.idTypes = dump.idTypes;
    if (dump.inquiry) Object.assign(S.inquirySet, dump.inquiry);
    if (dump.studio) {
      Object.assign(S.studioSet, dump.studio);
      if (dump.studio.consultTip != null) S.consultTip = !!dump.studio.consultTip;
    }
    S.loopOpt = {
      textFees: dump.textFees, videoFees: dump.videoFees, caps: dump.caps, minutesList: dump.minutesList,
      freeCounts: dump.freeCounts, paidFees: dump.paidFees, paidDaysList: dump.paidDaysList,
      revisitOffs: dump.revisitOffs, newOffs: dump.newOffs, tagOffs: dump.tagOffs, quiets: dump.quiets,
      feeLadder: dump.feeLadder, scales: dump.scales, revisits: dump.revisits, visibles: dump.visibles,
      historyOpts: dump.historyOpts, allergyOpts: dump.allergyOpts, familyOpts: dump.familyOpts,
      organOpts: dump.organOpts, conceiveOpts: dump.conceiveOpts, diffFeatures: dump.diffFeatures
    };
    if (dump.tools) S.toolOn = dump.tools;
    if (dump.rxHub) S.rxHub = dump.rxHub;
    if (dump.biz) S.biz = dump.biz;
    ["orders", "prescriptions", "reports", "appointments", "notices", "coupons", "plans", "bills"].forEach((k) => {
      if (Array.isArray(dump[k])) S[k] = dump[k];
    });
    if (Array.isArray(dump.withdraws)) S.withdraws = dump.withdraws;
    if (Array.isArray(dump.complaints)) S.complaints = dump.complaints;
    if (Array.isArray(dump.feedbacks)) S.feedbacks = dump.feedbacks;
    if (dump.wallet != null) S.wallet = Number(dump.wallet) || 0;
    if (dump.bank) S.bank = { name: dump.bank.name, bank: dump.bank.bank, no: dump.bank.no };
    if (Array.isArray(dump.orgs)) S.orgs = dump.orgs.map((o) => ({ id: o.id, name: o.name, status: o.status, section: o.section || "中医科", open: o.open }));
    if (Array.isArray(dump.phrases)) D.phrases = dump.phrases.slice();
    if (Array.isArray(dump.pharmacies) && dump.pharmacies.length) D.pharmacies = dump.pharmacies.map((p) => Object.assign({}, p));
    if (Array.isArray(dump.catalog) && dump.catalog.length) D.catalog = dump.catalog.filter((c) => c.on !== false).map((c) => ({ name: c.name, price: Number(c.price) || 0, decoct: c.decoct || "", limit: Number(c.limit) || 0 }));
    if (Array.isArray(dump.dosage) && dump.dosage.length) D.forms = dump.dosage.filter((d) => d.on !== false).map((d) => d.name);
    if (Array.isArray(dump.formsTpl) && dump.formsTpl.length) D.formsTpl = dump.formsTpl;
    if (Array.isArray(dump.west) && dump.west.length) D.westDrugs = dump.west.filter((d) => d.on !== false);
    if (Array.isArray(dump.exams) && dump.exams.length) {
      S.examItems = dump.exams.filter((d) => d.on !== false);
      D.exams = S.examItems.map((d) => d.name);
    }
    if (Array.isArray(dump.protocols) && dump.protocols.length) {
      dump.protocols.forEach((m) => {
        if (m.on === false) { D.protocols = D.protocols.filter((x) => x.id !== m.id); return; }
        const hit = D.protocols.find((x) => x.id === m.id);
        if (hit) Object.assign(hit, m);
        else D.protocols.push(Object.assign({}, m));
      });
    }
    if (Array.isArray(dump.cancelReasons) && dump.cancelReasons.length) S.cancelReasons = dump.cancelReasons.slice();
    if (Array.isArray(dump.complainReasons) && dump.complainReasons.length) S.complainReasons = dump.complainReasons.slice();
    if (dump.campaign) S.campaign = dump.campaign;
    if (Array.isArray(dump.convert) && dump.convert.length) S.convert = dump.convert;
    if (Array.isArray(dump.genes)) S.genes = dump.genes;
    if (Array.isArray(dump.articles) && window.ZSLoop) S.articles = ZSLoop.mergeById(dump.articles, S.articles);
    if (Array.isArray(dump.libs) && dump.libs.length) S.libs = dump.libs;
    if (Array.isArray(dump.tongue) && dump.tongue.length) S.tongueCfg = dump.tongue;
    if (Array.isArray(dump.abilities)) S.abilities = dump.abilities;
    if (dump.followAsk) S.followAsk = dump.followAsk;
    if (Array.isArray(dump.feels) && dump.feels.length) S.feels = dump.feels;
    if (dump.followPhoto != null) S.followNeedPhoto = !!dump.followPhoto;
    if (dump.wuyun) S.wuyunCfg = dump.wuyun;
    if (Array.isArray(dump.qi) && dump.qi.length) S.qiCfg = dump.qi;
    if (Array.isArray(dump.posterTpls) && dump.posterTpls.length) S.posterNames = dump.posterTpls;
    if (Array.isArray(dump.blacklist)) S.blacklist = dump.blacklist.slice();
    if (dump.agentAssist != null) S.agentAssist = !!dump.agentAssist;
    if (dump.agentAuto != null) S.agentAuto = !!dump.agentAuto;
    if (dump.cloneOn != null) S.cloneOn = !!dump.cloneOn;
    if (dump.assistantHours) S.assistantHours = dump.assistantHours;
    if (dump.appVersion) S.appVersion = dump.appVersion;
    if (dump.agreements) S.agreements = Object.assign({}, S.agreements || {}, dump.agreements);
    if (Array.isArray(dump.cancelNotes) && dump.cancelNotes.length) S.cancelNotes = dump.cancelNotes.slice();
    if (Array.isArray(dump.assistAsks) && dump.assistAsks.length) S.assistAsks = dump.assistAsks.slice();
    if (Array.isArray(dump.banks) && dump.banks.length) S.bankNames = dump.banks.slice();
    if (dump.broker && dump.broker.status) {
      S.broker = { name: dump.broker.name || "", phone: dump.broker.phone || "", bound: dump.broker.status === "已绑定", status: dump.broker.status };
    }
    syncPatientsFromOrders();
    if (Array.isArray(dump.goods) && dump.goods.length) D.goods = dump.goods.filter((d) => d.on !== false);
    if (first && dump.rx) {
      if (dump.rx.pharmacy) S.rx.pharmacy = dump.rx.pharmacy;
      if (dump.rx.fee != null) S.rx.fee = Number(dump.rx.fee) || 0;
      if (dump.rx.revisit) S.rx.revisit = dump.rx.revisit;
      if (dump.rx.visible) S.rx.visible = dump.rx.visible;
      if (dump.usageDefault) {
        S.rx.perDay = dump.usageDefault.perDay || S.rx.perDay;
        S.rx.times = dump.usageDefault.times || S.rx.times;
        S.rx.days = dump.usageDefault.days || S.rx.days;
      }
    }
    S._loopRev = dump.rev || 0;
  }
  function pullLoop() {
    if (!window.ZSLoop) return;
    const dump = ZSLoop.read();
    if (!dump || (dump.rev || 0) === (S._loopRev || 0)) return;
    const el = document.activeElement;
    if (el && /INPUT|TEXTAREA|SELECT/.test(el.tagName)) return;
    applyLoop(dump);
  }
  function shareSnapshot() {
    if (!window.ZSLoop) return;
    const dump = ZSLoop.patch((d) => {
      d.doc = Object.assign({}, d.doc, {
        cert: D.doctor.cert,
        name: D.doctor.name,
        org: D.doctor.org,
        welcome: S.welcome || (d.doc && d.doc.welcome) || "",
        announce: S.announce || (d.doc && d.doc.announce) || ""
      });
      d.certs = Object.assign({}, d.certs, S.certs);
      if (D.doctor.cert === "审核中") d.certNote = "";
      d.inquiry = Object.assign({}, d.inquiry, S.inquirySet);
      d.studio = Object.assign({}, d.studio, S.studioSet, { consultTip: !!S.consultTip });
      d.orders = ZSLoop.mergeById(S.orders, d.orders);
      d.prescriptions = ZSLoop.mergeById(S.prescriptions, d.prescriptions);
      d.reports = ZSLoop.mergeById(S.reports, d.reports);
      d.withdraws = ZSLoop.mergeById(S.withdraws || [], d.withdraws || []);
      d.bills = ZSLoop.mergeById(S.bills, d.bills);
      d.complaints = ZSLoop.mergeById(S.complaints || [], d.complaints || []);
      d.feedbacks = ZSLoop.mergeById(S.feedbacks || [], d.feedbacks || []);
      d.coupons = ZSLoop.mergeById(S.coupons, d.coupons);
      d.notices = ZSLoop.mergeById(S.notices, d.notices);
      d.appointments = ZSLoop.mergeById(S.appointments, d.appointments);
      d.articles = ZSLoop.mergeById(S.articles, d.articles);
      d.blacklist = (S.blacklist || []).slice();
      d.agentAssist = !!S.agentAssist;
      d.agentAuto = !!S.agentAuto;
      d.wallet = S.wallet;
      d.bank = Object.assign({}, d.bank, { name: S.bank.name, bank: S.bank.bank, no: S.bank.no });
      if (S.bankReview) { d.bank.status = "待审核"; S.bankReview = false; }
      if (S.brokerSync) {
        const b = S.broker || {};
        d.broker = { name: b.name || "", phone: b.phone || "", status: b.status || (b.bound ? "已绑定" : "未绑定") };
        if (S.brokerApply) {
          d.brokerQueue = ZSLoop.mergeById([S.brokerApply], d.brokerQueue || []);
          S.brokerApply = null;
        }
        S.brokerSync = false;
      }
    });
    if (dump) S._loopRev = dump.rev;
  }
  if (window.ZSLoop) applyLoop(ZSLoop.read());
  document.body.addEventListener("click", (e) => {
    const raw = e.target.closest("[data-act]");
    if (!raw) return;
    if (raw.dataset.act === "mask") { if (e.target.classList.contains("modal-mask")) { S.modal = null; render(); } return; }
    const act = raw.dataset.act;
    if (act !== "mask") pullLoop();
    const id = raw.dataset.id;
    if (act === "nav-back") {
      while (S.trail.length && S.trail[S.trail.length - 1] === S.here) S.trail.pop();
      const prev = S.trail.length ? S.trail[S.trail.length - 1] : "";
      const fallback = raw.dataset.fallback || "/studio";
      location.hash = "#" + (prev && prev !== S.here ? prev : fallback);
      return;
    }
    if (act === "close") { S.herbGram = null; S.modal = null; render(); return; }
    if (act === "toast") { toast(raw.dataset.m || "已记录"); return; }
    if (act === "send-code") { if (codeLeft("login") > 0) return; S.login.sent = true; armCodeWait("login"); toast("验证码仅作演示"); return; }
    if (act === "login-mode") { S.login.mode = raw.dataset.mode === "password" ? "password" : "code"; render(); return; }
    if (act === "forgot-password") { S.login.mode = "password"; S.login.forgotSent = false; openForgot(); return; }
    if (act === "forgot-code") { const v = forgotVals(); if (codeLeft("forgot") > 0) return; if (!v.phone) { openForgot(v); toast("请填写原手机号"); return; } S.login.forgotSent = true; S.login.forgotPhone = v.phone; armCodeWait("forgot"); openForgot(v); toast("验证码已发到 " + maskPhone(v.phone)); return; }
    if (act === "reset-password") {
      const v = forgotVals();
      const keep = (msg) => { openForgot(v); toast(msg); };
      if (!v.phone) { keep("请填写原手机号"); return; }
      if (!S.login.forgotSent || v.phone !== S.login.forgotPhone) { keep("请先获取验证码"); return; }
      if (!v.next) { keep("请填写新密码"); return; }
      if (v.next.length < 6) { keep("新密码至少 6 位"); return; }
      if (v.next !== v.again) { keep("两次新密码不一致"); return; }
      S.password = v.next; sessionStorage.setItem("zs-m-pwd", v.next); S.login.password = ""; S.login.mode = "password"; S.login.forgotSent = false; S.modal = null; toast("密码已重置，请用新密码登录"); return;
    }
    if (act === "login-ok") {
      if (S.cancelled) { toast("账户已注销，不能再进入"); return; }
      if (!S.login.agree) return;
      if (S.login.mode === "password") {
        const typed = (S.login.password || "").trim();
        if (!typed) { toast("请输入密码"); return; }
        if (typed !== S.password) { toast("密码不正确"); return; }
      }
      S.auth = true; sessionStorage.setItem("zs-m", "1"); go("/studio"); return;
    }
    if (act === "logout") { S.auth = false; sessionStorage.removeItem("zs-m"); go("/login"); return; }
    if (act === "range") { S.range = raw.dataset.k; render(); return; }
    if (act === "range-detail") {
      const s = weekStats();
      openModal("本周 / 上周", `<p class="sub">左侧是本周，斜线右侧是上周。当前看的是${esc(S.range)}。</p><div class="kv"><span>患者</span><b>${s.week.patients} / ${s.last.patients}</b></div><div class="kv"><span>咨询</span><b>${s.week.consult} / ${s.last.consult}</b></div><div class="kv"><span>开方</span><b>${s.week.solution} / ${s.last.solution}</b></div>`, `<button class="btn btn-primary btn-block" data-act="close">知道了</button>`);
      return;
    }
    if (act === "dismiss-cert") { S.certOn = false; render(); return; }
    if (act === "clone-toggle") { S.cloneOn = !S.cloneOn; toast(S.cloneOn ? "数字分身已开启" : "数字分身已关闭"); return; }
    if (act === "toggle-tip") { S.consultTip = !S.consultTip; render(); return; }
    if (act === "open-phone") { openModal("手机号码", `<p>${maskPhone(D.doctor.phone)}</p><p class="note">号码用于登录和接诊通知。原型不发送短信，修改请联系助理。</p>`, `<button class="btn btn-ghost" data-act="close">关闭</button><button class="btn btn-primary" data-act="open-cs">联系助理</button>`, "center"); return; }
    if (act === "open-wechat") { openModal("微信", S.wechatBound ? `<p>已绑定 ${esc(D.doctor.name)}</p><p class="note">解绑后不能用微信登录。原型不会连接微信。</p>` : `<p>未绑定微信</p><p class="note">原型不会唤起微信。</p>`, S.wechatBound ? `<button class="btn btn-ghost" data-act="close">关闭</button><button class="btn btn-danger" data-act="wechat-unbind">解绑</button>` : `<button class="btn btn-primary btn-block" data-act="wechat-bind">绑定当前账号</button>`, "center"); return; }
    if (act === "wechat-unbind") { S.wechatBound = false; S.modal = null; toast("已解绑（原型）"); return; }
    if (act === "wechat-bind") { S.wechatBound = true; S.modal = null; toast("已绑定（原型）"); return; }
    if (act === "open-password") { openModal("修改密码", `<label class="sub">原密码</label><input class="control" id="pwd-old" type="password" placeholder="${S.password === "123456" ? "初始密码 123456" : "请输入原密码"}"/><label class="sub">新密码</label><input class="control" id="pwd-new" type="password" placeholder="至少 6 位"/><label class="sub">确认新密码</label><input class="control" id="pwd-again" type="password" placeholder="再输入一次"/>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="save-password">保存</button>`, "center"); return; }
    if (act === "save-password") { const oldPwd = ((document.getElementById("pwd-old") || {}).value || "").trim(); const next = ((document.getElementById("pwd-new") || {}).value || "").trim(); const again = ((document.getElementById("pwd-again") || {}).value || "").trim(); if (!oldPwd || !next) { toast("请填写原密码和新密码"); return; } if (oldPwd !== S.password) { toast("原密码不正确"); return; } if (next.length < 6) { toast("新密码至少 6 位"); return; } if (next !== again) { toast("两次新密码不一致"); return; } S.password = next; sessionStorage.setItem("zs-m-pwd", next); S.login.password = ""; S.modal = null; toast("密码已更新，下次登录请用新密码"); return; }
    if (act === "open-font") { openModal("正文字号", picks(["小", "正常", "大"], S.fontScale || "正常", "pick-font")); return; }
    if (act === "pick-font") { S.fontScale = raw.dataset.v || "正常"; S.modal = null; render(); return; }
    if (act === "open-push") { const p = S.pushSet; openModal("推送消息设置", `<div class="kv"><span>接诊消息</span><button class="switch${p.consult ? " on" : ""}" data-act="push-toggle" data-k="consult" aria-label="接诊消息"></button></div><div class="kv"><span>处方消息</span><button class="switch${p.rx ? " on" : ""}" data-act="push-toggle" data-k="rx" aria-label="处方消息"></button></div><div class="kv"><span>随访提醒</span><button class="switch${p.follow ? " on" : ""}" data-act="push-toggle" data-k="follow" aria-label="随访提醒"></button></div><p class="note">原型只记录开关，不会发系统通知。</p>`); return; }
    if (act === "push-toggle") { const k = raw.dataset.k; if (S.pushSet[k] !== undefined) S.pushSet[k] = !S.pushSet[k]; const p = S.pushSet; openModal("推送消息设置", `<div class="kv"><span>接诊消息</span><button class="switch${p.consult ? " on" : ""}" data-act="push-toggle" data-k="consult" aria-label="接诊消息"></button></div><div class="kv"><span>处方消息</span><button class="switch${p.rx ? " on" : ""}" data-act="push-toggle" data-k="rx" aria-label="处方消息"></button></div><div class="kv"><span>随访提醒</span><button class="switch${p.follow ? " on" : ""}" data-act="push-toggle" data-k="follow" aria-label="随访提醒"></button></div><p class="note">原型只记录开关，不会发系统通知。</p>`); return; } 
    if (act === "open-theme") { openModal("深色模式", picks(["跟随系统", "浅色", "深色"], S.themeMode, "pick-theme") + `<p class="note">选中后页面立即更换。跟随系统时，按这台设备当前的外观。</p>`); return; }
    if (act === "pick-theme") { S.themeMode = raw.dataset.v || "跟随系统"; sessionStorage.setItem("zs-m-theme", S.themeMode); S.modal = null; render(); return; }
    if (act === "clear-cache-ask") { openModal("清除缓存", `<p>将清除本地浏览缓存。登录状态会保留。</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="clear-cache">清除</button>`, "center"); return; }
    if (act === "clear-cache") { S.modal = null; toast("已清除缓存（原型）"); return; }
    if (act === "feedback-send") { const text = ((document.getElementById("feedback-text") || {}).value || "").trim(); if (!text) { toast("请先写一点问题"); return; } S.feedbacks = S.feedbacks || []; S.feedbacks.unshift({ id: "fb" + Date.now(), text: text, status: "待处理", time: "刚刚" }); shareSnapshot(); toast("已收到反馈"); go("/setting"); return; }
    if (act === "case-tab") { S.caseTab = raw.dataset.k === "folder" ? "folder" : "list"; render(); return; }
    if (act === "case-sort") { S.caseSort = S.caseSort === "old" ? "new" : "old"; render(); return; }
    if (act === "open-book") { if (raw.dataset.id) { go("/patient/" + raw.dataset.id); return; } openModal(raw.dataset.name || "联系人", `<p class="sub">${esc(raw.dataset.how || "")} · ${esc(raw.dataset.phone || "")}</p><p>这位联系人还没进入患者列表。</p>`, `<button class="btn btn-ghost" data-act="close">关闭</button><button class="btn btn-primary" data-act="pick-contact" data-name="${esc(raw.dataset.name || "")}" data-phone="${esc(raw.dataset.phone || "")}">加入患者</button>`, "center"); return; }
    if (act === "plan-toggle") { S.planDraft[raw.dataset.k] = !S.planDraft[raw.dataset.k]; render(); return; }
    if (act === "plan-send") { const who = bindChat(); const label = raw.dataset.to === "assistant" ? "医助" : who.name; pushMsg("已发送诊疗方案：" + S.planDraft.diagnosis); S.modal = null; toast("已发给" + label); finishForm("/chat/" + who.id); return; }
    if (act === "summary-send") { pushMsg("智能总结：" + patient().disease + " · " + patient().complaint); S.modal = null; toast("已发到会话"); return; }
    if (act === "sum-send") { const text = ((document.getElementById("sum-text") || {}).value || "").trim(); if (!text) { toast("先写小结"); return; } pushMsg("问诊小结：" + text); S.modal = null; toast("已发送"); return; }
    if (act === "unbind-ask") { openModal("解绑经纪人", `<p>是否解除与 ${esc(S.broker.name)} 的绑定关系？</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="unbind-yes">确认解绑</button>`, "center"); return; }
    if (act === "unbind-yes") { S.broker = { name: "", phone: "", bound: false, status: "未绑定" }; S.brokerSync = true; S.modal = null; shareSnapshot(); toast("已解绑"); return; }
    if (act === "broker-submit") { const phone = (document.getElementById("broker-phone").value || "").trim(); if (!phone) { toast("请填写手机号"); return; } const id = "bk" + Date.now(); S.broker = { name: "待审核", phone, bound: false, status: "审核中" }; S.brokerApply = { id: id, name: "医生提交", phone: phone, status: "待审核" }; S.brokerSync = true; shareSnapshot(); toast("已提交审核"); return; }
    if (act === "cancel-account") { go("/setting/cancel"); return; }
    if (act === "cancel-yes") { if (!S.cancelRead) { toast("请先阅读并确认注销须知"); return; } S.cancelled = true; S.auth = false; S.login.agree = false; S.login.password = ""; sessionStorage.setItem("zs-m-cancel", "1"); sessionStorage.removeItem("zs-m"); toast("账户已注销"); go("/login"); return; }
    if (act === "diff-new") { S.diffEdit = null; go("/patient/diff-edit/" + raw.dataset.pid); return; }
    if (act === "diff-more") { const pid = raw.dataset.pid; const id = raw.dataset.id; openModal("操作", `<button class="cell" data-act="diff-edit" data-id="${id}" data-pid="${pid}"><span>编辑</span></button><button class="cell" data-act="diff-del-ask" data-id="${id}" data-pid="${pid}"><span>删除</span></button>`); return; }
    if (act === "diff-edit") { const list = S.diffs[raw.dataset.pid] || []; const row = list.find((d) => d.id === raw.dataset.id); if (!row) return; S.diffEdit = { pid: raw.dataset.pid, id: row.id, name: row.name, feature: row.feature, desc: row.desc }; S.modal = null; go("/patient/diff-edit/" + raw.dataset.pid); return; }
    if (act === "diff-del-ask") { openModal("删除鉴别诊断", `<p>删除后，这条鉴别不再出现在患者档案里。</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="diff-del" data-id="${raw.dataset.id}" data-pid="${raw.dataset.pid}">删除</button>`, "center"); return; }
    if (act === "diff-del") { const list = S.diffs[raw.dataset.pid]; if (list) S.diffs[raw.dataset.pid] = list.filter((d) => d.id !== raw.dataset.id); S.modal = null; toast("已删除"); return; }
    if (act === "diff-save") { const d = S.diffEdit; if (!d) return; const name = ((document.getElementById("diff-name") || {}).value || "").trim(); const desc = ((document.getElementById("diff-desc") || {}).value || "").trim(); if (!name) { toast("请填写诊断名称"); return; } if (!S.diffs[d.pid]) S.diffs[d.pid] = []; if (d.id) { const row = S.diffs[d.pid].find((x) => x.id === d.id); if (row) Object.assign(row, { name, feature: d.feature, desc }); } else S.diffs[d.pid].unshift({ id: "d" + Date.now(), name, feature: d.feature, desc }); S.diffEdit = null; toast("已保存"); go("/patient/diff/" + d.pid); return; }
    if (act === "train-ignore") { const item = S.trainItems.find((x) => x.id === raw.dataset.id); if (item) item.status = "已忽略"; render(); return; }
    if (act === "train-update") { const item = S.trainItems.find((x) => x.id === raw.dataset.id); if (item) item.status = "已更新"; toast("已记下这次更新"); return; }
    if (act === "save-patient") { const p = patient(id); const val = (fid) => { const el = document.getElementById(fid); return el ? el.value.trim() : ""; }; p.name = val("ed-name") || p.name; p.phone = val("ed-phone") || p.phone; p.idNo = val("ed-id"); p.relation = val("ed-rel") || "本人"; p.weight = val("ed-weight"); p.height = val("ed-height"); p.city = val("ed-city"); p.historyDisease = val("ed-historyDisease") || p.historyDisease; p.allergyDisease = val("ed-allergyDisease") || p.allergyDisease; p.familyDisease = val("ed-familyDisease") || p.familyDisease; p.hospital = val("ed-hospital"); p.visitResult = val("ed-result"); p.illDesc = val("ed-ill"); toast("已保存"); go("/patient/" + p.id); return; }
    if (act === "visit-flag") { const p = patient(id); const keep = (fid, key) => { const el = document.getElementById(fid); if (el) p[key] = el.value; }; keep("ed-name", "name"); keep("ed-phone", "phone"); keep("ed-hospital", "hospital"); keep("ed-historyDisease", "historyDisease"); keep("ed-allergyDisease", "allergyDisease"); keep("ed-familyDisease", "familyDisease"); p[raw.dataset.k] = raw.dataset.v; render(); return; }
    if (act === "visit-chip") { const p = patient(id); const key = raw.dataset.k; const bit = raw.dataset.v; p[key] = p[key] && !p[key].includes(bit) ? p[key] + "、" + bit : (p[key] || bit); render(); return; }
    if (act === "symptom-add") { const name = (document.getElementById("symptom-name").value || "").trim(); if (!name) { toast("先写症状"); return; } (S.symptoms[id] || (S.symptoms[id] = [])).push({ name, key: false }); render(); return; }
    if (act === "symptom-key") { const item = (S.symptoms[id] || [])[Number(raw.dataset.i)]; if (item) item.key = !item.key; render(); return; }
    if (act === "symptom-del") { (S.symptoms[id] || []).splice(Number(raw.dataset.i), 1); render(); return; }
    if (act === "ctab") { S.consultTab = raw.dataset.k; render(); return; }
    if (act === "cchip") { S.consultChip = raw.dataset.k; render(); return; }
    if (act === "cread") { S.consultRead = raw.dataset.k; render(); return; }
    if (act === "toggle-mark") { const who = patient(raw.dataset.id); who.marked = !who.marked; toast(who.marked ? "已标记" : "已取消标记"); return; }
    if (act === "price-confirm") { const order = S.orders.find((x) => x.id === raw.dataset.id); if (!order) return; order.status = "待支付"; if (!order.amount) order.amount = 128; order.pay = "待支付"; shareSnapshot(); toast("已确认方案，等待支付"); return; }
    if (act === "find-scope") { S.findScope = S.findScope === raw.dataset.k ? "" : raw.dataset.k; render(); return; }
    if (act === "find-clear") { S.findQ = ""; S.findScope = ""; go("/consult"); return; }
    if (act === "notice-more") { S.noticeMore = !S.noticeMore; render(); return; }
    if (act === "wuyun-tab") { S.wuyunTab = raw.dataset.k || "qi"; render(); return; }
    if (act === "cquick") {
      const k = raw.dataset.k;
      if (k === "wait") { S.consultTab = S.consultTab === "wait" ? "ing" : "wait"; S.consultChip = "all"; render(); return; }
      if (k === "phone" || k === "video") { go("/queue/" + k); return; }
      if (k === "rx") { go("/rx/wait"); return; }
      else { S.consultChip = S.consultChip === k ? "all" : k; if (S.consultTab === "end") S.consultTab = "ing"; }
      render(); return;
    }
    if (act === "cpick") { S.consultId = id; S.rx.patientId = id; patient(id).unread = false; go("/chat/" + id); return; }
    if (act === "accept") { const p = patient(id || S.consultId); p.status = "问诊中"; p.flag = "reply"; markConsult(p, "问诊中"); shareSnapshot(); toast("已接诊"); go("/chat/" + p.id); return; }
    if (act === "end-consult") { openModal("结束问诊", `<p>如已和患者沟通妥当，可以结束这次问诊。结束后，患者不能继续追问。</p>`, `<button class="btn btn-ghost" data-act="close">继续沟通</button><button class="btn btn-primary" data-act="end-yes">确认结束问诊</button>`, "center"); return; }
    if (act === "end-yes") {
      const note = document.getElementById("cancel-note");
      if (note && !note.value.trim()) { toast("请注明原因"); return; }
      const refund = S.modal && S.modal.title === "退诊";
      const reason = S.cancelReason || "【科室错误】患者选错科室";
      const extra = note && note.value.trim() ? "：" + note.value.trim() : "";
      const who = patient(S.consultId);
      who.status = "已结束";
      who.flag = "done";
      markConsult(who, "已结束");
      pushMsg(refund ? "已退诊（" + reason + extra + "）" : "问诊已结束");
      S.cancelReason = "";
      S.modal = null;
      shareSnapshot();
      toast(refund ? "已退诊" : "问诊已结束");
      return;
    }
    if (act === "call-go") {
      const k = raw.dataset.k === "video" ? "video" : "phone";
      const who = patient(raw.dataset.id || S.consultId);
      S.consultId = who.id;
      S.rx.patientId = who.id;
      if (who.status === "待接诊") { who.status = "问诊中"; who.flag = "reply"; }
      const label = k === "video" ? "视频" : "电话";
      pushMsg("已发起" + label + "，等待接听。");
      (S.msgs[who.id] || (S.msgs[who.id] = [])).push({ me: false, text: "未接听。可以继续用文字沟通。", time: "刚刚" });
      S.modal = null;
      toast(label + "未接通，已记在会话里");
      go("/chat/" + who.id);
      return;
    }
    if (act === "send-msg") { const text = (S.draft || "").trim(); if (!text) { toast("先写一句"); return; } pushMsg(text); S.draft = ""; render(); return; }
    if (act === "ctool") {
      bindChat(patient(S.consultId));
      const k = raw.dataset.k;
      if (k === "inquiry") { openModal("问诊单", `<p class="sub">发给 ${esc(patient().name)}，患者在会话里填写。</p>` + D.formsTpl.map((f) => `<button class="cell" data-act="form-send" data-id="${f.id}"><span>${esc(f.name)}</span></button>`).join("")); return; }
      if (k === "gift-msg") { openModal("赠送消息", `<p>赠送给 ${esc(patient().name)} 额外提问条数。原型不收费。</p><div class="choice">${[3, 5, 10].map((n) => `<button class="btn btn-ghost" data-act="gift-send" data-n="${n}">${n} 条</button>`).join("")}</div>`); return; }
      if (k === "feedback") { openModal("用药反馈", `<p>发给 ${esc(patient().name)} 一份用药反馈，请患者补充服药后的变化。</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="send-feedback">发送</button>`, "center"); return; }
      if (k === "phone" || k === "video") { openModal(k === "phone" ? "电话问诊" : "视频问诊", `<p>向 ${esc(patient().name)} 发起${k === "phone" ? "电话" : "视频"}。接通结果会记在会话里，原型不会真正拨出。</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="call-go" data-k="${k}" data-id="${patient().id}">发起</button>`, "center"); return; }
      if (k === "follow") { go("/follow"); return; }
      if (k === "phrase") { openModal("常用语", D.phrases.map((p, i) => `<button class="cell" data-act="pick-phrase" data-i="${i}">${esc(p)}</button>`).join("")); return; }
      if (k === "tcm") { go("/rx/online"); return; }
      if (k === "west") { sheetWest(); return; }
      if (k === "exam") { sheetExam(); return; }
      if (k === "plan") { openModal("诊疗方案", S.plans.map((p) => `<button class="cell" data-act="plan-use" data-id="${p.id}"><b>${esc(p.name)}</b></button>`).join("")); return; }
      if (k === "goods") { sheetGoods(); return; }
      if (k === "plan-edit") { go("/plan/edit"); return; }
      if (k === "file") { go("/patient/" + S.consultId); return; }
      if (k === "ai") { go("/clone"); return; }
      if (k === "report") { go("/report"); return; }
      if (k === "face-report") { go("/tongue-report/" + S.consultId); return; }
      if (k === "image") { pushMsg("已发送一张图片（原型）"); toast("已发到会话"); return; }
      if (k === "location") { openModal("患者定位", `<p>${esc(patient().name)} 最近一次定位：${esc(D.doctor.region)}</p><p class="note">原型不读取真实位置。</p>`, `<button class="btn btn-primary btn-block" data-act="close">知道了</button>`, "center"); return; }
      if (k === "summary") { const p = patient(); openModal("智能总结", `<p><b>${esc(p.name)}</b> ${esc(p.gender)} ${p.age}岁</p><p>主诉：${esc(p.complaint)}</p><p>辨病辨证：${esc(p.disease)} · ${esc(p.syndrome)}</p><p class="note">由会话整理，处方仍需你确认。</p>`, `<button class="btn btn-primary btn-block" data-act="summary-send">发到会话</button>`); return; }
      if (k === "sum") { openModal("问诊小结", `<textarea class="control" id="sum-text" placeholder="本次问诊小结">${esc(patient().complaint)}</textarea>`, `<button class="btn btn-primary btn-block" data-act="sum-send">发送</button>`); return; }
      if (k === "gene") {
        const who = patient();
        const list = (S.genes || []).filter((g) => g.patient === who.name);
        const body = list.length ? list.map((g) => `<div class="cell"><div style="flex:1"><b>${esc(g.name)}</b><div class="sub">${esc(g.summary || "")}</div></div>${tag(g.status)}</div>`).join("") : `<p>${esc(who.name)} 暂无基因检测。</p>`;
        openModal("基因检测报告", body + `<p class="note">检验和舌面诊报告在报告解读里。原型不上传文件。</p>`, `<button class="btn btn-ghost" data-act="close">知道了</button><a class="btn btn-primary" href="#/report">去报告解读</a>`, "center");
        return;
      }
      if (k === "cancel") { openCancel(); return; }
      return;
    }
    if (act === "pick-phrase" || act === "use-phrase") { S.draft = D.phrases[Number(raw.dataset.i)] || ""; S.modal = null; toast(String(S.here).indexOf("/chat/") === 0 ? "已插入输入框" : "已放入输入框，打开会话即可发送"); return; }
    if (act === "add-phrase") { D.phrases.push("今晚先按这个方案观察。"); toast("已添加"); return; }
    if (act === "dose") { const i = Number(raw.dataset.i); const h = S.rx.herbs[i]; if (h) { h.dose = Math.max(1, h.dose + Number(raw.dataset.d)); S.rx.signed = false; } if (S.modal && S.herbGram === i) { openHerbGram(i); return; } render(); return; }
    if (act === "open-herb-gram") { openHerbGram(Number(raw.dataset.i)); return; }
    if (act === "herb-gram-save") { S.herbGram = null; S.modal = null; toast("已保存"); return; }
    if (act === "open-dose") { sheetDose(); return; }
    if (act === "dose-field") { const k = raw.dataset.k; const n = Number(S.rx[k]) + Number(raw.dataset.d); S.rx[k] = Math.max(1, Math.min(30, n)); sheetDose(); return; }
    if (act === "open-herb-decoct") { const i = Number(raw.dataset.i); const h = S.rx.herbs[i]; if (!h) return; S.herbEdit = i; openModal(h.name, `<p class="sub">这一味的煎法，患者端会跟着处方一起看到。</p>` + picks(["无", "先煎", "后下", "包煎", "烊化", "冲服", "打碎"], h.decoct || "无", "pick-herb-decoct")); return; }
    if (act === "pick-herb-decoct") { const h = S.rx.herbs[S.herbEdit]; if (h) h.decoct = raw.dataset.v === "无" ? "" : raw.dataset.v; S.rx.signed = false; S.modal = null; render(); return; }
    if (act === "face-pick") { S.face.patientId = id; render(); return; }
    if (act === "open-region") { openModal("所在地址", picks(["河南省郑州市中原区", "河南省郑州市金水区", "河南省洛阳市老城区"], S.face.region, "pick-region")); return; }
    if (act === "pick-region") { S.face.region = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "face-qr") { openModal("患者扫码进入", `<div class="namecard"><div class="namecard-body"><b>${esc(D.doctor.name)}的工作室</b><div class="qrbox" aria-hidden="true"></div><p class="sub">请患者用微信扫码，关注后进入这次面对面问诊。原型不生成真实二维码。</p></div></div>`, `<button class="btn btn-primary btn-block" data-act="close">知道了</button>`, "center"); return; }
    if (act === "face-ask") { const who = S.patients.find((p) => p.id === S.face.patientId); if (!who) { toast("请先选择患者"); return; } if (!(S.face.address || "").trim()) { toast("请填写详细地址"); return; } openModal("确认创建并接诊", `<p>为 ${esc(who.name)} 创建面对面问诊，并进入开方。</p><p class="sub">${esc(S.face.region)} ${esc(S.face.address)}</p>`, `<button class="btn btn-ghost" data-act="close">再看看</button><button class="btn btn-primary" data-act="face-yes">确认接诊</button>`, "center"); return; }
    if (act === "face-yes") { const who = S.patients.find((p) => p.id === S.face.patientId); if (!who) { toast("请先选择患者"); return; } bindChat(who); if (who.status !== "问诊中") { who.status = "问诊中"; who.flag = "reply"; markConsult(who, "问诊中"); shareSnapshot(); } S.modal = null; toast("已接诊，可以开方"); go("/rx/online", "replace"); return; }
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
    if (act === "open-fee") { const fees = optList("feeLadder", ["0", "50", "100", "200"]).map(Number); openModal("诊金", `<p class="sub">患者实际支付诊金：¥${Number(S.rx.fee) || 0}</p><div class="fee-grid">${fees.map((n) => `<button class="btn btn-ghost${Number(S.rx.fee) === n ? " on" : ""}" data-act="set-fee" data-n="${n}">${n ? "¥" + n : "免费"}</button>`).join("")}</div><div class="field" style="margin-top:8px"><input id="fee-custom" class="control" placeholder="自定义"/><button class="btn btn-primary" data-act="set-fee-custom">确定</button></div>`); return; }
    if (act === "set-fee") { S.rx.fee = Number(raw.dataset.n); S.rxSet.fee = S.rx.fee; S.modal = null; render(); return; }
    if (act === "set-fee-custom") { const v = Number(document.getElementById("fee-custom").value); if (Number.isNaN(v)) { toast("请输入数字"); return; } S.rx.fee = v; S.modal = null; render(); return; }
    if (act === "send-rx") { sendRx(); return; }
    if (act === "confirm-sign") { const box = document.getElementById("sign-box"); if (!box || !box.checked) { const hint = document.getElementById("sign-hint"); if (hint) hint.textContent = "请先勾选确认"; return; } S.rx.signed = true; S.modal = null; sendRx(); return; }
    if (act === "rx-for") { S.rx.patientId = id; S.consultId = id; const p = patient(id); S.rx.disease = p.disease; S.rx.syndrome = p.syndrome; go("/rx/online"); return; }
    if (act === "rx-by-name") { const p = S.patients.find((x) => x.name === raw.dataset.name); if (!p) { toast("不在患者列表"); return; } bindChat(p); go("/rx/online"); return; }
    if (act === "use-common") { const c = S.commons.find((x) => x.id === id); S.rx.herbs = c.herbs.map(([name, dose]) => ({ name, dose, decoct: "" })); S.rx.disease = c.disease; S.rx.syndrome = c.syndrome; toast("已调用"); go("/rx/online"); return; }
    if (act === "save-common") { if (!S.rx.herbs.length) { toast("处方是空的"); return; } S.editingCommon = "new"; S.commonDraft = { name: (S.rx.disease || "新方").slice(0, 24) + "常用方", group: "", syndrome: S.rx.syndrome || "", note: "", herbs: S.rx.herbs.map((h) => [h.name, h.dose]) }; go("/rx/new"); return; }
    if (act === "common-filter") { S.commonFilter = raw.dataset.v; render(); return; }
    if (act === "use-protocol") { const m = D.protocols.find((x) => x.id === id); if (!m) return; S.protocolWait = (S.protocolWait || []).filter((x) => x !== id); S.rx.form = "膏方"; S.rx.disease = m.group; S.rx.syndrome = m.name; S.rx.note = m.fit; toast("请确认剂量"); go("/rx/online"); return; }
    if (act === "protocol-switch") {
      const cur = raw.dataset.id;
      const rows = D.protocols.map((m) => `<button class="cell" data-act="go-protocol" data-id="${m.id}"><span style="flex:1"><b>${esc(m.name)}</b><span class="sub" style="display:block">${esc(m.fit)}</span></span>${m.id === cur ? '<span class="tag ok">当前</span>' : ""}</button>`).join("");
      openModal("切换膏方", rows, `<button class="btn btn-ghost btn-block" data-act="close">取消</button>`);
      return;
    }
    if (act === "go-protocol") { S.modal = null; go("/protocol/" + raw.dataset.id); return; }
    if (act === "protocol-wait") { if (id && !(S.protocolWait || []).includes(id)) S.protocolWait.push(id); S.waitType = "明医好方待开方"; toast("已加入待开方"); go("/rx/wait"); return; }
    if (act === "protocol-out") { S.protocolWait = (S.protocolWait || []).filter((x) => x !== id); toast("已移出待开方"); return; }
    if (act === "campaign-share") { openModal("分享给患者", D.protocols.map((m) => `<a class="cell" href="#/poster/${m.id}"><div style="flex:1"><b>${esc(m.name)}</b><div class="sub">${esc(m.fit)}</div></div></a>`).join("")); return; }
    if (act === "poster") { go("/poster/" + id); return; }
    if (act === "photo-upload") { S.photo.ready = true; toast("已选择照片"); return; }
    if (act === "open-photo-gender") { openModal("性别", picks(["男", "女"], S.photo.gender, "pick-photo-gender")); return; }
    if (act === "pick-photo-gender") { S.photo.gender = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "open-photo-age") { openModal("年龄", picks(["18", "30", "42", "53", "65"], String(S.photo.age), "pick-photo-age")); return; }
    if (act === "pick-photo-age") { S.photo.age = Number(raw.dataset.v); S.modal = null; render(); return; }
    if (act === "photo-sample") { openModal("拍方示例", `<p>照片里需要能看清：</p><p>患者姓名、性别、年龄</p><p>辨病、辨证</p><p>药味、剂量、用法</p><p class="note">一次只拍一个处方类型。看不清的字请在备注里补上。</p>`, `<button class="btn btn-primary btn-block" data-act="close">知道了</button>`, "center"); return; }
    if (act === "toggle-sample") { S.photo.sampleOpen = !S.photo.sampleOpen; render(); return; }
    if (act === "toggle-photo-rules") { S.photo.rulesOpen = !S.photo.rulesOpen; render(); return; }
    if (act === "photo-reset") { S.rx.fee = S.rxSet.fee; S.rx.visible = S.rxSet.visible; S.rxSet.priceMode = "默认药价"; S.photo.remark = ""; toast("已恢复默认设置"); return; }
    if (act === "open-scale") { openModal("按倍改量", `<p class="sub">按当前剂量整体放大或缩小。</p>` + picks(optList("scales", ["0.5倍", "1倍", "1.5倍", "2倍"]), "1倍", "apply-scale")); return; }
    if (act === "apply-scale") { const n = parseFloat(raw.dataset.v); if (!n) return; S.rx.herbs.forEach((h) => { h.dose = Math.max(1, Math.round(h.dose * n)); }); S.rx.signed = false; S.modal = null; toast("已按 " + raw.dataset.v + " 调整"); return; }
    if (act === "open-detail") { const rows = S.rx.herbs.map((h) => { const price = (D.catalog.find((c) => c.name === h.name) || { price: 0.3 }).price; return `<div class="kv"><span>${esc(h.name)} ${h.dose}g</span><b>¥${(price * h.dose * (Number(S.rx.days) || 1)).toFixed(1)}</b></div>`; }).join(""); openModal("费用明细", rows + `<div class="kv"><span>诊金</span><b>${S.rx.fee ? "¥" + S.rx.fee : "免费"}</b></div><div class="kv"><span>诊后服务</span><b>¥${S.rxSet.serviceFee}</b></div><div class="kv"><span>合计</span><b>¥${(herbCost() + Number(S.rx.fee || 0) + Number(S.rxSet.serviceFee || 0)).toFixed(0)}</b></div>`, `<button class="btn btn-primary btn-block" data-act="close">知道了</button>`); return; }
    if (act === "open-smart") { openModal("智能录入", `<p class="sub">一行一味，例如：黄芪30 当归10</p><textarea class="control" id="smart-text" placeholder="黄芪30&#10;当归10"></textarea>`, `<button class="btn btn-primary btn-block" data-act="smart-parse">识别并加入</button>`); return; }
    if (act === "smart-parse") { const text = ((document.getElementById("smart-text") || {}).value || ""); const found = []; text.split(/[\s,，、\n]+/).forEach((part) => { const m = part.match(/^([\u4e00-\u9fff]+)(\d+)?$/); if (!m) return; const item = D.catalog.find((c) => c.name === m[1]); if (!item) return; S.rx.herbs.push({ name: item.name, dose: Number(m[2]) || 10, decoct: item.decoct || "" }); found.push(item.name); }); if (!found.length) { toast("没有识别到药材"); return; } S.rx.signed = false; S.modal = null; toast("已加入 " + found.join("、")); return; }
    if (act === "history-form") { S.historyForm = raw.dataset.k; render(); return; }
    if (act === "history-one") { S.historyOne = !S.historyOne; render(); return; }
    if (act === "open-history-disease") { const diseases = ["全部"].concat([...new Set(S.prescriptions.map((x) => x.disease).filter(Boolean))]); openModal("辨病", picks(diseases, S.historyDisease || "全部", "pick-history-disease")); return; }
    if (act === "pick-history-disease") { S.historyDisease = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "chart-add") { openModal("补充病历", `<textarea class="control" id="chart-note">${esc(S.chartNote[id] || "")}</textarea><p class="note">写在病历里，患者在会话里看不到这段。</p>`, `<button class="btn btn-primary btn-block" data-act="chart-save" data-id="${esc(id)}">保存</button>`); return; }
    if (act === "chart-save") { const el = document.getElementById("chart-note"); S.chartNote[id] = el ? el.value.trim() : ""; S.modal = null; toast("已写入病历"); return; }
    if (act === "common-group") { syncCommonDraft(); go("/rx/group"); return; }
    if (act === "pick-formula-group") { if (S.commonDraft) S.commonDraft.group = raw.dataset.v; render(); return; }
    if (act === "save-formula-group") { go(commonBack()); return; }
    if (act === "ask-formula-group") { openModal("添加分组", `<input class="control" id="formula-group-name" placeholder="请输入分组名称"/>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="save-formula-group-name">确定</button>`, "center"); return; }
    if (act === "save-formula-group-name") { const el = document.getElementById("formula-group-name"); const name = el ? el.value.trim() : ""; if (!name) { toast("请输入分组名称"); return; } if (!S.formulaGroups.includes(name)) S.formulaGroups.push(name); if (S.commonDraft) S.commonDraft.group = name; S.modal = null; render(); return; }
    if (act === "open-tag-off") { openModal("个性化标签优惠", picks(optList("tagOffs", ["未设置", "复诊减10元", "膏方意向减20元"]), S.inquirySet.tagOff, "pick-tag-off")); return; }
    if (act === "pick-tag-off") { S.inquirySet.tagOff = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "card-style") { S.cardStyle = raw.dataset.k; render(); return; }
    if (act === "card-look") { S.cardLook = raw.dataset.k; render(); return; }
    if (act === "add-patient-open") { openModal("添加患者", `<input class="control" id="np-name" placeholder="姓名" style="margin-bottom:8px"/><input class="control" id="np-phone" placeholder="手机号" style="margin-bottom:8px"/><select class="control" id="np-gender" style="margin-bottom:8px"><option>女</option><option>男</option></select><input class="control" id="np-age" value="30"/>`, `<button class="btn btn-primary btn-block" data-act="add-patient">保存并开方</button>`); return; }
    if (act === "open-paid-fee") { openModal("付费提问", `<p class="sub">免费条数用完后，患者继续提问需要付这笔费用。</p>` + picks(optList("paidFees", ["未设置", "¥5", "¥10", "¥20"]), S.inquirySet.paidFee, "pick-paid-fee")); return; }
    if (act === "pick-paid-fee") { S.inquirySet.paidFee = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "open-quiet") { openModal("免打扰时间", picks(optList("quiets", ["关闭", "12:00-14:00", "22:00-07:00"]), S.studioSet.quiet, "pick-quiet")); return; }
    if (act === "pick-quiet") { S.studioSet.quiet = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "open-visit-date") { S.visitEdit = id; openModal("就诊时间", picks(["2026-11-20", "2026-12-01", "2026-12-07"], patient(id).visitDate || "2026-12-07", "pick-visit-date")); return; }
    if (act === "pick-visit-date") { patient(S.visitEdit).visitDate = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "save-announce") { const el = document.getElementById("announce-text"); S.announce = el ? el.value.trim() : S.announce; syncAnnounce(); shareSnapshot(); toast("公告已保存"); go("/studio-set"); return; }
    if (act === "toggle-follow-auto-page") { const text = document.getElementById("follow-text"); const who = document.getElementById("follow-who"); if (text) S.followPlanText = text.value; if (who) S.followWho = who.value; S.followAuto = !S.followAuto; render(); return; }
    if (act === "open-allergy") { openModal("过敏史", picks(["无", "青霉素", "花粉", "海鲜"], S.examAllergy, "pick-allergy")); return; }
    if (act === "pick-allergy") { S.examAllergy = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "compare-rx") {
      const last = S.prescriptions.find((x) => x.patient === patient().name);
      const now = S.rx.herbs.map((h) => h.name + h.dose + "g").join(" ") || "当前还没有药材";
      openModal("对比处方", `<div class="kv"><span>上次</span><b>${last ? esc(last.herbs) : "没有历史处方"}</b></div><div class="kv"><span>本次</span><b>${esc(now)}</b></div><p class="note">${last ? esc(last.time) + " · " + esc(last.form) : "开出后会出现在历史处方里。"}</p>`, `<button class="btn btn-primary btn-block" data-act="close">知道了</button>`);
      return;
    }
    if (act === "history-tab") { S.historyTab = S.historyTab === "bought" ? "all" : "bought"; render(); return; }
    if (act === "use-history") {
      const x = S.prescriptions.find((i) => i.id === id);
      if (!x) return;
      const who = S.patients.find((p) => p.name === x.patient);
      if (who) bindChat(who);
      S.rx.disease = x.disease; S.rx.syndrome = x.syndrome; S.rx.form = x.form;
      const herbs = x.herbs.split(/\s+/).map((s) => { const m = s.match(/^(.+?)(\d+)g$/); return m ? { name: m[1], dose: Number(m[2]), decoct: "" } : null; }).filter(Boolean);
      if (herbs.length) S.rx.herbs = herbs;
      toast("已带回开方页");
      if (S.trail.length && S.trail[S.trail.length - 1] === "/rx/online") {
        S.trail.push(S.here || "/history");
        S.replaceNav = true;
        location.hash = "#/rx/online";
      } else go("/rx/online");
      return;
    }
    if (act === "chat-tab") { S.chatTab = raw.dataset.k; render(); return; }
    if (act === "upload-cert") {
      const names = { avatar: "头像", idCard: "身份证件", license: "执业医师证", qual: "医师资格证", sign: "电子签名", title: "职称证明" };
      const key = raw.dataset.k;
      openModal(names[key] || "证照", `<p>从相册选择，或当场拍照。照片只留在这台设备上，用来完成本次预览。</p>`, `<button class="btn btn-ghost" data-act="cert-file" data-k="${esc(key)}" data-mode="album">相册</button><button class="btn btn-primary" data-act="cert-file" data-k="${esc(key)}" data-mode="camera">拍照</button>`, "center");
      return;
    }
    if (act === "cert-file") {
      const key = raw.dataset.k;
      const label = raw.dataset.mode === "camera" ? "拍照" : "相册";
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160"><rect width="240" height="160" fill="#fff6ee"/><rect x="18" y="18" width="204" height="124" rx="12" fill="#fff" stroke="#e2ae80" stroke-width="3"/><text x="120" y="90" text-anchor="middle" font-size="20" fill="#c45c24">${label}</text></svg>`;
      S.certPreview[key] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      if (S.certs[key] != null) S.certs[key] = true;
      S.modal = null;
      shareSnapshot();
      toast("已上传");
      return;
    }
    if (act === "wait-filter") {
      const types = ["问诊未开方", "最新随访单", "明医好方待开方"];
      openModal("筛选", `<p class="sub">类型</p><div class="row">${types.map((t) => `<button class="chip${S.waitType === t ? " on" : ""}" data-act="wait-type" data-k="${t}">${t}</button>`).join("")}</div>`, `<button class="btn btn-ghost" data-act="wait-clear">不限条件</button><button class="btn btn-primary" data-act="close">确定</button>`);
      return;
    }
    if (act === "wait-type") { S.waitType = raw.dataset.k; if (S.modal && S.modal.title === "筛选") { const types = ["问诊未开方", "最新随访单", "明医好方待开方"]; openModal("筛选", `<p class="sub">类型</p><div class="row">${types.map((t) => `<button class="chip${S.waitType === t ? " on" : ""}" data-act="wait-type" data-k="${t}">${t}</button>`).join("")}</div>`, `<button class="btn btn-ghost" data-act="wait-clear">不限条件</button><button class="btn btn-primary" data-act="close">确定</button>`); return; } render(); return; }
    if (act === "wait-clear") { S.waitType = ""; S.modal = null; render(); return; }
    if (act === "wait-remove") { const who = S.patients.find((p) => p.id === id); if (who) who.flag = ""; toast("已移出待开方"); return; }
    if (act === "ph-sort") { S.phSort = raw.dataset.k; openPharmacySheet(); return; }
    if (act === "ph-place") { S.phPlace = raw.dataset.k || "全部"; openPharmacySheet(); return; }
    if (act === "ph-find") { const el = document.getElementById("ph-q"); S.phQ = el ? el.value.trim() : ""; openPharmacySheet(); return; }
    if (act === "ph-form") { S.phForm = raw.dataset.k || "全部"; openPharmacySheet(); return; }
    if (act === "ph-reset") { S.phSort = ""; S.phPlace = "全部"; S.phForm = "全部"; S.phQ = ""; openPharmacySheet(); return; }
    if (act === "ph-region") { const x = D.pharmacies.find((p) => p.id === raw.dataset.id); if (!x) return; openModal(x.region + "代煎区域", `<p>${esc(x.name)} 代煎覆盖：${esc((x.areas || []).join("、"))}。</p><p class="note">区域外改为自煎，或换一家药房。原型不查询真实配送范围。</p>`, `<button class="btn btn-ghost" data-act="open-pharmacy">返回选药房</button><button class="btn btn-primary" data-act="close">知道了</button>`, "center"); return; }
    if (act === "gift-send") { const n = raw.dataset.n || "3"; pushMsg("已赠送 " + n + " 条提问"); S.modal = null; toast("已赠送 " + n + " 条"); return; }
    if (act === "send-feedback") { pushMsg("用药反馈：请补充服药后的身体变化。"); S.modal = null; toast("用药反馈已发给" + patient().name); return; }
    if (act === "open-pharmacy") { openPharmacySheet(); return; }
    if (act === "pick-pharmacy") { S.rx.pharmacy = id; S.modal = null; render(); return; }
    if (act === "pick-contact") { const name = raw.dataset.name; let who = S.patients.find((p) => p.name === name); if (!who) { who = { id: "p" + Date.now(), name, gender: "女", age: 36, phone: raw.dataset.phone, complaint: "通讯录新患者", disease: "待辨病", syndrome: "待辨证", tags: ["初诊"], source: "通讯录", channel: "桐君堂", type: "图文", status: "问诊中", pay: "已支付", flag: "", unread: false, marked: false, left: "" }; S.patients.unshift(who); } S.modal = null; toast("已加入 " + name); go("/patient/" + who.id); return; }
    if (act === "scan-follow") { openModal("扫码关注", `<div class="namecard"><div class="namecard-body"><b>${esc(raw.dataset.name || "")}</b><div class="qrbox" aria-hidden="true"></div><p class="sub">把这张码发给患者，关注后进入工作室。原型不生成真实二维码。</p></div></div>`, `<button class="btn btn-primary btn-block" data-act="close">知道了</button>`, "center"); return; }
    if (act === "open-text-fee") { openModal("问诊费用", picks(optList("textFees", ["0", "20", "30", "50"]), String(S.inquirySet.textFee), "pick-text-fee")); return; }
    if (act === "pick-text-fee") { S.inquirySet.textFee = Number(raw.dataset.v); S.modal = null; shareSnapshot(); render(); return; }
    if (act === "open-revisit-off") { openModal("复诊问诊优惠", picks(optList("revisitOffs", ["无", "减10元", "减20元"]), S.inquirySet.revisitOff, "pick-revisit-off")); return; }
    if (act === "pick-revisit-off") { S.inquirySet.revisitOff = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "open-new-off") { openModal("新患者优惠", picks(optList("newOffs", ["无", "首诊免费", "减20元"]), S.inquirySet.newOff, "pick-new-off")); return; }
    if (act === "pick-new-off") { S.inquirySet.newOff = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "open-minutes") { openModal("接诊时长", picks(optList("minutesList", ["10", "15", "20", "30"]), String(S.inquirySet.minutes), "pick-minutes")); return; }
    if (act === "pick-minutes") { S.inquirySet.minutes = Number(raw.dataset.v); S.modal = null; render(); return; }
    if (act === "follow-edit") { S.followEdit = { day: Number(raw.dataset.day), text: raw.dataset.text }; go("/follow/edit"); return; }
    if (act === "follow-auto") { const f = S.follows.find((x) => S.followEdit && x.day === S.followEdit.day && x.text === S.followEdit.text); const el = document.getElementById("follow-edit-text"); if (f && el) { f.text = el.value; S.followEdit.text = f.text; } if (f) f.auto = f.auto === false; render(); return; }
    if (act === "follow-save") { const f = S.follows.find((x) => S.followEdit && x.day === S.followEdit.day && x.text === S.followEdit.text); const text = ((document.getElementById("follow-edit-text") || {}).value || "").trim(); if (!text) { toast("请填写随访内容"); return; } if (f) { f.text = text; S.followEdit.text = text; } toast("已保存"); go("/follow"); return; }
    if (act === "follow-del-ask") { openModal("确认删除", `<p>确认删除该随访计划？</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-danger" data-act="follow-del">确认删除</button>`, "center"); return; }
    if (act === "follow-del") { if (S.followEdit) S.follows = S.follows.filter((x) => !(x.day === S.followEdit.day && x.text === S.followEdit.text)); S.modal = null; toast("已删除"); go("/follow"); return; }
    if (act === "black-ask") { const who = S.patients.find((p) => p.id === id); openModal(S.blacklist.includes(id) ? "移出黑名单" : "加入黑名单", `<p>${S.blacklist.includes(id) ? "移出后可以继续接诊。" : "加入后不再接收这位患者的新问诊。原型只在列表里标记。"}</p><p class="sub">${who ? esc(who.name) : ""}</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-danger" data-act="black-yes" data-id="${esc(id)}">确认</button>`, "center"); return; }
    if (act === "black-yes") { S.blacklist = S.blacklist.includes(id) ? S.blacklist.filter((x) => x !== id) : S.blacklist.concat(id); S.modal = null; shareSnapshot(); toast(S.blacklist.includes(id) ? "已加入黑名单" : "已移出黑名单"); return; }
    if (act === "preview-home") { openModal("患者看到的主页", `<b>${esc(D.doctor.name)}</b><p class="sub">${esc(D.doctor.title)} · ${esc(D.doctor.org)}</p><p>${S.showOrg ? "医疗机构对患者展示" : "医疗机构未对患者展示"}</p><p>${esc(S.intro || "还没有简介")}</p><p class="sub">${esc(S.skill || "还没有填写擅长")}</p><p>公告：${esc(S.announce || "还没有公告")}</p>`, `<button class="btn btn-primary btn-block" data-act="close">关闭</button>`); return; }
    if (act === "toggle-org-show") { S.showOrg = !S.showOrg; render(); return; }
    if (act === "poster-tpl") { S.posterTpl = Number(raw.dataset.i) || 0; render(); return; }
    if (act === "poster-flag") { S[raw.dataset.k] = !S[raw.dataset.k]; render(); return; }
    if (act === "book-letter") { S.bookLetter = S.bookLetter === raw.dataset.k ? "" : raw.dataset.k; render(); return; }
    if (act === "open-cap") { openModal("每日接诊上限", picks(optList("caps", ["不限", "10人", "20人", "30人"]), S.inquirySet.textCap, "pick-cap")); return; }
    if (act === "pick-cap") { S.inquirySet.textCap = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "toggle-ask") { S.inquirySet.askAround = !S.inquirySet.askAround; render(); return; }
    if (act === "toggle-info") { S.inquirySet.infoRequired = !S.inquirySet.infoRequired; render(); return; }
    if (act === "open-free") { openModal("免费提问条数", picks(optList("freeCounts", ["不限", "3条", "5条", "10条"]), S.inquirySet.freeCount, "pick-free")); return; }
    if (act === "pick-free") { S.inquirySet.freeCount = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "open-paid-days") { openModal("付费提问有效期", picks(optList("paidDaysList", ["3天", "7天", "15天", "30天"]), S.inquirySet.paidDays, "pick-days")); return; }
    if (act === "pick-days") { S.inquirySet.paidDays = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "open-recommend") { openModal("推荐问诊方式", picks(["图文问诊", "电话问诊", "视频问诊"], S.inquirySet.recommend, "pick-recommend")); return; }
    if (act === "pick-recommend") { S.inquirySet.recommend = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "toggle-multi") { S.rxSet.multi = !S.rxSet.multi; render(); return; }
    if (act === "open-apply") { openModal("开方默认应用", picks(["新开空白处方时应用", "每次开方都应用"], S.rxSet.applyWhen, "pick-apply")); return; }
    if (act === "pick-apply") { S.rxSet.applyWhen = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "tongue-item") { openModal(raw.dataset.name, `<p>${esc(raw.dataset.name)}的临床意义需要结合舌质、苔色和主诉一起看。这里只做对照，不替代辨证。</p>`, `<button class="btn btn-primary btn-block" data-act="close">知道了</button>`); return; }
    if (act === "tongue-tab") { S.tongueTab = raw.dataset.k; render(); return; }
    if (act === "open-welcome") { openModal("欢迎语", `<textarea class="control" id="welcome-text" maxlength="80">${esc(S.welcome || ("您好，我是" + D.doctor.name + "。关注后可以直接发主诉和舌象。"))}</textarea><p class="note">开启自动回复后，新录入的患者会在会话里看到这句话。</p>`, `<button class="btn btn-primary btn-block" data-act="save-welcome">保存</button>`, "center"); return; }
    if (act === "save-welcome") { const el = document.getElementById("welcome-text"); const text = el ? el.value.trim() : ""; if (!text) { toast("请填写欢迎语"); return; } S.welcome = text; S.modal = null; shareSnapshot(); toast("欢迎语已保存"); return; }
    if (act === "photo-send") { if (!S.photo.ready) { toast("请先选择照片"); return; } S.orders.unshift({ id: "o" + Date.now(), no: "PF" + String(Date.now()).slice(-6), patient: patient().name, kind: "拍方", amount: 0, status: "待划价", time: "刚刚", pay: "待支付" }); S.notices.unshift({ id: "n" + Date.now(), kind: "工作室消息", title: "拍照开方已提交", body: "请在 48 小时内确认电子处方。", time: "刚刚", read: false }); shareSnapshot(); toast("已交给药房划价"); finishForm("/rx"); return; }
    if (act === "set-usage") { sheetUsage(); return; }
    if (act === "toggle-decoct") { S.rxSet.decoctAllow = !S.rxSet.decoctAllow; S.rxSet.usageReady = true; sheetUsage(); return; }
    if (act === "set-ml") { S.rxSet.decoctMl = Number(raw.dataset.n); S.rxSet.usageReady = true; sheetUsage(); return; }
    if (act === "set-pharmacy") { const cur = (D.pharmacies.find((x) => x.id === S.rxSet.pharmacy) || D.pharmacies[0]).name; openModal("选择药房", picks(D.pharmacies.map((x) => x.name), cur, "pick-pharm")); return; }
    if (act === "pick-pharm") { const hit = D.pharmacies.find((x) => x.name === raw.dataset.v); if (hit) { S.rxSet.pharmacy = hit.id; S.rx.pharmacy = hit.id; } S.modal = null; render(); return; }
    if (act === "set-fee-default") { openModal("默认诊金", `<div class="fee-grid">${[0, 50, 100, 200].map((n) => `<button class="btn btn-ghost${Number(S.rxSet.fee) === n ? " on" : ""}" data-act="set-fee-base" data-n="${n}">${n ? "¥" + n : "免费"}</button>`).join("")}</div>`); return; }
    if (act === "set-fee-base") { S.rxSet.fee = Number(raw.dataset.n); S.rx.fee = S.rxSet.fee; S.modal = null; render(); return; }
    if (act === "open-follow") { openModal("自动随访", `<p class="sub">用药完当天 = 患者收到药后，再加上服药天数。</p>` + picks(optList("revisits", ["用药完当天", "用药完前1天", "用药完前2天", "用药完前7天"]), S.rx.revisit, "pick-revisit")); return; }
    if (act === "pick-revisit") { S.rx.revisit = raw.dataset.v; S.rxSet.revisit = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "open-visible") { const opts = optList("visibles", ["购药前后药材和克数皆可见", "购药前克数不可见，购药后皆可见", "购药前皆不可见，购药后皆可见", "购药前皆不可见，购药后克数不可见", "购药前后仅药材可见，克数不可见"]); const cur = opts.includes(S.rx.visible) ? S.rx.visible : opts[0]; openModal("患者在线查看处方", picks(opts, cur, "pick-visible")); return; }
    if (act === "pick-visible") { S.rx.visible = raw.dataset.v; S.rxSet.visible = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "open-price") { openModal("药价", picks(["亲友价（65折）", "帮扶价（74折）", "默认价（86折）", "调节价（92折）", "原价"], S.rxSet.priceTier, "pick-tier")); return; }
    if (act === "pick-tier") { S.rxSet.priceTier = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "open-other") { openModal("其他设置", picks(["亲友药价", "帮扶药价", "默认药价", "调节药价"], S.rxSet.priceMode, "pick-mode")); return; }
    if (act === "pick-mode") { S.rxSet.priceMode = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "open-service") { openModal("诊后服务", `<p class="sub">按当前药价档，选择本次诊后服务费。</p><div class="choice">${[1, 2, 3, 4, 5].map((n) => `<button class="btn btn-ghost${S.rxSet.serviceFee === n ? " on" : ""}" data-act="set-service" data-n="${n}">¥${n}</button>`).join("")}</div>`, `<button class="btn btn-primary btn-block" data-act="close">保存</button>`); return; }
    if (act === "set-service") { S.rxSet.serviceFee = Number(raw.dataset.n); openModal("诊后服务", `<p class="sub">按当前药价档，选择本次诊后服务费。</p><div class="choice">${[1, 2, 3, 4, 5].map((n) => `<button class="btn btn-ghost${S.rxSet.serviceFee === n ? " on" : ""}" data-act="set-service" data-n="${n}">¥${n}</button>`).join("")}</div>`, `<button class="btn btn-primary btn-block" data-act="close">保存</button>`); return; }
    if (act === "open-ship") { openModal("查看配送安排", `<p>饮片：15:00 前订单，当日发出。</p><p>代煎：15:00 前订单，当日熬制发出。</p><p class="note">节假日顺延。原型不查询真实物流。</p>`, `<button class="btn btn-primary btn-block" data-act="close">知道了</button>`, "center"); return; }
    if (act === "open-granule") { openModal("颗粒剂量转化", picks(["自动转化", "不转化"], S.rxSet.granule, "pick-granule")); return; }
    if (act === "pick-granule") { S.rxSet.granule = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "common-new") { S.commonDraft = null; S.editingCommon = "new"; go("/rx/new"); return; }
    if (act === "edit-common-herbs") { syncCommonDraft(); go("/rx/herbs"); return; }
    if (act === "save-common-herbs") { S.herbPick = ""; go(commonBack()); return; }
    if (act === "common-del-herb") { if (S.commonDraft) S.commonDraft.herbs.splice(Number(raw.dataset.i), 1); render(); return; }
    if (act === "common-add-herb") { if (S.commonDraft && !S.commonDraft.herbs.some((h) => h[0] === raw.dataset.name)) S.commonDraft.herbs.push([raw.dataset.name, 10]); S.herbPick = ""; render(); return; }
    if (act === "common-dose-open") { const i = Number(raw.dataset.i); const h = S.commonDraft && S.commonDraft.herbs[i]; if (!h) return; S.commonDose = i; const quick = [10, 12, 15, 18, 20, 30].map((n) => `<button class="chip${Number(h[1]) === n ? " on" : ""}" data-act="common-dose-set" data-n="${n}">${n}</button>`).join(""); openModal("快捷剂量", `<p>${esc(h[0])}</p><div class="chips">${quick}</div><input class="control" id="common-gram" inputmode="decimal" value="${h[1]}"/>`, `<button class="btn btn-primary btn-block" data-act="common-dose-yes">确定</button>`); return; }
    if (act === "common-dose-set") { const h = S.commonDraft && S.commonDraft.herbs[S.commonDose]; if (h) h[1] = Number(raw.dataset.n); const opener = document.querySelector(`[data-act="common-dose-open"][data-i="${S.commonDose}"]`); if (opener) opener.click(); return; }
    if (act === "common-dose-yes") { const h = S.commonDraft && S.commonDraft.herbs[S.commonDose]; const el = document.getElementById("common-gram"); if (h) h[1] = Math.max(1, Number(el && el.value) || h[1]); S.modal = null; render(); return; }
    if (act === "common-smart") { openModal("智能录入", `<p class="sub">一行一味，例如：甘草6 茯苓15</p><textarea class="control" id="smart-text" placeholder="甘草6"></textarea>`, `<button class="btn btn-primary btn-block" data-act="common-smart-parse">识别并加入</button>`); return; }
    if (act === "common-smart-parse") { const text = ((document.getElementById("smart-text") || {}).value || ""); const found = []; if (!S.commonDraft) return; text.split(/[\s,，、\n]+/).forEach((part) => { const m = part.match(/^([\u4e00-\u9fff]+)(\d+)?$/); if (!m) return; const item = D.catalog.find((c) => c.name === m[1]); if (!item || S.commonDraft.herbs.some((h) => h[0] === item.name)) return; S.commonDraft.herbs.push([item.name, Number(m[2]) || 10]); found.push(item.name); }); if (!found.length) { toast("没有识别到药材"); return; } S.modal = null; toast("已加入 " + found.join("、")); return; }
    if (act === "pick-cancel-reason") { S.cancelReason = raw.dataset.v; openCancel(); return; }
    if (act === "open-cancel") { openCancel(); return; }
    if (act === "open-complaint") { openComplaint(); return; }
    if (act === "pick-complaint") { S.complaintReason = raw.dataset.v; openComplaint(); return; }
    if (act === "complaint-yes") { const reason = S.complaintReason || "该用户发言不当"; const note = document.getElementById("complain-note"); if (reason === "其他" && (!note || !note.value.trim())) { toast("请注明原因"); return; } const text = reason + (note && note.value.trim() ? "：" + note.value.trim() : ""); S.complaints = S.complaints || []; S.complaints.unshift({ id: "cp" + Date.now(), patient: patient().name, reason: text, status: "待处理", time: "刚刚" }); pushMsg("已记录投诉：" + text); S.modal = null; shareSnapshot(); toast("投诉已提交，后台会处理"); return; }
    if (act === "leave-common") { syncCommonDraft(); openModal("提示", `<p>保存本次修改内容？</p>`, `<button class="btn btn-ghost" data-act="discard-edit">不保存</button><button class="btn btn-primary" data-act="keep-edit">保存</button>`, "center"); return; }
    if (act === "discard-edit") { S.modal = null; S.commonDraft = null; S.editingCommon = ""; go("/rx/common", "replace"); return; }
    if (act === "keep-edit") {
      syncCommonDraft();
      const d = S.commonDraft;
      if (!d || !d.name) { toast("请填写方名"); return; }
      if (d.name.length > 30) { toast("方名不能超过30个字"); return; }
      if (S.editingCommon === "new") {
        S.commons.unshift({ id: "c" + Date.now(), name: d.name, disease: d.name, syndrome: d.syndrome || "", group: d.group || "", note: d.note || "", herbs: d.herbs.map((h) => [h[0], h[1]]) });
      } else {
        const c = S.commons.find((x) => x.id === (d.fromId || S.editingCommon));
        if (c) { c.name = d.name; c.group = d.group || ""; c.note = d.note || ""; c.syndrome = d.syndrome || c.syndrome; c.herbs = d.herbs.map((h) => [h[0], h[1]]); }
      }
      S.commonDraft = null; S.editingCommon = ""; S.modal = null; toast("已保存"); go("/rx/common", "replace"); return;
    }
    if (act === "allow-notify") { S.modal = null; toast("已开启消息通知"); return; }
    if (act === "share-card") { openModal(raw.dataset.m || "分享", `<p class="sub">${esc(D.doctor.name)}的工作室名片已准备好。原型不会唤起微信。</p>`, `<button class="btn btn-primary btn-block" data-act="close">知道了</button>`, "center"); return; }
    if (act === "lock-pharmacy") { S.rxSet.lockPharmacy = !S.rxSet.lockPharmacy; render(); return; }
    if (act === "add-patient") {
      const name = document.getElementById("np-name").value.trim();
      if (!name) { toast("请填写姓名"); return; }
      const p = { id: "p" + Date.now(), name, gender: document.getElementById("np-gender").value, age: Number(document.getElementById("np-age").value) || 30, phone: document.getElementById("np-phone").value.trim() || "未填写", complaint: "面对面新患者", disease: "待辨病", syndrome: "待辨证", tags: ["初诊"], source: "手机号录入", channel: "桐君堂", type: "面对面", status: "问诊中", pay: "已支付", flag: "rx", unread: false, marked: false, left: "" };
      S.patients.unshift(p); S.rx.patientId = p.id; S.consultId = p.id; if (!S.msgs[p.id]) S.msgs[p.id] = []; if (S.studioSet.autoReply) pushMsg(S.welcome || ("您好，我是" + D.doctor.name + "。关注后可以直接发主诉和舌象。")); toast(S.studioSet.autoReply ? "已录入，欢迎语已记在会话里" : "已录入"); go("/rx/online", "replace"); return;
    }
    if (act === "ask-tag") { openModal("新建标签", `<input class="control" id="tag-name" placeholder="标签名"/>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="save-tag">确定</button>`, "center"); return; }
    if (act === "save-tag") { const name = document.getElementById("tag-name").value.trim(); if (name && !S.tags.includes(name)) S.tags.push(name); S.modal = null; render(); return; }
    if (act === "ask-group") { openModal("添加分组", `<input class="control" id="group-name" placeholder="请输入分组名称"/>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="save-group">确定</button>`, "center"); return; }
    if (act === "save-group") { const name = (document.getElementById("group-name").value || "").trim(); if (!name) { toast("请填写分组名称"); return; } if (!S.groups.includes(name)) { S.groups.push(name); S.groupMembers[name] = []; } S.modal = null; toast("已添加分组"); go("/patient/group/" + encodeURIComponent(name)); return; }
    if (act === "group-add") { const name = raw.dataset.name; if (!S.groupMembers[name]) S.groupMembers[name] = []; if (id && !S.groupMembers[name].includes(id)) S.groupMembers[name].push(id); render(); return; }
    if (act === "group-remove") { const name = raw.dataset.name; if (S.groupMembers[name]) S.groupMembers[name] = S.groupMembers[name].filter((x) => x !== id); render(); return; }
    if (act === "group-del-ask") { openModal("删除分组", `<p>删除「${esc(raw.dataset.name || "")}」后，组里的患者仍留在患者列表。</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-danger" data-act="group-del" data-name="${esc(raw.dataset.name || "")}">删除</button>`, "center"); return; }
    if (act === "group-del") { const name = raw.dataset.name; S.groups = S.groups.filter((g) => g !== name); delete S.groupMembers[name]; S.modal = null; toast("已删除分组"); go("/patient/tags"); return; }
    if (act === "toggle-tag") { const p = patient(id); const t = raw.dataset.tag; p.tags = p.tags.includes(t) ? p.tags.filter((x) => x !== t) : p.tags.concat(t); render(); return; }
    if (act === "follow-day") { S.followDay = Number(raw.dataset.d); render(); return; }
    if (act === "open-follow-plan") { go("/follow/add"); return; }
    if (act === "toggle-follow-auto") { S.followAuto = !S.followAuto; render(); return; }
    if (act === "follow-feel") { const note = document.getElementById("follow-note"); if (note) S.followNote = note.value.slice(0, 200); S.followFeel = raw.dataset.v || ""; render(); return; }
    if (act === "follow-photo") { S.followPhoto = true; toast("已选择舌苔照片"); return; }
    if (act === "send-follow-ask") { const note = document.getElementById("follow-note"); if (note) S.followNote = note.value.slice(0, 200); openModal("现在发送随访单", `<p>发给 ${esc(patient().name)}，请患者填写服药后的变化。</p><p class="sub">${S.followFeel ? "已选：" + esc(S.followFeel) : "患者还没选好转情况，也可以先发出。"}</p><p class="note">原型不会真正推送。</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="send-follow-yes">发送</button>`, "center"); return; }
    if (act === "send-follow-yes") { const who = patient(); S.consultId = who.id; const bits = []; if (S.followFeel) bits.push(S.followFeel); if ((S.followNote || "").trim()) bits.push(S.followNote.trim()); if (S.followPhoto) bits.push("已附舌苔照片"); pushMsg("请填写随访单：服药后的变化、症状和舌苔照片。" + (bits.length ? "预览：" + bits.join("，") + "。" : "")); S.modal = null; toast("随访单已发给" + who.name); return; }
    if (act === "follow-plan-save") { const who = S.patients.find((p) => p.id === ((document.getElementById("follow-who") || {}).value)) || patient(); const text = (((document.getElementById("follow-text") || {}).value) || "").trim(); if (!text) { toast("请填写随访内容"); return; } S.follows.push({ day: S.followDay, patient: who.name, text, done: false, auto: S.followAuto !== false }); S.followPlanText = ""; toast("已加入随访"); go("/follow"); return; }
    if (act === "follow-add") { const text = (document.getElementById("follow-text").value || "随访复诊情况").trim(); S.follows.push({ day: S.followDay, patient: patient().name, text, done: false }); toast("已加入"); return; }
    if (act === "follow-done") { const item = S.follows.find((f) => f.day === Number(raw.dataset.day) && f.text === raw.dataset.text); if (item) item.done = !item.done; render(); return; }
    if (act === "send-form") { const f = D.formsTpl.find((x) => x.id === id); if (!f) return; const who = S.patients.find((p) => p.id === (S.formWho || patient().id)) || patient(); openModal(f.name, `<p class="sub">发给谁</p><div class="chips">${S.patients.map((p) => `<button class="chip${p.id === who.id ? " on" : ""}" data-act="form-who" data-id="${f.id}" data-pid="${p.id}">${esc(p.name)}</button>`).join("")}</div>` + f.questions.map((q, i) => `<div class="kv"><span>${i + 1}. ${esc(q)}</span></div>`).join(""), `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="form-send" data-id="${f.id}" data-pid="${who.id}">确认发送</button>`); return; }
    if (act === "form-who") { S.formWho = raw.dataset.pid; const f = D.formsTpl.find((x) => x.id === raw.dataset.id); if (!f) return; const who = S.patients.find((p) => p.id === S.formWho) || patient(); openModal(f.name, `<p class="sub">发给谁</p><div class="chips">${S.patients.map((p) => `<button class="chip${p.id === who.id ? " on" : ""}" data-act="form-who" data-id="${f.id}" data-pid="${p.id}">${esc(p.name)}</button>`).join("")}</div>` + f.questions.map((q, i) => `<div class="kv"><span>${i + 1}. ${esc(q)}</span></div>`).join(""), `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="form-send" data-id="${f.id}" data-pid="${who.id}">确认发送</button>`); return; }
    if (act === "form-send") { const f = D.formsTpl.find((x) => x.id === id); if (!f) return; const who = bindChat(raw.dataset.pid ? patient(raw.dataset.pid) : patient()); pushMsg("已发送《" + f.name + "》"); S.modal = null; toast("问诊单已发给" + who.name); return; }
    if (act === "cancel-apt") { openModal("取消预约", `<p>取消后患者会收到通知。确定取消这次预约？</p>`, `<button class="btn btn-ghost" data-act="close">再想想</button><button class="btn btn-danger" data-act="cancel-apt-yes" data-id="${esc(id)}">确认取消</button>`, "center"); return; }
    if (act === "cancel-apt-yes") { const hit = S.appointments.find((x) => x.id === id); if (hit) hit.status = "已取消"; S.modal = null; toast("已取消"); return; }
    if (act === "noshow") { openModal("未就诊", `<p>标记为未就诊后，这个号源不再占用。确定标记？</p>`, `<button class="btn btn-ghost" data-act="close">再想想</button><button class="btn btn-primary" data-act="noshow-yes" data-id="${esc(id)}">确认</button>`, "center"); return; }
    if (act === "noshow-yes") { const hit = S.appointments.find((x) => x.id === id); if (hit) hit.status = "未就诊"; S.modal = null; toast("已标记未就诊"); return; }
    if (act === "article-new") { S.articleDraft = null; go("/article/new"); return; }
    if (act === "save-article") { const title = ((document.getElementById("article-title") || {}).value || "").trim(); const body = ((document.getElementById("article-body") || {}).value || "").trim(); if (!title || !body) { toast("请填写标题和正文"); return; } const key = raw.dataset.id; if (key && key !== "new") { const a = S.articles.find((x) => x.id === key); if (a) { a.title = title; a.body = body; } S.articleDraft = null; shareSnapshot(); toast("已保存"); go("/article/" + key, "replace"); return; } const nid = "ar" + Date.now(); S.articles.unshift({ id: nid, title, body, status: "草稿", time: "刚刚" }); S.articleDraft = null; shareSnapshot(); toast("已保存"); go("/article/" + nid, "replace"); return; }
    if (act === "article-toggle") { const a = S.articles.find((x) => x.id === id); a.status = a.status === "已发布" ? "草稿" : "已发布"; shareSnapshot(); toast(a.status); return; }
    if (act === "studio-toggle") { S.studioSet[raw.dataset.k] = !S.studioSet[raw.dataset.k]; shareSnapshot(); render(); return; }
    if (act === "text-fee") { S.inquirySet.textFee = S.inquirySet.textFee ? 0 : 30; render(); return; }
    if (act === "video-fee") { const fees = optList("videoFees", ["20", "40"]).map(Number); const i = fees.indexOf(Number(S.inquirySet.videoFee)); S.inquirySet.videoFee = fees[(i + 1) % fees.length]; shareSnapshot(); render(); return; }
    if (act === "minutes") { S.inquirySet.minutes = S.inquirySet.minutes === 15 ? 20 : 15; render(); return; }
    if (act === "save-text") { const val = document.getElementById("long-text").value.slice(0, 1000); if (raw.dataset.k === "skill") S.skill = val; else S.intro = val; toast("已保存"); go("/profile", "replace"); return; }
    if (act === "clear-text") { const area = document.getElementById("long-text"); if (area) area.value = ""; const count = document.getElementById("text-count"); if (count) count.textContent = "0/1000"; return; }
    if (act === "cert-slide") { S.certForm.slide = Number(raw.dataset.i) || 0; render(); return; }
    if (act === "pick-id-type") { openModal("证件类型", picks(S.idTypes && S.idTypes.length ? S.idTypes : ["身份证", "港澳居民来往内地通行证", "护照"], S.certForm.idType, "set-id-type")); return; }
    if (act === "set-id-type") { S.certForm.idType = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "pick-cert-org") { const names = (S.orgs || []).map((o) => o.name).filter(Boolean); openModal("执业机构", picks(names.length ? names : ["桐君堂", "仲圣互联网医院"], S.certForm.org, "set-cert-org")); return; }
    if (act === "set-cert-org") { S.certForm.org = raw.dataset.v; D.doctor.org = raw.dataset.v; S.modal = null; render(); return; }
    if (act === "submit-identity") {
      const f = S.certForm;
      const name = (f.name || "").trim();
      const no = (f.idNo || "").trim();
      if (!name) { toast("请填写姓名"); return; }
      if (!f.org) { toast("请选择执业机构"); return; }
      if (!no) { toast("请填写证件号码"); return; }
      if (f.idType === "身份证" && !/^\d{15}$|^\d{17}[\dXx]$/.test(no)) { toast("请填写正确的身份证号"); return; }
      D.doctor.name = name;
      D.doctor.org = f.org;
      shareSnapshot();
      toast("身份信息已记下，请继续上传证照");
      go("/certs/docs");
      return;
    }
    if (act === "submit-cert") {
      const need = S.certNeed || { idCard: true, license: true, qual: true, sign: true, title: false };
      const names = { idCard: "身份证件", license: "执业医师证", qual: "医师资格证", sign: "电子签名", title: "职称证明" };
      const missing = Object.keys(names).filter((k) => need[k] && !S.certs[k]);
      if (missing.length) { toast("请先上传" + missing.map((k) => names[k]).join("、")); return; }
      D.doctor.cert = "审核中";
      shareSnapshot();
      toast("已提交审核");
      go("/mine", "replace");
      return;
    }
    if (act === "coupon-new") { openModal("新建优惠券", `<label class="sub">名称</label><input class="control" id="cp-name" placeholder="例如 复诊立减" style="margin:6px 0 10px"/><label class="sub">优惠</label><input class="control" id="cp-off" placeholder="例如 减20元" style="margin:6px 0 10px"/><label class="sub">发放数量</label><input class="control" id="cp-stock" value="20" style="margin:6px 0"/>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="coupon-save">保存</button>`, "center"); return; }
    if (act === "coupon-save") { const name = ((document.getElementById("cp-name") || {}).value || "").trim(); const off = ((document.getElementById("cp-off") || {}).value || "").trim(); const stock = Number((document.getElementById("cp-stock") || {}).value); if (!name || !off) { toast("请填写名称和优惠"); return; } S.coupons.unshift({ id: "cp" + Date.now(), name, off, scope: "问诊", stock: stock > 0 ? stock : 1, status: "发放中" }); S.modal = null; shareSnapshot(); toast("已新建"); return; }
    if (act === "coupon-send") { const c = S.coupons.find((x) => x.id === id); if (!c || c.stock <= 0) { toast("发完了"); return; } openModal("发给患者", S.patients.map((p) => `<button class="cell" data-act="coupon-to" data-id="${c.id}" data-pid="${p.id}"><span class="pav">${esc(p.name.slice(0, 1))}</span><span style="flex:1"><b>${esc(p.name)}</b><span class="sub" style="display:block">${esc(p.phone)}</span></span></button>`).join("")); return; }
    if (act === "coupon-to") { const c = S.coupons.find((x) => x.id === id); const who = S.patients.find((p) => p.id === raw.dataset.pid); if (!c || !who) return; if (c.stock <= 0) { toast("发完了"); return; } c.stock -= 1; S.consultId = who.id; pushMsg("送你一张" + c.name + "（" + c.off + "）"); S.modal = null; toast("已发给" + who.name); return; }
    if (act === "save-case") { const name = ((document.getElementById("case-name") || {}).value || "").trim(); const symptom = ((document.getElementById("case-symptom") || {}).value || "").trim(); const rx = ((document.getElementById("case-rx") || {}).value || "").trim(); const summary = ((document.getElementById("case-summary") || {}).value || "").trim(); const who = ((document.getElementById("case-patient") || {}).value || "").trim() || patient().name; if (!name) { toast("请填写医案名"); return; } const key = raw.dataset.id; if (key && key !== "new") { const row = S.cases.find((x) => x.id === key); if (row) Object.assign(row, { name, symptom, rx, summary, patient: who }); S.caseEdit = null; toast("已保存"); go("/case/" + key, "replace"); return; } const nid = "mc" + Date.now(); S.cases.unshift({ id: nid, name, symptom, rx, summary, patient: who }); S.caseEdit = null; toast("已保存"); go("/case/" + nid, "replace"); return; }
    if (act === "read-all") { S.notices.forEach((n) => { n.read = true; }); toast("已全部标为已读"); return; }
    if (act === "ctype") { S.classicType = raw.dataset.k; render(); return; }
    if (act === "classic-tab") { S.classicTab = raw.dataset.k; render(); return; }
    if (act === "agent-assist") { S.agentAssist = !S.agentAssist; if (!S.agentAssist) S.agentAuto = false; shareSnapshot(); toast(S.agentAssist ? "已开启辅助回复" : "已关闭辅助回复"); return; }
    if (act === "agent-auto") { S.agentAuto = !S.agentAuto; if (S.agentAuto) S.agentAssist = true; shareSnapshot(); toast(S.agentAuto ? "已开启自动回复" : "已关闭自动回复"); return; }
    if (act === "agent-social") { openModal("社交性格", `<p>社交性格是影响患者是否愿意继续交流的重要因素。得分越高，越容易把问诊进行下去。</p><p class="note">上传聊天记录让分身学习语言习惯。原型不上传文件。</p>`, `<button class="btn btn-primary btn-block" data-act="close">知道了</button>`); return; }
    if (act === "agent-upload") { go("/agent/knowledge"); return; }
    if (act === "agent-social-add") { S.agentSocial.unshift({ id: "sf" + Date.now(), name: "问诊会话摘录", time: "2026-12-08" }); toast("已加入一条会话"); return; }
    if (act === "agent-social-del") { S.agentSocial = S.agentSocial.filter((x) => x.id !== raw.dataset.id); render(); return; }
    if (act === "agent-parse") { toast(S.agentSocial.length ? "已根据会话整理语言习惯" : "请先上传聊天记录"); return; }
    if (act === "agent-file-add") { S.agentFiles.unshift({ id: "kf" + Date.now(), name: "脾胃病医案摘录", time: "2026-12-08" }); toast("已加入诊疗知识"); return; }
    if (act === "agent-file-del") { S.agentFiles = S.agentFiles.filter((x) => x.id !== raw.dataset.id); render(); return; }
    if (act === "agent-tab") { S.agentTab = raw.dataset.k; render(); return; }
    if (act === "agent-use") { const name = raw.dataset.name; if (name && !S.agentAbilities.some((a) => a.name === name)) S.agentAbilities.unshift({ id: "ab" + Date.now(), name, level: 1 }); S.agentTab = "mine"; toast("已加入我的能力"); return; }
    if (act === "agent-ability-open") { openModal("创建诊疗能力", `<input class="control" id="ability-name" placeholder="能力名称，例如失眠问诊"/>`, `<button class="btn btn-primary btn-block" data-act="agent-ability-add">创建</button>`); return; }
    if (act === "agent-ability-add") { const el = document.getElementById("ability-name"); const name = el ? el.value.trim() : ""; if (!name) { toast("请填写名称"); return; } S.agentAbilities.unshift({ id: "ab" + Date.now(), name, level: 1 }); S.agentTab = "mine"; S.modal = null; toast("已创建"); return; }
    if (act === "agent-train") { go("/agent/train"); return; }
    if (act === "agent-train-yes") { S.modal = null; toast("已记下训练"); return; }
    if (act === "agent-try") { S.cloneBack = "/classic"; S.classicTab = "digit"; go("/clone"); return; }
    if (act === "classic-rx") { S.rx.note = "参考方剂：" + raw.dataset.name + "。剂量由医师酌定。"; toast("已写入医嘱"); go("/rx/online"); return; }
    if (act === "otab") { S.orderTab = raw.dataset.k; render(); return; }
    if (act === "withdraw") { if (S.wallet < 100) { toast("不足 100"); return; } openModal("提现", `<p>将向${esc(S.bank.bank)}尾号 ${esc(String(S.bank.no).replace(/\s/g, "").slice(-4))} 提现 ¥100。到账时间以银行为准，原型不会真实打款。</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="withdraw-yes">确认提现</button>`, "center"); return; }
    if (act === "save-paycode") { const amount = ((document.getElementById("pay-amount") || {}).value || "").trim(); const note = ((document.getElementById("pay-note") || {}).value || "").trim(); if (amount && !/^\d+(\.\d{1,2})?$/.test(amount)) { toast("金额请填数字"); return; } S.paycode.amount = amount; S.paycode.note = note; toast("收款说明已保存"); return; }
    if (act === "save-bank") { const name = ((document.getElementById("bank-name") || {}).value || "").trim(); const bank = ((document.getElementById("bank-bank") || {}).value || "").trim(); const no = ((document.getElementById("bank-no") || {}).value || "").replace(/\s/g, ""); if (!name || !bank) { toast("请填写开户名和银行"); return; } if (!/^\d{16,19}$/.test(no)) { toast("请填写 16 到 19 位卡号"); return; } S.bank = { name, bank, no }; S.bankReview = true; shareSnapshot(); toast("收款卡已提交审核"); go("/bank"); return; }
    if (act === "withdraw-yes") {
      if (S.wallet < 100) { S.modal = null; toast("不足 100"); return; }
      if ((S.withdraws || []).some((w) => w.status === "待审核")) { S.modal = null; toast("已有一笔提现在审核"); return; }
      S.withdraws = S.withdraws || [];
      S.withdraws.unshift({ id: "w" + Date.now(), amount: 100, status: "待审核", card: S.bank.bank + "尾号 " + String(S.bank.no).replace(/\s/g, "").slice(-4), time: "刚刚" });
      S.modal = null;
      shareSnapshot();
      toast("已提交，等待审核打款");
      return;
    }
    if (act === "pharm-pass") { const x = S.prescriptions.find((i) => i.id === id); if (!x) return; x.status = "已通过"; const order = S.orders.find((o) => o.patient === x.patient && (o.status === "待审方" || o.kind.includes("处方") || o.kind.includes("拍方"))); if (order && order.status === "待审方") { order.status = "待发货"; order.pay = "已支付"; } shareSnapshot(); toast("已通过，患者可以购药"); return; }
    if (act === "save-report") { const r = S.reports.find((x) => x.id === id); if (!r) return; const note = ((document.getElementById("report-note") || {}).value || "").trim(); if (!note) { toast("请先写解读意见"); return; } r.note = note; r.status = "已解读"; shareSnapshot(); const who = S.patients.find((p) => p.name === r.patient); if (who) { S.consultId = who.id; pushMsg("报告解读：" + r.name + "。" + note); toast("解读已发到会话"); finishForm("/report"); return; } toast("解读已保存"); return; }
    if (act === "ai-quick") { S.ai.draft = raw.dataset.m; render(); return; }
    if (act === "ai-send") {
      const text = (S.ai.draft || "").trim(); if (!text) { toast("先写一句"); return; }
      S.ai.msgs.push({ me: true, text });
      let reply = "我先按主诉整理舌象、饮食和二便。处方请你亲自确认。";
      if (text.includes("归脾")) reply = "归脾汤多用于心脾两虚、食少乏力。是否适用要看这次舌脉。";
      if (text.includes("本月") || text.includes("工作室") || text.includes("患者和处方")) reply = "原型数据：患者 " + D.ranges["月"].patients + " 人，本月咨询 " + D.ranges["月"].consult + " 人次，开方 " + D.ranges["月"].solution + " 张。";
      if (text.includes("胃胀")) reply = "饭后胀、舌淡齿痕、便溏，可先从脾虚来整理，再决定是否健脾行气。";
      S.ai.msgs.push({ me: false, text: reply }); S.ai.draft = ""; render(); return;
    }
    if (act === "server-tab") { S.serverTab = raw.dataset.k; render(); return; }
    if (act === "plan-use") { const p = S.plans.find((x) => x.id === id); if (!p) return; if (String(S.here).indexOf("/chat/") !== 0) { toast("请到患者会话里发送这张方案"); return; } const who = bindChat(patient(S.consultId)); pushMsg("诊疗方案：" + p.name); S.modal = null; toast("已发到" + who.name + "的问诊"); return; }
    if (act === "plan-new") { openModal("新建方案", `<label class="sub">名称</label><input class="control" id="plan-name" placeholder="例如 脾胃调理" style="margin:6px 0 10px"/><label class="sub">内容</label><textarea class="control" id="plan-items" placeholder="例如 饮食建议、作息" style="min-height:88px"></textarea>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="plan-create">保存</button>`, "center"); return; }
    if (act === "plan-create") { const name = ((document.getElementById("plan-name") || {}).value || "").trim(); const items = ((document.getElementById("plan-items") || {}).value || "").trim(); if (!name || !items) { toast("请填写名称和内容"); return; } S.plans.unshift({ id: "tp" + Date.now(), name, items, scope: "通用" }); S.modal = null; toast("已新建"); return; }
    if (act === "west-add") { S.westFrom = S.modal && S.modal.title === "西药建议" ? "sheet" : "page"; openModal("添加药品", D.westDrugs.map((d) => `<button class="cell" data-act="west-pick" data-name="${esc(d.name)}"><div style="flex:1"><b>${esc(d.name)}</b><div class="sub">${esc(d.spec)} · ${esc(d.usage)}</div></div></button>`).join("")); return; }
    if (act === "west-pick") { const d = D.westDrugs.find((x) => x.name === raw.dataset.name); if (!d) return; if (S.west.some((x) => x.name === d.name)) { toast("这味药已经在列表里"); return; } S.west.push({ name: d.name, spec: d.spec, usage: d.usage }); if (S.westFrom === "sheet") { sheetWest(); toast("已添加"); return; } S.modal = null; toast("已添加"); return; }
    if (act === "west-del") { S.west.splice(Number(raw.dataset.i), 1); if (S.modal && S.modal.title === "西药建议") { sheetWest(); toast("已删除"); return; } toast("已删除"); return; }
    if (act === "pick-who") { openModal("选择患者", S.patients.map((p) => `<button class="cell" data-act="bind-who" data-id="${p.id}"><span class="pav">${esc(p.name.slice(0, 1))}</span><span style="flex:1"><b>${esc(p.name)}</b><span class="sub" style="display:block">${esc(p.phone)}</span></span></button>`).join("")); return; }
    if (act === "bind-who") { bindChat(patient(id)); S.modal = null; render(); return; }
    if (act === "west-send") { if (!S.west.length) { toast("请先添加药品"); return; } const who = bindChat(); pushMsg("西药建议：" + S.west.map((d) => d.name).join("、")); S.modal = null; toast("已发给" + who.name); finishForm("/rx"); return; }
    if (act === "exam-toggle") { const name = raw.dataset.name; S.examsOn = S.examsOn.includes(name) ? S.examsOn.filter((x) => x !== name) : S.examsOn.concat(name); if (S.modal && S.modal.title === "检查") { sheetExam(); return; } render(); return; }
    if (act === "exam-send") { if (!S.examsOn.length) { toast("先选择检查项目"); return; } const who = bindChat(); pushMsg("建议检查：" + S.examsOn.join("、")); S.modal = null; toast("已发给" + who.name); finishForm("/care"); return; }
    if (act === "open-cs") {
      const r = route();
      const back = "/" + [r.name, ...r.rest].filter(Boolean).join("/");
      S.serviceBack = back === "/service" ? "/studio" : back;
      go("/service");
      return;
    }
    if (act === "svc-card") {
      const card = S.serviceMsgs.find((m) => m.id === id);
      if (!card) return;
      openModal(card.title, `<p>${esc(card.more || card.body)}</p>`, `<button class="btn btn-ghost" data-act="close">关闭</button><button class="btn btn-primary" data-act="svc-ask" data-q="${esc(card.ask)}">问问助理</button>`);
      return;
    }
    if (act === "svc-voice") { serviceSay("语音留言：请助理回电话。"); return; }
    if (act === "svc-emoji") { openModal("表情", `<div class="row">${["👍", "🙏", "😊", "🍵"].map((g) => `<button class="btn btn-ghost" data-act="svc-emoji-pick" data-g="${g}">${g}</button>`).join("")}</div>`); return; }
    if (act === "svc-emoji-pick") { S.serviceDraft = (S.serviceDraft || "") + raw.dataset.g; S.modal = null; render(); return; }
    if (act === "svc-plus") {
      const asks = (S.assistAsks && S.assistAsks.length) ? S.assistAsks : ["证照审核要多久？", "开方时诊金怎么改？", "绩效什么时候到账？"];
      openModal("发给助理", asks.map((q) => `<button class="cell" data-act="svc-ask" data-q="${esc(q)}"><span>${esc(q)}</span></button>`).join("") + `<button class="cell" data-act="svc-photo"><span>相册</span></button><button class="cell" data-act="svc-camera"><span>拍照</span></button>`);
      return;
    }
    if (act === "svc-photo" || act === "svc-camera") { S.modal = null; serviceSay(act === "svc-camera" ? "[拍照]" : "[图片]"); return; }
    if (act === "svc-ask") { serviceSay(raw.dataset.q || ""); return; }
    if (act === "svc-send") { if (!(S.serviceDraft || "").trim()) { toast("先写一句"); return; } serviceSay(S.serviceDraft); return; }
    if (act === "goods-add") { const g = D.goods.find((x) => x.id === id); if (!g) return; const at = S.goodsOn.findIndex((x) => x.id === id); if (at >= 0) S.goodsOn.splice(at, 1); else S.goodsOn.push(g); sheetGoods(); return; }
    if (act === "goods-send") { if (!S.goodsOn.length) { toast("先选商品"); return; } const who = bindChat(); pushMsg("推荐：" + S.goodsOn.map((g) => g.name).join("、")); S.goodsOn = []; S.modal = null; toast("已推荐给" + who.name); go("/chat/" + who.id); return; }
  });
  document.body.addEventListener("input", (e) => {
    const el = e.target;
    if (el && el.id === "long-text") { const count = document.getElementById("text-count"); if (count) count.textContent = el.value.length + "/1000"; }
    if (el && el.id === "follow-note") { S.followNote = el.value.slice(0, 200); const count = document.getElementById("follow-count"); if (count) count.textContent = S.followNote.length + "/200"; }
    if (el && el.id === "feedback-text") { const count = document.getElementById("feedback-count"); if (count) count.textContent = el.value.length + "/300"; }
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
  window.addEventListener("hashchange", () => {
    const next = (location.hash || "#/studio").replace(/^#/, "") || "/studio";
    const prevTop = "/" + String(S.here || "").split("/").filter(Boolean)[0];
    const nextName = String(next).split("/").filter(Boolean)[0];
    if (Object.prototype.hasOwnProperty.call(S.returnTo, nextName) && prevTop && prevTop !== "/" + nextName) S.returnTo[nextName] = prevTop;
    if (next === "/rx/settings" && S.here && S.here !== next) S.returnTo.rxSettings = S.here;
    if (S.replaceNav) {
      S.replaceNav = false;
      if (S.trail.length && S.trail[S.trail.length - 1] === next) S.trail.pop();
    } else if (S.trail.length && S.trail[S.trail.length - 1] === next) S.trail.pop();
    else if (S.here && S.here !== next) {
      S.trail.push(S.here);
      if (S.trail.length > 40) S.trail.shift();
    }
    S.here = next;
    S.modal = null;
    render();
  });
  if (window.ZSLoop) ZSLoop.watch(() => {
    const before = S._loopRev;
    pullLoop();
    if (S._loopRev !== before) render();
  });
  if (!location.hash) location.hash = "#/login";
  render();
})();
