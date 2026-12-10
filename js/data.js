window.PROTO = {
  doctor: {
    name: "幸运",
    title: "执业医师",
    level: "五级",
    org: "桐君堂",
    hospital: "仲圣互联网医院",
    region: "河南省郑州市中原区",
    gender: "男",
    goodAt: "",
    intro: "",
    cert: "未提交",
    phone: "13800001111"
  },
  patients: [
    { id: "p1", name: "李超", gender: "男", age: 42, phone: "18322261887", complaint: "用药反馈，饭后胃胀", disease: "胃脘痛", syndrome: "脾胃虚弱", tags: ["复诊"], source: "扫码关注", channel: "桐君堂", type: "图文问诊", status: "问诊中", pay: "已支付", flag: "reply", unread: true, marked: false, left: "18:20" },
    { id: "p2", name: "荆凤云", gender: "女", age: 25, phone: "15100002233", complaint: "经期延后，量少色暗", disease: "月经后期", syndrome: "气滞血瘀", tags: ["妇科"], source: "工作室码", channel: "仲圣互联网医院", type: "视频问诊", status: "问诊中", pay: "待支付", flag: "video", unread: false, marked: true, left: "26:04" },
    { id: "p3", name: "孙彩祥", gender: "女", age: 53, phone: "暂无手机号", complaint: "入睡困难，多梦易醒", disease: "不寐", syndrome: "心脾两虚", tags: ["失眠"], source: "好友分享", channel: "桐君堂", type: "电话问诊", status: "已结束", pay: "已支付", flag: "done", unread: false, marked: false, left: "" },
    { id: "p4", name: "小李", gender: "男", age: 31, phone: "13403830709", complaint: "口苦胁胀，想开方", disease: "胁痛", syndrome: "肝郁脾虚", tags: ["初诊"], source: "手机号录入", channel: "仲圣互联网医院", type: "图文问诊", status: "问诊中", pay: "已支付", flag: "rx", unread: true, marked: false, left: "09:12" },
    { id: "p5", name: "远不止这样", gender: "男", age: 36, phone: "15138966061", complaint: "双膝冷痛", disease: "痹证", syndrome: "寒湿痹阻", tags: ["骨伤"], source: "扫码关注", channel: "桐君堂", type: "面对面", status: "已结束", pay: "已支付", flag: "done", unread: false, marked: false, left: "" }
  ],
  catalog: [
    { name: "生黄芪", price: 0.28, decoct: "", limit: 0 },
    { name: "当归", price: 0.55, decoct: "", limit: 0 },
    { name: "川芎", price: 0.32, decoct: "", limit: 0 },
    { name: "赤芍", price: 0.26, decoct: "", limit: 0 },
    { name: "丹参", price: 0.4, decoct: "", limit: 0 },
    { name: "桃仁", price: 0.48, decoct: "", limit: 10 },
    { name: "红花", price: 0.9, decoct: "", limit: 0 },
    { name: "枳壳", price: 0.22, decoct: "", limit: 0 },
    { name: "柴胡", price: 0.7, decoct: "", limit: 0 },
    { name: "白术", price: 0.36, decoct: "", limit: 0 },
    { name: "茯苓", price: 0.18, decoct: "", limit: 0 },
    { name: "甘草", price: 0.12, decoct: "", limit: 0 },
    { name: "细辛", price: 1.2, decoct: "", limit: 3 },
    { name: "附片", price: 0.66, decoct: "先煎", limit: 15 },
    { name: "酸枣仁", price: 0.86, decoct: "打碎", limit: 0 },
    { name: "党参", price: 0.42, decoct: "", limit: 0 },
    { name: "蝉蜕", price: 0.9, decoct: "", limit: 0 }
  ],
  pharmacies: [
    { id: "cd", name: "成都·药知然", place: "四川成都", forms: ["中药饮片", "免煎颗粒"], decoct: true, status: "正常接单", ship: "顺丰当日达" },
    { id: "gd", name: "广东·扶中济世中医", place: "广东广州", forms: ["中药饮片", "膏方"], decoct: true, status: "正常接单", ship: "次日达" },
    { id: "hz", name: "仲圣中药房·杭州", place: "浙江杭州", forms: ["中药饮片", "免煎颗粒", "水丸"], decoct: true, status: "正常接单", ship: "顺丰" }
  ],
  forms: ["中药饮片", "免煎颗粒", "合煎颗粒", "水丸", "膏方", "中成药"],
  westDrugs: [
    { name: "铝碳酸镁咀嚼片", spec: "0.5g×20", usage: "口服 一次2片 一日3次" },
    { name: "奥美拉唑肠溶胶囊", spec: "20mg×14", usage: "口服 一次1粒 一日1次" },
    { name: "维生素B1片", spec: "10mg×100", usage: "口服 一次1片 一日3次" }
  ],
  exams: ["血常规", "肝功能", "舌面诊", "腹部彩超", "胃镜"],
  goods: [
    { id: "g1", name: "酸枣仁安神膏", price: 128, spec: "一周期" },
    { id: "g2", name: "茯苓薏米茶", price: 68, spec: "15袋" }
  ],
  protocols: [
    { id: "m1", name: "扶正固本膏·成人款", group: "立冬膏方", idea: "黄芪、党参、白术、茯苓、熟地黄", fit: "气虚兼阴血不足，见乏力、食少、睡眠不稳。", form: "膏方" },
    { id: "m2", name: "扶正固本膏·儿童款", group: "立冬膏方", idea: "减量健脾，不用峻补", fit: "儿童脾胃弱、易感。", form: "膏方" },
    { id: "m3", name: "补气养血膏", group: "立冬膏方", idea: "四物合补气", fit: "面色少华，经量偏少。", form: "膏方" },
    { id: "m4", name: "益胃健脾膏", group: "立冬膏方", idea: "香砂六君意", fit: "饭后胀、纳差。", form: "膏方" },
    { id: "m5", name: "四物膏", group: "立冬膏方", idea: "熟地、当归、白芍、川芎", fit: "血虚，面色少华，经量偏少。", form: "膏方" },
    { id: "m6", name: "乌发黑豆膏", group: "立冬膏方", idea: "黑豆、制何首乌、熟地", fit: "须发早白，阴血不足。", form: "膏方" }
  ],
  commons: [
    { id: "c1", name: "归脾加减", disease: "不寐", syndrome: "心脾两虚", herbs: [["生黄芪", 30], ["党参", 15], ["白术", 12], ["茯苓", 15], ["酸枣仁", 20], ["甘草", 6]] },
    { id: "c2", name: "胃胀调理方", disease: "胃脘痛", syndrome: "脾胃虚弱", herbs: [["生黄芪", 20], ["白术", 12], ["茯苓", 15], ["枳壳", 10], ["甘草", 6]] }
  ],
  phrases: ["请补充舌苔和舌底照片。", "请按医嘱服药，忌生冷油腻。", "若症状加重请及时线下就诊。", "这个方案先观察三天，有变化随时告诉我。"],
  articles: [
    { id: "ar1", title: "立冬之后怎么养脾胃", status: "已发布", time: "2026-12-01", body: "饭后散步，少食生冷。出现持续疼痛请线下就诊。" },
    { id: "ar2", title: "失眠患者的睡前三件事", status: "草稿", time: "2026-11-20", body: "固定起床时间，睡前少看屏幕，记录舌象给医生。" }
  ],
  notices: [
    { id: "n1", kind: "平台公告", title: "明医好方｜2026 立冬藏养", body: "顺冬藏之机，守温暖通脉。", time: "12-06", read: false },
    { id: "n2", kind: "工作室消息", title: "线下语音记录功能上线", body: "一键录制线下诊疗对话，整理主诉和现病史。", time: "10:30", read: false },
    { id: "n3", kind: "工作室消息", title: "电子处方已生成，请您确认", body: "请在48小时内确认并发送方案。患者：幸运示意单。", time: "08:29", read: true },
    { id: "n4", kind: "平台公告", title: "拍方确认提醒", body: "照片提交后请在 48 小时内确认方案，患者才能购药。", time: "12-05", read: true },
    { id: "n5", kind: "工作室消息", title: "拍照开方提交成功", body: "平台会尽快生成电子处方。请留意确认提醒，确认后患者才能购药。", time: "08:29", read: true },
    { id: "n6", kind: "工作室消息", title: "收入管理调整通知", body: "收入结算将按劳务报酬处理。历史收入不受影响。如有疑问可联系助理。", time: "06-24", read: true }
  ],
  appointments: [
    { id: "a1", when: "2026-12-08 上午", who: "李超", complaint: "胃胀复诊", status: "已约", org: "桐君堂 · 中原门诊", fee: "以医院公示费用为准" },
    { id: "a2", when: "2026-12-08 下午", who: "荆凤云", complaint: "月经后期", status: "已约", org: "桐君堂 · 中原门诊", fee: "以医院公示费用为准" },
    { id: "a3", when: "2026-11-20 晚上", who: "孙彩祥", complaint: "失眠复查", status: "已就诊", org: "桐君堂 · 中原门诊", fee: "以医院公示费用为准" }
  ],
  formsTpl: [
    { id: "f1", name: "失眠专病问诊单", questions: ["入睡需要多久", "夜间醒几次", "白天是否乏力", "舌象照片"] },
    { id: "f2", name: "脾胃问诊单", questions: ["饭后是否胀痛", "大便情况", "饮食偏好", "既往胃镜"] },
    { id: "f3", name: "妇科调经问诊单", questions: ["周期天数", "经量颜色", "经前乳胀", "是否备孕"] }
  ],
  plans: [
    { id: "tp1", name: "脾胃虚弱七日方案", items: "中药饮片 + 饮食建议", scope: "胃脘痛" },
    { id: "tp2", name: "心脾两虚安神方案", items: "归脾加减 + 作息建议", scope: "不寐" }
  ],
  reports: [
    { id: "r1", patient: "李超", name: "肝功能", time: "2026-12-05", status: "待解读", summary: "ALT 轻度升高，其余大体在参考范围内。", note: "" },
    { id: "r2", patient: "孙彩祥", name: "舌面诊", time: "2026-12-02", status: "已解读", summary: "舌淡有齿痕，苔薄白。", note: "结合乏力纳差，偏向脾虚。建议线下复核舌象。" }
  ],
  orders: [
    { id: "o1", no: "WZ20261206001", patient: "李超", kind: "图文问诊", amount: 0, status: "问诊中", time: "2026-12-06 09:12", pay: "已支付" },
    { id: "o2", no: "WZ20261206018", patient: "荆凤云", kind: "视频问诊", amount: 20, status: "待支付", time: "2026-12-06 11:02", pay: "待支付" },
    { id: "o3", no: "CF20261205007", patient: "孙彩祥", kind: "中药处方", amount: 168, status: "待审方", time: "2026-12-05 16:40", pay: "已支付" },
    { id: "o4", no: "CF20260829002", patient: "李超", kind: "中药处方", amount: 186, status: "已签收", time: "2026-08-29 10:18", pay: "已支付", signed: "2026-08-31 14:06" }
  ],
  prescriptions: [
    { id: "rx1", patient: "孙彩祥", disease: "不寐", syndrome: "心脾两虚", form: "中药饮片", pharmacy: "成都·药知然", status: "待审方", fee: 0, drug: 168, time: "2026-12-05 16:40", herbs: "生黄芪30g 酸枣仁20g 茯苓15g 甘草6g" },
    { id: "rx2", patient: "李超", disease: "胃脘痛", syndrome: "脾胃虚弱", form: "免煎颗粒", pharmacy: "仲圣中药房·杭州", status: "已通过", fee: 0, drug: 96, time: "2026-11-28 10:12", herbs: "党参12g 白术10g 茯苓12g 甘草3g" }
  ],
  coupons: [
    { id: "cp1", name: "复诊问诊立减", off: "减10元", scope: "图文复诊", stock: 50, status: "发放中" },
    { id: "cp2", name: "新患者首诊券", off: "图文免费", scope: "新患者", stock: 20, status: "发放中" }
  ],
  bills: [
    { id: "b1", name: "图文问诊", amount: 30, time: "2026-12-04", dir: "收入" },
    { id: "b2", name: "处方诊金", amount: 50, time: "2026-12-03", dir: "收入" },
    { id: "b3", name: "提现", amount: 200, time: "2026-11-30", dir: "支出" }
  ],
  classic: [
    { id: "d1", type: "药材", name: "黄芪", brief: "甘，微温。补气升阳，固表利水。常用参考 10–30g，由医师酌定。" },
    { id: "fj1", type: "方剂", name: "归脾汤", brief: "益气补血，健脾养心。用于心脾两虚之不寐、心悸。" },
    { id: "ac1", type: "腧穴", name: "足三里", brief: "足阳明胃经。健脾和胃。定位与操作以教材为准。" }
  ],
  ranges: {
    "日": { patients: 2, solution: 1, follow: 0, thanks: 1, consult: 6, income: 180, dist: [1, 2, 1, 2, 0] },
    "周": { patients: 8, solution: 5, follow: 2, thanks: 3, consult: 24, income: 960, dist: [4, 6, 5, 5, 4] },
    "月": { patients: 15, solution: 35, follow: 0, thanks: 0, consult: 86, income: 4280, dist: [12, 18, 20, 16, 20] },
    "年": { patients: 186, solution: 420, follow: 64, thanks: 40, consult: 980, income: 52600, dist: [160, 210, 200, 190, 220] }
  },
  orgs: [
    { id: "org1", name: "桐君堂", city: "郑州", doctors: 1, status: "营业" },
    { id: "org2", name: "仲圣互联网医院", city: "银川", doctors: 12, status: "营业" }
  ],
  drugsAdmin: [
    { name: "生黄芪", pharmacy: "成都·药知然", price: 0.28, on: true },
    { name: "桃仁", pharmacy: "广东·扶中济世中医", price: 0.48, on: true },
    { name: "细辛", pharmacy: "成都·药知然", price: 1.2, on: true },
    { name: "酸枣仁安神膏", pharmacy: "仲圣中药房·杭州", price: 128, on: false }
  ]
};

