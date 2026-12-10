/* =========================================================
   القمر — الرسم والتفاعل
   ========================================================= */

(function () {
  "use strict";

  var uid = 0;
  function nid(p) { uid++; return p + uid; }

  /* ---------- رسم القمر بشكل طور معيّن ----------
     k = نسبة الجزء المضيء من 0 لـ 1
     litRight = النور ناحية اليمين؟ */
  function moonMarkup(k, litRight, size) {
    var R = 50, cx = 50, cy = 50;
    var a = R * (1 - 2 * k);
    var N = 72, d = [], i, y, t;
    d.push("M " + cx + " " + (cy - R));
    for (i = 0; i <= N; i++) {
      y = -R + (2 * R * i) / N;
      t = Math.sqrt(Math.max(0, 1 - (y / R) * (y / R)));
      d.push("L " + (cx + a * t).toFixed(2) + " " + (cy + y).toFixed(2));
    }
    for (i = N; i >= 0; i--) {
      y = -R + (2 * R * i) / N;
      t = Math.sqrt(Math.max(0, 1 - (y / R) * (y / R)));
      d.push("L " + (cx + R * t).toFixed(2) + " " + (cy + y).toFixed(2));
    }
    d.push("Z");

    var clip = nid("cm"), g = nid("cg");
    var craters = [
      [38, 34, 7], [60, 30, 5], [46, 62, 6], [66, 58, 4],
      [33, 52, 4], [56, 74, 3.5], [70, 44, 3], [41, 78, 3]
    ].map(function (c) {
      return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#C9A94E" opacity=".26"/>';
    }).join("");

    var body =
      '<circle cx="50" cy="50" r="50" fill="#151F3C"/>' +
      '<g clip-path="url(#' + clip + ')">' +
        '<path d="' + d.join(" ") + '" fill="url(#' + g + ')"/>' + craters +
      '</g>' +
      '<circle cx="50" cy="50" r="50" fill="none" stroke="rgba(255,255,255,.10)" stroke-width="1"/>';

    return '<svg viewBox="0 0 100 100" width="' + size + '" height="' + size + '" aria-hidden="true">' +
      '<defs>' +
        '<clipPath id="' + clip + '"><path d="' + d.join(" ") + '"/></clipPath>' +
        '<radialGradient id="' + g + '" cx="38%" cy="34%" r="72%">' +
          '<stop offset="0%" stop-color="#FFF8DC"/>' +
          '<stop offset="55%" stop-color="#FFE9A8"/>' +
          '<stop offset="100%" stop-color="#EFC96B"/>' +
        '</radialGradient>' +
      '</defs>' +
      (litRight ? body : '<g transform="translate(100,0) scale(-1,1)">' + body + "</g>") +
      "</svg>";
  }

  function label(x, y, txt, color, size) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" fill="' + color +
      '" font-size="' + (size || 11) + '" font-weight="700" font-family="Cairo,sans-serif"' +
      ' paint-order="stroke" stroke="#0A1226" stroke-width="3" stroke-linejoin="round">' + txt + "</text>";
  }

  /* ---------- خريطة المدار: الشمس + الأرض + القمر ---------- */
  function orbitMarkup(elong) {
    var W = 360, H = 208;
    var sunX = 44, sunY = 100, sunR = 21;
    var eX = 226, eY = 100, eR = 17;
    var orbitR = 62;
    var phi = Math.PI + (elong * Math.PI) / 180;
    var mX = eX + orbitR * Math.cos(phi);
    var mY = eY + orbitR * Math.sin(phi);
    var mR = 10;

    var dx = sunX - mX, dy = sunY - mY;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var th0 = Math.atan2(uy, ux);
    var pts = [];
    for (var s2 = -90; s2 <= 90; s2 += 9) {
      var a2 = th0 + (s2 * Math.PI) / 180;
      pts.push((mX + mR * Math.cos(a2)).toFixed(1) + " " + (mY + mR * Math.sin(a2)).toFixed(1));
    }
    var litPath = "M " + pts.join(" L ") + " Z";

    return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="موقع القمر بالنسبة للشمس والأرض">' +
      '<rect width="' + W + '" height="' + H + '" fill="#0A1226"/>' +
      '<g stroke="rgba(255,203,77,.28)" stroke-width="1.4">' +
        '<line x1="' + (sunX + 26) + '" y1="44" x2="' + (sunX + 84) + '" y2="30"/>' +
        '<line x1="' + (sunX + 26) + '" y1="100" x2="' + (sunX + 92) + '" y2="100"/>' +
        '<line x1="' + (sunX + 26) + '" y1="156" x2="' + (sunX + 84) + '" y2="170"/>' +
      "</g>" +
      '<circle cx="' + sunX + '" cy="' + sunY + '" r="' + (sunR + 9) + '" fill="rgba(255,203,77,.13)"/>' +
      '<circle cx="' + sunX + '" cy="' + sunY + '" r="' + sunR + '" fill="#FFCB4D"/>' +
      label(sunX, sunY + sunR + 20, "الشمس", "#FFCB4D") +
      '<circle cx="' + eX + '" cy="' + eY + '" r="' + orbitR + '" fill="none" stroke="rgba(140,165,220,.26)" stroke-width="1" stroke-dasharray="3 4"/>' +
      '<circle cx="' + eX + '" cy="' + eY + '" r="' + (eR + 7) + '" fill="rgba(110,155,255,.15)"/>' +
      '<circle cx="' + eX + '" cy="' + eY + '" r="' + eR + '" fill="#3F6BD6"/>' +
      label(eX, eY + eR + 21, "الأرض", "#9DB6FF") +
      '<line x1="' + eX + '" y1="' + eY + '" x2="' + mX.toFixed(1) + '" y2="' + mY.toFixed(1) + '" stroke="rgba(255,255,255,.20)" stroke-width="1" stroke-dasharray="2 3"/>' +
      '<circle cx="' + mX.toFixed(1) + '" cy="' + mY.toFixed(1) + '" r="' + mR + '" fill="#1B2547" stroke="rgba(255,255,255,.20)" stroke-width="1"/>' +
      '<path d="' + litPath + '" fill="#FFE9A8"/>' +
      "</svg>";
  }

  /* ---------- شكل يدور: نفس الوجه دايماً ناحية الأرض ---------- */
  function faceMarkup() {
    var W = 360, H = 210;
    var eX = 180, eY = 104, eR = 26, orbitR = 66, mR = 14;
    var angles = [20, 110, 200, 290];
    var out = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="القمر بيعرض نفس الوجه للأرض">' +
      '<rect width="' + W + '" height="' + H + '" fill="#0A1226"/>' +
      '<circle cx="' + eX + '" cy="' + eY + '" r="' + orbitR + '" fill="none" stroke="rgba(140,165,220,.24)" stroke-width="1" stroke-dasharray="3 4"/>' +
      '<circle cx="' + eX + '" cy="' + eY + '" r="' + (eR + 8) + '" fill="rgba(110,155,255,.15)"/>' +
      '<circle cx="' + eX + '" cy="' + eY + '" r="' + eR + '" fill="#3F6BD6"/>' +
      label(eX, eY + eR + 22, "الأرض", "#9DB6FF");

    angles.forEach(function (a) {
      var rad = (a * Math.PI) / 180;
      var mX = eX + orbitR * Math.cos(rad);
      var mY = eY + orbitR * Math.sin(rad);
      // نقطة على الوش المقابل للأرض
      var fx = mX - mR * 0.45 * Math.cos(rad);
      var fy = mY - mR * 0.45 * Math.sin(rad);
      out +=
        '<line x1="' + eX + '" y1="' + eY + '" x2="' + mX.toFixed(1) + '" y2="' + mY.toFixed(1) + '" stroke="rgba(255,255,255,.12)" stroke-width="1" stroke-dasharray="2 3"/>' +
        '<circle cx="' + mX.toFixed(1) + '" cy="' + mY.toFixed(1) + '" r="' + mR + '" fill="#C9CFE0"/>' +
        '<circle cx="' + fx.toFixed(1) + '" cy="' + fy.toFixed(1) + '" r="4.2" fill="#6E7A96"/>';
    });
    return out + "</svg>";
  }

  /* ---------- شكل البروجكتور ---------- */
  function projectorMarkup() {
    var W = 360, H = 178;
    return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="البروجكتور: مصباح وعدسة وجسم وشاشة">' +
      '<rect width="' + W + '" height="' + H + '" fill="#0A1226"/>' +
      '<rect x="318" y="24" width="14" height="120" rx="3" fill="#E7EEFF"/>' +
      label(325, 162, "شاشة", "#8D9BC0", 10) +
      '<g stroke="rgba(255,203,77,.42)" stroke-width="1.4">' +
        '<line x1="54" y1="72" x2="322" y2="38"/>' +
        '<line x1="54" y1="86" x2="322" y2="68"/>' +
        '<line x1="54" y1="100" x2="322" y2="100"/>' +
        '<line x1="54" y1="114" x2="322" y2="132"/>' +
      "</g>" +
      '<circle cx="46" cy="93" r="17" fill="rgba(255,203,77,.16)"/>' +
      '<circle cx="46" cy="93" r="9" fill="#FFCB4D"/>' +
      label(46, 138, "مصباح", "#FFCB4D", 10) +
      '<ellipse cx="128" cy="93" rx="7" ry="26" fill="rgba(150,190,255,.26)" stroke="#8FB6FF" stroke-width="1.4"/>' +
      label(128, 138, "عدسة", "#9DB6FF", 10) +
      '<rect x="200" y="60" width="8" height="66" rx="2" fill="#FF8FB0"/>' +
      label(204, 146, "جسم", "#FF9FBC", 10) +
      '<rect x="320" y="54" width="9" height="80" rx="2" fill="rgba(0,0,0,.62)"/>' +
      "</svg>";
  }

  /* ---------- محاكي الخسوف والكسوف ---------- */
  function eclipseMarkup(mode) {
    var W = 360, H = 196;
    var sunX = 46, sunY = 96, sunR = 24;
    var eX = 240, eY = 96, eR = 26;
    var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="محاكاة ' +
      (mode === "lunar" ? "خسوف القمر" : "كسوف الشمس") + '">' +
      '<rect width="' + W + '" height="' + H + '" fill="#0A1226"/>';

    if (mode === "lunar") {
      svg +=
        '<g stroke="rgba(255,203,77,.30)" stroke-width="1.2">' +
          '<line x1="' + (sunX + sunR) + '" y1="' + (sunY - 10) + '" x2="' + (eX - eR) + '" y2="' + (eY - 12) + '"/>' +
          '<line x1="' + (sunX + sunR) + '" y1="' + (sunY + 10) + '" x2="' + (eX - eR) + '" y2="' + (eY + 12) + '"/>' +
        "</g>" +
        // شبه الظل
        '<path d="M ' + (eX + eR) + " " + (eY - eR) + " L 344 " + (eY - 64) + " L 344 " + (eY + 64) +
          " L " + (eX + eR) + " " + (eY + eR) + ' Z" fill="rgba(26,36,64,.9)"/>' +
        // الظل
        '<path d="M ' + (eX + eR) + " " + (eY - 15) + " L 344 " + (eY - 8) + " L 344 " + (eY + 8) +
          " L " + (eX + eR) + " " + (eY + 15) + ' Z" fill="#05080F"/>' +
        '<circle cx="' + sunX + '" cy="' + sunY + '" r="' + (sunR + 8) + '" fill="rgba(255,203,77,.13)"/>' +
        '<circle cx="' + sunX + '" cy="' + sunY + '" r="' + sunR + '" fill="#FFCB4D"/>' +
        label(sunX, sunY + sunR + 22, "الشمس", "#FFCB4D") +
        '<circle cx="' + eX + '" cy="' + eY + '" r="' + eR + '" fill="#3F6BD6"/>' +
        label(eX, eY + eR + 22, "الأرض", "#9DB6FF") +
        // القمر جوه الظل
        '<circle cx="312" cy="96" r="14" fill="#8A5B44"/>' +
        '<circle cx="312" cy="96" r="14" fill="rgba(80,16,8,.62)"/>' +
        label(312, 96 + 32, "القمر", "#E9D6C4") +
        label(300, 26, "ظل الأرض", "#FFCB4D", 10);
    } else {
      var mX = 156;
      svg +=
        '<g stroke="rgba(255,203,77,.30)" stroke-width="1.2">' +
          '<line x1="' + (sunX + sunR) + '" y1="' + (sunY - 10) + '" x2="' + (mX - 12) + '" y2="' + (eY - 11) + '"/>' +
          '<line x1="' + (sunX + sunR) + '" y1="' + (sunY + 10) + '" x2="' + (mX - 12) + '" y2="' + (eY + 11) + '"/>' +
        "</g>" +
        // شبه ظل القمر
        '<path d="M ' + (mX + 12) + " " + (eY - 12) + " L " + (eX - eR) + " " + (eY - 48) +
          " L " + (eX - eR) + " " + (eY + 48) + " L " + (mX + 12) + " " + (eY + 12) + ' Z" fill="rgba(26,36,64,.7)"/>' +
        // ظل القمر (بيضيق مع المسافة)
        '<path d="M ' + (mX + 12) + " " + (eY - 12) + " L " + (eX - eR + 2) + " " + (eY - 5) +
          " L " + (eX - eR + 2) + " " + (eY + 5) + " L " + (mX + 12) + " " + (eY + 12) + ' Z" fill="#05080F"/>' +
        '<line x1="196" y1="44" x2="196" y2="70" stroke="rgba(255,203,77,.55)" stroke-width="1" stroke-dasharray="2 3"/>' +
        label(196, 36, "ظل القمر", "#FFCB4D", 10) +
        '<circle cx="' + sunX + '" cy="' + sunY + '" r="' + (sunR + 8) + '" fill="rgba(255,203,77,.13)"/>' +
        '<circle cx="' + sunX + '" cy="' + sunY + '" r="' + sunR + '" fill="#FFCB4D"/>' +
        label(sunX, sunY + sunR + 22, "الشمس", "#FFCB4D") +
        // القمر: نصفه المواجه للشمس مضيء
        '<circle cx="' + mX + '" cy="' + eY + '" r="12" fill="#2A3453" stroke="rgba(255,255,255,.22)" stroke-width="1"/>' +
        '<path d="M ' + mX + " " + (eY - 12) + " A 12 12 0 0 0 " + mX + " " + (eY + 12) + ' Z" fill="#FFE9A8"/>' +
        label(mX, eY + 32, "القمر", "#D7E0F7") +
        '<circle cx="' + eX + '" cy="' + eY + '" r="' + (eR + 6) + '" fill="rgba(110,155,255,.15)"/>' +
        '<circle cx="' + eX + '" cy="' + eY + '" r="' + eR + '" fill="#3F6BD6"/>' +
        '<circle cx="' + (eX - 22) + '" cy="' + eY + '" r="9" fill="rgba(0,0,0,.78)"/>' +
        label(eX, eY + eR + 26, "الأرض", "#9DB6FF");
    }
    return svg + "</svg>";
  }

  window.MoonArt = {
    moon: moonMarkup,
    orbit: orbitMarkup,
    face: faceMarkup,
    projector: projectorMarkup,
    eclipse: eclipseMarkup
  };
})();
