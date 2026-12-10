(function () {
  var CFG = window.PREVIEW_CONFIG || {};
  var DOCS = CFG.defaultDocs || {};
  var KEY = CFG.storageKey || "zs-doctor-preview-docs-v1";
  var SOURCE = CFG.postMessageSource || "doctor-app";
  var entry = CFG.appEntry || "mobile.html";
  var stored = {};
  try { stored = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { stored = {}; }
  var keys = Object.keys(DOCS);
  var frame = document.getElementById("prev-frame");
  var embedded = !frame;
  if (embedded && window.parent !== window) return;
  var select = document.getElementById("prev-select");
  var render = document.getElementById("prev-render");
  var editor = document.getElementById("prev-editor");
  var text = document.getElementById("prev-text");
  var sub = document.getElementById("prev-sub");
  if (!select || !render) return;
  var current = "";
  var editing = false;

  function contentOf(key) {
    if (stored[key] != null) return stored[key];
    return (DOCS[key] && DOCS[key].content) || "这一页还没有说明。";
  }
  function titleOf(key) {
    return (DOCS[key] && DOCS[key].title) || key;
  }
  function inline(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }
  function markdown(md) {
    var html = "";
    var list = false;
    function close() { if (list) { html += "</ul>"; list = false; } }
    String(md || "").split("\n").forEach(function (line) {
      if (line.indexOf("## ") === 0) { close(); html += "<h2>" + inline(line.slice(3)) + "</h2>"; }
      else if (line.indexOf("### ") === 0) { close(); html += "<h3>" + inline(line.slice(4)) + "</h3>"; }
      else if (line.indexOf("- ") === 0) { if (!list) { html += "<ul>"; list = true; } html += "<li>" + inline(line.slice(2)) + "</li>"; }
      else if (!line.trim()) close();
      else { close(); html += "<p>" + inline(line) + "</p>"; }
    });
    close();
    return html;
  }
  function show(key) {
    if (!DOCS[key]) {
      DOCS[key] = { title: key, hash: "#/studio", content: "这一页还没有默认说明。可以点编辑补上，保存后只留在这台浏览器。" };
      if ([].some.call(select.options, function (o) { return o.value === key; }) === false) {
        var extra = document.createElement("option");
        extra.value = key;
        extra.textContent = key;
        select.appendChild(extra);
      }
    }
    current = key;
    select.value = key;
    if (sub) sub.textContent = titleOf(key);
    render.innerHTML = markdown(contentOf(key));
    render.hidden = false;
    if (editor) editor.hidden = true;
    editing = false;
  }
  keys.forEach(function (key) {
    var opt = document.createElement("option");
    opt.value = key;
    opt.textContent = DOCS[key].title;
    select.appendChild(opt);
  });
  select.addEventListener("change", function () { show(select.value); });
  function bind(id, fn) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("click", fn);
  }
  bind("mode-ui", function () {
    if (embedded) document.body.classList.add("ui-only");
    else document.getElementById("prev-body").classList.add("ui");
    document.getElementById("mode-ui").classList.add("on");
    document.getElementById("mode-both").classList.remove("on");
  });
  bind("mode-both", function () {
    if (embedded) document.body.classList.remove("ui-only");
    else document.getElementById("prev-body").classList.remove("ui");
    document.getElementById("mode-both").classList.add("on");
    document.getElementById("mode-ui").classList.remove("on");
  });
  bind("prev-reload", function () {
    if (frame && frame.contentWindow) frame.contentWindow.location.reload();
    else location.reload();
  });
  bind("prev-open", function () {
    window.open("mobile.html" + (location.hash || "#/studio"), "_blank");
  });
  bind("prev-jump", function () {
    var hash = (DOCS[current] && DOCS[current].hash) || "#/studio";
    if (frame) frame.src = entry.split("#")[0] + hash;
    else location.hash = hash;
  });
  bind("prev-edit", function () {
    text.value = contentOf(current);
    render.hidden = true;
    editor.hidden = false;
    editing = true;
  });
  bind("prev-cancel", function () { show(current); });
  bind("prev-save", function () {
    stored[current] = text.value;
    localStorage.setItem(KEY, JSON.stringify(stored));
    show(current);
  });
  bind("prev-reset", function () {
    if (stored[current] == null) return;
    if (!window.confirm("恢复这一页的默认说明？你改过的文字会丢掉。")) return;
    delete stored[current];
    localStorage.setItem(KEY, JSON.stringify(stored));
    show(current);
  });
  window.showDoctorDoc = function (view) {
    if (!view) return;
    show(view);
  };
  window.addEventListener("message", function (e) {
    var d = e.data;
    if (!d || d.source !== SOURCE || d.type !== "view-change" || !d.view) return;
    show(d.view);
  });
  if (embedded) {
    document.body.classList.add("with-spec");
    show(window.__doctorDocView && DOCS[window.__doctorDocView] ? window.__doctorDocView : "studio");
  } else {
    current = CFG.defaultView && DOCS[CFG.defaultView] ? CFG.defaultView : (keys[0] || "");
    frame.src = entry.split("#")[0] + ((DOCS[current] && DOCS[current].hash) || "#/studio");
    show(current);
  }
})();
