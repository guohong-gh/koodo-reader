/* Koodo Reader 启动动画（莱茵终端）— 独立覆盖层，主窗口进入书库前播放一次 */
(function () {
  "use strict";
  if (window.__koodoSplashLoaded) return;
  window.__koodoSplashLoaded = true;

  var docEl = document.documentElement;

  function clearBootClass() {
    docEl.classList.remove("ks-booting");
  }

  // 仅在主窗口入口显示（书库/登录）；阅读器等其他窗口直接跳过
  var hash = "";
  try {
    hash = window.location.hash || "";
  } catch (e) {}
  var isMainEntry =
    hash === "" ||
    hash === "#" ||
    hash === "#/" ||
    hash.indexOf("#/manager") === 0;
  if (!isMainEntry || !document.body) {
    clearBootClass();
    return;
  }

  var STEPS = [
    {
      n: 1,
      status: "正在等待访问确认",
      bar: "12%",
      label: "访问授权",
    },
    { n: 2, status: "核对身份资料", bar: "34%", label: "身份确认" },
    { n: 3, status: "建立本地会话通道", bar: "56%", label: "建立通道" },
    { n: 4, status: "正在读取本地书库", bar: "80%", label: "读取书库" },
    { n: 5, status: "核验完成 · 权限已授予", bar: "100%", label: "核验通过" },
    { n: 6, status: "欢迎回来", bar: "100%", label: "欢迎回来" },
  ];
  var DUR = { 1: 950, 2: 1000, 3: 1000, 4: 1100, 5: 1300, 6: 1300 };
  var KMARK_SVG =
    '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<rect x="2" y="2" width="60" height="60" rx="14" fill="none" stroke="currentColor" stroke-width="1.4"></rect>' +
    '<path d="M23 16v32M23 33l17-17M23 31l19 17" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"></path>' +
    '<circle cx="42" cy="16" r="3.6" fill="currentColor"></circle>' +
    "</svg>";

  var overlay = document.createElement("div");
  overlay.id = "koodo-splash";
  overlay.innerHTML =
    '<div class="ks-stage" id="ksStage" role="img" aria-label="Koodo Reader 启动动画">' +
    '<div class="ks-paper" aria-hidden="true">' +
    '<span class="ks-panel ks-pa"></span><span class="ks-panel ks-pb"></span><span class="ks-panel ks-pc"></span>' +
    '<span class="ks-grid"></span>' +
    '<span class="ks-rule ks-r1"></span><span class="ks-rule ks-r2"></span>' +
    '<span class="ks-sheen"></span>' +
    '<span class="ks-particles"><i></i><i></i><i></i><i></i><i></i><i></i></span>' +
    '<span class="ks-grain"></span>' +
    '<span class="ks-corner ks-c1"></span><span class="ks-corner ks-c2"></span><span class="ks-corner ks-c3"></span><span class="ks-corner ks-c4"></span>' +
    "</div>" +
    '<div class="ks-topbar">' +
    '<div class="ks-id"><div class="ks-title">KOODO</div><div class="ks-sub">READER OS</div><div class="ks-meta">LOCAL LIBRARY TERMINAL · 本地书库终端</div></div>' +
    '<div class="ks-topright"><div>FILE 0253 — LOCAL</div><div>OFFLINE MODE / 离线模式</div><button class="ks-skip" id="ksSkip" type="button">SKIP · ESC</button></div>' +
    "</div>" +
    '<div class="ks-reticle" aria-hidden="true"><svg viewBox="0 0 360 360">' +
    '<g class="ks-ret-rot">' +
    '<circle cx="180" cy="180" r="146" fill="none" stroke="currentColor" stroke-width="0.8" stroke-dasharray="250 480" stroke-linecap="round"></circle>' +
    '<circle class="ks-ret-blue" cx="180" cy="180" r="146" fill="none" stroke="#2684d2" stroke-width="1.8" stroke-dasharray="46 420" stroke-linecap="round"></circle>' +
    '<circle cx="180" cy="180" r="138" fill="none" stroke="currentColor" stroke-width="0.5" stroke-dasharray="2 7"></circle>' +
    '<path d="M180 18v18M180 324v18M18 180h18M324 180h18" stroke="currentColor" stroke-width="0.8"></path>' +
    '<path d="M74 74l12 12M286 74l-12 12M74 286l12-12M286 286l-12-12" stroke="currentColor" stroke-width="0.7"></path>' +
    "</g>" +
    '<g class="ks-ret-rev"><circle cx="180" cy="180" r="122" fill="none" stroke="rgba(38,132,210,0.55)" stroke-width="0.9" stroke-dasharray="3 9"></circle></g>' +
    '<circle cx="180" cy="180" r="86" fill="none" stroke="currentColor" stroke-width="0.7" stroke-dasharray="340 200"></circle>' +
    '<path d="M180 88v-14M180 272v14M88 180H74M272 180h14" stroke="currentColor" stroke-width="0.6"></path>' +
    "</svg></div>" +
    '<div class="ks-bigring" aria-hidden="true"><svg viewBox="0 0 360 360">' +
    '<g class="ks-ring-orbit"><circle class="ks-ring-dash" cx="180" cy="180" r="166" fill="none" stroke="rgba(38,132,210,0.55)" stroke-width="1.2" stroke-dasharray="4 8"></circle></g>' +
    '<circle class="ks-ring-track" cx="180" cy="180" r="148" fill="none" stroke="rgba(20,20,20,0.08)" stroke-width="4"></circle>' +
    '<circle class="ks-ring-prog" cx="180" cy="180" r="148" fill="none" stroke="#151515" stroke-width="4.5" stroke-linecap="round" pathLength="100" stroke-dasharray="88 12" stroke-dashoffset="88" transform="rotate(128 180 180)"></circle>' +
    "</svg></div>" +
    '<div class="ks-steps">' +
    '<div class="ks-step ks-step1" data-step="1">' +
    '<div class="ks-index">01 / 05 · ACCESS CONTROL</div>' +
    '<h2 class="ks-cn">需要访问许可</h2>' +
    '<div class="ks-en" data-type="ACCESS PERMISSION REQUIRED"></div>' +
    '<div class="ks-prompt"><span class="ks-key">ENTER</span><span>按下回车键 确认</span><span class="ks-blink">▍</span></div>' +
    "</div>" +
    '<div class="ks-step ks-step2" data-step="2">' +
    '<div class="ks-index">02 / 05 · IDENTITY</div>' +
    '<h2 class="ks-cn">身份资料确认</h2>' +
    '<div class="ks-en" data-type="IDENTITY CONFIRMATION"></div>' +
    '<div class="ks-card">' +
    '<div class="ks-row"><span>身份 / ID</span><span>KOODO READER</span></div>' +
    '<div class="ks-row"><span>权限 / LEVEL</span><span>LOCAL ADMIN</span></div>' +
    '<div class="ks-row"><span>范围 / SCOPE</span><span>本地书库 · 离线</span></div>' +
    '<div class="ks-ok">✓ 身份确认通过</div>' +
    "</div></div>" +
    '<div class="ks-step ks-step3" data-step="3">' +
    '<div class="ks-index">03 / 05 · HANDSHAKE</div>' +
    '<h2 class="ks-cn">接收访问需求</h2>' +
    '<div class="ks-en" data-type="ACCESS REQUEST RECEIVED"></div>' +
    '<div class="ks-glyph">' + KMARK_SVG + "</div>" +
    '<div class="ks-logs">' +
    '<div class="ks-log l1"><span>&gt; 建立本地会话通道</span><b>SESSION ESTABLISHED</b></div>' +
    '<div class="ks-log l2"><span>&gt; 索引书架与阅读进度</span><b>INDEXING LIBRARY</b></div>' +
    "</div></div>" +
    '<div class="ks-step ks-step4" data-step="4">' +
    '<div class="ks-index">04 / 05 · READ PERMISSION</div>' +
    '<h2 class="ks-cn">开始读取权限</h2>' +
    '<div class="ks-en" data-type="ACCESSING LOCAL LIBRARY"></div>' +
    '<div class="ks-logs ks-logs4">' +
    '<div class="ks-log l1"><span>&gt; 读取书库目录</span><b>READING CATALOG</b></div>' +
    '<div class="ks-log l2"><span>&gt; 校验书籍副本</span><b>VERIFYING COPIES</b></div>' +
    '<div class="ks-log l3"><span>&gt; 载入阅读进度与笔记</span><b>LOADING PROGRESS</b></div>' +
    '<div class="ks-log l4"><span>&gt; 全部数据仅存本地</span><b>100% LOCAL</b></div>' +
    "</div></div>" +
    '<div class="ks-step ks-step5" data-step="5">' +
    '<div class="ks-index">05 / 05 · VERIFIED</div>' +
    '<h2 class="ks-cn">读取完毕 · 核验通过</h2>' +
    '<div class="ks-en" data-type="VERIFICATION PASSED"></div>' +
    '<div class="ks-badge">权限已授予 / ACCESS GRANTED</div>' +
    "</div>" +
    '<div class="ks-step ks-step6" data-step="6">' +
    '<div class="ks-welcome-top">WELCOME TO</div>' +
    '<div class="ks-welcome-bar">KOODO READER</div>' +
    '<div class="ks-kmark">' + KMARK_SVG + "</div>" +
    '<div class="ks-welcome-cn">欢迎回来，读者</div>' +
    '<div class="ks-welcome-en">READY TO TURN THE PAGE</div>' +
    "</div>" +
    "</div>" +
    '<div class="ks-glitch" aria-hidden="true"><span></span><span></span><span></span></div>' +
    '<div class="ks-botbar">' +
    '<div class="ks-rb-left"><span>身份 / IDENTITY</span><b>READER · LOCAL</b><i class="ks-pips" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></i></div>' +
    '<div class="ks-rb-center"><span id="ksStatus">正在连接本地书库</span><span class="ks-dots">...</span></div>' +
    '<div class="ks-rb-right"><span>LOCAL ACCESS / 本地访问</span><i class="ks-line"><b id="ksBar"></b></i></div>' +
    "</div>" +
    '<div class="ks-black">' +
    '<span class="ks-scan" aria-hidden="true"></span>' +
    '<div class="ks-black-meta">KOODO READER OS · BOOT SEQUENCE</div>' +
    '<div class="ks-black-core">' +
    '<div class="ks-black-kmark">' + KMARK_SVG + "</div>" +
    '<div class="ks-black-title">Koodo Reader</div>' +
    '<div class="ks-black-sub">LIBRARY TERMINAL · 本地书库</div>' +
    "</div>" +
    '<div class="ks-black-foot">LOADING KERNEL · v2.5.5</div>' +
    "</div>" +
    '<div class="ks-flash" aria-hidden="true"></div>' +
    '<span class="ks-wipe" aria-hidden="true"></span>' +
    "</div>";
  document.body.insertBefore(overlay, document.body.firstChild);

  var stage = overlay.querySelector("#ksStage");
  var skipBtn = overlay.querySelector("#ksSkip");
  var statusEl = overlay.querySelector("#ksStatus");
  var barEl = overlay.querySelector("#ksBar");
  var stepEls = Array.prototype.slice.call(
    overlay.querySelectorAll(".ks-step")
  );

  var state = { step: 0, running: false, ending: false };
  var stepTimer = null;
  var typeTimer = null;
  var startTimer = null;
  var finishTimer = null;

  function fit() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    var scale = Math.min(w / 860, h / 540);
    if (!isFinite(scale) || scale <= 0) scale = 1;
    // 让舞台铺满整个窗口：布局尺寸按比例缩小，再用 transform 放大回整屏
    stage.style.width = w / scale + "px";
    stage.style.height = h / scale + "px";
    overlay.style.setProperty("--ks-scale", String(scale));
  }
  fit();
  window.addEventListener("resize", fit);

  function clearType() {
    if (typeTimer) {
      clearInterval(typeTimer);
      typeTimer = null;
    }
  }

  function clearRunTimers() {
    if (stepTimer) {
      clearTimeout(stepTimer);
      stepTimer = null;
    }
    if (startTimer) {
      clearTimeout(startTimer);
      startTimer = null;
    }
    clearType();
  }

  function typeEnglish(el) {
    clearType();
    if (!el) return;
    var full = el.getAttribute("data-type") || "";
    el.textContent = "";
    if (!full) return;
    var i = 0;
    typeTimer = setInterval(function () {
      i += 1;
      el.textContent = full.slice(0, i);
      if (i >= full.length) {
        clearType();
      }
    }, 30);
  }

  function teardown() {
    clearRunTimers();
    if (finishTimer) {
      clearTimeout(finishTimer);
      finishTimer = null;
    }
    window.removeEventListener("resize", fit);
    window.removeEventListener("keydown", onKeydown);
    if (overlay && overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }
    clearBootClass();
  }

  function go(n) {
    if (!state.running || n < 1 || n > 6) return;
    if (stepTimer) {
      clearTimeout(stepTimer);
      stepTimer = null;
    }
    state.step = n;
    stage.setAttribute("data-step", String(n));
    if (n === 5) stage.classList.add("verify");
    if (n === 6) {
      stage.classList.remove("verify");
      stage.classList.add("welcome");
    }
    var current = null;
    stepEls.forEach(function (el) {
      var on = Number(el.getAttribute("data-step")) === n;
      el.classList.toggle("active", on);
      if (on) current = el;
    });
    typeEnglish(current ? current.querySelector(".ks-en") : null);
    var meta = STEPS[n - 1];
    if (meta) {
      if (statusEl) statusEl.textContent = meta.status;
      if (barEl) barEl.style.width = meta.bar;
    }
    stepTimer = setTimeout(
      function () {
        if (!state.running) return;
        if (n < 6) {
          go(n + 1);
        } else {
          finishOut();
        }
      },
      DUR[n]
    );
  }

  function finishOut(delay) {
    if (state.ending) return;
    state.ending = true;
    state.running = false;
    clearRunTimers();
    finishTimer = setTimeout(
      function () {
        stage.classList.add("ks-out");
        overlay.classList.add("ks-out");
        finishTimer = setTimeout(teardown, 620);
      },
      delay || 0
    );
  }

  function advance() {
    if (!state.running || state.ending) return;
    if (state.step < 1 || state.step >= 6) return;
    go(state.step + 1);
  }

  function skip() {
    if (state.ending) return;
    state.ending = true;
    state.running = false;
    clearRunTimers();
    overlay.classList.add("ks-skip");
    finishTimer = setTimeout(teardown, 300);
  }

  function onKeydown(e) {
    if (state.ending) return;
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
    if (e.key === "Enter") {
      e.preventDefault();
      advance();
    } else if (e.key === "Escape") {
      e.preventDefault();
      skip();
    }
  }

  overlay.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest(".ks-skip")) return;
    advance();
  });
  if (skipBtn) {
    skipBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      skip();
    });
  }
  window.addEventListener("keydown", onKeydown);

  startTimer = setTimeout(function () {
    if (state.ending) return;
    state.running = true;
    go(1);
  }, 1350);
})();