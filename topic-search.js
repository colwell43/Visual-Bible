/* Visual Bible Project: search the Bible by topic or by words.
   Loaded by the Visual Bible page; draws itself into <div id="topic-search">.
   Topics: Nave's Topical Bible (public domain), from Bible Data by Brady Stephenson (CC BY 4.0).
   Scripture: World English Bible (public domain). */
(function () {
  "use strict";
  var host = document.getElementById("topic-search");
  if (!host) return;
  var me = document.currentScript && document.currentScript.src;
  var BASE = me ? me.replace(/[^\/]*$/, "") : "https://bible.ralphennis.com/";
  var PER_PAGE = 40;
  var LONG = 10;       // passages longer than this show their first SHOW verses
  var SHOW = 8;

  // ---------- styles ----------
  var css = [
    ".ts{margin:28px 0 8px;background:var(--surface,#fff);border:1px solid var(--line,#d9dfdd);border-radius:12px;padding:clamp(16px,3vw,26px)}",
    ".ts h2{font-family:var(--display,sans-serif);font-weight:700;font-size:22px;margin:0 0 4px}",
    ".ts-intro{margin:0 0 14px;color:var(--muted,#5a646a);font-size:16px}",
    ".ts-form{display:flex;flex-wrap:wrap;gap:10px;align-items:center;position:relative}",
    ".ts-field{position:relative;flex:1 1 260px;min-width:0}",
    ".ts-field input{width:100%;font:inherit;font-size:17px;padding:11px 14px;border:1px solid var(--line,#d9dfdd);border-radius:999px;background:var(--paper,#f7f8f6);color:var(--ink,#15191c)}",
    ".ts-field input:focus{outline:2px solid var(--teal,#0f6b70);outline-offset:1px}",
    ".ts-sugg{position:absolute;z-index:20;left:0;right:0;top:calc(100% + 4px);margin:0;padding:6px;list-style:none;background:var(--surface,#fff);border:1px solid var(--line,#d9dfdd);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.12)}",
    ".ts-sugg button{display:block;width:100%;text-align:left;font:inherit;font-size:16px;padding:7px 10px;border:0;border-radius:6px;background:none;color:var(--ink,#15191c);cursor:pointer}",
    ".ts-sugg button:hover,.ts-sugg button.on{background:var(--teal-soft,#e3efee)}",
    ".ts-sugg small{color:var(--muted,#5a646a);margin-left:6px}",
    ".ts-mode{display:inline-flex;border:1px solid var(--line,#d9dfdd);border-radius:999px;overflow:hidden}",
    ".ts-mode button,.ts-go,.ts-btn{font-family:var(--display,sans-serif);font-size:14px;font-weight:600;cursor:pointer}",
    ".ts-mode button{border:0;background:var(--surface,#fff);color:var(--muted,#5a646a);padding:10px 14px}",
    ".ts-mode button[aria-pressed=true]{background:var(--teal,#0f6b70);color:#fff}",
    ".ts-go{border:0;border-radius:999px;background:var(--teal,#0f6b70);color:#fff;padding:11px 20px}",
    ".ts-btn{border:1px solid var(--line,#d9dfdd);border-radius:999px;background:var(--surface,#fff);color:var(--ink,#15191c);padding:7px 13px}",
    ".ts-btn[aria-pressed=true]{border-color:var(--teal,#0f6b70);box-shadow:inset 0 0 0 1px var(--teal,#0f6b70)}",
    ".ts-btn:disabled{opacity:.45;cursor:default}",
    ".ts button:focus-visible,.ts a:focus-visible,.ts-v:focus-visible{outline:2px solid var(--teal,#0f6b70);outline-offset:2px}",
    ".ts-out{margin-top:18px}",
    ".ts-msg{margin:6px 0;color:var(--muted,#5a646a);font-size:16px}",
    ".ts-sum{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:6px 16px;border-top:1px solid var(--line,#d9dfdd);padding-top:14px}",
    ".ts-sum h3{font-family:var(--display,sans-serif);font-size:20px;margin:0}",
    ".ts-sum span{color:var(--muted,#5a646a);font-size:15px;font-family:var(--display,sans-serif)}",
    ".ts-rel{margin:10px 0 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:15px;color:var(--muted,#5a646a)}",
    ".ts-rel button{font:inherit;font-size:14px;border:1px solid var(--line,#d9dfdd);border-radius:999px;background:var(--panel,#edf1ef);color:var(--ink,#15191c);padding:4px 11px;cursor:pointer}",
    ".ts-hl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0 4px;padding:10px 12px;background:var(--panel,#edf1ef);border-radius:10px;font-size:15px;font-family:var(--display,sans-serif)}",
    ".ts-hl b{font-weight:600;margin-right:4px}",
    ".ts-dot{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;vertical-align:-1px;border:1px solid rgba(0,0,0,.15)}",
    ".ts-grp{font-family:var(--display,sans-serif);font-size:15px;font-weight:700;color:var(--teal,#0f6b70);margin:24px 0 2px}",
    ".ts-p{padding:12px 0;border-bottom:1px solid var(--line,#d9dfdd)}",
    ".ts-ref{font-family:var(--display,sans-serif);font-weight:700;font-size:16px;text-decoration:none;color:var(--teal,#0f6b70)}",
    ".ts-ref:hover{text-decoration:underline}",
    ".ts-ref small{font-weight:500;color:var(--muted,#5a646a);margin-left:6px}",
    ".ts-text{margin:6px 0 0;font-size:18px;line-height:1.6}",
    ".ts-v{cursor:pointer;border-radius:4px;padding:1px 2px;-webkit-tap-highlight-color:transparent;transition:background-color .15s}",
    ".ts-v:hover{background:rgba(127,127,127,.12)}",
    ".ts-v sup{font-family:var(--display,sans-serif);font-size:11px;font-weight:700;color:var(--muted,#5a646a);margin-right:3px}",
    ".ts-v.hl-g{background:#cdeec4;color:#15191c}",
    ".ts-v.hl-b{background:#cfe4f8;color:#15191c}",
    ".ts-v.hl-g sup,.ts-v.hl-b sup{color:#3c464b}",
    ".ts-more{display:block;margin-top:4px;font-size:15px;font-family:var(--display,sans-serif);color:var(--muted,#5a646a)}",
    ".ts-more a{color:var(--teal,#0f6b70)}",
    ".ts mark{background:none;color:inherit;font-weight:700}",
    ".ts-pager{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;margin:20px 0 4px}",
    ".ts-pager .ts-btn{min-width:42px}",
    ".ts-pager .now{background:var(--teal,#0f6b70);border-color:var(--teal,#0f6b70);color:#fff}",
    ".ts-credit{margin:16px 0 0;font-size:13px;color:var(--muted,#5a646a)}",
    "@media (max-width:560px){.ts-text{font-size:17px}.ts-go{flex:1 1 auto}}"
  ].join("");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  // ---------- markup ----------
  host.innerHTML =
    '<section class="ts" id="topic-search-panel" aria-labelledby="ts-h">' +
    '<h2 id="ts-h">Search the Bible by topic</h2>' +
    '<p class="ts-intro">Type a topic such as forgiveness, prayer, fear or hope, or switch to Words to find verses that use certain words. ' +
    'Results show up to 40 passages a page. Tap any verse to highlight it.</p>' +
    '<form class="ts-form" role="search" novalidate>' +
    '<div class="ts-field"><input type="search" id="ts-q" role="combobox" aria-expanded="false" autocomplete="off" spellcheck="false" ' +
    'aria-label="Topic or words to search for" aria-autocomplete="list" aria-controls="ts-sugg" placeholder="Search a topic, e.g. forgiveness">' +
    '<ul class="ts-sugg" id="ts-sugg" role="listbox" hidden></ul></div>' +
    '<div class="ts-mode" role="group" aria-label="Search by">' +
    '<button type="button" data-mode="topic" aria-pressed="true">Topics</button>' +
    '<button type="button" data-mode="words" aria-pressed="false">Words</button></div>' +
    '<button type="submit" class="ts-go">Search</button></form>' +
    '<div class="ts-out" id="ts-out" aria-live="polite"></div></section>';

  var form = host.querySelector("form"), input = host.querySelector("#ts-q"),
      sugg = host.querySelector("#ts-sugg"), out = host.querySelector("#ts-out"),
      modeBtns = host.querySelectorAll(".ts-mode button");
  var mode = "topic", color = "g";

  // ---------- data ----------
  var BOOKS = null, TOPICS = null, BYNAME = null, NAMES = null;
  var webP = null, topicsP = null;
  function getJSON(name) {
    return fetch(BASE + name).then(function (r) {
      if (!r.ok) throw new Error(name + " " + r.status);
      return r.json();
    });
  }
  function loadWeb() {
    if (!webP) webP = getJSON("bible-web.json").then(function (d) { BOOKS = d.books; });
    return webP;
  }
  function loadTopics() {
    if (!topicsP) topicsP = getJSON("bible-topics.json").then(function (d) {
      TOPICS = d.t; BYNAME = {}; NAMES = [];
      TOPICS.forEach(function (t, i) {
        var k = t[0].toLowerCase();
        BYNAME[k] = i;
        var n = 0; t[1].forEach(function (g) { n += g[1].length; });
        NAMES.push({ name: t[0], key: k, n: n, i: i });
      });
    });
    return topicsP;
  }

  // ---------- highlights (kept on this device) ----------
  var HL = {};
  try { HL = JSON.parse(localStorage.getItem("vb-topic-highlights") || "{}") || {}; } catch (e) { HL = {}; }
  function saveHL() { try { localStorage.setItem("vb-topic-highlights", JSON.stringify(HL)); } catch (e) {} }

  // ---------- helpers ----------
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function bookName(b) { return BOOKS[b - 1].n; }
  function verseText(b, c, v) { var ch = BOOKS[b - 1].c[c - 1]; return ch ? ch[v - 1] : null; }
  function chapterLen(b, c) { var ch = BOOKS[b - 1].c[c - 1]; return ch ? ch.length : 0; }
  // Link to the chapter in its Visual book, with a text fragment (#...:~:text=) so the browser scrolls
  // straight to the passage and marks it. Browsers without text fragments simply open the chapter.
  function enc(s) { return encodeURIComponent(s).replace(/-/g, "%2D"); }
  function words5(seg, fromEnd) { var w = seg.split(" "); return (fromEnd ? w.slice(Math.max(0, w.length - 5)) : w.slice(0, 5)).join(" "); }
  function fragment(p) {
    if (!p || !p.v) return "";
    var first = verseText(p.b, p.c, p.v);
    if (!first) return "";
    var fseg = first.split("\n")[0], fw = fseg.split(" ").length;
    var last = p.c2 === p.c ? verseText(p.b, p.c, p.v2) : null;   // a passage that runs into the next chapter: mark its start only
    if (!last) return ":~:text=" + enc(fw <= 12 ? fseg : words5(fseg));
    var lseg = last.split("\n").pop();
    var oneSeg = p.v2 === p.v && first.indexOf("\n") < 0;
    if (oneSeg && fw <= 10) return ":~:text=" + enc(fseg);
    return ":~:text=" + enc(words5(fseg)) + "," + enc(words5(lseg, true));
  }
  function link(b, c, p) { var bk = BOOKS[b - 1]; return "https://" + bk.s + ".ralphennis.com/#" + bk.h + "-" + c + fragment(p); }
  // passage code: "b.c" whole chapter, "b.c.v", "b.c.v-w", "b.c.v-c2.w"
  function parse(code) {
    var m = /^(\d+)\.(\d+)(?:\.(\d+)(?:-(?:(\d+)\.)?(\d+))?)?$/.exec(code);
    if (!m) return null;
    var b = +m[1], c = +m[2];
    if (!m[3]) return { b: b, c: c, v: 0, c2: c, v2: 0 };
    var v = +m[3], c2 = m[4] ? +m[4] : c, v2 = m[5] ? +m[5] : v;
    return { b: b, c: c, v: v, c2: c2, v2: v2 };
  }
  function refLabel(p) {
    var n = bookName(p.b);
    if (!p.v) return n + " " + p.c;
    if (p.c2 !== p.c) return n + " " + p.c + ":" + p.v + "\u2013" + p.c2 + ":" + p.v2;
    return n + " " + p.c + ":" + p.v + (p.v2 !== p.v ? "\u2013" + p.v2 : "");
  }
  function versesOf(p) {           // list of [c, v] in the passage
    var list = [], c, v, last;
    if (!p.v) { last = chapterLen(p.b, p.c); for (v = 1; v <= last; v++) list.push([p.c, v]); return list; }
    for (c = p.c; c <= p.c2; c++) {
      last = c === p.c2 ? p.v2 : chapterLen(p.b, c);
      for (v = c === p.c ? p.v : 1; v <= last; v++) list.push([c, v]);
    }
    return list;
  }
  var markRe = null;
  function verseHTML(b, c, v, withChapter) {
    var t = verseText(b, c, v);
    if (t == null) return "";
    var r = b + "." + c + "." + v, h = HL[r];
    var body = esc(t.replace(/\n/g, " "));
    if (markRe) body = body.replace(markRe, function (w) { return "<mark>" + w + "</mark>"; });
    var label = withChapter ? c + ":" + v : v;
    return '<span class="ts-v' + (h ? " hl-" + h : "") + '" data-r="' + r + '" tabindex="0" role="button" aria-pressed="' + (h ? "true" : "false") + '">' +
      "<sup>" + label + "</sup>" + body + "</span> ";
  }
  function passageHTML(p) {
    var vs = versesOf(p), shown = vs, more = "";
    var cross = p.c2 !== p.c || !p.v;
    if (vs.length > LONG) {
      shown = vs.slice(0, SHOW);
      var bk = BOOKS[p.b - 1];
      more = '<span class="ts-more">\u2026 ' + (vs.length - SHOW) + " more verses. " +
        '<a href="' + link(p.b, p.c, p) + '" target="_blank" rel="noopener">Read all of ' + esc(refLabel(p)) + " in Visual " + esc(bk.n) + "</a></span>";
    }
    var text = shown.map(function (cv) { return verseHTML(p.b, cv[0], cv[1], cross && p.v); }).join("");
    if (!text) return "";
    return '<article class="ts-p"><a class="ts-ref" href="' + link(p.b, p.c, p) + '" target="_blank" rel="noopener">' +
      esc(refLabel(p)) + ' <small>Open in Visual ' + esc(bookName(p.b)) + " \u2197</small></a>" +
      '<p class="ts-text">' + text + more + "</p></article>";
  }

  // ---------- topic lookup ----------
  function words(s) { return s.toLowerCase().replace(/[^a-z0-9' ]+/g, " ").trim(); }
  // everyday words that Nave's files under older names
  var SYN = { worry: "Care", worries: "Care", worrying: "Care", anxious: "Care", stress: "Care", stressed: "Care",
    depression: "Despondency", depressed: "Despondency", discouragement: "Despondency", discouraged: "Despondency", despair: "Despondency",
    affliction: "Afflictions and Adversities", afflictions: "Afflictions and Adversities", adversity: "Afflictions and Adversities",
    hardship: "Afflictions and Adversities", comfort: "Afflictions and Adversities", sickness: "Disease", illness: "Disease", healing: "Disease" };
  function findTopic(q) {
    var k = q.toLowerCase().trim();
    if (SYN[k] && BYNAME[SYN[k].toLowerCase()] != null) return BYNAME[SYN[k].toLowerCase()];
    var tries = [k, k.replace(/ies$/, "y"), k.replace(/es$/, ""), k.replace(/s$/, "")];
    for (var i = 0; i < tries.length; i++) if (BYNAME[tries[i]] != null) return BYNAME[tries[i]];
    var w = words(k), best = null;
    NAMES.forEach(function (t) {
      if (!t.n && !TOPICS[t.i][2].length) return;
      var name = words(t.key), score = 0;
      if (name.indexOf(w + " ") === 0 || name.indexOf(w + ",") === 0) score = 3;
      else if ((" " + name + " ").indexOf(" " + w + " ") >= 0) score = 2;
      if (score && (!best || score > best.s || (score === best.s && t.key.length < best.t.key.length))) best = { s: score, t: t };
    });
    if (best && best.s === 3) return best.t.i;
    if (BYNAME[k + "s"] != null) return BYNAME[k + "s"];
    return best ? best.t.i : null;
  }
  function related(q, idx) {
    var w = words(q), seen = {}, list = [];
    if (idx != null) TOPICS[idx][2].forEach(function (s) { add(s); });
    NAMES.forEach(function (t) {
      if (list.length >= 10 || !t.n) return;
      if ((" " + words(t.key) + " ").indexOf(" " + w) >= 0) add(t.name);
    });
    function add(name) {
      var i = BYNAME[name.toLowerCase()];
      if (i == null || i === idx || seen[i]) return;
      seen[i] = 1; list.push(TOPICS[i][0]);
    }
    return list.slice(0, 10);
  }
  function suggestions(q) {
    var w = words(q);
    if (w.length < 2) return [];
    var a = [], b = [];
    NAMES.forEach(function (t) {
      if (!t.n && !TOPICS[t.i][2].length) return;
      var name = words(t.key);
      if (name.indexOf(w) === 0) a.push(t);
      else if ((" " + name).indexOf(" " + w) >= 0) b.push(t);
    });
    a.sort(function (x, y) { return x.key.length - y.key.length; });
    return a.concat(b).slice(0, 8);
  }

  // ---------- word search ----------
  function stem(w) {
    var s = w.replace(/(fulness|ness|ings|ing|edly|ed|ies|es|s|ly)$/, function (m) { return m === "ies" ? "y" : ""; });
    if (s.length < 3) s = w;
    if (s.length > 3) s = s.replace(/e$/, "");
    return s;
  }
  var STOP = {};
  "the a an and of to in is are be for on with as at by it its that this you he she we they his her my your our me him us them was were will shall not but or from who what which so then there".split(" ").forEach(function (w) { STOP[w] = 1; });
  function wordSearch(q) {
    var phrases = [], rest = q.replace(/"([^"]+)"/g, function (_, p) { phrases.push(p.toLowerCase().trim()); return " "; });
    var all = words(rest).split(/\s+/).filter(function (x) { return x && x.length > 1; });
    var terms = all.filter(function (x) { return !STOP[x]; });
    if (!terms.length) terms = all;
    terms = terms.map(stem);
    if (!terms.length && !phrases.length) return { list: [], terms: [] };
    var res = [], tests = terms.map(function (t) { return new RegExp("(^|[^a-z])" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"); });
    BOOKS.forEach(function (bk, bi) {
      bk.c.forEach(function (ch, ci) {
        ch.forEach(function (t, vi) {
          if (t == null) return;
          var low = t.toLowerCase().replace(/\n/g, " ");
          for (var i = 0; i < tests.length; i++) if (!tests[i].test(low)) return;
          for (var j = 0; j < phrases.length; j++) if (low.indexOf(phrases[j]) < 0) return;
          res.push((bi + 1) + "." + (ci + 1) + "." + (vi + 1));
        });
      });
    });
    return { list: res, terms: terms, phrases: phrases };
  }

  // ---------- state + render ----------
  var cur = null, timer = null;   // { kind, title, groups:[[label,[codes]]], flat:[{g,code}], related:[], note, page }
  function setMark(terms, phrases) {
    var parts = (terms || []).map(function (t) { return "\\b" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[a-z\u2019']*"; })
      .concat((phrases || []).map(function (p) { return p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }));
    markRe = parts.length ? new RegExp(parts.join("|"), "gi") : null;
  }
  function flatten(groups) {
    var flat = [];
    groups.forEach(function (g, gi) { g[1].forEach(function (code) { flat.push({ g: gi, code: code }); }); });
    return flat;
  }
  function msg(text) { out.innerHTML = '<p class="ts-msg">' + text + "</p>"; }

  function render() {
    var total = cur.flat.length, pages = Math.max(1, Math.ceil(total / PER_PAGE));
    if (cur.page > pages) cur.page = pages;
    var start = (cur.page - 1) * PER_PAGE, items = cur.flat.slice(start, start + PER_PAGE);
    var h = '<div class="ts-sum"><h3>' + esc(cur.title) + "</h3><span>" + total + (total === 1 ? " passage" : " passages") +
      (pages > 1 ? " \u00b7 page " + cur.page + " of " + pages + " \u00b7 showing " + (start + 1) + "\u2013" + (start + items.length) : "") +
      '</span><button type="button" class="ts-btn" data-act="close">Close results</button></div>';
    if (cur.note) h += '<p class="ts-msg">' + cur.note + "</p>";
    if (cur.related && cur.related.length) {
      h += '<div class="ts-rel"><span>Related topics:</span>' + cur.related.map(function (r) {
        return '<button type="button" data-topic="' + esc(r) + '">' + esc(r) + "</button>";
      }).join("") + "</div>";
    }
    if (!total) { out.innerHTML = h; return; }
    h += '<div class="ts-hl" role="group" aria-label="Highlight colour"><b>Tap a verse to highlight it:</b>' +
      '<button type="button" class="ts-btn" data-color="g" aria-pressed="' + (color === "g") + '"><span class="ts-dot" style="background:#cdeec4"></span>Green</button>' +
      '<button type="button" class="ts-btn" data-color="b" aria-pressed="' + (color === "b") + '"><span class="ts-dot" style="background:#cfe4f8"></span>Blue</button>' +
      '<button type="button" class="ts-btn" data-act="clear">Clear highlights on this page</button></div>';
    var lastG = -1;
    items.forEach(function (it) {
      if (cur.groups && it.g !== lastG) {
        lastG = it.g;
        var label = cur.groups[it.g][0];
        if (label) h += '<h4 class="ts-grp">' + esc(label) + "</h4>";
      }
      var p = parse(it.code);
      if (p) h += passageHTML(p);
    });
    if (pages > 1) h += pager(pages);
    h += '<p class="ts-credit">' + (cur.kind === "topic" ? "Topics from Nave\u2019s Topical Bible (public domain), via Bible Data by Brady Stephenson (CC BY 4.0). " : "") +
      "Scripture: World English Bible. Highlights stay on this device.</p>";
    out.innerHTML = h;
  }
  function pager(pages) {
    var p = cur.page, h = '<nav class="ts-pager" aria-label="Pages of results">' +
      '<button type="button" class="ts-btn" data-page="' + (p - 1) + '"' + (p === 1 ? " disabled" : "") + '>\u2039 Previous</button>';
    var nums = [], i;
    for (i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - p) <= 2) nums.push(i);
    var prev = 0;
    nums.forEach(function (n) {
      if (n - prev > 1) h += "<span>\u2026</span>";
      h += '<button type="button" class="ts-btn' + (n === p ? " now" : "") + '" data-page="' + n + '"' + (n === p ? ' aria-current="page"' : "") + ">" + n + "</button>";
      prev = n;
    });
    return h + '<button type="button" class="ts-btn" data-page="' + (p + 1) + '"' + (p === pages ? " disabled" : "") + ">Next \u203a</button></nav>";
  }
  function top() { var s = host.querySelector(".ts-sum") || host; if (s.scrollIntoView) s.scrollIntoView({ behavior: "smooth", block: "start" }); }

  function runTopic(q, fromChip) {
    var idx = findTopic(q);
    if (idx == null) {
      return runWords(q, "No topic is named \u201c" + esc(q) + "\u201d, so these are verses that use the word" + (q.indexOf(" ") > 0 ? "s" : "") + ".");
    }
    var t = TOPICS[idx], note = "", shown = t;
    if (!t[1].length && t[2].length) {          // a "see" entry: follow it to the first listed topic that has passages
      for (var s = 0; s < t[2].length; s++) {
        var j = BYNAME[t[2][s].toLowerCase()];
        if (j != null && TOPICS[j][1].length) { note = "\u201c" + esc(t[0]) + "\u201d is listed under \u201c" + esc(TOPICS[j][0]) + ".\u201d"; shown = TOPICS[j]; idx = j; break; }
      }
    }
    if (shown === t && SYN[q.toLowerCase().trim()] && t[0].toLowerCase() !== q.toLowerCase().trim()) note = "Showing the topic \u201c" + esc(t[0]) + ".\u201d";
    if (!shown[1].length) return runWords(q, "There are no passages listed for that topic, so these are verses that use the word" + (q.indexOf(" ") > 0 ? "s" : "") + ".");
    setMark(null);
    cur = { kind: "topic", title: shown[0], groups: shown[1], flat: flatten(shown[1]), related: related(q, idx), note: note, page: 1 };
    render();
  }
  function runWords(q, note) {
    var r = wordSearch(q);
    setMark(r.terms, r.phrases);
    if (!r.list.length) note = note ? "No topic is named \u201c" + esc(q) + "\u201d, and no verses use " + (q.indexOf(" ") > 0 ? "those words" : "that word") + ". Try another topic."
      : "No verses use those words. Try fewer words, or search Topics.";
    cur = { kind: "words", title: "\u201c" + q.replace(/"/g, "") + "\u201d", groups: null, flat: r.list.map(function (c) { return { g: 0, code: c }; }),
      related: [], note: note || "", page: 1 };
    render();
  }
  var lastQ = "";
  function search(q, fromChip) {
    q = (q || "").trim();
    clearTimeout(timer); lastQ = q;
    hideSugg();
    if (!q) { input.focus(); return; }
    msg("Searching\u2026 The first search loads the Bible text, which can take a few seconds.");
    var need = mode === "topic" ? Promise.all([loadWeb(), loadTopics()]) : loadWeb();
    need.then(function () {
      if (mode === "topic") runTopic(q, fromChip); else runWords(q);
      if (fromChip) top();
    }, function () {
      msg("The search could not load. Please check your internet connection and try again.");
      webP = topicsP = null;
    });
  }

  // ---------- suggestions ----------
  var sel = -1;
  function hideSugg() { sugg.hidden = true; sugg.innerHTML = ""; sel = -1; input.setAttribute("aria-expanded", "false"); }
  function showSugg() {
    if (mode !== "topic" || !NAMES || document.activeElement !== input || input.value.trim() === lastQ) { hideSugg(); return; }
    var list = suggestions(input.value);
    if (!list.length) { hideSugg(); return; }
    sugg.innerHTML = list.map(function (t, i) {
      return '<li role="option" id="ts-o' + i + '"><button type="button" tabindex="-1" data-topic="' + esc(t.name) + '">' + esc(t.name) +
        (t.n ? "<small>" + t.n + (t.n === 1 ? " passage" : " passages") + "</small>" : "") + "</button></li>";
    }).join("");
    sugg.hidden = false; sel = -1; input.setAttribute("aria-expanded", "true");
  }
  input.addEventListener("focus", function () { if (mode === "topic") loadTopics().then(showSugg, function () {}); });
  input.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(function () { if (mode === "topic") loadTopics().then(showSugg, function () {}); }, 120);
  });
  input.addEventListener("keydown", function (e) {
    var opts = sugg.querySelectorAll("button");
    if (sugg.hidden || !opts.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length;
      opts.forEach(function (o, i) { o.classList.toggle("on", i === sel); });
      input.setAttribute("aria-activedescendant", "ts-o" + sel);
    } else if (e.key === "Enter" && sel >= 0) {
      e.preventDefault(); input.value = opts[sel].getAttribute("data-topic"); search(input.value);
    } else if (e.key === "Escape") hideSugg();
  });
  document.addEventListener("click", function (e) { if (!host.querySelector(".ts-field").contains(e.target)) hideSugg(); });

  // ---------- events ----------
  form.addEventListener("submit", function (e) { e.preventDefault(); search(input.value); });
  modeBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      mode = b.getAttribute("data-mode");
      modeBtns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      input.placeholder = mode === "topic" ? "Search a topic, e.g. forgiveness" : "Search words, e.g. living water";
      hideSugg();
      if (input.value.trim()) search(input.value);
    });
  });
  host.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var b;
    if ((b = t.closest("[data-topic]"))) {
      e.preventDefault();
      input.value = b.getAttribute("data-topic");
      if (mode !== "topic") { mode = "topic"; modeBtns.forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-mode") === "topic" ? "true" : "false"); }); }
      search(input.value, true); return;
    }
    if ((b = t.closest("[data-page]")) && !b.disabled) { cur.page = +b.getAttribute("data-page"); render(); top(); return; }
    if ((b = t.closest("[data-color]"))) {
      color = b.getAttribute("data-color");
      host.querySelectorAll("[data-color]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      return;
    }
    if ((b = t.closest('[data-act="clear"]'))) {
      host.querySelectorAll(".ts-v").forEach(function (v) { delete HL[v.getAttribute("data-r")]; v.className = "ts-v"; v.setAttribute("aria-pressed", "false"); });
      saveHL(); return;
    }
    if ((b = t.closest('[data-act="close"]'))) { out.innerHTML = ""; cur = null; input.value = ""; input.focus(); return; }
    if ((b = t.closest(".ts-v"))) {
      var s = window.getSelection && window.getSelection();
      if (s && String(s).length > 0) return;      // the reader is selecting text, not tapping
      toggle(b);
    }
  });
  host.addEventListener("keydown", function (e) {
    var v = e.target.closest && e.target.closest(".ts-v");
    if (v && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); toggle(v); }
  });
  function toggle(v) {
    var r = v.getAttribute("data-r");
    if (HL[r] === color) delete HL[r]; else HL[r] = color;
    v.className = "ts-v" + (HL[r] ? " hl-" + HL[r] : "");
    v.setAttribute("aria-pressed", HL[r] ? "true" : "false");
    saveHL();
  }
})();
