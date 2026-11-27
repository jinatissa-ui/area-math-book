var n = 0;
var m = 1;
var s = 0;

(function () {
  "use strict";

  var LESSONS = [
    "තලරූප හඳුනා ගන්න.",
    "ඝනවස්තු හඳුනා ගන්න.",
    "ඍජුකෝණාස්‍රයක පරිමිතිය 1.",
    "ඍජුකෝණාස්‍රයක වර්ගඵලය 1.",
    "ඍජුකෝණාස්‍රයක පරිමිතිය 2.",
    "ඍජුකෝණාස්‍රයක වර්ගඵලය 2.",
    "සමාන්තරාස්‍රයක වර්ගඵලය.",
    "ත්‍රපීසියමක වර්ගඵලය.",
    "ත්‍රිකෝණයක වර්ගඵලය.",
    "වෘත්තයක පරිධිය 1.",
    "වෘත්තයක වර්ගඵලය 1.",
    "වෘත්තයක පරිධිය 2.",
    "වෘත්තයක වර්ගඵලය 2.",
    "වෘත්ත ඛණ්ඩයක වර්ගඵලය.",
    "ඝනකාභයක පෘෂ්ඨ වර්ගඵලය.",
    "ඝනකාභයක පරිමාව.",
    "ප්‍රිස්මයක පරිමාව.",
    "සිලින්ඩරයක පෘෂ්ඨ වර්ගඵලය 1.",
    "සිලින්ඩරයක පෘෂ්ඨ වර්ගඵලය 2.",
    "සිලින්ඩරයක පරිමාව 1.",
    "සිලින්ඩරයක පරිමාව 2.",
    "කේතුවක පෘෂ්ඨ වර්ගඵලය 1.",
    "කේතුවක පෘෂ්ඨ වර්ගඵලය 2.",
    "කේතුවක පරිමාව.",
    "ගෝලයක පෘෂ්ඨ වර්ගඵලය.",
    "ගෝලයක පරිමාව."
  ];

  var TOTAL_PAGES = 30;
  var current = 1;
  var flipping = false;
  var pageEls = {};
  var audioContext = null;
  var fallbackAudio = null;
  var interacted = false;
  var soundEnabled = readSoundSetting();
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var PALETTES = [
    ["#168c82", "#dff4ee", "#0d6b64", "#f3fbf8"],
    ["#e07a45", "#fff0df", "#b8582c", "#fffaf2"],
    ["#3978b8", "#e6f1ff", "#285a8c", "#f7fbff"],
    ["#9a5fb0", "#f3e8fb", "#72427f", "#fcf8ff"],
    ["#d35f73", "#ffe8ee", "#a33e52", "#fff7f9"],
    ["#5b8f51", "#eaf5e4", "#3e6c36", "#f8fcf5"],
    ["#b6842d", "#fff3cf", "#86601d", "#fffdf4"],
    ["#287f9b", "#e1f4f8", "#1b6075", "#f4fbfd"]
  ];

  function readSoundSetting() {
    try {
      return window.localStorage.getItem("area-book-sound") !== "off";
    } catch (error) {
      return true;
    }
  }

  function saveSoundSetting() {
    try {
      window.localStorage.setItem("area-book-sound", soundEnabled ? "on" : "off");
    } catch (error) {
      // The book still works when local storage is unavailable.
    }
  }

  function unlockAudio() {
    interacted = true;
    if (!soundEnabled) return null;

    var AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;

    try {
      if (!audioContext) audioContext = new AudioCtor();
      if (audioContext.state === "suspended") {
        audioContext.resume().catch(function () {});
      }
      return audioContext;
    } catch (error) {
      return null;
    }
  }

  function tone(frequency, delay, duration, volume, waveType) {
    var context = unlockAudio();
    if (!context) return;

    var start = context.currentTime + delay;
    var oscillator = context.createOscillator();
    var gain = context.createGain();

    oscillator.type = waveType || "sine";
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.025);
  }

  function playFallback() {
    try {
      if (!fallbackAudio) {
        fallbackAudio = new Audio("images/flip.wav");
        fallbackAudio.volume = 0.22;
      }
      fallbackAudio.currentTime = 0;
      fallbackAudio.play().catch(function () {});
    } catch (error) {
      // Sound is an enhancement; lesson controls remain usable without it.
    }
  }

  function playClick() {
    if (!soundEnabled) return;
    var context = unlockAudio();
    if (!context) {
      playFallback();
      return;
    }
    tone(620, 0, 0.075, 0.04, "sine");
    tone(930, 0.032, 0.065, 0.022, "sine");
  }

  function playReveal() {
    if (!soundEnabled || !interacted) return;
    var context = unlockAudio();
    if (!context) return;
    tone(523.25, 0, 0.17, 0.038, "sine");
    tone(659.25, 0.075, 0.19, 0.033, "sine");
    tone(783.99, 0.15, 0.24, 0.028, "sine");
  }

  function playFlip() {
    if (!soundEnabled) return;
    var context = unlockAudio();
    if (!context) {
      playFallback();
      return;
    }

    var now = context.currentTime;
    var length = Math.floor(context.sampleRate * 0.31);
    var buffer = context.createBuffer(1, length, context.sampleRate);
    var samples = buffer.getChannelData(0);

    for (var i = 0; i < length; i += 1) {
      samples[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }

    var source = context.createBufferSource();
    var filter = context.createBiquadFilter();
    var gain = context.createGain();

    source.buffer = buffer;
    filter.type = "bandpass";
    filter.Q.value = 0.75;
    filter.frequency.setValueAtTime(1150, now);
    filter.frequency.exponentialRampToValueAtTime(260, now + 0.29);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.065, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    source.start(now);
    source.stop(now + 0.32);
    tone(190, 0.24, 0.12, 0.028, "sine");
  }

  function updateSoundUI() {
    var button = document.getElementById("soundBtn");
    var label = document.getElementById("soundLabel");
    if (!button || !label) return;

    button.classList.toggle("is-muted", !soundEnabled);
    button.setAttribute("aria-pressed", String(soundEnabled));
    button.title = soundEnabled ? "හඬ නැති කරන්න" : "හඬ ක්‍රියා කරන්න";
    label.textContent = soundEnabled ? "හඬ ක්‍රියාව" : "හඬ නැතිව";
  }

  function fsound2() {
    soundEnabled = !soundEnabled;
    s = soundEnabled ? 0 : 1;
    saveSoundSetting();
    updateSoundUI();
    if (soundEnabled) {
      unlockAudio();
      window.setTimeout(playReveal, 40);
    } else if (fallbackAudio) {
      fallbackAudio.pause();
    }
  }

  function buildPages() {
    var host = document.getElementById("pagesHost");
    if (!host) return;

    for (var pageNumber = 1; pageNumber <= TOTAL_PAGES; pageNumber += 1) {
      var page = document.createElement("div");
      page.className = "sty1";
      page.id = "page" + pageNumber;
      page.style.display = "none";
      page.setAttribute("aria-label", "පිටුව " + pageNumber);

      if (pageNumber === 1) {
        page.classList.add("cover-page");
        page.innerHTML = '<img src="images/front.jpg" alt="වර්ණඵලය, පරිමාව — උපාලි ජිනතිස්ස">';
      } else if (pageNumber === 2) {
        page.classList.add("toc-page");
        page.innerHTML = '<h2>පටුන</h2><div class="toc-grid"><ol id="list1"></ol><ol id="list2"></ol></div>';
      }

      pageEls[pageNumber] = page;
      host.appendChild(page);
    }

    pageEls[1].style.display = "block";
  }

  function buildToc() {
    var firstList = document.getElementById("list1");
    var secondList = document.getElementById("list2");
    if (!firstList || !secondList) return;

    LESSONS.forEach(function (title, index) {
      var item = document.createElement("li");
      var button = document.createElement("button");
      var number = document.createElement("span");
      var text = document.createElement("span");

      button.type = "button";
      button.className = "toc-button";
      button.dataset.page = String(index + 4);
      button.tabIndex = index + 4;
      number.className = "toc-number";
      number.textContent = String(index + 1);
      text.textContent = title;
      button.appendChild(number);
      button.appendChild(text);
      button.addEventListener("click", function () {
        contclick(button);
      });
      item.appendChild(button);
      (index < 13 ? firstList : secondList).appendChild(item);
    });
  }

  function loadPage(pageNumber) {
    if (pageNumber < 3) return;
    var page = pageEls[pageNumber];
    if (!page) return;

    var frame = page.querySelector("iframe.lesson-frame");
    if (frame) return;

    page.textContent = "";
    frame = document.createElement("iframe");
    frame.className = "lesson-frame";
    frame.title = "පිටුව " + pageNumber;
    frame.src = "pages/page" + (pageNumber - 2) + ".html";
    frame.setAttribute("loading", "eager");
    frame.addEventListener("load", function () {
      enhanceFrame(frame, pageNumber);
    });
    page.appendChild(frame);
  }

  function clearPageAnimation(page) {
    if (!page) return;
    page.classList.remove("page-turn-forward", "page-turn-back", "page-arrive");
    page.style.zIndex = "";
  }

  function goToPage(target, direct) {
    if (flipping || target < 1 || target > TOTAL_PAGES || target === current) return;
    if (!pageEls[target]) return;

    loadPage(target);
    flipping = true;
    m += 1;

    var outgoing = pageEls[current];
    var incoming = pageEls[target];
    var isDirect = direct || Math.abs(target - current) > 1;
    var forward = target > current;

    updateUI();

    if (isDirect) {
      Object.keys(pageEls).forEach(function (key) {
        var page = pageEls[key];
        page.style.display = "none";
        clearPageAnimation(page);
      });

      incoming.style.display = "block";
      incoming.classList.add("page-arrive");
      current = target;
      n = current - 1;
      updateUI();

      window.setTimeout(function () {
        incoming.classList.remove("page-arrive");
        flipping = false;
        updateUI();
      }, reduceMotion ? 0 : 310);
      return;
    }

    outgoing.style.display = "block";
    incoming.style.display = "block";
    outgoing.style.zIndex = "20";
    incoming.style.zIndex = "10";

    var animatedPage = forward ? outgoing : incoming;
    animatedPage.classList.add(forward ? "page-turn-forward" : "page-turn-back");

    window.setTimeout(function () {
      animatedPage.classList.remove("page-turn-forward", "page-turn-back");
      outgoing.style.display = "none";
      outgoing.style.zIndex = "";
      incoming.style.zIndex = "";
      current = target;
      n = current - 1;
      flipping = false;
      updateUI();
    }, reduceMotion ? 0 : 650);
  }

  function nxt() {
    if (current >= TOTAL_PAGES) return;
    playFlip();
    goToPage(current + 1, false);
  }

  function bac() {
    if (current <= 1) return;
    playFlip();
    goToPage(current - 1, false);
  }

  function first() {
    if (current <= 1) return;
    playFlip();
    goToPage(1, true);
  }

  function contclick(element) {
    var target = Number(element && element.dataset ? element.dataset.page : 0);
    if (!target || target === current) return;
    playFlip();
    goToPage(target, true);
  }

  function contmove(element) {
    if (element) element.classList.add("is-hovered");
  }

  function contout(element) {
    if (element) element.classList.remove("is-hovered");
  }

  function rset() {
    window.location.reload();
  }

  function lod() {
    buildToc();
  }

  function updateUI() {
    var pageNumber = document.getElementById("pageNumber");
    var progress = document.getElementById("progressFill");
    var backButton = document.getElementById("backBtn");
    var nextButton = document.getElementById("nextBtn");
    var firstButton = document.getElementById("firstBtn");
    var zoomButton = document.getElementById("zoomBtn");

    if (pageNumber) pageNumber.textContent = String(current);
    if (progress) progress.style.width = (current / TOTAL_PAGES) * 100 + "%";
    if (backButton) backButton.disabled = current <= 1 || flipping;
    if (nextButton) nextButton.disabled = current >= TOTAL_PAGES || flipping;
    if (firstButton) firstButton.disabled = current <= 1 || flipping;
    if (zoomButton) zoomButton.hidden = current < 3;
  }

  function fitBook() {
    var viewport = document.getElementById("bookViewport");
    var sizer = document.getElementById("bookSizer");
    var design = document.getElementById("bookDesign");
    var header = document.querySelector(".app-header");
    var dock = document.querySelector(".control-dock");
    if (!viewport || !sizer || !design) return;

    var viewportWidth = viewport.clientWidth || document.documentElement.clientWidth || window.innerWidth;
    var chromeHeight = (header ? header.getBoundingClientRect().height : 0) + (dock ? dock.getBoundingClientRect().height : 0) + 96;
    var availableWidth = Math.max(250, viewportWidth - 12);
    var availableHeight = Math.max(120, window.innerHeight - chromeHeight);
    var scale = Math.min(1.05, availableWidth / 940, availableHeight / 650);
    scale = Math.max(0.16, scale);

    design.style.transform = "scale(" + scale + ")";
    sizer.style.width = 940 * scale + "px";
    sizer.style.height = 650 * scale + "px";
  }

  function fitZoom() {
    var dialog = document.getElementById("zoomDialog");
    var viewport = document.getElementById("zoomViewport");
    var sizer = document.getElementById("zoomSizer");
    var canvas = document.getElementById("zoomCanvas");
    if (!dialog || !viewport || !sizer || !canvas) return;
    if (!dialog.open && !dialog.hasAttribute("open")) return;

    var availableWidth = Math.max(260, viewport.clientWidth - 44);
    var availableHeight = Math.max(200, viewport.clientHeight - 44);
    var scale = Math.min(1.2, Math.max(1, availableWidth / 900, availableHeight / 600));

    canvas.style.transform = "scale(" + scale + ")";
    sizer.style.width = 900 * scale + "px";
    sizer.style.height = 600 * scale + "px";
  }

  function openZoom() {
    if (current < 3) return;
    var dialog = document.getElementById("zoomDialog");
    var frame = document.getElementById("zoomFrame");
    var title = document.getElementById("zoomTitle");
    if (!dialog || !frame) return;

    playClick();
    if (title) title.textContent = "පිටුව " + current + " — විශාල දර්ශන";
    frame.src = "pages/page" + (current - 2) + ".html";

    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }

    window.requestAnimationFrame(fitZoom);
    window.setTimeout(fitZoom, 30);
  }

  function closeZoom() {
    var dialog = document.getElementById("zoomDialog");
    var frame = document.getElementById("zoomFrame");
    if (!dialog) return;

    if (typeof dialog.close === "function" && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
    if (frame) frame.src = "about:blank";
    fitBook();
  }

  function enhanceFrame(frame, pageNumber) {
    var doc;
    try {
      doc = frame.contentDocument;
    } catch (error) {
      return;
    }

    if (!doc || !doc.body || doc.__areaBookEnhanced) return;
    if (doc.location && doc.location.href === "about:blank") return;

    doc.__areaBookEnhanced = true;
    var palette = PALETTES[Math.max(0, (pageNumber || 3) - 3) % PALETTES.length];
    doc.documentElement.style.setProperty("--lesson-accent", palette[0]);
    doc.documentElement.style.setProperty("--lesson-accent-soft", palette[1]);
    doc.documentElement.style.setProperty("--lesson-accent-dark", palette[2]);
    doc.documentElement.style.setProperty("--lesson-page-bg", palette[3]);

    var style = doc.createElement("style");
    style.setAttribute("data-area-book-style", "true");
    style.textContent = [
      "body{font-family:'Nirmala UI','Iskoola Pota',Arial,sans-serif;background-color:var(--lesson-page-bg,#fffdf8);}",
      "button,input[type='button'],input[type='submit'],input[type='reset']{font-family:'Nirmala UI','Iskoola Pota',Arial,sans-serif!important;font-size:16px!important;font-weight:700!important;color:#17324d!important;background:linear-gradient(180deg,#ffffff,var(--lesson-accent-soft,#dff4ee))!important;border:2px solid var(--lesson-accent,#168c82)!important;border-radius:10px!important;box-shadow:0 3px 0 var(--lesson-accent-dark,#0d6b64)!important;min-height:34px;padding:5px 9px!important;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;}",
      "input[type='text'],input[type='number'],select,textarea{font-family:'Nirmala UI','Iskoola Pota',Arial,sans-serif!important;font-size:18px!important;color:#17324d!important;background:#ffffff!important;border:2px solid var(--lesson-accent,#168c82)!important;border-radius:8px!important;padding:3px 6px!important;}",
      "a{color:var(--lesson-accent-dark,#0d6b64);}",
      "svg{font-family:'Nirmala UI','Iskoola Pota',Arial,sans-serif;}",
      "::selection{color:#17324d;background:var(--lesson-accent-soft,#dff4ee);}",
      "button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,a:focus-visible{outline:3px solid #f0b429!important;outline-offset:2px;}",
      "button:active,input[type='button']:active,input[type='submit']:active,input[type='reset']:active{transform:translateY(2px);box-shadow:0 1px 0 var(--lesson-accent-dark,#0d6b64)!important;}",
      "@media(hover:hover){button:hover,input[type='button']:hover,input[type='submit']:hover,input[type='reset']:hover{background:linear-gradient(180deg,#ffffff,var(--lesson-accent-soft,#dff4ee))!important;filter:brightness(1.025);}}"
    ].join("");

    if (doc.getElementById("box")) {
      style.textContent += [
        "#box [stroke='red']{stroke:#e76f51;}",
        "#box [fill='blue'],#box [stroke='blue']{fill:#16697a;stroke:#16697a;}"
      ].join("");
    }

    (doc.head || doc.documentElement).appendChild(style);

    var lastClickAt = 0;

    doc.addEventListener("click", function () {
      lastClickAt = Date.now();
      if (window.parent && window.parent.AreaBook) window.parent.AreaBook.playClick();
    }, true);

    doc.addEventListener("pointerdown", function () {
      if (window.parent && window.parent.AreaBook) window.parent.AreaBook.unlockAudio();
    }, true);

    var visualSelector = "rect,circle,ellipse,line,polyline,polygon,path,image,img,canvas";
    var geometryAttributes = ["d", "points", "x1", "y1", "x2", "y2", "cx", "cy", "r", "x", "y", "width", "height"];
    var revealTimer = null;

    var observer = new MutationObserver(function (records) {
      var visualChange = false;
      var geometryChange = false;

      records.forEach(function (record) {
        if (record.type === "childList") {
          Array.prototype.forEach.call(record.addedNodes, function (node) {
            if (node.nodeType !== 1) return;
            var matches = typeof node.matches === "function" && node.matches(visualSelector);
            var contains = typeof node.querySelector === "function" && node.querySelector(visualSelector);
            if (matches || contains) visualChange = true;
          });
        } else if (record.type === "attributes") {
          if (record.attributeName === "src" && record.target.tagName === "IMG") visualChange = true;
          if (geometryAttributes.indexOf(record.attributeName) !== -1) geometryChange = true;
        }
      });

      if (geometryChange && Date.now() - lastClickAt > 1400) geometryChange = false;
      if (!visualChange && !geometryChange) return;
      window.clearTimeout(revealTimer);
      revealTimer = window.setTimeout(function () {
        if (window.parent && window.parent.AreaBook) window.parent.AreaBook.playReveal();
      }, geometryChange ? 220 : 90);
    });

    observer.observe(doc.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src", "d", "points", "x1", "y1", "x2", "y2", "cx", "cy", "r", "x", "y", "width", "height"]
    });
    doc.__areaBookObserver = observer;
  }

  function bindUI() {
    var nextButton = document.getElementById("nextBtn");
    var backButton = document.getElementById("backBtn");
    var firstButton = document.getElementById("firstBtn");
    var resetButton = document.getElementById("resetBtn");
    var soundButton = document.getElementById("soundBtn");
    var zoomButton = document.getElementById("zoomBtn");
    var closeZoomButton = document.getElementById("closeZoom");
    var zoomDialog = document.getElementById("zoomDialog");
    var zoomFrame = document.getElementById("zoomFrame");

    if (nextButton) nextButton.addEventListener("click", nxt);
    if (backButton) backButton.addEventListener("click", bac);
    if (firstButton) firstButton.addEventListener("click", first);
    if (resetButton) resetButton.addEventListener("click", rset);
    if (soundButton) soundButton.addEventListener("click", fsound2);
    if (zoomButton) zoomButton.addEventListener("click", openZoom);
    if (closeZoomButton) closeZoomButton.addEventListener("click", closeZoom);

    if (zoomDialog) {
      zoomDialog.addEventListener("click", function (event) {
        if (event.target === zoomDialog) closeZoom();
      });
      zoomDialog.addEventListener("close", function () {
        if (zoomFrame) zoomFrame.src = "about:blank";
        fitBook();
      });
    }

    if (zoomFrame) {
      zoomFrame.addEventListener("load", function () {
        enhanceFrame(zoomFrame, current);
      });
    }

    document.addEventListener("pointerdown", unlockAudio, true);
    document.addEventListener("click", function (event) {
      var target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("[data-nav], #soundBtn, #zoomBtn, #closeZoom")) return;
      if (target.closest("button, a, input, [onclick]")) playClick();
    }, true);

    document.addEventListener("keydown", function (event) {
      var zoomDialog = document.getElementById("zoomDialog");
      if (zoomDialog && (zoomDialog.open || zoomDialog.hasAttribute("open"))) return;
      if (event.target && event.target.matches && event.target.matches("input, textarea, select")) return;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        nxt();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        bac();
      } else if (event.key === "Home") {
        event.preventDefault();
        first();
      }
    });

    window.addEventListener("resize", function () {
      fitBook();
      fitZoom();
    });
    window.addEventListener("orientationchange", fitBook);

    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", function () {
        fitBook();
        fitZoom();
      });
    }

    if (typeof ResizeObserver === "function") {
      var resizeObserver = new ResizeObserver(function () {
        fitBook();
        fitZoom();
      });
      var viewport = document.getElementById("bookViewport");
      if (viewport) resizeObserver.observe(viewport);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitBook).catch(function () {});
    }
  }

  function init() {
    buildPages();
    buildToc();
    bindUI();
    updateSoundUI();
    updateUI();
    fitBook();
  }

  window.AreaBook = {
    playClick: playClick,
    playReveal: playReveal,
    playFlip: playFlip,
    unlockAudio: unlockAudio,
    get soundEnabled() {
      return soundEnabled;
    }
  };

  window.nxt = nxt;
  window.bac = bac;
  window.first = first;
  window.contclick = contclick;
  window.contmove = contmove;
  window.contout = contout;
  window.rset = rset;
  window.lod = lod;
  window.fsound2 = fsound2;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
