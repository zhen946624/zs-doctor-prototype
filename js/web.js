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
    dAuth: sessionStorage.getItem("zs-d") === "1",
    aAuth: sessionStorage.getItem("zs-a") === "1",
    login: { phone: "", code: "", agree: false, sent: false },
    toast: "",
    modal: null,
    notifySeen: false,
    q: "",
    range: "月",
    certOn: true,
    cloneOn: true,
    consult: { tab: "ing", chip: "all", read: "all", id: "p1", draft: "", right: "record",
      msgs: {
        p1: [{ me: false, text: "医生，上次的药吃完还是饭后胀。", time: "09:12" }, { me: true, text: "把舌苔照片发我，这几天大便怎样？", time: "09:18" }, { me: false, text: "舌淡，大便偏溏，一天一次。", time: "09:21" }],
        p2: [{ me: false, text: "这个月月经又推迟了，方便视频吗？", time: "11:02" }],
        p3: [{ me: true, text: "昨晚按医嘱服药了吗？", time: "昨天" }],
        p4: [{ me: false, text: "想请您开个方。", time: "10:40" }],
        p5: [{ me: true, text: "膝部注意保暖。", time: "上周" }]
      }
    },
    rx: { patientId: "p1", disease: "胃脘痛", syndrome: "脾胃虚弱", record: "饭后胃胀，大便偏溏。", form: "中药饮片", pharmacy: "cd", usage: "内服", decoct: "代煎", perDay: 1, times: 2, days: 7, fee: 0, visible: "皆可见", revisit: "药用完当天", priceMode: "默认药价（8.6折）", note: "忌生冷油腻，饭后温服。", herbs: blankHerbs(), herbQ: "", signed: false },
    rxSet: { usageReady: false, pharmacy: "cd", fee: 0, revisit: "药用完当天", visible: "皆可见", priceMode: "默认药价", granule: "自动转化", lockPharmacy: false, decoctAllow: true, decoctMl: 150, priceTier: "默认价（86折）", serviceFee: 3 },
    studioSet: { consult: true, freeConsult: false, qr: true, advance: false, autoReply: true, quiet: "22:00-07:00", gift: true, giftFee: false },
    inquirySet: { textFee: 0, textCap: "不限", videoFee: 20, videoCap: "不限", revisitOff: "减10元", newOff: "首诊免费", minutes: 15 },
    patients: D.patients.map((p) => ({ ...p, tags: p.tags.slice() })),
    articles: D.articles.map((a) => ({ ...a })),
    notices: D.notices.map((n) => ({ ...n })),
    appointments: D.appointments.map((a) => ({ ...a })),
    orders: D.orders.map((o) => ({ ...o })),
    prescriptions: D.prescriptions.map((x) => ({ ...x })),
    reports: D.reports.map((r) => ({ ...r })),
    coupons: D.coupons.map((c) => ({ ...c })),
    plans: D.plans.map((p) => ({ ...p })),
    commons: D.commons.map((c) => ({ ...c, herbs: c.herbs.map((h) => h.slice()) })),
    drugsAdmin: D.drugsAdmin.map((d) => ({ ...d })),
    orgs: D.orgs.map((o) => ({ ...o })),
    bills: D.bills.map((b) => ({ ...b })),
    followDay: 7,
    follows: [{ day: 7, patient: "李超", text: "询问饭后胀是否减轻", done: false }],
    tags: ["复诊", "妇科", "失眠", "初诊", "骨伤"],
    groups: ["重点随访", "膏方意向"],
    photo: { ready: false, remark: "" },
    west: [{ name: "铝碳酸镁咀嚼片", spec: "0.5g×20", usage: "口服 一次2片 一日3次", days: 5 }],
    examsOn: ["肝功能"],
    goodsOn: [],
    caseDraft: { name: "", symptom: "", rx: "", summary: "" },
    cases: [{ id: "mc1", name: "脾胃虚弱胃胀案", patient: "李超", symptom: "饭后胀，大便偏溏。", rx: "黄芪建中意加减。", summary: "一诊后胀减，仍便溏。" }],
    skill: "", intro: "", wallet: 1860, orderTab: "问诊订单", orderQ: "", solFilter: "全部", patientQ: "", classicQ: "", classicType: "全部",
    ai: { draft: "", msgs: [{ me: false, text: "我是小家。可以说说主诉、舌象和已经用过的方，我帮你整理辨证要点。" }] },
    serverTab: "业务", adminQ: ""
  };
  S.patients.forEach((p) => { if (p.id === "p2") p.status = "待接诊"; });

  const DOCTOR_NAV = [
    ["工作", [["studio", "工作室", "/d/studio"], ["consult", "问诊咨询", "/d/consult"], ["rx", "开方", "/d/rx"], ["patient", "患者管理", "/d/patient"], ["follow", "随访", "/d/follow"], ["clinic", "门诊预约", "/d/clinic"]]],
    ["诊疗", [["order", "订单管理", "/d/order"], ["pharmacist", "药师审方", "/d/pharmacist"], ["report", "报告解读", "/d/report"], ["plan", "诊疗方案", "/d/plan"], ["exam", "检查检验", "/d/exam"]]],
    ["经营", [["income", "我的收入", "/d/income"], ["server", "服务设置", "/d/server"], ["clone", "数字分身", "/d/clone"], ["classic", "经典", "/d/classic"], ["mine", "我的", "/d/mine"]]]
  ];
  const ADMIN_NAV = [
    ["运营", [["home", "运营概览", "/a/home"], ["doctor", "医生与资质", "/a/doctor"], ["patient", "患者管理", "/a/patient"], ["inquiry", "问诊订单", "/a/inquiry"]]],
    ["医疗", [["rx", "处方方案", "/a/rx"], ["pharmacist", "药师审方", "/a/pharmacist"], ["drug", "药房药品", "/a/drug"], ["report", "报告解读", "/a/report"], ["template", "问诊单与随访", "/a/template"]]],
    ["内容与结算", [["protocol", "明医好方", "/a/protocol"], ["content", "患教与公告", "/a/content"], ["coupon", "优惠券", "/a/coupon"], ["finance", "收入结算", "/a/finance"], ["org", "机构工作室", "/a/org"], ["service", "服务配置", "/a/service"]]]
  ];

  function esc(s) { return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function route() {
    const p = (location.hash || "#/d/login").replace(/^#/, "").split("?")[0].split("/").filter(Boolean);
    return { p, side: p[0] || "d", name: p[1] || "login", rest: p.slice(2) };
  }
  function go(hash) { location.hash = hash; }
  function toast(msg) {
    S.toast = msg; render();
    setTimeout(() => { if (S.toast === msg) { S.toast = ""; const el = document.querySelector(".app-toast"); if (el) el.remove(); } }, 2000);
  }
  function patient(id) { return S.patients.find((p) => p.id === (id || S.rx.patientId)) || S.patients[0]; }
  function pharmacy() { return D.pharmacies.find((x) => x.id === S.rx.pharmacy) || D.pharmacies[0]; }
  function setPath(path, value, num) {
    const parts = path.split("."); let cur = S;
    for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]];
    cur[parts[parts.length - 1]] = num ? Number(value) : value;
  }
  function tag(status) {
    const cls = /已|通过|营业|发放|正常|问诊中/.test(status) ? "ok" : /待|审核|草稿/.test(status) ? "warn" : /拒|未|取消|结束/.test(status) ? "danger" : "brand";
    return `<span class="tag ${cls}">${esc(status)}</span>`;
  }
  function kv(pairs) { return pairs.map(([k, v]) => `<div class="kv"><span>${esc(k)}</span><b>${v}</b></div>`).join(""); }
  function herbCost() { return S.rx.herbs.reduce((sum, h) => sum + ((D.catalog.find((c) => c.name === h.name) || { price: 0.3 }).price) * h.dose * Number(S.rx.days || 1), 0); }
  function overLimit() { return S.rx.herbs.filter((h) => { const item = D.catalog.find((c) => c.name === h.name); return item && item.limit && h.dose > item.limit; }); }
  function waitReply() { return S.patients.filter((p) => p.status === "问诊中" && p.flag === "reply").length; }
  function waitAccept() { return S.patients.filter((p) => p.status === "待接诊").length; }
  function openModal(title, body, footer, center) { S.modal = { title, body, footer: footer || "", center: !!center }; render(); }
  function picks(list, current, act) {
    return `<div class="picks">${list.map((n) => `<button class="pick${String(n) === String(current) ? " on" : ""}" data-act="${act}" data-v="${esc(String(n))}"><span>${esc(String(n))}</span>${String(n) === String(current) ? "<i>已选</i>" : ""}</button>`).join("")}</div>`;
  }
  function sheetUsage() {
    const s = S.rxSet;
    openModal("默认用法设置", `<div class="between sheet-line"><span>患者可更改煎药方式</span><button class="switch${s.decoctAllow ? " on" : ""}" data-act="toggle-decoct">${s.decoctAllow ? "允许" : "不允许"}</button></div><p class="sub">成人默认代煎液规格</p><div class="choice">${[80, 100, 150, 200].map((n) => `<button class="btn btn-ghost${Number(s.decoctMl) === n ? " on" : ""}" data-act="set-ml" data-n="${n}">${n}ml/包</button>`).join("")}</div>`);
  }

  function sider(groups, side) {
    const r = route();
    return `<aside class="sider"><a class="sider-brand" href="${side === "a" ? "#/a/home" : "#/d/studio"}"><div class="brand-mark" style="margin:0">${side === "a" ? "运" : "仲"}</div><div><b>仲圣</b><span>${side === "a" ? "运营后台" : "医生工作台"}</span></div></a><div class="nav-scroll">${groups.map(([label, items]) => `<div class="nav-label">${label}</div>${items.map(([id, name, href]) => {
      const on = r.name === id;
      const badge = side === "d" && id === "consult" && (waitReply() + waitAccept()) ? `<i class="nav-badge">${waitReply() + waitAccept()}</i>` : side === "d" && id === "pharmacist" ? `<i class="nav-badge">${S.prescriptions.filter((x) => x.status === "待审方").length}</i>` : "";
      return `<a class="nav-item${on ? " on" : ""}" href="#${href}"><i class="dot"></i>${name}${badge}</a>`;
    }).join("")}`).join("")}</div></aside>`;
  }
  function finder() {
    const q = S.q.trim(); if (!q) return "";
    const pages = (route().side === "a" ? ADMIN_NAV : DOCTOR_NAV).flatMap((g) => g[1]);
    const hit = pages.filter((x) => x[1].includes(q)).slice(0, 6);
    return `<div class="suggest">${hit.length ? hit.map((x) => `<a href="#${x[2]}">${esc(x[1])}</a>`).join("") : "<a>没有匹配页面</a>"}</div>`;
  }
  function shell(side, title, note, content, fill) {
    if (!(side === "a" ? S.aAuth : S.dAuth)) { go(side === "a" ? "/a/login" : "/d/login"); return ""; }
    const doc = D.doctor;
    return `<div class="layout">${sider(side === "a" ? ADMIN_NAV : DOCTOR_NAV, side)}<section class="main"><header class="topbar"><div class="crumb">${esc(title)}${note ? `<small>${esc(note)}</small>` : ""}</div><div class="role-switch"><a class="${side === "d" ? "on" : ""}" href="#/d/studio">医生端</a><a class="${side === "a" ? "on" : ""}" href="#/a/home">运营后台</a></div><a class="btn btn-ghost" href="mobile.html" style="height:36px">移动端</a><div class="top-search"><input data-bind="q" data-render="1" placeholder="搜索页面" value="${esc(S.q)}"/>${finder()}</div><a class="user-btn" href="#/${side}/mine"><span class="avatar">${esc(doc.name.slice(0, 1))}</span>${esc(doc.name)}</a></header><div class="page${fill ? " fill" : ""}">${content}</div></section></div>${overlay()}`;
  }
  function overlay() {
    const toastHtml = S.toast ? `<div class="app-toast">${esc(S.toast)}</div>` : "";
    if (!S.modal) return toastHtml;
    return `${toastHtml}<div class="modal-mask" data-act="mask"><div class="modal ${S.modal.center ? "center" : ""}" data-stop><header><span>${esc(S.modal.title)}</span><button class="x" data-act="close">×</button></header><div class="body">${S.modal.body}</div>${S.modal.footer ? `<footer>${S.modal.footer}</footer>` : ""}</div></div>`;
  }
  function loginView(side) {
    const L = S.login; const admin = side === "a";
    return `<div class="login-page"><header class="login-top"><a href="index.html">仲圣互联网医院</a><span>${admin ? "运营后台" : "医生工作台"}</span></header><div class="login-wrap"><div class="login-card"><div class="brand-mark">${admin ? "运" : "仲"}</div><h1>${admin ? "运营后台登录" : "欢迎回到仲圣中医"}</h1><p class="lead">${admin ? "管理医生、处方、药房和结算" : "幸遥的工作室 · 桐君堂"}</p><div class="field"><input class="grow" data-bind="login.phone" placeholder="手机号" value="${esc(L.phone)}"/></div><div class="field"><input class="grow" data-bind="login.code" placeholder="验证码，原型可留空" value="${esc(L.code)}"/><button class="btn-code" data-act="send-code">${L.sent ? "已发送" : "获取验证码"}</button></div><label class="agree"><input type="checkbox" data-bind="login.agree" ${L.agree ? "checked" : ""}/>已阅读并同意《用户协议》《隐私政策》</label><button class="btn btn-primary btn-block" data-act="login-ok" data-side="${side}" ${L.agree ? "" : "disabled"}>${admin ? "进入后台" : "进入工作台"}</button><div class="mode-row"><a href="#/${admin ? "d/login" : "a/login"}">${admin ? "去医生端" : "去运营后台"}</a><a href="mobile.html">移动端</a></div><p class="note" style="text-align:center">原型不会发送短信。勾选协议后即可进入。</p></div></div></div>${overlay()}`;
  }

  function viewStudio() {
    const n = D.ranges[S.range];
    const max = Math.max(...n.dist);
    const shortcuts = [["patient", "添加患者", "/d/patient/add"], ["form", "问诊单", "/d/form"], ["rx", "开方", "/d/rx"], ["follow", "发起随访", "/d/follow"], ["notice", "编辑公告", "/d/article"], ["clinic", "门诊预约", "/d/clinic"], ["article", "患教文章", "/d/article"], ["set", "工作室设置", "/d/studio-set"], ["protocol", "明医好方", "/d/protocol"], ["coupon", "问诊优惠券", "/d/coupon"], ["case", "医案", "/d/case"], ["ai", "AI助手", "/d/clone"]];
    return `<div class="grid-2"><div><div class="card pad" style="margin-bottom:12px"><div class="between"><div><div class="h1">${esc(D.doctor.name)}的工作室</div><p class="sub">${esc(D.doctor.title)} · ${esc(D.doctor.level)} · ${esc(D.doctor.org)} · ${D.doctor.cert === "已通过" ? "已认证" : "未认证"}</p></div><div class="row"><div class="seg">${["日", "周", "月", "年"].map((k) => `<button class="${S.range === k ? "on" : ""}" data-act="range" data-k="${k}">${k}</button>`).join("")}</div><button class="btn btn-ghost${S.cloneOn ? " on" : ""}" data-act="clone-toggle">${S.cloneOn ? "分身开" : "分身关"}</button><a class="btn btn-ghost" href="#/d/qrcode">工作室码</a></div></div><div class="grid-4" style="margin-top:12px">${[["患者", n.patients, "/d/patient"], ["处方", n.solution, "/d/order"], ["随访", n.follow, "/d/follow"], ["感谢", n.thanks, "/d/notify"]].map(([k, v, h]) => `<a class="stat" href="#${h}"><span>${k}</span><b>${v}</b></a>`).join("")}</div><div class="week" style="margin-top:12px"><span>咨询 <b>${n.consult}</b></span><span>开方 <b>${n.solution}</b></span><span>待接诊 <b>${waitAccept()}</b></span></div></div>${S.certOn && D.doctor.cert !== "已通过" ? `<div class="alert" style="margin-bottom:12px"><div style="flex:1"><b>身份和证照资料${D.doctor.cert === "审核中" ? "审核中" : "未提交"}</b><div class="sub">完成认证后才能顺利开展线上问诊和开方。</div></div><a class="btn btn-primary" href="#/d/certs">${D.doctor.cert === "审核中" ? "查看进度" : "立即处理"}</a><button class="btn btn-text" data-act="dismiss-cert">关闭</button></div>` : ""}<div class="card pad"><div class="shortcuts">${shortcuts.map(([key, name, h]) => `<a class="shortcut" href="#${h}"><i>${D.glyph(key)}</i>${name}</a>`).join("")}</div><a class="btn btn-primary" href="#/d/rx/face" style="margin-top:12px">创建面对面开方</a></div></div><div><div class="card pad" style="margin-bottom:12px"><div class="between"><strong>通知</strong><a href="#/d/notify">全部</a></div>${S.notices.slice(0, 3).map((n) => `<a class="entry" href="#/d/notify"><div><b>${esc(n.title)}</b><div class="sub">${esc(n.body)}</div></div><span class="sub">${esc(n.time)}</span></a>`).join("")}</div><a class="banner" href="#/d/campaign" style="margin-bottom:12px"><b>第八届膏方节</b><span>福利满满，联系专属助理或分享给患者</span></a><a class="card pad" href="#/d/protocol/m1" style="display:block;color:inherit"><b>明医好方 · 立冬膏方</b><p class="sub">扶正固本、补气养血。点开可直接开方或生成海报。</p></a></div></div><div class="grid-3" style="margin-top:12px"><div class="card pad"><strong>咨询分布</strong><div class="bars">${n.dist.map((v) => `<div class="bar" style="height:${Math.round((v / max) * 100)}px"><i>${v}</i></div>`).join("")}</div></div><div class="card pad"><strong>待办</strong>${[["待接诊", waitAccept(), "/d/consult"], ["待回复", waitReply(), "/d/consult"], ["待开方", S.patients.filter((p) => p.flag === "rx").length, "/d/rx"], ["待审方", S.prescriptions.filter((x) => x.status === "待审方").length, "/d/pharmacist"], ["待解读", S.reports.filter((x) => x.status === "待解读").length, "/d/report"]].map(([k, v, h]) => `<a class="kv" href="#${h}"><span>${k}</span><b>${v}</b></a>`).join("")}</div><div class="card pad"><strong>代码里的首页能力</strong><p class="sub">问诊列表按问诊中、待接诊、已结束筛选。待接诊要点「接诊」。分身开关、工作室码和面对面开方也在这一页。</p><a class="btn btn-ghost" href="#/d/consult">去问诊</a></div></div>`;
  }

  function consultList() {
    const c = S.consult;
    return S.patients.filter((p) => {
      if (c.tab === "ing" && p.status !== "问诊中") return false;
      if (c.tab === "wait" && p.status !== "待接诊") return false;
      if (c.tab === "end" && p.status !== "已结束") return false;
      if (c.chip === "phone" && p.type !== "电话问诊") return false;
      if (c.chip === "video" && p.type !== "视频问诊" && p.flag !== "video") return false;
      if (c.chip === "rx" && p.flag !== "rx") return false;
      if (c.read === "unread" && !p.unread) return false;
      if (c.read === "marked" && !p.marked) return false;
      return true;
    });
  }
  function viewConsult() {
    const c = S.consult;
    const list = consultList();
    const cur = S.patients.find((p) => p.id === c.id) || list[0];
    const msgs = (cur && c.msgs[cur.id]) || [];
    const unpaid = S.patients.filter((p) => p.pay === "待支付").length;
    return `<div class="split"><div class="side"><div class="tabs">${[["ing", "问诊中"], ["wait", "待接诊"], ["end", "已结束"]].map(([k, n]) => `<button class="${c.tab === k ? "on" : ""}" data-act="ctab" data-k="${k}">${n}${k === "wait" && waitAccept() ? " " + waitAccept() : ""}</button>`).join("")}</div><div class="pad" style="padding-bottom:0"><div class="sub">当前待支付 ${unpaid} 人</div></div><div class="chips">${[["all", "全部"], ["phone", "待通话"], ["video", "待视频"], ["rx", "待开方"]].map(([k, n]) => `<button class="chip${c.chip === k ? " on" : ""}" data-act="cchip" data-k="${k}">${n}</button>`).join("")}</div><div class="chips">${[["all", "全部"], ["unread", "未读"], ["marked", "已标记"]].map(([k, n]) => `<button class="chip${c.read === k ? " on" : ""}" data-act="cread" data-k="${k}">${n}</button>`).join("")}</div><div class="list">${list.length ? list.map((p) => `<button class="list-item${cur && cur.id === p.id ? " on" : ""}" data-act="cpick" data-id="${p.id}"><div class="between"><b>${esc(p.name)}</b><span class="sub">${esc(p.left || "")}</span></div><div class="sub">${esc(p.type)} · ${esc(p.channel)}</div><div style="margin-top:4px">${tag(p.status)} ${tag(p.pay)}</div><div class="sub">${esc(p.complaint)}</div>${p.status === "待接诊" ? `<span class="btn btn-primary" data-act="accept" data-id="${p.id}" style="margin-top:8px">接诊</span>` : ""}</button>`).join("") : `<div class="empty">这个筛选下没有会话</div>`}</div></div><div class="chat">${cur ? `<div class="between" style="background:#fff;padding:10px 14px;border-bottom:1px solid var(--line)"><div><b>${esc(cur.name)}</b> <span class="sub">${esc(cur.gender)} · ${cur.age}岁 · ${esc(cur.disease)}</span></div><div class="row">${cur.status === "待接诊" ? `<button class="btn btn-primary" data-act="accept" data-id="${cur.id}">接诊</button>` : `<button class="btn btn-ghost" data-act="mark">${cur.marked ? "取消标记" : "标记"}</button><button class="btn btn-ghost" data-act="end-consult">结束问诊</button>`}<a class="btn btn-primary" href="#/d/rx/online">开方</a></div></div><div class="stream">${msgs.map((m) => `<div class="bubble${m.me ? " me" : ""}">${esc(m.text)}<span class="time">${esc(m.time)}</span></div>`).join("")}</div><div class="composer"><div class="tools">${[["问诊单", "inquiry"], ["中药", "tcm"], ["西药", "west"], ["检查", "exam"], ["方案", "plan"], ["商品", "goods"], ["电话", "phone"], ["视频", "video"], ["随访", "follow"], ["常用语", "phrase"], ["小结", "summary"]].map(([n, k]) => `<button class="btn btn-ghost" data-act="ctool" data-k="${k}">${n}</button>`).join("")}</div><textarea data-bind="consult.draft" placeholder="输入消息，Enter 发送">${esc(c.draft)}</textarea><div class="between"><span class="note">右侧和医务工作台一致：病历、中药、西药、检查、方案、商品。</span><button class="btn btn-primary" data-act="send-msg">发送</button></div></div>` : `<div class="empty">选择左侧患者后开始问诊。</div>`}</div><div class="right">${cur ? consultRight(cur) : ""}</div></div>`;
  }
  function consultRight(p) {
    const tab = S.consult.right;
    const tabs = [["record", "病历"], ["tcm", "中药"], ["west", "西药"], ["exam", "检查"], ["plan", "方案"], ["goods", "商品"]];
    let body = "";
    if (tab === "record") body = `${kv([["主诉", esc(p.complaint)], ["辨病", esc(p.disease)], ["辨证", esc(p.syndrome)], ["渠道", esc(p.channel)], ["支付", esc(p.pay)]])}<div class="row" style="margin-top:8px">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>`;
    else if (tab === "tcm") body = `<p class="sub">${S.rx.herbs.length} 味 · ${esc(S.rx.form)}</p>${S.rx.herbs.slice(0, 4).map((h) => `<div class="kv"><span>${esc(h.name)}</span><b>${h.dose}g</b></div>`).join("")}<a class="btn btn-primary" href="#/d/rx/online">打开线上开方</a>`;
    else if (tab === "west") body = S.west.map((d, i) => `<div class="entry"><div><b>${esc(d.name)}</b><div class="sub">${esc(d.usage)}</div></div><button class="btn btn-text" data-act="west-del" data-i="${i}">删除</button></div>`).join("") + `<button class="btn btn-ghost" data-act="west-add">加一条西药</button><button class="btn btn-primary" data-act="west-send">发送西药建议</button>`;
    else if (tab === "exam") body = D.exams.map((n) => `<label class="kv"><span>${esc(n)}</span><input type="checkbox" data-act="exam-toggle" data-name="${esc(n)}" ${S.examsOn.includes(n) ? "checked" : ""}/></label>`).join("") + `<button class="btn btn-primary" data-act="exam-send">发送检查建议</button>`;
    else if (tab === "plan") body = S.plans.map((pl) => `<div class="entry"><div><b>${esc(pl.name)}</b><div class="sub">${esc(pl.items)}</div></div><button class="btn btn-text" data-act="plan-use" data-id="${pl.id}">引用</button></div>`).join("");
    else body = D.goods.map((g) => `<div class="entry"><div><b>${esc(g.name)}</b><div class="sub">¥${g.price}</div></div><button class="btn btn-text" data-act="goods-add" data-id="${g.id}">推荐</button></div>`).join("") + `<button class="btn btn-primary" data-act="goods-send">发给患者</button>`;
    return `<div class="tabs">${tabs.map(([k, n]) => `<button class="${tab === k ? "on" : ""}" data-act="cright" data-k="${k}">${n}</button>`).join("")}</div><div class="pad" style="overflow:auto">${body}</div>`;
  }

  function viewRxHub() {
    const items = [["面对面开方", "先选或录入线下患者，再开方。", "/d/rx/face"], ["线上开方", "剂型、药房、药材、诊金和特殊剂量确认。", "/d/rx/online"], ["选择患者开方", "从全部患者里指定一位。", "/d/patient"], ["开明医好方", "膏方等成方，可直接开或生成海报。", "/d/protocol"], ["AI辅助开方", "让数字分身先整理辨证要点。", "/d/clone"], ["管理常用方", "保存和调用自己的常用方。", "/d/rx/common"], ["拍方", "上传处方照片，交给药房划价。", "/d/rx/photo"], ["开方设置", "默认用法、诊金、可见范围和药价。", "/d/rx/settings"]];
    const pending = S.patients.filter((p) => p.flag === "rx");
    return `<div class="grid-2"><div class="card pad">${items.map(([n, d, h]) => `<a class="entry" href="#${h}"><div><b>${n}</b><div class="sub">${d}</div></div><span>进入</span></a>`).join("")}</div><div class="card pad"><strong>待开方</strong><p class="sub">开方后患者会从这里移出。</p>${pending.length ? pending.map((p) => `<div class="entry"><div><b>${esc(p.name)}</b><div class="sub">${esc(p.complaint)}</div></div><a href="#/d/rx/online" data-act="rx-for" data-id="${p.id}">去开方</a></div>`).join("") : `<div class="empty">您当前没有待开方患者</div>`}</div></div>`;
  }
  function viewRxOnline() {
    const p = patient(); const ph = pharmacy(); const cost = herbCost();
    const process = S.rx.form === "中药饮片" && S.rx.decoct === "代煎" ? 12 : 0;
    const sug = (S.rx.herbQ || "").trim();
    const hits = sug ? D.catalog.filter((c) => c.name.includes(sug)).slice(0, 6) : [];
    return `<div class="between" style="margin-bottom:10px"><div><a class="back" href="#/d/rx">‹ 开方</a><div class="h1">线上开方</div></div><div class="row"><button class="btn btn-ghost" data-act="clear-herbs">清空</button><button class="btn btn-ghost" data-act="save-draft">保存</button></div></div><div class="rx-layout"><div class="card pad"><div class="between"><strong>${esc(p.name)}</strong><a href="#/d/patient">更换</a></div><p class="sub">${esc(p.gender)} · ${p.age}岁 · ${esc(p.phone)}</p><label class="sub">辨病</label><input class="control" data-bind="rx.disease" value="${esc(S.rx.disease)}" style="margin:6px 0"/><label class="sub">辨证</label><input class="control" data-bind="rx.syndrome" value="${esc(S.rx.syndrome)}" style="margin:6px 0"/><label class="sub">问诊记录（患者不可见）</label><textarea class="control" data-bind="rx.record">${esc(S.rx.record)}</textarea></div><div class="card pad"><div class="between"><strong>Rp · ${S.rx.herbs.length} 味</strong><a href="#/d/rx/common">常用方</a></div><div class="row" style="margin:8px 0"><select class="control" style="width:140px" data-bind="rx.form" data-render="1">${D.forms.map((f) => `<option ${S.rx.form === f ? "selected" : ""}>${f}</option>`).join("")}</select><select class="control" style="width:220px" data-bind="rx.pharmacy" data-render="1">${D.pharmacies.map((x) => `<option value="${x.id}" ${S.rx.pharmacy === x.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select></div><p class="sub">${esc(ph.place)} · ${ph.decoct ? "可代煎" : "不代煎"} · ${esc(ph.ship)}</p>${S.rx.herbs.map((h, i) => `<div class="herb"><b>${esc(h.name)}</b><span class="stepper"><button data-act="dose" data-i="${i}" data-d="-1">−</button><span>${h.dose}g</span><button data-act="dose" data-i="${i}" data-d="1">+</button></span><select data-bind="rx.herbs.${i}.decoct" data-render="1">${["", "先煎", "后下", "包煎", "打碎"].map((op) => `<option value="${op}" ${h.decoct === op ? "selected" : ""}>${op || "常规"}</option>`).join("")}</select><button class="btn btn-text" data-act="del-herb" data-i="${i}">删</button></div>`).join("")}<div class="field"><input data-bind="rx.herbQ" data-render="1" placeholder="输入药材名" value="${esc(S.rx.herbQ)}"/><button class="btn btn-primary" data-act="add-herb">添加</button></div><div class="row">${hits.map((c) => `<button class="btn btn-ghost" data-act="pick-herb" data-name="${esc(c.name)}">${esc(c.name)}${c.limit ? " · 药典" + c.limit + "g" : ""}</button>`).join("")}</div></div><div class="card pad"><div class="row"><button class="btn btn-ghost${S.rx.usage === "内服" ? " on" : ""}" data-act="usage" data-v="内服">内服</button><button class="btn btn-ghost${S.rx.usage === "外用" ? " on" : ""}" data-act="usage" data-v="外用">外用</button><button class="btn btn-ghost${S.rx.decoct === "代煎" ? " on" : ""}" data-act="decoct" data-v="代煎">代煎</button><button class="btn btn-ghost${S.rx.decoct === "自煎" ? " on" : ""}" data-act="decoct" data-v="自煎">自煎</button></div><div class="row" style="margin:10px 0"><span class="sub">每日</span><input class="control" style="width:64px" data-bind="rx.perDay" data-type="num" value="${S.rx.perDay}"/><span class="sub">帖，分</span><input class="control" style="width:64px" data-bind="rx.times" data-type="num" value="${S.rx.times}"/><span class="sub">次，共</span><input class="control" style="width:64px" data-bind="rx.days" data-type="num" data-render="1" value="${S.rx.days}"/><span class="sub">天</span></div>${kv([["诊金", `<button class="btn btn-text" data-act="open-fee">${S.rx.fee ? "¥" + S.rx.fee : "免费"}</button>`], ["患者查看", `<button class="btn btn-text" data-act="open-visible">${esc(S.rx.visible)}</button>`], ["复诊随访", `<button class="btn btn-text" data-act="open-follow">${esc(S.rx.revisit)}</button>`], ["药价", `<button class="btn btn-text" data-act="open-price">${esc(S.rxSet.priceTier)}</button>`], ["诊后服务", `<button class="btn btn-text" data-act="open-service">¥${S.rxSet.serviceFee}</button>`], ["配送", `<button class="btn btn-text" data-act="open-ship">查看安排</button>`]])}<label class="sub">医嘱</label><textarea class="control" data-bind="rx.note">${esc(S.rx.note)}</textarea><div class="price">${kv([["药材", "¥" + cost.toFixed(2)], ["加工", "¥" + process.toFixed(2)], ["诊金", "¥" + Number(S.rx.fee || 0).toFixed(2)], ["合计", "¥" + (cost + process + Number(S.rx.fee || 0)).toFixed(2)]])}</div><button class="btn btn-primary btn-block" data-act="send-rx" style="margin-top:12px">确认并发送给患者</button><p class="note">桃仁超过 10g、细辛超过 3g、附片超过 15g 时，需要签字确认后才能发出。</p></div></div>`;
  }
  function viewPhoto() {
    const p = patient();
    return `<a class="back" href="#/d/rx">‹ 开方</a><div class="card pad"><div class="h1">拍方</div><ol class="sub"><li>上传处方照片并设置药房。</li><li>药房划价后，通过工作室消息提醒。</li><li>确认处方，再发送给患者。</li></ol><div class="grid-2"><div>${kv([["患者", esc(p.name)], ["药房", esc(pharmacy().name)]])}<div class="poster" style="margin:12px 0;text-align:center">${S.photo.ready ? "<b>已选择一张处方照片</b>" : "<b>点击拍方</b><p class=\"sub\">照片需包含姓名、性别、年龄、辨病辨证、药方和用法用量。</p>"}<button class="btn btn-primary" data-act="photo-upload">${S.photo.ready ? "重新选择" : "选择照片"}</button></div><label class="sub">备注</label><textarea class="control" data-bind="photo.remark">${esc(S.photo.remark)}</textarea></div><div class="poster"><b>拍方须知</b><p class="sub">电子处方生成时间为每日 10:00–21:00。一次照片只支持一个处方类型。</p><button class="entry" data-act="open-fee" style="width:100%;background:transparent;border:0"><div><b>诊金</b></div><span>${S.rx.fee ? "¥" + S.rx.fee : "免费"} ›</span></button><button class="entry" data-act="open-visible" style="width:100%;background:transparent;border:0"><div><b>患者在线查看</b></div><span>${esc(S.rx.visible)} ›</span></button><button class="entry" data-act="open-other" style="width:100%;background:transparent;border:0"><div><b>其他设置</b></div><span>${esc(S.rxSet.priceMode)} ›</span></button><button class="entry" data-act="open-ship" style="width:100%;background:transparent;border:0"><div><b>配送安排</b></div><span>查看 ›</span></button><button class="btn btn-primary" data-act="photo-send">发送给药房划价</button></div></div></div>`;
  }
  function viewFace() {
    return `<a class="back" href="#/d/rx">‹ 开方</a><div class="card pad"><div class="h1">面对面开方</div><p class="sub">对应医生端首页的「创建面对面开方」。选择患者后进入线上开方。</p>${S.patients.map((p) => `<button class="entry" data-act="rx-for" data-id="${p.id}" style="width:100%;background:#fff;border:0"><div><b>${esc(p.name)}</b><div class="sub">${esc(p.gender)} ${p.age}岁 · ${esc(p.phone)}</div></div><span>选这位</span></button>`).join("")}<a class="btn btn-ghost" href="#/d/patient/add">手机号录入新患者</a></div>`;
  }
  function viewProtocols(id) {
    if (!id) return `<div class="between"><div class="h1">明医好方</div><a class="btn btn-ghost" href="#/d/campaign">膏方节</a></div><div class="card pad">${D.protocols.map((m) => `<a class="entry" href="#/d/protocol/${m.id}"><div><b>${esc(m.name)}</b><div class="sub">${esc(m.group)} · ${esc(m.fit)}</div></div><span>查看</span></a>`).join("")}</div>`;
    const m = D.protocols.find((x) => x.id === id);
    if (!m) return `<div class="empty">没有这张好方</div>`;
    return `<a class="back" href="#/d/protocol">‹ 明医好方</a><div class="grid-2"><div class="card pad"><div class="tag brand">${esc(m.group)}</div><div class="h1" style="margin-top:8px">${esc(m.name)}</div><p>${esc(m.fit)}</p><div class="kv"><span>组方思路</span><b>${esc(m.idea)}</b></div><div class="row"><button class="btn btn-primary" data-act="use-protocol" data-id="${m.id}">直接开方</button><button class="btn btn-ghost" data-act="poster" data-id="${m.id}">生成海报</button></div></div><div class="card pad"><strong>同组方</strong>${D.protocols.filter((x) => x.group === m.group).map((x) => `<a class="entry" href="#/d/protocol/${x.id}"><b>${esc(x.name)}</b></a>`).join("")}</div></div>`;
  }
  function viewCommon() {
    return `<a class="back" href="#/d/rx">‹ 开方</a><div class="card pad"><div class="between"><strong>常用方</strong><div class="row"><button class="btn btn-ghost" data-act="leave-common">完成编辑</button><button class="btn btn-primary" data-act="save-common">把当前处方存为常用方</button></div></div>${S.commons.map((c) => `<div class="entry"><div><b>${esc(c.name)}</b><div class="sub">${esc(c.disease)} · ${c.herbs.map((h) => h[0] + h[1] + "g").join(" ")}</div></div><button class="btn btn-ghost" data-act="use-common" data-id="${c.id}">调用</button></div>`).join("")}</div>`;
  }
  function viewRxSettings() {
    const s = S.rxSet;
    const name = (D.pharmacies.find((x) => x.id === s.pharmacy) || D.pharmacies[0]).name;
    return `<a class="back" href="#/d/rx">‹ 开方</a><div class="card pad"><div class="h1">开方设置</div>${[["饮片默认用法", s.usageReady ? s.decoctMl + "ml/包" : "未设置", "set-usage"], ["开方默认药房", name, "set-pharmacy"], ["默认诊金", s.fee ? "¥" + s.fee : "免费", "set-fee-default"], ["随访时间", s.revisit, "open-follow"], ["患者在线查看", s.visible, "open-visible"], ["默认药价", s.priceTier, "open-price"], ["颗粒剂量", s.granule, "open-granule"]].map(([k, v, act]) => `<button class="entry" data-act="${act}" style="width:100%;background:#fff;border:0"><div><b>${k}</b></div><span>${esc(v)} ›</span></button>`).join("")}<div class="kv"><span>患者必须按我选的药房购药</span><button class="btn btn-ghost${s.lockPharmacy ? " on" : ""}" data-act="lock-pharmacy">${s.lockPharmacy ? "已开启" : "未开启"}</button></div></div>`;
  }
  function viewPatients() {
    if (!S.notifySeen) {
      S.notifySeen = true;
      setTimeout(() => {
        if (!S.modal) openModal("请开启消息通知", `<p>第一时间收到患者发给你的消息。</p><div class="between sheet-line"><span>允许通知</span><span class="switch on">允许</span></div>`, `<button class="btn btn-primary btn-block" data-act="allow-notify">立即开启</button>`, true);
      }, 40);
    }
    const q = S.patientQ.trim();
    const list = S.patients.filter((p) => !q || (p.name + p.phone + p.disease).includes(q));
    return `<div class="card pad"><div class="filters"><input class="control" style="width:240px" data-bind="patientQ" data-render="1" placeholder="搜索患者" value="${esc(S.patientQ)}"/><a class="btn btn-ghost" href="#/d/patient/tags">患者标签</a><a class="btn btn-primary" href="#/d/patient/add">手机号录入</a></div><table class="table"><thead><tr><th>患者</th><th>手机</th><th>主诉</th><th>状态</th><th></th></tr></thead><tbody>${list.map((p) => `<tr><td><b>${esc(p.name)}</b><div class="sub">${esc(p.gender)} ${p.age}岁</div></td><td>${esc(p.phone)}</td><td>${esc(p.complaint)}</td><td>${tag(p.status)}</td><td><a href="#/d/patient/${p.id}">详情</a> · <a href="#/d/consult" data-act="open-chat" data-id="${p.id}">问诊</a></td></tr>`).join("")}</tbody></table></div>`;
  }
  function viewPatient(id) {
    const p = S.patients.find((x) => x.id === id);
    if (!p) return `<div class="empty">没有这位患者</div>`;
    const rxs = S.prescriptions.filter((x) => x.patient === p.name);
    return `<a class="back" href="#/d/patient">‹ 患者</a><div class="grid-2"><div class="card pad"><div class="h1">${esc(p.name)}</div><p class="sub">${esc(p.gender)} · ${p.age}岁 · ${esc(p.phone)}</p>${kv([["辨病", esc(p.disease)], ["辨证", esc(p.syndrome)], ["主诉", esc(p.complaint)], ["渠道", esc(p.channel)], ["来源", esc(p.source)], ["问诊", tag(p.status)]])}<div class="row" style="margin-top:8px">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div><div class="row" style="margin-top:12px">${p.status === "待接诊" ? `<button class="btn btn-primary" data-act="accept" data-id="${p.id}">接诊</button>` : ""}<button class="btn btn-ghost" data-act="rx-for" data-id="${p.id}">为 TA 开方</button><button class="btn btn-ghost" data-act="open-chat" data-id="${p.id}">发消息</button></div></div><div class="card pad"><strong>处方</strong>${rxs.map((x) => `<div class="entry"><div><b>${esc(x.disease)}</b><div class="sub">${esc(x.herbs)}</div></div>${tag(x.status)}</div>`).join("") || `<div class="empty">还没有处方</div>`}</div></div>`;
  }
  function viewPatientAdd() { return `<a class="back" href="#/d/patient">‹ 患者</a><div class="card pad" style="max-width:520px"><div class="h1">手机号录入患者</div><input class="control" id="np-name" placeholder="姓名" style="margin:8px 0"/><input class="control" id="np-phone" placeholder="手机号" style="margin-bottom:8px"/><select class="control" id="np-gender"><option>女</option><option>男</option></select><input class="control" id="np-age" value="30" style="margin:8px 0"/><button class="btn btn-primary" data-act="add-patient">保存并去开方</button></div>`; }
  function viewTags() {
    return `<a class="back" href="#/d/patient">‹ 患者</a><div class="grid-2"><div class="card pad"><div class="between"><strong>患者标签</strong><button class="btn btn-primary" data-act="ask-tag">新建标签</button></div><div class="row" style="margin-top:10px">${S.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>${S.patients.map((p) => `<div class="entry"><b>${esc(p.name)}</b><div class="row">${S.tags.map((t) => `<button class="btn btn-ghost${p.tags.includes(t) ? " on" : ""}" data-act="toggle-tag" data-id="${p.id}" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div></div>`).join("")}</div><div class="card pad"><div class="between"><strong>分组</strong><button class="btn btn-ghost" data-act="ask-group">添加分组</button></div>${S.groups.map((g) => `<div class="kv"><span>${esc(g)}</span><b>手动分组</b></div>`).join("")}</div></div>`;
  }
  function viewFollow() {
    const days = ["日", "一", "二", "三", "四", "五", "六"];
    return `<div class="grid-2"><div class="card pad"><div class="between"><strong>2026年12月</strong></div><div class="cal" style="margin-top:8px">${days.map((d) => `<span class="sub" style="text-align:center">${d}</span>`).join("")}${Array.from({ length: 31 }, (_, i) => i + 1).map((d) => `<button class="${S.followDay === d ? "on" : ""} ${S.follows.some((f) => f.day === d) ? "mark" : ""}" data-act="follow-day" data-d="${d}">${d === 7 ? "今" : d}</button>`).join("")}</div></div><div class="card pad"><strong>${S.followDay} 日的随访</strong>${S.follows.filter((f) => f.day === S.followDay).map((f) => `<div class="entry"><div><b>${esc(f.patient)}</b><div class="sub">${esc(f.text)}</div></div><button class="btn btn-text" data-act="follow-done" data-day="${f.day}" data-text="${esc(f.text)}">${f.done ? "已完成" : "完成"}</button></div>`).join("") || `<p class="sub">这一天还没有随访。</p>`}<input class="control" id="follow-text" placeholder="随访说明" style="margin:8px 0"/><button class="btn btn-primary" data-act="follow-add">加到这一天</button></div></div>`;
  }
  function viewForms() { return `<div class="card pad"><div class="h1">问诊单</div>${D.formsTpl.map((f) => `<div class="entry"><div><b>${esc(f.name)}</b><div class="sub">${f.questions.join(" · ")}</div></div><button class="btn btn-primary" data-act="send-form" data-id="${f.id}">发给当前患者</button></div>`).join("")}</div>`; }
  function viewClinic() { return `<div class="card"><table class="table"><thead><tr><th>时间</th><th>预约人</th><th>主诉</th><th>状态</th><th></th></tr></thead><tbody>${S.appointments.map((a) => `<tr><td>${esc(a.when)}</td><td>${esc(a.who)}</td><td>${esc(a.complaint)}</td><td>${tag(a.status)}</td><td><a href="#/d/clinic/${a.id}">查看</a></td></tr>`).join("")}</tbody></table></div>`; }
  function viewClinicDetail(id) {
    const a = S.appointments.find((x) => x.id === id);
    if (!a) return `<div class="empty">预约不存在</div>`;
    return `<a class="back" href="#/d/clinic">‹ 预约</a><div class="card pad">${kv([["机构", esc(a.org)], ["费用", esc(a.fee)], ["时间", esc(a.when)], ["患者", esc(a.who)], ["主诉", esc(a.complaint)], ["状态", tag(a.status)]])}<div class="row" style="margin-top:12px">${a.status === "已约" ? `<button class="btn btn-danger" data-act="cancel-apt" data-id="${a.id}">取消预约</button><button class="btn btn-ghost" data-act="noshow" data-id="${a.id}">标记未就诊</button>` : ""}<button class="btn btn-primary" data-act="rx-by-name" data-name="${esc(a.who)}">为 TA 开方</button></div></div>`;
  }
  function viewArticles() { return `<div class="card pad"><div class="between"><strong>患教与公告</strong><button class="btn btn-primary" data-act="article-new">写一篇</button></div>${S.articles.map((a) => `<div class="entry"><div><b>${esc(a.title)}</b><div class="sub">${esc(a.body)}</div></div><div class="row">${tag(a.status)}<button class="btn btn-text" data-act="article-toggle" data-id="${a.id}">${a.status === "已发布" ? "改为草稿" : "发布"}</button></div></div>`).join("")}</div>`; }
  function viewStudioSet() {
    const s = S.studioSet;
    return `<div class="grid-2"><div class="card pad"><a class="entry" href="#/d/inquiry-set"><div><b>问诊设置</b><div class="sub">图文、视频费用和接诊上限</div></div><span>›</span></a><a class="entry" href="#/d/rx/settings"><div><b>开方设置</b><div class="sub">默认药房、诊金和可见范围</div></div><span>›</span></a>${[["freeConsult", "免费咨询"], ["qr", "收款码"], ["advance", "预支综合绩效"], ["autoReply", "关注后自动回复"], ["gift", "接受实物锦旗"], ["giftFee", "电子锦旗可附带费用"]].map(([k, n]) => `<div class="kv"><span>${n}</span><button class="btn btn-ghost${s[k] ? " on" : ""}" data-act="studio-toggle" data-k="${k}">${s[k] ? "开" : "关"}</button></div>`).join("")}<div class="kv"><span>免打扰</span><b>${esc(s.quiet)}</b></div></div><div class="card pad"><strong>个人信息</strong><p class="sub">${esc(D.doctor.name)} · ${esc(D.doctor.region)}</p><div class="row"><a class="btn btn-ghost" href="#/d/profile/intro">简介</a><a class="btn btn-ghost" href="#/d/profile/skill">擅长</a><a class="btn btn-primary" href="#/d/certs">证照</a></div></div></div>`;
  }
  function viewInquirySet() {
    const s = S.inquirySet;
    return `<a class="back" href="#/d/studio-set">‹ 工作室设置</a><div class="card pad"><div class="h1">问诊设置</div><div class="grid-2" style="margin-top:8px"><div class="card pad"><b>图文问诊</b><p class="sub">费用 ¥${s.textFee} · 每日上限 ${esc(s.textCap)}</p><button class="btn btn-ghost" data-act="text-fee">改费用</button></div><div class="card pad"><b>视频问诊</b><p class="sub">费用 ¥${s.videoFee}</p><button class="btn btn-ghost" data-act="video-fee">改费用</button></div></div>${kv([["复诊优惠", esc(s.revisitOff)], ["新患者优惠", esc(s.newOff)], ["单次接诊时长", s.minutes + " 分钟"]])}<button class="btn btn-ghost" data-act="minutes">调整接诊时长</button></div>`;
  }
  function viewText(title, key, back) {
    const val = key === "skill" ? S.skill : S.intro;
    return `<a class="back" href="#${back}">‹ 返回</a><div class="card pad" style="max-width:720px"><div class="between"><div class="h1">${title}</div><button class="btn btn-primary" data-act="save-text" data-k="${key}">保存</button></div><textarea class="control" id="long-text" style="min-height:180px">${esc(val)}</textarea><button class="btn btn-text" data-act="clear-text">清空</button></div>`;
  }
  function viewCerts() { return `<a class="back" href="#/d/mine">‹ 我的</a><div class="card pad" style="max-width:680px"><div class="h1">完善证照资料</div><p class="sub">当前状态：${esc(D.doctor.cert)}</p>${kv([["姓名", esc(D.doctor.name)], ["性别", esc(D.doctor.gender)], ["地区", esc(D.doctor.region)], ["医疗机构", esc(D.doctor.org)]])}<button class="btn btn-primary" data-act="submit-cert" ${D.doctor.cert === "已通过" ? "disabled" : ""}>${D.doctor.cert === "未提交" ? "提交审核" : D.doctor.cert}</button><p class="note">提交后到运营后台「医生与资质」处理。</p></div>`; }
  function viewMine() {
    const items = [["我的绩效", "/d/income"], ["优惠券", "/d/coupon"], ["钱包账单", "/d/wallet"], ["个人医案", "/d/case"], ["患教文章", "/d/article"], ["工作室码", "/d/qrcode"], ["完善证照", "/d/certs"], ["工作室设置", "/d/studio-set"], ["通知", "/d/notify"], ["移动端原型", "mobile.html"]];
    return `<div class="card pad"><div class="between"><div class="row"><span class="avatar">${esc(D.doctor.name.slice(0, 1))}</span><div><b>${esc(D.doctor.name)}</b><div class="sub">${esc(D.doctor.title)} · ${esc(D.doctor.org)}</div></div></div>${tag(D.doctor.cert)}</div><div class="menu-list" style="margin-top:12px">${items.map(([n, h]) => `<a href="${h.startsWith("/") ? "#" + h : h}">${n}<span>›</span></a>`).join("")}<button data-act="logout">退出登录</button></div></div>`;
  }
  function viewCoupon() { return `<div class="card pad"><div class="between"><strong>问诊优惠券</strong><button class="btn btn-primary" data-act="coupon-new">新建</button></div>${S.coupons.map((c) => `<div class="entry"><div><b>${esc(c.name)}</b><div class="sub">${esc(c.off)} · 剩余 ${c.stock}</div></div><button class="btn btn-ghost" data-act="coupon-send" data-id="${c.id}">发给当前患者</button></div>`).join("")}</div>`; }
  function viewCases() { return `<div class="grid-2"><div class="card pad">${S.cases.map((c) => `<a class="entry" href="#/d/case/${c.id}"><div><b>${esc(c.name)}</b><div class="sub">${esc(c.patient)} · ${esc(c.symptom)}</div></div><span>查看</span></a>`).join("")}</div><div class="card pad"><strong>新建医案</strong><input class="control" data-bind="caseDraft.name" placeholder="医案名" value="${esc(S.caseDraft.name)}" style="margin:8px 0"/><textarea class="control" data-bind="caseDraft.symptom" placeholder="症状">${esc(S.caseDraft.symptom)}</textarea><button class="btn btn-primary" data-act="save-case">保存</button></div></div>`; }
  function viewCase(id) { const c = S.cases.find((x) => x.id === id); if (!c) return `<div class="empty">医案不存在</div>`; return `<a class="back" href="#/d/case">‹ 医案</a><div class="card pad"><div class="h1">${esc(c.name)}</div>${kv([["患者", esc(c.patient)], ["症状", esc(c.symptom)], ["处方", esc(c.rx)], ["小结", esc(c.summary)]])}</div>`; }
  function viewNotify() { return `<div class="card pad"><div class="between"><strong>通知</strong><button class="btn btn-ghost" data-act="read-all">全部已读</button></div>${S.notices.map((n) => `<div class="entry"><div><b>${esc(n.title)}</b> ${n.read ? "" : '<span class="tag danger">未读</span>'}<div class="sub">${esc(n.body)}</div></div><span class="sub">${esc(n.time)}</span></div>`).join("")}</div>`; }
  function viewClassic() {
    const list = D.classic.filter((c) => (S.classicType === "全部" || c.type === S.classicType) && (!S.classicQ || (c.name + c.brief).includes(S.classicQ)));
    return `<div class="between"><div class="h1">经典</div><a class="btn btn-ghost" href="#/d/wuyun">五运六气</a></div><div class="filters"><input class="control" data-bind="classicQ" data-render="1" placeholder="搜索" value="${esc(S.classicQ)}"/>${["全部", "药材", "方剂", "腧穴"].map((t) => `<button class="btn btn-ghost${S.classicType === t ? " on" : ""}" data-act="ctype" data-k="${t}">${t}</button>`).join("")}</div><div class="card pad">${list.map((c) => `<a class="entry" href="#/d/classic/${c.id}"><div><b>${esc(c.name)}</b><div class="sub">${esc(c.type)} · ${esc(c.brief)}</div></div><span>查看</span></a>`).join("") || `<div class="empty">没有内容</div>`}</div>`;
  }
  function viewClassicDetail(id) { const c = D.classic.find((x) => x.id === id); if (!c) return `<div class="empty">未找到</div>`; return `<a class="back" href="#/d/classic">‹ 经典</a><div class="card pad"><div class="tag">${esc(c.type)}</div><div class="h1">${esc(c.name)}</div><p>${esc(c.brief)}</p>${c.type === "方剂" ? `<button class="btn btn-primary" data-act="classic-rx" data-name="${esc(c.name)}">加入处方思路</button>` : ""}</div>`; }
  function viewWuyun() { return `<a class="back" href="#/d/classic">‹ 经典</a><div class="card pad"><div class="between"><div class="h1">五运六气</div><span class="sub">2026-12-07 · 示意</span></div><div class="grid-2"><div><div class="wheel"></div><p class="note" style="text-align:center">不作为临床依据。</p></div><div>${kv([["司天", "少阴君火"], ["在泉", "阳明燥金"]])}</div></div></div>`; }
  function viewOrders() {
    const rows = S.orders.filter((o) => (S.orderTab === "全部" || (S.orderTab === "问诊订单" ? o.kind.includes("问诊") : !o.kind.includes("问诊"))) && (!S.orderQ || (o.patient + o.no + o.kind).includes(S.orderQ)));
    return `<div class="card pad"><div class="tabs">${["问诊订单", "处方与审方", "全部"].map((t) => `<button class="${S.orderTab === t ? "on" : ""}" data-act="otab" data-k="${t}">${t}</button>`).join("")}</div><div class="filters"><input class="control" data-bind="orderQ" data-render="1" placeholder="患者、单号" value="${esc(S.orderQ)}"/></div><table class="table"><thead><tr><th>单号</th><th>患者</th><th>类型</th><th>金额</th><th>状态</th><th>时间</th></tr></thead><tbody>${rows.map((o) => `<tr><td>${esc(o.no)}</td><td>${esc(o.patient)}</td><td>${esc(o.kind)}</td><td>¥${o.amount}</td><td>${tag(o.status)} ${tag(o.pay)}</td><td>${esc(o.time)}</td></tr>`).join("") || `<tr><td colspan="6"><div class="empty">没有订单</div></td></tr>`}</tbody></table></div>`;
  }
  function viewIncome() {
    const n = D.ranges[S.range];
    return `<div class="between" style="margin-bottom:12px"><div class="h1">我的收入</div><div class="seg">${["日", "周", "月", "年"].map((k) => `<button class="${S.range === k ? "on" : ""}" data-act="range" data-k="${k}">${k}</button>`).join("")}</div></div><div class="grid-4">${[["问诊收入", "¥" + Math.round(n.income * 0.35)], ["处方诊金", "¥" + Math.round(n.income * 0.25)], ["可提现", "¥" + S.wallet], ["待结算", "¥" + Math.round(n.income * 0.1)]].map(([k, v]) => `<div class="card stat"><span>${k}</span><b>${v}</b></div>`).join("")}</div><div class="card pad" style="margin-top:12px">${S.bills.map((b) => `<div class="kv"><span>${esc(b.time)} ${esc(b.name)}</span><b>${b.dir === "收入" ? "+" : "-"}${b.amount}</b></div>`).join("")}<button class="btn btn-primary" data-act="withdraw">提现到银行卡</button></div>`;
  }
  function viewWallet() { return `<a class="back" href="#/d/income">‹ 收入</a><div class="card pad"><div class="h1">¥${S.wallet.toFixed(2)}</div><p class="sub">收款卡 招商银行尾号 1024</p>${S.bills.map((b) => `<div class="kv"><span>${esc(b.name)}</span><b>${esc(b.dir)} ${b.amount}</b></div>`).join("")}</div>`; }
  function viewPharmacist() {
    return `<div class="card pad"><div class="filters"><select class="control" data-bind="solFilter" data-render="1">${["全部", "待审方", "已通过", "已驳回"].map((x) => `<option ${S.solFilter === x ? "selected" : ""}>${x}</option>`).join("")}</select></div><table class="table"><thead><tr><th>患者</th><th>辨病</th><th>药房</th><th>药费</th><th>状态</th><th></th></tr></thead><tbody>${S.prescriptions.filter((x) => S.solFilter === "全部" || x.status === S.solFilter).map((x) => `<tr><td>${esc(x.patient)}</td><td>${esc(x.disease)}<div class="sub">${esc(x.herbs)}</div></td><td>${esc(x.pharmacy)}</td><td>¥${x.drug}</td><td>${tag(x.status)}</td><td>${x.status === "待审方" ? `<button class="btn btn-primary" data-act="pharm-pass" data-id="${x.id}">通过</button> <button class="btn btn-danger" data-act="pharm-reject" data-id="${x.id}">驳回</button>` : ""}</td></tr>`).join("")}</tbody></table></div>`;
  }
  function viewReports() { return `<div class="card pad">${S.reports.map((r) => `<a class="entry" href="#/d/report/${r.id}"><div><b>${esc(r.patient)} · ${esc(r.name)}</b><div class="sub">${esc(r.summary)}</div></div>${tag(r.status)}</a>`).join("")}</div>`; }
  function viewReport(id) { const r = S.reports.find((x) => x.id === id); if (!r) return `<div class="empty">报告不存在</div>`; return `<a class="back" href="#/d/report">‹ 报告</a><div class="card pad" style="max-width:720px"><div class="h1">${esc(r.name)}</div>${kv([["患者", esc(r.patient)], ["摘要", esc(r.summary)], ["状态", tag(r.status)]])}<textarea class="control" id="report-note">${esc(r.note)}</textarea><button class="btn btn-primary" data-act="save-report" data-id="${r.id}">发送解读</button></div>`; }
  function viewClone() {
    return `<div class="split" style="height:calc(100vh - 64px)"><div class="chat"><div class="between" style="background:#fff;padding:10px 14px;border-bottom:1px solid var(--line)"><b>小家</b><span class="tag ${S.cloneOn ? "ok" : ""}">${S.cloneOn ? "在线" : "已关闭"}</span></div><div class="stream">${S.ai.msgs.map((m) => `<div class="bubble${m.me ? " me" : ""}">${esc(m.text)}</div>`).join("")}</div><div class="composer"><div class="tools"><button class="btn btn-ghost" data-act="ai-quick" data-m="请根据饭后胃胀、舌淡齿痕、大便偏溏，整理辨证要点。">辅助开方</button><button class="btn btn-ghost" data-act="ai-quick" data-m="归脾汤适合什么情况？只讲要点。">中医经典</button><button class="btn btn-ghost" data-act="ai-quick" data-m="帮我看本月问诊和开方数量。">经营数据</button></div><textarea data-bind="ai.draft">${esc(S.ai.draft)}</textarea><div class="between"><span class="note">分身只整理资料，处方仍由医师确认。</span><button class="btn btn-primary" data-act="ai-send">发送</button></div></div></div></div>`;
  }
  function viewServer() {
    let body = "";
    if (S.serverTab === "业务") body = `<p class="sub">当前开通：图文问诊、视频问诊、中药处方、西药建议、检查建议、商品推荐、报告解读、面对面开方。</p><a class="btn btn-ghost" href="#/d/inquiry-set">调整问诊</a>`;
    else if (S.serverTab === "问诊") body = `<a class="btn btn-primary" href="#/d/inquiry-set">打开问诊设置</a>`;
    else if (S.serverTab === "咨询") body = `<div class="kv"><span>免费咨询</span><b>${S.studioSet.freeConsult ? "开启" : "关闭"}</b></div>`;
    else if (S.serverTab === "话术") body = D.phrases.map((p, i) => `<div class="entry"><span>${esc(p)}</span><button class="btn btn-text" data-act="use-phrase" data-i="${i}">插入问诊</button></div>`).join("") + `<button class="btn btn-ghost" data-act="add-phrase">加一条话术</button>`;
    else body = S.plans.map((p) => `<div class="entry"><div><b>${esc(p.name)}</b><div class="sub">${esc(p.items)}</div></div><button class="btn btn-text" data-act="plan-use" data-id="${p.id}">引用</button></div>`).join("") + `<button class="btn btn-primary" data-act="plan-new">新建方案</button>`;
    return `<div class="subnav">${["业务", "问诊", "咨询", "话术", "方案"].map((t) => `<button class="btn btn-ghost${S.serverTab === t ? " on" : ""}" data-act="server-tab" data-k="${t}">${t}</button>`).join("")}</div><div class="card pad">${body}</div>`;
  }
  function viewPlan() { S.serverTab = "方案"; return viewServer(); }
  function viewExam() { return `<div class="card pad"><div class="h1">检查检验</div><p class="sub">发给 ${esc(patient().name)}</p>${D.exams.map((n) => `<label class="kv"><span>${n}</span><input type="checkbox" data-act="exam-toggle" data-name="${esc(n)}" ${S.examsOn.includes(n) ? "checked" : ""}/></label>`).join("")}<button class="btn btn-primary" data-act="exam-send">发送</button></div>`; }
  function viewCampaign() { return `<a class="back" href="#/d/studio">‹ 工作室</a><div class="banner" style="min-height:160px;margin-bottom:12px"><b style="font-size:28px">膏方节</b><span>把合适的膏方分享给正在调理的患者。</span></div><div class="row"><button class="btn btn-primary" data-act="toast" data-m="已记录：联系专属助理">联系专属助理</button><a class="btn btn-ghost" href="#/d/protocol">去选膏方</a></div>`; }
  function viewQr() { return `<div class="card pad" style="max-width:460px"><div class="namecard"><div class="namecard-top">欢迎关注我的中医工作室</div><div class="namecard-body"><span class="avatar">${esc(D.doctor.name.slice(0, 1))}</span><b>${esc(D.doctor.name)}</b><div class="qrbox"></div><p class="sub">${esc(D.doctor.org)} · 扫码关注后进入问诊。原型不生成真实二维码。</p></div></div><div class="share-row"><button data-act="share-card" data-m="分享到微信">微信</button><button data-act="share-card" data-m="分享到朋友圈">朋友圈</button><button data-act="share-card" data-m="保存到相册">保存</button></div></div>`; }

  function adminHome() { return `<div class="grid-4">${[["医生", 2, "/a/doctor"], ["问诊单", S.orders.filter((o) => o.kind.includes("问诊")).length, "/a/inquiry"], ["待审处方", S.prescriptions.filter((x) => x.status === "待审方").length, "/a/pharmacist"], ["待接诊", waitAccept(), "/a/inquiry"]].map(([k, v, h]) => `<a class="card stat" href="#${h}"><span>${k}</span><b>${v}</b></a>`).join("")}</div><div class="card pad" style="margin-top:12px"><a class="kv" href="#/a/doctor"><span>证照 ${esc(D.doctor.cert)}</span><b>去审核</b></a>${S.orgs.map((o) => `<div class="kv"><span>${esc(o.name)}</span><b>${esc(o.status)}</b></div>`).join("")}</div>`; }
  function adminDoctors() { return `<div class="card pad"><table class="table"><thead><tr><th>医生</th><th>机构</th><th>职称</th><th>证照</th><th></th></tr></thead><tbody><tr><td>${esc(D.doctor.name)}</td><td>${esc(D.doctor.org)}</td><td>${esc(D.doctor.title)}</td><td>${tag(D.doctor.cert)}</td><td>${D.doctor.cert === "审核中" ? `<button class="btn btn-primary" data-act="cert-pass">通过</button> <button class="btn btn-danger" data-act="cert-reject">退回</button>` : esc(D.doctor.cert)}</td></tr></tbody></table></div>`; }
  function adminPatients() { const q = S.adminQ.trim(); return `<div class="card pad"><input class="control" style="width:220px;margin-bottom:8px" data-bind="adminQ" data-render="1" placeholder="筛选" value="${esc(S.adminQ)}"/><table class="table"><thead><tr><th>姓名</th><th>手机</th><th>状态</th><th>渠道</th></tr></thead><tbody>${S.patients.filter((p) => !q || p.name.includes(q)).map((p) => `<tr><td>${esc(p.name)}</td><td>${esc(p.phone)}</td><td>${tag(p.status)}</td><td>${esc(p.channel)}</td></tr>`).join("")}</tbody></table></div>`; }
  function adminInquiry() { return `<div class="card pad"><table class="table"><thead><tr><th>单号</th><th>患者</th><th>类型</th><th>金额</th><th>状态</th></tr></thead><tbody>${S.orders.filter((o) => o.kind.includes("问诊")).map((o) => `<tr><td>${esc(o.no)}</td><td>${esc(o.patient)}</td><td>${esc(o.kind)}</td><td>¥${o.amount}</td><td>${tag(o.status)}</td></tr>`).join("")}</tbody></table></div>`; }
  function adminRx() { return `<div class="card pad"><table class="table"><thead><tr><th>患者</th><th>辨病</th><th>剂型</th><th>状态</th><th>药材</th></tr></thead><tbody>${S.prescriptions.map((x) => `<tr><td>${esc(x.patient)}</td><td>${esc(x.disease)}</td><td>${esc(x.form)}</td><td>${tag(x.status)}</td><td>${esc(x.herbs)}</td></tr>`).join("")}</tbody></table></div>`; }
  function adminDrugs() { return `<div class="card pad"><table class="table"><thead><tr><th>药品</th><th>药房</th><th>单价</th><th>上架</th></tr></thead><tbody>${S.drugsAdmin.map((d, i) => `<tr><td>${esc(d.name)}</td><td>${esc(d.pharmacy)}</td><td>¥${d.price}</td><td><button class="btn btn-ghost${d.on ? " on" : ""}" data-act="drug-toggle" data-i="${i}">${d.on ? "在售" : "下架"}</button></td></tr>`).join("")}</tbody></table></div>`; }
  function adminContent() { return `<div class="grid-2"><div class="card pad"><strong>患教</strong>${S.articles.map((a) => `<div class="entry"><b>${esc(a.title)}</b>${tag(a.status)}</div>`).join("")}</div><div class="card pad"><strong>公告</strong>${S.notices.map((n) => `<div class="entry"><b>${esc(n.title)}</b></div>`).join("")}<button class="btn btn-primary" data-act="notice-new">发公告</button></div></div>`; }
  function adminCoupon() { return `<div class="card pad">${S.coupons.map((c) => `<div class="kv"><span>${esc(c.name)}</span><b>${esc(c.off)} / ${c.stock}</b></div>`).join("")}<button class="btn btn-primary" data-act="coupon-new">新建</button></div>`; }
  function adminFinance() { return `<div class="card pad"><div class="h1">医生可提现 ¥${S.wallet}</div>${S.bills.map((b) => `<div class="kv"><span>${esc(b.name)}</span><b>${esc(b.dir)} ${b.amount}</b></div>`).join("")}</div>`; }

  function renderDoctor(r) {
    const n = r.name;
    if (n === "login") return loginView("d");
    if (n === "rx" && r.rest[0] === "online") return shell("d", "线上开方", patient().name, viewRxOnline());
    if (n === "rx" && r.rest[0] === "photo") return shell("d", "拍方", "", viewPhoto());
    if (n === "rx" && r.rest[0] === "face") return shell("d", "面对面开方", "", viewFace());
    if (n === "rx" && r.rest[0] === "common") return shell("d", "常用方", "", viewCommon());
    if (n === "rx" && r.rest[0] === "settings") return shell("d", "开方设置", "", viewRxSettings());
    const map = {
      studio: ["工作室", D.doctor.org, viewStudio],
      consult: ["问诊咨询", "问诊中 / 待接诊 / 已结束", viewConsult, true],
      rx: ["开方", "", viewRxHub],
      patient: ["患者管理", "", () => r.rest[0] === "add" ? viewPatientAdd() : r.rest[0] === "tags" ? viewTags() : r.rest[0] ? viewPatient(r.rest[0]) : viewPatients()],
      follow: ["随访", "", viewFollow], form: ["问诊单", "", viewForms],
      clinic: ["门诊预约", "", () => r.rest[0] ? viewClinicDetail(r.rest[0]) : viewClinic()],
      article: ["患教文章", "", viewArticles], "studio-set": ["工作室设置", "", viewStudioSet], "inquiry-set": ["问诊设置", "", viewInquirySet],
      profile: ["个人资料", "", () => viewText(r.rest[0] === "skill" ? "擅长" : "简介", r.rest[0] === "skill" ? "skill" : "intro", "d/studio-set")],
      certs: ["证照资料", "", viewCerts], mine: ["我的", "", viewMine], coupon: ["优惠券", "", viewCoupon],
      case: ["医案", "", () => r.rest[0] ? viewCase(r.rest[0]) : viewCases()], notify: ["通知", "", viewNotify],
      classic: ["经典", "", () => r.rest[0] ? viewClassicDetail(r.rest[0]) : viewClassic()], wuyun: ["五运六气", "", viewWuyun],
      order: ["订单管理", "", viewOrders], income: ["我的收入", "", viewIncome], wallet: ["钱包", "", viewWallet],
      pharmacist: ["药师审方", "", viewPharmacist], report: ["报告解读", "", () => r.rest[0] ? viewReport(r.rest[0]) : viewReports()],
      clone: ["数字分身", "小家", viewClone, true], server: ["服务设置", "", viewServer], plan: ["诊疗方案", "", viewPlan],
      exam: ["检查检验", "", viewExam], campaign: ["膏方节", "", viewCampaign], protocol: ["明医好方", "", () => viewProtocols(r.rest[0])],
      qrcode: ["工作室码", "", viewQr]
    };
    const hit = map[n] || map.studio;
    return shell("d", hit[0], hit[1], hit[2](), !!hit[3]);
  }
  function renderAdmin(r) {
    if (r.name === "login") return loginView("a");
    const map = {
      home: ["运营概览", "与医生端同一套数据", adminHome], doctor: ["医生与资质", "", adminDoctors], patient: ["患者管理", "", adminPatients],
      inquiry: ["问诊订单", "", adminInquiry], rx: ["处方方案", "", adminRx], pharmacist: ["药师审方", "", viewPharmacist],
      drug: ["药房药品", "", adminDrugs], report: ["报告解读", "", viewReports],
      template: ["问诊单与随访", "", () => `<div class="card pad">${D.formsTpl.map((f) => `<div class="entry"><b>${esc(f.name)}</b><span class="sub">${f.questions.length} 题</span></div>`).join("")}</div>`],
      protocol: ["明医好方", "", () => `<div class="card pad">${D.protocols.map((m) => `<div class="entry"><b>${esc(m.name)}</b><span class="tag ok">上架</span></div>`).join("")}</div>`],
      content: ["患教与公告", "", adminContent], coupon: ["优惠券", "", adminCoupon], finance: ["收入结算", "", adminFinance],
      org: ["机构工作室", "", () => `<div class="card pad">${S.orgs.map((o) => `<div class="kv"><span>${esc(o.name)}</span><button class="btn btn-ghost" data-act="org-toggle" data-id="${o.id}">${esc(o.status)}</button></div>`).join("")}</div>`],
      service: ["服务配置", "", () => `<div class="card pad">${kv([["图文默认", "¥" + S.inquirySet.textFee], ["视频默认", "¥" + S.inquirySet.videoFee], ["数字分身", S.cloneOn ? "开启" : "关闭"]])}</div>`],
      mine: ["账号", "", () => `<div class="card pad"><button class="btn btn-ghost" data-act="logout">退出</button> <a href="index.html">返回入口</a></div>`]
    };
    const hit = map[r.name] || map.home;
    return shell("a", hit[0], hit[1], hit[2]());
  }
  function render() {
    const r = route();
    const active = document.activeElement;
    const bind = active && active.dataset ? active.dataset.bind : "";
    const sel = active && typeof active.selectionStart === "number" ? active.selectionStart : null;
    app.innerHTML = r.side === "a" ? renderAdmin(r) : renderDoctor(r);
    if (bind) {
      const el = app.querySelector(`[data-bind="${CSS.escape(bind)}"]`);
      if (el) { el.focus(); try { if (sel != null) el.setSelectionRange(sel, sel); } catch (e) {} }
    }
  }
  function pushMsg(text) {
    const id = S.consult.id; S.consult.msgs[id] = S.consult.msgs[id] || [];
    S.consult.msgs[id].push({ me: true, text, time: "刚刚" });
    const p = patient(id); if (p) p.unread = false;
  }
  function sendRx() {
    const p = patient(); const over = overLimit();
    if (over.length && !S.rx.signed) {
      openModal("特殊药材签字确认", `<p>以下药材剂量已超过药典建议：</p><p class="danger-line">${over.map((h) => esc(h.name) + " " + h.dose + "g").join("、")}</p><label class="agree"><input type="checkbox" id="sign-box"/>我确认以上药材无需修改</label><p class="note">勾选后即可按此开方。</p><p class="note" id="sign-hint"></p>`, `<button class="btn btn-ghost" data-act="close">修改药材</button><button class="btn btn-primary" data-act="confirm-sign">确认开方</button>`, true);
      return;
    }
    S.prescriptions.unshift({ id: "rx" + Date.now(), patient: p.name, disease: S.rx.disease, syndrome: S.rx.syndrome, form: S.rx.form, pharmacy: pharmacy().name, status: "待审方", fee: Number(S.rx.fee) || 0, drug: Math.round(herbCost()), time: "刚刚", herbs: S.rx.herbs.map((h) => h.name + h.dose + "g").join(" ") });
    S.orders.unshift({ id: "o" + Date.now(), no: "CF" + String(Date.now()).slice(-8), patient: p.name, kind: "中药处方", amount: Math.round(herbCost() + Number(S.rx.fee || 0)), status: "待审方", time: "刚刚", pay: "待支付" });
    p.flag = "reply"; S.rx.signed = false; S.consult.id = p.id;
    pushMsg("已发送处方：" + S.rx.disease + " · " + S.rx.form);
    toast("处方已发送，并进入审方队列");
    go("/d/consult");
  }

  document.body.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act]");
    if (!t) return;
    const act = t.dataset.act; const id = t.dataset.id;
    if (act === "mask") { if (e.target.classList.contains("modal-mask")) { S.modal = null; render(); } return; }
    if (act === "close") { S.modal = null; render(); return; }
    if (act === "toast") { toast(t.dataset.m || "已记录"); return; }
    if (act === "send-code") { S.login.sent = true; toast("验证码仅作演示"); return; }
    if (act === "login-ok") { if (!S.login.agree) return; if (t.dataset.side === "a") { S.aAuth = true; sessionStorage.setItem("zs-a", "1"); go("/a/home"); } else { S.dAuth = true; sessionStorage.setItem("zs-d", "1"); go("/d/studio"); } return; }
    if (act === "logout") { const side = route().side; if (side === "a") { S.aAuth = false; sessionStorage.removeItem("zs-a"); go("/a/login"); } else { S.dAuth = false; sessionStorage.removeItem("zs-d"); go("/d/login"); } return; }
    if (act === "range") { S.range = t.dataset.k; render(); return; }
    if (act === "dismiss-cert") { S.certOn = false; render(); return; }
    if (act === "clone-toggle") { S.cloneOn = !S.cloneOn; toast(S.cloneOn ? "数字分身已开启" : "数字分身已关闭"); return; }
    if (act === "ctab") { S.consult.tab = t.dataset.k; render(); return; }
    if (act === "cchip") { S.consult.chip = t.dataset.k; render(); return; }
    if (act === "cread") { S.consult.read = t.dataset.k; render(); return; }
    if (act === "accept") { const p = patient(id); p.status = "问诊中"; p.flag = "reply"; S.consult.id = p.id; toast("已接诊，可以开始沟通"); go("/d/consult"); return; }
    if (act === "cpick" || act === "open-chat") { S.consult.id = id; S.rx.patientId = id; const p = patient(id); if (p) { p.unread = false; S.rx.disease = p.disease; S.rx.syndrome = p.syndrome; } if (act === "open-chat") go("/d/consult"); else render(); return; }
    if (act === "mark") { const p = patient(S.consult.id); p.marked = !p.marked; render(); return; }
    if (act === "end-consult") { openModal("结束问诊", `<p>结束后，患者不能在这次会话里继续追问。</p>`, `<button class="btn btn-ghost" data-act="close">再看看</button><button class="btn btn-primary" data-act="end-yes">结束</button>`, true); return; }
    if (act === "end-yes") { const p = patient(S.consult.id); p.status = "已结束"; p.flag = "done"; S.modal = null; toast("问诊已结束"); return; }
    if (act === "call-go") { const k = t.dataset.k; S.modal = null; toast(k === "video" ? "已发起视频（原型不接通）" : "已发起电话（原型不接通）"); return; }
    if (act === "send-msg") { const text = (S.consult.draft || "").trim(); if (!text) { toast("先写一句内容"); return; } pushMsg(text); S.consult.draft = ""; render(); return; }
    if (act === "ctool") {
      const k = t.dataset.k; const map = { tcm: "tcm", west: "west", exam: "exam", plan: "plan", goods: "goods", summary: "record", inquiry: "record" };
      if (map[k]) S.consult.right = map[k];
      if (k === "inquiry") { pushMsg("已发送默认问诊单"); toast("问诊单已发到会话"); return; }
      if (k === "phone" || k === "video") { openModal(k === "phone" ? "电话问诊" : "视频问诊", `<p>向 ${esc(patient().name)} 发起${k === "phone" ? "电话" : "视频"}。原型不会真正接通。</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="call-go" data-k="${k}">发起</button>`, true); return; }
      if (k === "follow") { go("/d/follow"); return; }
      if (k === "phrase") { openModal("常用语", D.phrases.map((p, i) => `<button class="entry" data-act="pick-phrase" data-i="${i}" style="width:100%;background:#fff;border:0"><span>${esc(p)}</span></button>`).join(""), "", true); return; }
      render(); return;
    }
    if (act === "cright") { S.consult.right = t.dataset.k; render(); return; }
    if (act === "pick-phrase" || act === "use-phrase") { S.consult.draft = D.phrases[Number(t.dataset.i)]; S.modal = null; go("/d/consult"); return; }
    if (act === "add-phrase") { D.phrases.push("今晚先按这个方案观察。"); toast("已添加一条话术"); return; }
    if (act === "dose") { const h = S.rx.herbs[Number(t.dataset.i)]; h.dose = Math.max(1, h.dose + Number(t.dataset.d)); S.rx.signed = false; render(); return; }
    if (act === "del-herb") { S.rx.herbs.splice(Number(t.dataset.i), 1); render(); return; }
    if (act === "add-herb" || act === "pick-herb") {
      const name = act === "pick-herb" ? t.dataset.name : (S.rx.herbQ || "").trim();
      const item = D.catalog.find((c) => c.name === name);
      if (!item) { toast("药材表里没有这一味"); return; }
      S.rx.herbs.push({ name: item.name, dose: item.limit ? Math.min(6, item.limit) : 10, decoct: item.decoct || "" });
      S.rx.herbQ = ""; S.rx.signed = false; render(); return;
    }
    if (act === "usage") { S.rx.usage = t.dataset.v; render(); return; }
    if (act === "decoct") { S.rx.decoct = t.dataset.v; render(); return; }
    if (act === "clear-herbs") { openModal("清空处方", `<p>药材和医嘱会清掉，患者和辨病保留。</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="clear-yes">清空</button>`, true); return; }
    if (act === "clear-yes") { S.rx.herbs = []; S.rx.note = ""; S.modal = null; render(); return; }
    if (act === "save-draft") { toast("草稿已留在这张处方上"); return; }
    if (act === "open-fee") { openModal("诊金", `<div class="fee-grid">${[0, 50, 100, 200].map((n) => `<button class="btn btn-ghost${Number(S.rx.fee) === n ? " on" : ""}" data-act="set-fee" data-n="${n}">${n ? "¥" + n : "免费"}</button>`).join("")}</div><div class="field" style="margin-top:8px"><input id="fee-custom" class="control" placeholder="自定义金额"/><button class="btn btn-primary" data-act="set-fee-custom">确定</button></div>`); return; }
    if (act === "set-fee") { S.rx.fee = Number(t.dataset.n); S.modal = null; render(); return; }
    if (act === "set-fee-custom") { const v = Number(document.getElementById("fee-custom").value); if (Number.isNaN(v)) return; S.rx.fee = v; S.modal = null; render(); return; }
    if (act === "send-rx") { sendRx(); return; }
    if (act === "confirm-sign") { const box = document.getElementById("sign-box"); if (!box || !box.checked) { const hint = document.getElementById("sign-hint"); if (hint) hint.textContent = "请先勾选确认"; return; } S.rx.signed = true; S.modal = null; sendRx(); return; }
    if (act === "rx-for") { S.rx.patientId = id; S.consult.id = id; const p = patient(id); S.rx.disease = p.disease; S.rx.syndrome = p.syndrome; go("/d/rx/online"); return; }
    if (act === "rx-by-name") { const p = S.patients.find((x) => x.name === t.dataset.name); if (!p) { toast("患者不在列表里"); return; } S.rx.patientId = p.id; go("/d/rx/online"); return; }
    if (act === "use-common") { const c = S.commons.find((x) => x.id === id); S.rx.herbs = c.herbs.map(([name, dose]) => ({ name, dose, decoct: "" })); S.rx.disease = c.disease; S.rx.syndrome = c.syndrome; toast("已调用常用方"); go("/d/rx/online"); return; }
    if (act === "save-common") { if (!S.rx.herbs.length) { toast("处方是空的"); return; } S.commons.unshift({ id: "c" + Date.now(), name: S.rx.disease + "常用方", disease: S.rx.disease, syndrome: S.rx.syndrome, herbs: S.rx.herbs.map((h) => [h.name, h.dose]) }); toast("已存为常用方"); return; }
    if (act === "use-protocol") { const m = D.protocols.find((x) => x.id === id); S.rx.form = "膏方"; S.rx.disease = m.group; S.rx.syndrome = m.name; S.rx.note = m.fit; toast("已带回开方页"); go("/d/rx/online"); return; }
    if (act === "poster") { const m = D.protocols.find((x) => x.id === id); openModal("分享海报", `<div class="poster"><b>${esc(m.name)}</b><p>${esc(m.fit)}</p><p class="sub">${esc(D.doctor.name)} · ${esc(D.doctor.org)}</p></div>`, `<button class="btn btn-primary" data-act="toast" data-m="海报已保存（原型）">保存海报</button>`, true); return; }
    if (act === "photo-upload") { S.photo.ready = true; toast("已选择照片"); return; }
    if (act === "photo-send") { if (!S.photo.ready) { toast("请先选择照片"); return; } S.orders.unshift({ id: "o" + Date.now(), no: "PF" + String(Date.now()).slice(-6), patient: patient().name, kind: "拍方", amount: 0, status: "待划价", time: "刚刚", pay: "待支付" }); S.notices.unshift({ id: "n" + Date.now(), kind: "工作室消息", title: "拍照开方提交成功", body: "请在 48 小时内确认电子处方。", time: "刚刚", read: false }); toast("已发送给药房划价"); go("/d/notify"); return; }
    if (act === "set-usage") { sheetUsage(); return; }
    if (act === "toggle-decoct") { S.rxSet.decoctAllow = !S.rxSet.decoctAllow; S.rxSet.usageReady = true; sheetUsage(); return; }
    if (act === "set-ml") { S.rxSet.decoctMl = Number(t.dataset.n); S.rxSet.usageReady = true; sheetUsage(); return; }
    if (act === "set-pharmacy") { const cur = (D.pharmacies.find((x) => x.id === S.rxSet.pharmacy) || D.pharmacies[0]).name; openModal("选择药房", picks(D.pharmacies.map((x) => x.name), cur, "pick-pharm")); return; }
    if (act === "pick-pharm") { const hit = D.pharmacies.find((x) => x.name === t.dataset.v); if (hit) { S.rxSet.pharmacy = hit.id; S.rx.pharmacy = hit.id; } S.modal = null; render(); return; }
    if (act === "set-fee-default") { openModal("默认诊金", `<div class="fee-grid">${[0, 50, 100, 200].map((n) => `<button class="btn btn-ghost${Number(S.rxSet.fee) === n ? " on" : ""}" data-act="set-fee-base" data-n="${n}">${n ? "¥" + n : "免费"}</button>`).join("")}</div>`); return; }
    if (act === "set-fee-base") { S.rxSet.fee = Number(t.dataset.n); S.rx.fee = S.rxSet.fee; S.modal = null; render(); return; }
    if (act === "open-follow") { openModal("自动随访", `<p class="sub">用药完当天 = 患者收到药后，再加上服药天数。</p>` + picks(["用药完当天", "用药完前1天", "用药完前2天", "用药完前7天"], S.rx.revisit, "pick-revisit")); return; }
    if (act === "pick-revisit") { S.rx.revisit = t.dataset.v; S.rxSet.revisit = t.dataset.v; S.modal = null; render(); return; }
    if (act === "open-visible") { openModal("患者在线查看处方", picks(["皆可见", "仅购药后可见", "购药前隐藏药名"], S.rx.visible, "pick-visible")); return; }
    if (act === "pick-visible") { S.rx.visible = t.dataset.v; S.rxSet.visible = t.dataset.v; S.modal = null; render(); return; }
    if (act === "open-price") { openModal("药价", picks(["亲友价（65折）", "帮扶价（74折）", "默认价（86折）", "调节价（92折）", "原价"], S.rxSet.priceTier, "pick-tier")); return; }
    if (act === "pick-tier") { S.rxSet.priceTier = t.dataset.v; S.modal = null; render(); return; }
    if (act === "open-other") { openModal("其他设置", picks(["亲友药价", "帮扶药价", "默认药价"], S.rxSet.priceMode, "pick-mode")); return; }
    if (act === "pick-mode") { S.rxSet.priceMode = t.dataset.v; S.modal = null; render(); return; }
    if (act === "open-service") { openModal("诊后服务", `<p class="sub">按当前药价档，选择本次诊后服务费。</p><div class="choice">${[1, 2, 3, 4, 5].map((n) => `<button class="btn btn-ghost${S.rxSet.serviceFee === n ? " on" : ""}" data-act="set-service" data-n="${n}">¥${n}</button>`).join("")}</div>`, `<button class="btn btn-primary btn-block" data-act="close">保存</button>`); return; }
    if (act === "set-service") { S.rxSet.serviceFee = Number(t.dataset.n); openModal("诊后服务", `<p class="sub">按当前药价档，选择本次诊后服务费。</p><div class="choice">${[1, 2, 3, 4, 5].map((n) => `<button class="btn btn-ghost${S.rxSet.serviceFee === n ? " on" : ""}" data-act="set-service" data-n="${n}">¥${n}</button>`).join("")}</div>`, `<button class="btn btn-primary btn-block" data-act="close">保存</button>`); return; }
    if (act === "open-ship") { openModal("查看配送安排", `<p>饮片：15:00 前订单，当日发出。</p><p>代煎：15:00 前订单，当日熬制发出。</p><p class="note">节假日顺延。原型不查询真实物流。</p>`, `<button class="btn btn-primary btn-block" data-act="close">知道了</button>`, true); return; }
    if (act === "open-granule") { openModal("颗粒剂量转化", picks(["自动转化", "不转化"], S.rxSet.granule, "pick-granule")); return; }
    if (act === "pick-granule") { S.rxSet.granule = t.dataset.v; S.modal = null; render(); return; }
    if (act === "leave-common") { openModal("提示", `<p>保存本次修改内容？</p>`, `<button class="btn btn-ghost" data-act="discard-edit">不保存</button><button class="btn btn-primary" data-act="keep-edit">保存</button>`, true); return; }
    if (act === "discard-edit") { S.modal = null; go("/d/rx"); return; }
    if (act === "keep-edit") { if (S.rx.herbs.length) S.commons.unshift({ id: "c" + Date.now(), name: S.rx.disease + "常用方", disease: S.rx.disease, syndrome: S.rx.syndrome, herbs: S.rx.herbs.map((h) => [h.name, h.dose]) }); S.modal = null; toast("已保存"); go("/d/rx"); return; }
    if (act === "allow-notify") { S.modal = null; toast("已开启消息通知"); return; }
    if (act === "share-card") { openModal(t.dataset.m || "分享", `<p class="sub">${esc(D.doctor.name)}的工作室名片已准备好。原型不会唤起微信。</p>`, `<button class="btn btn-primary btn-block" data-act="close">知道了</button>`, true); return; }
    if (act === "lock-pharmacy") { S.rxSet.lockPharmacy = !S.rxSet.lockPharmacy; render(); return; }
    if (act === "add-patient") {
      const name = document.getElementById("np-name").value.trim(); if (!name) { toast("请填写姓名"); return; }
      const p = { id: "p" + Date.now(), name, gender: document.getElementById("np-gender").value, age: Number(document.getElementById("np-age").value) || 30, phone: document.getElementById("np-phone").value.trim() || "未填写", complaint: "面对面新患者", disease: "待辨病", syndrome: "待辨证", tags: ["初诊"], source: "手机号录入", channel: "桐君堂", type: "面对面", status: "问诊中", pay: "已支付", flag: "rx", unread: false, marked: false, left: "" };
      S.patients.unshift(p); S.rx.patientId = p.id; toast("已录入"); go("/d/rx/online"); return;
    }
    if (act === "ask-tag") { openModal("新建标签", `<input class="control" id="tag-name" placeholder="标签名称"/>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="save-tag">确定</button>`, true); return; }
    if (act === "save-tag") { const name = document.getElementById("tag-name").value.trim(); if (name && !S.tags.includes(name)) S.tags.push(name); S.modal = null; render(); return; }
    if (act === "ask-group") { openModal("添加分组", `<input class="control" id="group-name" placeholder="请输入分组名称"/>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="save-group">确定</button>`, true); return; }
    if (act === "save-group") { const name = document.getElementById("group-name").value.trim(); if (name) S.groups.push(name); S.modal = null; render(); return; }
    if (act === "toggle-tag") { const p = patient(id); const tagName = t.dataset.tag; p.tags = p.tags.includes(tagName) ? p.tags.filter((x) => x !== tagName) : p.tags.concat(tagName); render(); return; }
    if (act === "follow-day") { S.followDay = Number(t.dataset.d); render(); return; }
    if (act === "follow-add") { S.follows.push({ day: S.followDay, patient: patient().name, text: (document.getElementById("follow-text").value || "随访复诊情况").trim(), done: false }); toast("已加入随访"); return; }
    if (act === "follow-done") { const item = S.follows.find((f) => f.day === Number(t.dataset.day) && f.text === t.dataset.text); if (item) item.done = !item.done; render(); return; }
    if (act === "send-form") { const f = D.formsTpl.find((x) => x.id === id); pushMsg("已发送《" + f.name + "》"); toast("问诊单已发送"); go("/d/consult"); return; }
    if (act === "cancel-apt") { S.appointments.find((x) => x.id === id).status = "已取消"; toast("预约已取消"); return; }
    if (act === "noshow") { S.appointments.find((x) => x.id === id).status = "未就诊"; toast("已标记未就诊"); return; }
    if (act === "article-new") { S.articles.unshift({ id: "ar" + Date.now(), title: "未命名患教", status: "草稿", time: "刚刚", body: "症状加重请线下就诊。" }); toast("已生成草稿"); return; }
    if (act === "article-toggle") { const a = S.articles.find((x) => x.id === id); a.status = a.status === "已发布" ? "草稿" : "已发布"; toast(a.status === "已发布" ? "已发布" : "已改回草稿"); return; }
    if (act === "studio-toggle") { S.studioSet[t.dataset.k] = !S.studioSet[t.dataset.k]; render(); return; }
    if (act === "text-fee") { S.inquirySet.textFee = S.inquirySet.textFee ? 0 : 30; render(); return; }
    if (act === "video-fee") { S.inquirySet.videoFee = S.inquirySet.videoFee === 20 ? 40 : 20; render(); return; }
    if (act === "minutes") { S.inquirySet.minutes = S.inquirySet.minutes === 15 ? 20 : 15; render(); return; }
    if (act === "save-text") { const val = document.getElementById("long-text").value.slice(0, 1000); if (t.dataset.k === "skill") S.skill = val; else S.intro = val; toast("已保存"); return; }
    if (act === "clear-text") { const area = document.getElementById("long-text"); if (area) area.value = ""; return; }
    if (act === "submit-cert") { D.doctor.cert = "审核中"; S.certOn = true; toast("已提交，后台可审核"); return; }
    if (act === "coupon-new") { S.coupons.unshift({ id: "cp" + Date.now(), name: "调理关怀券", off: "减20元", scope: "处方诊金", stock: 30, status: "发放中" }); toast("已新建优惠券"); return; }
    if (act === "coupon-send") { const c = S.coupons.find((x) => x.id === id); if (!c || c.stock <= 0) { toast("已经发完了"); return; } c.stock -= 1; pushMsg("送你一张" + c.name); toast("已发给" + patient().name); return; }
    if (act === "save-case") { if (!S.caseDraft.name) { toast("先写医案名"); return; } S.cases.unshift({ id: "mc" + Date.now(), name: S.caseDraft.name, patient: patient().name, symptom: S.caseDraft.symptom, rx: S.caseDraft.rx, summary: S.caseDraft.summary }); S.caseDraft = { name: "", symptom: "", rx: "", summary: "" }; toast("医案已保存"); return; }
    if (act === "read-all") { S.notices.forEach((n) => { n.read = true; }); render(); return; }
    if (act === "ctype") { S.classicType = t.dataset.k; render(); return; }
    if (act === "classic-rx") { S.rx.note = "参考方剂：" + t.dataset.name + "。剂量由医师酌定。"; toast("已写入医嘱"); go("/d/rx/online"); return; }
    if (act === "otab") { S.orderTab = t.dataset.k; render(); return; }
    if (act === "withdraw") { if (S.wallet < 100) { toast("可提现不足 100"); return; } S.wallet -= 100; S.bills.unshift({ id: "b" + Date.now(), name: "提现申请", amount: 100, time: "刚刚", dir: "支出" }); toast("已提交提现申请"); return; }
    if (act === "pharm-pass") { const x = S.prescriptions.find((i) => i.id === id); x.status = "已通过"; const o = S.orders.find((i) => i.patient === x.patient && i.status === "待审方"); if (o) o.status = "待发药"; toast("已通过"); return; }
    if (act === "pharm-reject") { S.prescriptions.find((i) => i.id === id).status = "已驳回"; toast("已驳回"); return; }
    if (act === "save-report") { const r = S.reports.find((x) => x.id === id); r.note = document.getElementById("report-note").value.trim(); r.status = "已解读"; toast("解读已发送"); return; }
    if (act === "ai-quick") { S.ai.draft = t.dataset.m; render(); return; }
    if (act === "ai-send") {
      const text = (S.ai.draft || "").trim(); if (!text) return;
      S.ai.msgs.push({ me: true, text });
      let reply = "我先按主诉整理：注意舌象、饮食和二便。处方请您亲自确认。";
      if (text.includes("归脾")) reply = "归脾汤多用于心脾两虚、食少乏力。是否适用要看这次舌脉。";
      if (text.includes("本月") || text.includes("数量")) reply = "按原型数据，本月咨询 " + D.ranges["月"].consult + " 人次，开方 " + D.ranges["月"].solution + " 张。";
      if (text.includes("胃胀")) reply = "饭后胀、舌淡齿痕、便溏，可先从脾虚湿滞来整理。";
      S.ai.msgs.push({ me: false, text: reply }); S.ai.draft = ""; render(); return;
    }
    if (act === "server-tab") { S.serverTab = t.dataset.k; render(); return; }
    if (act === "plan-use") { pushMsg("给您一份诊疗方案：" + S.plans.find((x) => x.id === id).name); toast("已发到问诊"); go("/d/consult"); return; }
    if (act === "plan-new") { S.plans.unshift({ id: "tp" + Date.now(), name: "新诊疗方案", items: "待补充", scope: "通用" }); toast("已新建"); return; }
    if (act === "west-add") { S.west.push({ name: "维生素B1片", spec: "10mg×100", usage: "口服 一次1片 一日3次", days: 7 }); render(); return; }
    if (act === "west-del") { S.west.splice(Number(t.dataset.i), 1); render(); return; }
    if (act === "west-send") { pushMsg("西药建议：" + S.west.map((d) => d.name).join("、")); toast("已发送"); return; }
    if (act === "exam-toggle") { const name = t.dataset.name; S.examsOn = S.examsOn.includes(name) ? S.examsOn.filter((x) => x !== name) : S.examsOn.concat(name); return; }
    if (act === "exam-send") { pushMsg("建议完善检查：" + (S.examsOn.join("、") || "暂无")); toast("检查建议已发送"); return; }
    if (act === "goods-add") { const g = D.goods.find((x) => x.id === id); if (g && !S.goodsOn.find((x) => x.id === id)) S.goodsOn.push(g); toast("已加入推荐"); return; }
    if (act === "goods-send") { if (!S.goodsOn.length) { toast("先选商品"); return; } pushMsg("为您推荐：" + S.goodsOn.map((g) => g.name).join("、")); S.goodsOn = []; toast("已推荐"); return; }
    if (act === "cert-pass") { D.doctor.cert = "已通过"; toast("证照已通过"); return; }
    if (act === "cert-reject") { D.doctor.cert = "未提交"; toast("已退回"); return; }
    if (act === "drug-toggle") { S.drugsAdmin[Number(t.dataset.i)].on = !S.drugsAdmin[Number(t.dataset.i)].on; render(); return; }
    if (act === "notice-new") { S.notices.unshift({ id: "n" + Date.now(), kind: "平台公告", title: "工作室运营提醒", body: "请处理未确认处方。", time: "刚刚", read: false }); toast("公告已发到医生通知"); return; }
    if (act === "org-toggle") { const o = S.orgs.find((x) => x.id === id); o.status = o.status === "营业" ? "暂停" : "营业"; render(); return; }
  });
  document.body.addEventListener("input", (e) => {
    const el = e.target; if (!el.dataset || !el.dataset.bind) return;
    setPath(el.dataset.bind, el.type === "checkbox" ? el.checked : el.value, el.dataset.type === "num");
    if (el.dataset.render) render();
  });
  document.body.addEventListener("change", (e) => {
    const el = e.target; if (!el.dataset || !el.dataset.bind) return;
    setPath(el.dataset.bind, el.type === "checkbox" ? el.checked : el.value, el.dataset.type === "num");
    render();
  });
  document.body.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.dataset && e.target.dataset.bind === "consult.draft" && !e.shiftKey) {
      e.preventDefault(); const btn = document.querySelector('[data-act="send-msg"]'); if (btn) btn.click();
    }
  });
  window.addEventListener("hashchange", () => { S.q = ""; S.modal = null; render(); });
  if (!location.hash || location.hash === "#") location.hash = document.body.dataset.entry || "#/d/login";
  render();
})();