window.PROTO.glyph = function (key) {
  const open = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">';
  const close = "</svg>";
  const paths = {
    patient: '<rect x="3.5" y="3.2" width="13.2" height="16.2" rx="2.4"/><circle cx="10.1" cy="8.4" r="2"/><path d="M6.6 15.2c.5-1.6 1.7-2.4 3.5-2.4s3 .8 3.5 2.4"/><path d="M17.2 14.6v5M14.7 17.1h5"/>',
    form: '<rect x="5" y="3.2" width="14" height="17.6" rx="2"/><rect x="8" y="7" width="2.1" height="2.1" rx=".4"/><rect x="8" y="11" width="2.1" height="2.1" rx=".4"/><rect x="8" y="15" width="2.1" height="2.1" rx=".4"/><path d="M12.2 8.1h4M12.2 12.1h4M12.2 16.1h3"/>',
    rx: '<path d="M9.4 3.2h5.2v2.1"/><path d="M8.2 8.2h7.6c.2 0 .6.5.8 1.2l1.2 8.2a1.8 1.8 0 0 1-1.8 2.1H8a1.8 1.8 0 0 1-1.8-2.1l1.2-8.2c.2-.7.6-1.2.8-1.2z"/><path d="M8.2 8.2c.4-1.8 1.8-3 3.8-3s3.4 1.2 3.8 3"/><path d="M12 11.4c1.5 1.1 2 2.6.1 3.8-1.9-1.2-1.4-2.7-.1-3.8z"/><path d="M12 12.2v2.6"/>',
    follow: '<path d="M16.8 8.2A6.2 6.2 0 1 0 17.6 13"/><path d="M17.8 5.6v3.4h-3.4"/><circle cx="12" cy="12.4" r="1.7"/>',
    notice: '<path d="M4.2 10.4h2.4l5.6-3.4v9.8l-5.6-3.4H4.2a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1z"/><path d="M6.6 13.6v2.2c0 .8.7 1.5 1.6 1.5h.8"/><path d="M15.2 8.6a3.4 3.4 0 0 1 0 6.2"/><path d="M17.4 7.4a5.4 5.4 0 0 1 0 8.6"/>',
    clinic: '<path d="M4 20.2h16"/><path d="M6.2 20.2V9.2L12 5l5.8 4.2v11"/><path d="M10.8 20.2v-4h2.4v4"/><path d="M8.6 11.4h1.6M13.8 11.4h1.6M8.6 14.4h1.6M13.8 14.4h1.6"/>',
    article: '<path d="M12 5.2v14"/><path d="M12 6.4c-1.2-1.4-3.2-2.2-6.2-2.2v12.2c3 0 5 .8 6.2 2"/><path d="M12 6.4c1.2-1.4 3.2-2.2 6.2-2.2v12.2c-3 0-5 .8-6.2 2"/>',
    set: '<path d="M4 7.5h16M4 12h16M4 16.5h16"/><circle cx="9" cy="7.5" r="1.7" fill="#fff"/><circle cx="15" cy="12" r="1.7" fill="#fff"/><circle cx="8.2" cy="16.5" r="1.7" fill="#fff"/>',
    protocol: '<path d="M7 6.2c0-1.5 1.2-2.4 2.6-2.4h8.2c1 0 1.7.7 1.7 1.6v11.4c0 1.2-1 2.1-2.2 2.1H8.4"/><path d="M7 6.2v10.6c0 1.3 1 2.2 2.3 2.2"/><circle cx="13.4" cy="11.6" r="2.1"/>',
    face: '<circle cx="7.6" cy="7.4" r="2.2"/><path d="M3.8 16.8c.8-2.6 2.3-3.8 3.8-3.8s3 1.2 3.8 3.8"/><path d="M13.4 5.6h6.4v9.2h-6.4z"/><path d="M14.8 8.2h3.6M14.8 10.6h2.6"/>',
    coupon: '<path d="M10.2 4.2h7.6v7.2L10.6 18.6 4.2 12.2z"/><circle cx="15.2" cy="7.2" r="1"/>',
    case: '<path d="M4 8.4h5.8l1.5 1.8H20v7.6a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 17.8z"/><path d="M4 8.4V6.6A1.4 1.4 0 0 1 5.4 5.2h4.4"/>',
    ai: '<path d="M4.2 6.4h13.2a1.8 1.8 0 0 1 1.8 1.8v5.8a1.8 1.8 0 0 1-1.8 1.8H9.4L6.4 18.6v-2.8H4.2a1.8 1.8 0 0 1-1.8-1.8V8.2a1.8 1.8 0 0 1 1.8-1.8z"/><path d="M11.2 9l.45 1.25 1.25.45-1.25.45-.45 1.25-.45-1.25L9.5 10.7l1.25-.45z" fill="currentColor" stroke="none"/>'
  };
  return open + (paths[key] || "") + close;
};
