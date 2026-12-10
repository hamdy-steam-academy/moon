/* =========================================================
   القمر — المحرّك
   ========================================================= */

(function () {
  "use strict";

  var L = window.LESSON;
  var A = window.MoonArt;
  var KEY = "moon-lesson-v1";
  var state = { view: "home", ch: 0, done: {}, qi: 0, ans: [] };

  /* ---------- تخزين محلي (يفشل بهدوء لو ممنوع) ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && o.done) state.done = o.done;
      }
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ done: state.done })); } catch (e) {}
  }

  /* ---------- أدوات ---------- */
  function el(id) { return document.getElementById(id); }
  function esc(s) { return s; }

  function totalSteps() { return L.chapters.length + 1; }
  function doneCount() {
    var n = 0;
    for (var i = 0; i < L.chapters.length; i++) if (state.done[L.chapters[i].id]) n++;
    if (state.done["quiz"]) n++;
    return n;
  }
  function paintProgress() {
    var p = Math.round((doneCount() / totalSteps()) * 100);
    var bar = el("progBar"), txt = el("progTxt");
    if (bar) bar.style.width = p + "%";
    if (txt) txt.textContent = p + "%";
  }

  /* ---------- بلوكات الشرح ---------- */
  function blockHTML(b) {
    switch (b.t) {
      case "lead":
        return '<div class="card"><p class="lead">' + b.x + "</p></div>";
      case "p":
        return '<div class="card flat"><p>' + b.x + "</p></div>";
      case "pts":
        return '<div class="card flat"><ul class="pts">' +
          b.items.map(function (i) { return "<li>" + i + "</li>"; }).join("") +
          "</ul></div>";
      case "note":
        return '<div class="note' + (b.warn ? " warn" : "") + '">' +
          '<span class="lbl">' + b.label + "</span>" + b.x + "</div>";
      case "steps":
        return '<div class="card flat"><ol class="steps">' +
          b.items.map(function (i) { return "<li>" + i + "</li>"; }).join("") +
          "</ol></div>";
      case "figure":
        var svg = b.svg === "projector" ? A.projector() :
                  b.svg === "face" ? A.face() : A.orbit(0);
        return '<figure class="fig">' + svg +
          (b.caption ? "<figcaption>" + b.caption + "</figcaption>" : "") + "</figure>";
      case "phases":
        return '<div class="phases" id="phasesBox">' +
          '<div class="phase-stage"><div class="phase-moon" id="pMoon"></div></div>' +
          '<div class="phase-name" id="pName"></div>' +
          '<div class="phase-sub" id="pSub"></div>' +
          '<div class="phase-side" id="pSide"></div>' +
          '<div class="phase-ctl">' +
            '<button id="pPrev" aria-label="الطور السابق">›</button>' +
            '<div class="phase-slider"><input id="pRange" type="range" min="0" max="7" step="1" value="0" aria-label="اختر الطور"></div>' +
            '<button id="pNext" aria-label="الطور التالي">‹</button>' +
          "</div>" +
          '<div class="phase-day" id="pDay"></div>' +
          '<div class="orbit-wrap" id="pOrbit"></div>' +
          '<div class="orbit-cap">مكان القمر في نفس اللحظة بالنسبة للشمس والأرض</div>' +
          "</div>";
      case "order":
        return '<div class="card flat order" id="ordBox">' +
          '<h3><span class="dot"></span>رتّب بنفسك</h3>' +
          '<p class="olbl">دوس على الأطوار بالترتيب الصح، من المحاق لحد البدر.</p>' +
          '<div class="ochips" id="oChips"></div>' +
          '<div class="oseq" id="oSeq"></div>' +
          "</div>";
      case "table":
        return '<div class="card flat"><table class="cmp">' +
          "<thead><tr>" + b.head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead>" +
          "<tbody>" + b.rows.map(function (r) {
            return "<tr><th>" + r[0] + "</th>" + r.slice(1).map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>";
          }).join("") + "</tbody></table></div>";
      case "eclipse":
        return '<div class="ecl" id="eclBox">' +
          '<div class="ecl-tabs">' +
            '<button data-mode="lunar" class="on">خسوف القمر</button>' +
            '<button data-mode="solar">كسوف الشمس</button>' +
          "</div>" +
          '<div class="ecl-stage" id="eclStage"></div>' +
          '<div class="ecl-txt" id="eclTxt"></div>' +
          "</div>";
      default:
        return "";
    }
  }

  /* ---------- الشاشات ---------- */
  function screenHome() {
    var list = L.chapters.map(function (c, i) {
      return '<button class="hitem' + (state.done[c.id] ? " done" : "") + '" data-ch="' + i + '">' +
        '<span class="n">' + (i + 1) + "</span>" +
        '<span class="t">' + c.title + "<small>" + c.short + "</small></span>" +
        '<span class="go">‹</span></button>';
    }).join("");

    return '<section class="screen on" id="scrHome">' +
      '<div class="cover"><div class="hero"><div class="hero-in">' +
        '<span class="kicker">' + L.meta.kicker + "</span>" +
        "<h1>" + L.meta.title + "</h1>" +
        '<p class="sub">' + L.meta.sub + "</p>" +
        '<div class="moon-hero">' + A.moon(0.62, true, 132) + "</div>" +
        '<p class="credit">' + L.meta.credit + "</p>" +
      "</div></div></div>" +
      '<div class="hlist">' + list +
        '<button class="hitem' + (state.done["quiz"] ? " done" : "") + '" data-ch="quiz">' +
          '<span class="n">✓</span>' +
          '<span class="t">اختبر نفسك<small>عشرة أسئلة بتصحيح فوري</small></span>' +
          '<span class="go">‹</span></button>' +
      "</div>" +
      "</section>";
  }

  function screenChapter(i) {
    var c = L.chapters[i];
    var blocks = c.blocks.map(blockHTML).join("");
    return '<section class="screen on" id="scrCh">' +
      '<div class="chead"><div class="step">الدرس ' + (i + 1) + " من " + L.chapters.length + "</div>" +
      "<h2>" + c.title + "</h2></div>" + blocks + "</section>";
  }

  /* ---------- الأطوار ---------- */
  function paintPhase(i) {
    var p = L.phases[i];
    var k = (1 - Math.cos((p.elong * Math.PI) / 180)) / 2;
    var waxing = p.elong < 180;
    el("pMoon").innerHTML = A.moon(k, waxing, 150);
    el("pName").textContent = p.name;
    el("pSub").textContent = p.sub;
    el("pOrbit").innerHTML = A.orbit(p.elong);
    el("pDay").textContent = "الطور " + (i + 1) + " من 8";
    var side = p.elong === 0 ? "مش بنشوفه — الوش المضيء كله في الناحية التانية" :
               p.elong === 180 ? "كله مضيء — مفيش جزء مظلم" :
               p.elong < 180 ? "النور ناحية اليمين — القمر بيكبر" :
                               "النور ناحية الشمال — القمر بيصغر";
    el("pSide").textContent = side;
    var r = el("pRange");
    if (r) r.value = i;
  }

  function initPhases() {
    var i = 0;
    paintPhase(0);
    el("pRange").addEventListener("input", function () {
      i = parseInt(this.value, 10) || 0;
      paintPhase(i);
    });
    el("pNext").addEventListener("click", function () {
      i = (i + 1) % 8; paintPhase(i);
    });
    el("pPrev").addEventListener("click", function () {
      i = (i + 7) % 8; paintPhase(i);
    });
  }

  /* ---------- ترتيب الأطوار ---------- */
  function initOrder() {
    var names = L.phases.map(function (p) { return p.name; });
    var order = [3, 0, 6, 2, 7, 1, 5, 4]; // خلطة ثابتة
    var next = 0;
    var chips = el("oChips"), seq = el("oSeq");

    chips.innerHTML = order.map(function (idx) {
      return '<button class="ochip" data-idx="' + idx + '">' + names[idx] + "</button>";
    }).join("");

    chips.addEventListener("click", function (e) {
      var b = e.target.closest(".ochip");
      if (!b || b.classList.contains("done")) return;
      var idx = parseInt(b.getAttribute("data-idx"), 10);
      if (idx === next) {
        b.classList.add("done");
        next++;
        seq.innerHTML = L.phases.slice(0, next).map(function (p, n) {
          return '<span class="oseq-i">' + (n + 1) + ". " + p.name + "</span>";
        }).join("");
        if (next === 8) {
          seq.innerHTML += '<span class="oseq-ok">تمام! ده الترتيب الصح للشهر كله.</span>';
        }
      } else {
        b.classList.add("shake");
        setTimeout(function () { b.classList.remove("shake"); }, 420);
      }
    });
  }

  /* ---------- الخسوف والكسوف ---------- */
  function initEclipse() {
    var box = el("eclBox");
    var texts = {
      lunar: "<b>خسوف القمر:</b> الأرض بتعدّي بين الشمس والقمر، فظل الأرض بيقع على القمر. عشان يحصل كده لازم القمر يكون في الناحية المقابلة للشمس، يعني في وقت <b>البدر</b>.",
      solar: "<b>كسوف الشمس:</b> القمر بيعدّي بين الشمس والأرض، فظل القمر بيقع على جزء من سطح الأرض. وده مش ممكن يحصل غير في وقت <b>المحاق</b>، لما القمر يبقى بين الأرض والشمس."
    };
    function set(mode) {
      el("eclStage").innerHTML = A.eclipse(mode);
      el("eclTxt").innerHTML = texts[mode];
      box.querySelectorAll(".ecl-tabs button").forEach(function (b) {
        b.classList.toggle("on", b.getAttribute("data-mode") === mode);
      });
    }
    box.querySelectorAll(".ecl-tabs button").forEach(function (b) {
      b.addEventListener("click", function () { set(b.getAttribute("data-mode")); });
    });
    set("lunar");
  }

  /* ---------- الاختبار ---------- */
  function screenQuiz() {
    if (state.qi >= L.quiz.qs.length) return screenResult();
    var q = L.quiz.qs[state.qi];
    var letters = ["أ", "ب", "ج", "د"];
    var opts = q.opts.map(function (o, i) {
      return '<button class="opt" data-i="' + i + '"><span class="k">' + letters[i] + "</span><span>" + o + "</span></button>";
    }).join("");

    return '<section class="screen on" id="scrQuiz">' +
      '<div class="chead"><h2>' + L.quiz.title + "</h2>" +
        '<p class="chead-sub">' + L.quiz.intro + "</p></div>" +
        '<div class="qdots">' + L.quiz.qs.map(function (q2, n) {
          var cls = n === state.qi ? "cur" : (state.ans[n] === undefined ? "" : (state.ans[n] === q2.a ? "ok" : "no"));
          return '<span class="qdot ' + cls + '"></span>';
        }).join("") + "</div>" +
      '<div class="qwrap"><div class="qmeta">' +
        "<span>سؤال " + (state.qi + 1) + " من " + L.quiz.qs.length + "</span>" +
        '<span class="score" id="qScore">' + scoreOf() + " صح</span>" +
      "</div>" +
      '<div class="qcard"><p class="qtext">' + q.q + "</p>" +
      '<div class="opts" id="qOpts">' + opts + "</div>" +
      '<div class="fb" id="qFb"></div>' +
      '<div style="margin-top:14px"><button class="btn primary wide hidden" id="qNext">' +
        (state.qi === L.quiz.qs.length - 1 ? "شوف النتيجة" : "السؤال اللي بعده") +
      "</button></div></div></div></section>";
  }

  function scoreOf() {
    var n = 0;
    for (var i = 0; i < state.ans.length; i++) if (state.ans[i] === L.quiz.qs[i].a) n++;
    return n;
  }

  function initQuiz() {
    var q = L.quiz.qs[state.qi];
    var opts = el("qOpts");
    if (!opts) return;
    var answered = false;
    opts.addEventListener("click", function (e) {
      var b = e.target.closest(".opt");
      if (!b || answered) return;
      answered = true;
      var pick = parseInt(b.getAttribute("data-i"), 10);
      var right = pick === q.a;
      state.ans[state.qi] = pick;
      opts.querySelectorAll(".opt").forEach(function (o) {
        var i = parseInt(o.getAttribute("data-i"), 10);
        o.setAttribute("disabled", "disabled");
        if (i === q.a) o.classList.add("correct");
        if (i === pick && !right) o.classList.add("wrong");
      });
      var fb = el("qFb");
      fb.className = "fb show " + (right ? "ok" : "no");
      fb.innerHTML = '<span class="t">' + (right ? "صح ✓" : "مش صح") + "</span>" + q.why;
      el("qScore").textContent = scoreOf() + " صح";
      var nb = el("qNext");
      nb.classList.remove("hidden");
      nb.addEventListener("click", function () {
        state.qi++;
        if (state.qi >= L.quiz.qs.length) {
          state.view = "result";
          state.done["quiz"] = 1;
          save();
        }
        window.scrollTo(0, 0);
        render();
      });
    });
  }

  function screenResult() {
    var n = scoreOf(), t = L.quiz.qs.length;
    var pct = Math.round((n / t) * 100);
    var msg = pct >= 90 ? "ممتاز! إنت فهمت الدرس صح." :
      pct >= 70 ? "حلو جدًا. راجع الأطوار مرة كمان وهتبقى تمام." :
      pct >= 50 ? "نص الطريق. ارجع للدرس التالت (الأطوار) والخامس (الكسوف) وشوفهم تاني." :
      "متزعلش. ارجع للدرس من الأول، وخد وقتك في الأطوار والكسوف.";
    var dash = 2 * Math.PI * 52;
    var off = dash * (1 - pct / 100);

    return '<section class="screen on" id="scrRes"><div class="result">' +
      '<div class="ring"><svg viewBox="0 0 120 120">' +
        '<circle cx="60" cy="60" r="52" fill="none" stroke="#1B2745" stroke-width="10"/>' +
        '<circle cx="60" cy="60" r="52" fill="none" stroke="#FFCB4D" stroke-width="10" ' +
          'stroke-linecap="round" stroke-dasharray="' + dash.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
      "</svg><div class=\"val\">" + n + "/" + t + "</div></div>" +
      '<p class="ring-cap">إجابات صح من ' + t + "</p>" +
      '<p class="lead" style="text-align:center">' + msg + "</p>" +
      '<div class="card flat" style="text-align:right;margin-top:16px">' +
        '<h3><span class="dot"></span>خلاصة الدرس في ٤ سطور</h3>' +
        '<ul class="pts">' +
          "<li>القمر بيلف حول الأرض في 29.8 يوم، وحول نفسه في نفس المدة، فبنشوف منه نفس الوجه.</li>" +
          "<li>القمر بيعكس ضوء الشمس، والأطوار نتيجة إننا بنشوف جزء مختلف من نصفه المضيء.</li>" +
          "<li>الضوء بيمشي في خطوط مستقيمة، فبيتكوّن ظل ورا أي جسم معتم.</li>" +
          "<li>خسوف القمر: الأرض في النص (بدر). كسوف الشمس: القمر في النص (محاق).</li>" +
        "</ul></div>" +
      '<div style="margin-top:16px"><button class="btn ghost wide" id="againBtn">أعد الاختبار من الأول</button></div>' +
      "</div></section>";
  }

  /* ---------- الرسم والتنقّل ---------- */
  function render() {
    var app = el("app");
    if (state.view === "home") app.innerHTML = screenHome();
    else if (state.view === "ch") app.innerHTML = screenChapter(state.ch);
    else if (state.view === "quiz") app.innerHTML = screenQuiz();
    else if (state.view === "result") app.innerHTML = screenResult();

    paintProgress();
    paintNav();

    if (state.view === "home") {
      app.querySelectorAll("[data-ch]").forEach(function (b) {
        b.addEventListener("click", function () {
          var v = b.getAttribute("data-ch");
          if (v === "quiz") {
            state.view = "quiz"; state.qi = 0; state.ans = [];
          } else {
            state.view = "ch"; state.ch = parseInt(v, 10);
          }
          window.scrollTo(0, 0);
          render();
        });
      });
    }
    if (state.view === "ch") {
      var box = el("phasesBox"); if (box) initPhases();
      var ob = el("ordBox"); if (ob) initOrder();
      var eb = el("eclBox"); if (eb) initEclipse();
    }
    if (state.view === "quiz") initQuiz();
    if (state.view === "result") {
      el("againBtn").addEventListener("click", function () {
        state.qi = 0; state.ans = []; state.view = "quiz"; render();
      });
    }
  }

  function paintNav() {
    var nav = el("bnav"), inner = el("bnavIn");
    if (state.view === "home") { nav.classList.add("hidden"); return; }
    nav.classList.remove("hidden");

    if (state.view === "ch") {
      var i = state.ch, last = i === L.chapters.length - 1;
      inner.innerHTML =
        '<button class="btn ghost" id="backBtn" aria-label="رجوع">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>' +
        "</button>" +
        '<button class="btn primary" id="nextBtn">' + (last ? "يلا نختبر نفسنا" : "اللي بعده") + "</button>";
      el("backBtn").addEventListener("click", function () {
        if (i === 0) { state.view = "home"; }
        else { state.ch = i - 1; }
        window.scrollTo(0, 0); render();
      });
      el("nextBtn").addEventListener("click", function () {
        state.done[L.chapters[i].id] = 1; save();
        if (last) { state.view = "quiz"; state.qi = 0; state.ans = []; }
        else { state.ch = i + 1; }
        window.scrollTo(0, 0); render();
      });
    } else if (state.view === "quiz") {
      inner.innerHTML = '<button class="btn ghost" id="backBtn" aria-label="رجوع للدرس">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>' +
        '<button class="btn ghost" id="homeBtn">الرئيسية</button>';
      el("backBtn").addEventListener("click", function () {
        state.ch = L.chapters.length - 1; state.view = "ch"; window.scrollTo(0, 0); render();
      });
      el("homeBtn").addEventListener("click", function () {
        state.view = "home"; window.scrollTo(0, 0); render();
      });
    } else if (state.view === "result") {
      inner.innerHTML = '<button class="btn primary wide" id="homeBtn">خلصت، ارجع للرئيسية</button>';
      el("homeBtn").addEventListener("click", function () {
        state.done["quiz"] = 1; save();
        state.view = "home"; window.scrollTo(0, 0); render();
      });
    }
  }

  /* ---------- تشغيل ---------- */
  load();
  render();

  // زر إعادة ضبط التقدّم
  document.addEventListener("click", function (e) {
    if (e.target.closest("#resetBtn")) {
      state.done = {}; state.qi = 0; state.ans = [];
      save(); state.view = "home"; window.scrollTo(0, 0); render();
    }
  });
})();
