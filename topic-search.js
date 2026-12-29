/* Visual Bible Project: one search box for a verse or passage (such as Mark 3:3-6), words, or a topic.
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
  var FULL = 200;      // a looked-up passage shows up to this many verses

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
    ".ts-go,.ts-btn{font-family:var(--display,sans-serif);font-size:14px;font-weight:600;cursor:pointer}",
    ".ts-alt{margin:8px 0 0;font-size:16px;color:var(--muted,#5a646a)}",
    ".ts-alt button{font-family:var(--display,sans-serif);font-size:14px;font-weight:600;border:1px solid var(--teal,#0f6b70);border-radius:999px;background:var(--surface,#fff);color:var(--teal,#0f6b70);padding:5px 12px;margin-left:4px;cursor:pointer}",
    ".ts-alt button:hover{background:var(--teal,#0f6b70);color:#fff}",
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
    ".ts-v.hl-p{background:#f9d5e5;color:#15191c}",
    ".ts-v.hl-g sup,.ts-v.hl-b sup,.ts-v.hl-p sup{color:#3c464b}",
    ".ts-more{display:block;margin-top:4px;font-size:15px;font-family:var(--display,sans-serif);color:var(--muted,#5a646a)}",
    ".ts-more a{color:var(--teal,#0f6b70)}",
    ".ts mark{background:none;color:inherit;font-weight:700}",
    ".ts-intro b{color:var(--ink,#15191c);font-weight:600}",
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
    '<h2 id="ts-h">Search the Bible</h2>' +
    '<p class="ts-intro">Type a <b>verse or passage</b>, such as Mark 3:3-6, John 3:16 or Psalm 23; <b>words</b>, such as living water; ' +
    'or a <b>topic</b>, such as forgiveness, prayer, fear or hope. The search works out which you mean. ' +
    'Results show up to 40 passages a page. Tap any verse to highlight it.</p>' +
    '<form class="ts-form" role="search" novalidate>' +
    '<div class="ts-field"><input type="search" id="ts-q" role="combobox" aria-expanded="false" autocomplete="off" spellcheck="false" ' +
    'aria-label="Search for a verse or passage, words, or a topic" aria-autocomplete="list" aria-controls="ts-sugg" placeholder="Mark 3:3-6, living water, or forgiveness">' +
    '<ul class="ts-sugg" id="ts-sugg" role="listbox" hidden></ul></div>' +
    '<button type="submit" class="ts-go">Search</button></form>' +
    '<div class="ts-out" id="ts-out" aria-live="polite"></div></section>';

  var form = host.querySelector("form"), input = host.querySelector("#ts-q"),
      sugg = host.querySelector("#ts-sugg"), out = host.querySelector("#ts-out");
  var color = "g";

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
  // passage code: "b.c" whole chapter, "b.c-c2" whole chapters, "b.c.v", "b.c.v-w", "b.c.v-c2.w"
  function parse(code) {
    var w = /^(\d+)\.(\d+)-(\d+)$/.exec(code);
    if (w) return { b: +w[1], c: +w[2], v: 0, c2: +w[3], v2: 0 };
    var m = /^(\d+)\.(\d+)(?:\.(\d+)(?:-(?:(\d+)\.)?(\d+))?)?$/.exec(code);
    if (!m) return null;
    var b = +m[1], c = +m[2];
    if (!m[3]) return { b: b, c: c, v: 0, c2: c, v2: 0 };
    var v = +m[3], c2 = m[4] ? +m[4] : c, v2 = m[5] ? +m[5] : v;
    return { b: b, c: c, v: v, c2: c2, v2: v2 };
  }
  function refLabel(p) {
    var n = bookName(p.b);
    if (!p.v) return n + " " + p.c + (p.c2 !== p.c ? "\u2013" + p.c2 : "");
    if (p.c2 !== p.c) return n + " " + p.c + ":" + p.v + "\u2013" + p.c2 + ":" + p.v2;
    return n + " " + p.c + ":" + p.v + (p.v2 !== p.v ? "\u2013" + p.v2 : "");
  }
  function versesOf(p) {           // list of [c, v] in the passage
    var list = [], c, v, last;
    if (!p.v) {
      for (c = p.c; c <= p.c2; c++) { last = chapterLen(p.b, c); for (v = 1; v <= last; v++) list.push([c, v]); }
      return list;
    }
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
  function passageHTML(p, full) {
    var vs = versesOf(p), shown = vs, more = "";
    var cross = p.c2 !== p.c;
    var longest = full ? FULL : LONG, show = full ? FULL : SHOW;
    if (vs.length > longest) {
      shown = vs.slice(0, show);
      var bk = BOOKS[p.b - 1];
      more = '<span class="ts-more">\u2026 ' + (vs.length - show) + " more verses. " +
        '<a href="' + link(p.b, p.c, p) + '" target="_blank" rel="noopener">Read all of ' + esc(refLabel(p)) + " in Visual " + esc(bk.n) + "</a></span>";
    }
    var text = shown.map(function (cv) { return verseHTML(p.b, cv[0], cv[1], cross); }).join("");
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
  // A typed search shows a topic only when the words name it (forgiveness, prayers, worry); otherwise it searches the words.
  function namedTopic(q) {
    var k = q.toLowerCase().trim();
    if (SYN[k] && BYNAME[SYN[k].toLowerCase()] != null) return BYNAME[SYN[k].toLowerCase()];
    var tries = [k, k.replace(/ies$/, "y"), k.replace(/es$/, ""), k.replace(/s$/, ""), k + "s"];
    for (var i = 0; i < tries.length; i++) if (BYNAME[tries[i]] != null) return BYNAME[tries[i]];
    return null;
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
  function termRe(t) { return t === "lord" ? "(?:lord|yahweh)" : t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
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
    // The World English Bible prints "Yahweh" where many Bibles print "the LORD", so "Lord" finds both.
    var lord = terms.indexOf("lord") >= 0 || phrases.some(function (x) { return /\blord\b/.test(x); });
    var res = [], tests = terms.map(function (t) { return new RegExp("(^|[^a-z])" + termRe(t), "i"); });
    var alts = phrases.map(function (x) { return /\blord\b/.test(x) ? [x, x.replace(/\b(?:the )?lord\b/g, "yahweh")] : [x]; });   // "the LORD" is just "Yahweh"
    BOOKS.forEach(function (bk, bi) {
      bk.c.forEach(function (ch, ci) {
        ch.forEach(function (t, vi) {
          if (t == null) return;
          var low = t.toLowerCase().replace(/\n/g, " ");
          for (var i = 0; i < tests.length; i++) if (!tests[i].test(low)) return;
          for (var j = 0; j < alts.length; j++) if (!alts[j].some(function (x) { return low.indexOf(x) >= 0; })) return;
          res.push((bi + 1) + "." + (ci + 1) + "." + (vi + 1));
        });
      });
    });
    return { list: res, terms: terms, phrases: phrases, lord: lord };
  }

  // ---------- verse and passage look-up (e.g. Mark 3:3-6; Ps 23; 1 Cor 13:4-7; Gen 1:1-2:3; Rom 8:28, 38-39) ----------
  function norm(s) { return s.toLowerCase().replace(/[^a-z0-9]/g, ""); }
  var ALIAS = {};   // short forms that are not simply the start of a book's name
  [["Genesis", "gn"], ["Exodus", "exo exod"], ["Leviticus", "lv"], ["Numbers", "nm nb"], ["Deuteronomy", "dt"],
   ["Joshua", "jsh"], ["Judges", "jdg jg jdgs"], ["Ruth", "rth"], ["1 Samuel", "1sm"], ["2 Samuel", "2sm"],
   ["1 Kings", "1kgs"], ["2 Kings", "2kgs"], ["1 Chronicles", "1chr"], ["2 Chronicles", "2chr"],
   ["Ezra", "ezr"], ["Nehemiah", "neh"], ["Esther", "esth est"], ["Job", "jb"],
   ["Psalms", "ps psa pss psm pslm psalm"], ["Proverbs", "prv"], ["Ecclesiastes", "eccl ecc qoh qoheleth"],
   ["Song of Solomon", "song songs songofsongs sos ss canticles cant"], ["Isaiah", "is isa"], ["Jeremiah", "jer jr"],
   ["Lamentations", "lam"], ["Ezekiel", "ezek eze ezk"], ["Daniel", "dan dn"], ["Hosea", "hos"], ["Joel", "jl"],
   ["Amos", "am"], ["Obadiah", "ob obad"], ["Jonah", "jon jnh"], ["Micah", "mic"], ["Nahum", "nah"], ["Habakkuk", "hab hb"],
   ["Zephaniah", "zeph zep zp"], ["Haggai", "hag hg"], ["Zechariah", "zech zec zc"], ["Malachi", "mal ml"],
   ["Matthew", "mt matt mat"], ["Mark", "mk mrk mr mar"], ["Luke", "lk luk"], ["John", "jn jhn joh"], ["Acts", "ac act"],
   ["Romans", "rom rm ro"], ["1 Corinthians", "1cor 1co"], ["2 Corinthians", "2cor 2co"], ["Galatians", "gal"],
   ["Ephesians", "eph ephes"], ["Philippians", "phil php pp"], ["Colossians", "col"], ["1 Thessalonians", "1thess 1thes 1th"],
   ["2 Thessalonians", "2thess 2thes 2th"], ["1 Timothy", "1tim 1ti"], ["2 Timothy", "2tim 2ti"], ["Titus", "tit"],
   ["Philemon", "philem phm phlm"], ["Hebrews", "heb"], ["James", "jas jm"], ["1 Peter", "1pet 1pe 1pt"], ["2 Peter", "2pet 2pe 2pt"],
   ["1 John", "1jn 1jo 1joh 1jhn"], ["2 John", "2jn 2jo 2joh 2jhn"], ["3 John", "3jn 3jo 3joh 3jhn"], ["Jude", "jud jude"],
   ["Revelation", "rev re rv revelations apocalypse"]].forEach(function (a) { a[1].split(" ").forEach(function (k) { ALIAS[k] = a[0]; }); });
  var ONE_CHAPTER = { "Obadiah": 1, "Philemon": 1, "2 John": 1, "3 John": 1, "Jude": 1 };
  function findBook(raw) {               // book number (1-66), or 0
    var s = raw.trim().replace(/^(first|1st|iii|ii|i|second|2nd|third|3rd)\s+/i, function (m, w) {
      w = w.toLowerCase();
      return (/^(i|first|1st)$/.test(w) ? "1" : /^(ii|second|2nd)$/.test(w) ? "2" : "3") + " ";
    });
    var key = norm(s);
    if (!key || !/[a-z]/.test(key)) return 0;
    var i, hit = 0, n = 0;
    if (ALIAS[key]) { for (i = 0; i < BOOKS.length; i++) if (BOOKS[i].n === ALIAS[key]) return i + 1; }
    for (i = 0; i < BOOKS.length; i++) {
      var full = norm(BOOKS[i].n);
      if (full === key) return i + 1;
      if (key.replace(/^\d/, "").length >= 2 && full.indexOf(key) === 0) { hit = i + 1; n++; }
    }
    return n === 1 ? hit : 0;
  }
  function looksLikeRef(q) { return /^\s*(?:[123]\s*)?[a-z][a-z.\s]*\d/i.test(q); }
  // Reads one or more references. Returns null if q has no book name in it; otherwise
  // { codes:[...], errors:[...] } where errors are sentences to show the reader.
  function parseRefs(q) {
    var text = q.replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\s+(?:to|through|thru)\s+/gi, "-").replace(/\s*-\s*/g, "-").trim();
    var segs = text.split(/\s*;\s*/), codes = [], errors = [], b = 0, any = false;
    for (var si = 0; si < segs.length; si++) {
      var seg = segs[si];
      if (!seg) continue;
      var m = /^((?:[123]\s*)?[a-z][a-z.\s]*?)?\s*(\d[\d\s:.,\-]*)?$/i.exec(seg);
      if (!m) { if (!any) return null; errors.push("\u201c" + esc(seg) + "\u201d is not a verse or passage."); continue; }
      if (m[1]) {
        b = findBook(m[1]);
        if (!b) {
          if (!any) return { codes: [], errors: ["There is no book of the Bible called \u201c" + esc(m[1].trim()) + ".\u201d Try a passage such as Mark 3:3-6."], noBook: true };
          errors.push("There is no book of the Bible called \u201c" + esc(m[1].trim()) + ".\u201d"); continue;
        }
      } else if (!b) return null;
      any = true;
      var bk = BOOKS[b - 1], nch = bk.c.length, single = !!ONE_CHAPTER[bk.n];
      if (!m[2]) {
        if (single) { codes.push(b + ".1"); continue; }
        errors.push("Add a chapter to " + esc(bk.n) + ", for example " + esc(bk.n) + " 1, or a verse such as " + esc(bk.n) + " 1:1.");
        continue;
      }
      var items = m[2].replace(/\s+/g, "").replace(/\./g, ":").split(","), curC = 0;
      for (var ii = 0; ii < items.length; ii++) {
        var it = items[ii], c, v, c2, v2, r;
        if (!it) continue;
        if ((r = /^(\d+):(\d+)-(\d+):(\d+)$/.exec(it))) { c = +r[1]; v = +r[2]; c2 = +r[3]; v2 = +r[4]; }
        else if ((r = /^(\d+):(\d+)(?:-(\d+))?$/.exec(it))) { c = +r[1]; v = +r[2]; c2 = c; v2 = r[3] ? +r[3] : v; }
        else if ((r = /^(\d+)(?:-(\d+))?$/.exec(it))) {
          if (single && !curC && it === "1" && items.length === 1) { codes.push(b + ".1"); continue; }   // "Jude 1" means the whole book
          if (curC || single) { c = c2 = curC || 1; v = +r[1]; v2 = r[2] ? +r[2] : v; }
          else {                                  // whole chapters
            c = +r[1]; c2 = r[2] ? +r[2] : c;
            if (c < 1 || c > nch) { errors.push(esc(bk.n) + " has " + nch + (nch === 1 ? " chapter." : " chapters.")); continue; }
            if (c2 < c || c2 > nch) { errors.push(esc(bk.n) + " has " + nch + " chapters, so " + esc(bk.n) + " " + c + "\u2013" + c2 + " can\u2019t be shown."); continue; }
            codes.push(b + "." + c + (c2 !== c ? "-" + c2 : "")); curC = 0; continue;
          }
        } else { errors.push("\u201c" + esc(it) + "\u201d is not a verse or passage."); continue; }
        if (c < 1 || c > nch) { errors.push(esc(bk.n) + " has " + nch + (nch === 1 ? " chapter." : " chapters.")); continue; }
        if (c2 > nch) { errors.push(esc(bk.n) + " has " + nch + " chapters."); continue; }
        if (c2 < c) { errors.push(esc(bk.n) + " " + esc(it.replace("-", "\u2013")) + " runs backwards."); continue; }
        var len = chapterLen(b, c), len2 = chapterLen(b, c2);
        if (v < 1 || v > len) { errors.push(esc(bk.n) + " " + c + " has " + len + " verses."); continue; }
        if (v2 > len2) v2 = len2;                 // e.g. Mark 3:3-99 shows to the end of the chapter
        if (c2 === c && v2 < v) { errors.push(esc(bk.n) + " " + c + ":" + v + "\u2013" + v2 + " runs backwards."); continue; }
        codes.push(b + "." + c + "." + v + (c2 !== c ? "-" + c2 + "." + v2 : v2 !== v ? "-" + v2 : ""));
        curC = c2;
      }
    }
    return any ? { codes: codes, errors: errors } : null;
  }
  function runRef(q, r) {
    setMark(null);
    var labels = r.codes.map(function (c) { return refLabel(parse(c)); });
    var note = r.errors.join(" ");
    if (!r.codes.length && !note) note = "Type a verse or passage such as Mark 3:3-6.";
    cur = { kind: "ref", title: labels.length ? labels.join("; ") : q, groups: null,
      flat: r.codes.map(function (c) { return { g: 0, code: c }; }), related: [], note: note, page: 1 };
    render();
  }

  // ---------- state + render ----------
  var cur = null, timer = null;   // { kind, title, groups:[[label,[codes]]], flat:[{g,code}], related:[], note, page }
  function setMark(terms, phrases) {
    var parts = (terms || []).map(function (t) { return "\\b" + termRe(t) + "[a-z\u2019']*"; })
      .concat((phrases || []).map(function (p) { return p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\b(the )?lord\b/g, function (m, the) { return the ? "(?:the lord|yahweh)" : "(?:lord|yahweh)"; }); }));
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
    if (cur.alt) h += '<p class="ts-alt">' + cur.alt.text + ' <button type="button" data-alt="' + cur.alt.kind + '">' + cur.alt.label + "</button></p>";
    if (cur.related && cur.related.length) {
      h += '<div class="ts-rel"><span>Related topics:</span>' + cur.related.map(function (r) {
        return '<button type="button" data-topic="' + esc(r) + '">' + esc(r) + "</button>";
      }).join("") + "</div>";
    }
    if (!total) { out.innerHTML = h; return; }
    h += '<div class="ts-hl" role="group" aria-label="Highlight colour"><b>Tap a verse to highlight it:</b>' +
      '<button type="button" class="ts-btn" data-color="g" aria-pressed="' + (color === "g") + '"><span class="ts-dot" style="background:#cdeec4"></span>Green</button>' +
      '<button type="button" class="ts-btn" data-color="b" aria-pressed="' + (color === "b") + '"><span class="ts-dot" style="background:#cfe4f8"></span>Blue</button>' +
      '<button type="button" class="ts-btn" data-color="p" aria-pressed="' + (color === "p") + '"><span class="ts-dot" style="background:#f9d5e5"></span>Pink</button>' +
      '<button type="button" class="ts-btn" data-act="clear">Clear highlights on this page</button></div>';
    var lastG = -1;
    items.forEach(function (it) {
      if (cur.groups && it.g !== lastG) {
        lastG = it.g;
        var label = cur.groups[it.g][0];
        if (label) h += '<h4 class="ts-grp">' + esc(label) + "</h4>";
      }
      var p = parse(it.code);
      if (p) h += passageHTML(p, cur.kind === "ref");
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

  function topicOf(idx) {            // follows a "see" entry to a topic that lists passages; null when there is none
    var t = TOPICS[idx];
    if (t[1].length) return { idx: idx, note: "" };
    for (var s = 0; s < t[2].length; s++) {
      var j = BYNAME[t[2][s].toLowerCase()];
      if (j != null && TOPICS[j][1].length) return { idx: j, note: "\u201c" + esc(t[0]) + "\u201d is listed under \u201c" + esc(TOPICS[j][0]) + ".\u201d" };
    }
    return null;
  }
  function several(q) { return q.trim().indexOf(" ") > 0; }
  function runTopic(q, idx) {
    var f = topicOf(idx);
    if (!f) return runWords(q);
    var shown = TOPICS[f.idx], note = f.note;
    if (!note && SYN[q.toLowerCase().trim()] && shown[0].toLowerCase() !== q.toLowerCase().trim()) note = "Showing the topic \u201c" + esc(shown[0]) + ".\u201d";
    setMark(null);
    var n = wordSearch(q).list.length;
    cur = { kind: "topic", q: q, topicIdx: idx, title: shown[0], groups: shown[1], flat: flatten(shown[1]), related: related(q, f.idx), note: note, page: 1,
      alt: n ? { kind: "words", text: "Also:", label: n + (n === 1 ? " verse uses " : " verses use ") + (several(q) ? "the words" : "the word") + " \u201c" + esc(q.replace(/"/g, "")) + "\u201d" } : null };
    render();
  }
  function runWords(q, topicIdx) {
    var r = wordSearch(q), note = "";
    setMark(r.terms, r.phrases);
    if (!r.list.length) note = "No verses use " + (several(q) ? "those words" : "that word") + ". Check the spelling, try fewer words, or try a topic such as forgiveness.";
    else if (r.lord) note = "\u201cLord\u201d also finds \u201cYahweh,\u201d the name the World English Bible uses where many Bibles print \u201cthe LORD.\u201d";
    var back = topicIdx != null ? topicOf(topicIdx) : null;
    cur = { kind: "words", q: q, topicIdx: topicIdx, title: "\u201c" + q.replace(/"/g, "") + "\u201d", groups: null,
      flat: r.list.map(function (c) { return { g: 0, code: c }; }),
      related: back || !TOPICS ? [] : related(q, null), note: note, page: 1,
      alt: back ? { kind: "topic", text: "Back to", label: "the topic \u201c" + esc(TOPICS[back.idx][0]) + "\u201d" } : null };
    render();
  }
  var lastQ = "";
  // One box: a verse or passage shows the passage; a topic's name shows the topic (with the verses that use the word one tap away);
  // anything else shows the verses that use the words. asTopic: a topic chosen from a list or a button.
  function search(q, asTopic) {
    q = (q || "").trim();
    clearTimeout(timer); lastQ = q;
    hideSugg();
    if (!q) { input.focus(); return; }
    msg("Searching\u2026 The first search loads the Bible text, which can take a few seconds.");
    loadWeb().then(function () {
      if (!asTopic && looksLikeRef(q)) {
        var r = parseRefs(q);
        // An unknown book name is searched as words, unless it is written like a verse (Johnn 3:16).
        if (r && r.noBook && !/\d\s*[:.]\s*\d/.test(q)) r = null;
        if (r) { runRef(q, r); return; }
      }
      return loadTopics().then(function () {
        var idx = asTopic ? findTopic(q) : (/"/.test(q) ? null : namedTopic(q));
        if (idx != null) runTopic(q, idx); else runWords(q);
      }, function () { topicsP = null; runWords(q); });
    }).then(function () { if (asTopic) top(); }, function () {
      msg("The search could not load. Please check your internet connection and try again.");
      webP = topicsP = null;
    });
  }

  // ---------- suggestions ----------
  var sel = -1;
  function hideSugg() { sugg.hidden = true; sugg.innerHTML = ""; sel = -1; input.setAttribute("aria-expanded", "false"); }
  function showSugg() {
    if (!NAMES || document.activeElement !== input || input.value.trim() === lastQ || looksLikeRef(input.value)) { hideSugg(); return; }
    var list = suggestions(input.value);
    if (!list.length) { hideSugg(); return; }
    sugg.innerHTML = list.map(function (t, i) {
      return '<li role="option" id="ts-o' + i + '"><button type="button" tabindex="-1" data-topic="' + esc(t.name) + '">' + esc(t.name) +
        (t.n ? "<small>" + t.n + (t.n === 1 ? " passage" : " passages") + "</small>" : "") + "</button></li>";
    }).join("");
    sugg.hidden = false; sel = -1; input.setAttribute("aria-expanded", "true");
  }
  input.addEventListener("focus", function () { loadTopics().then(showSugg, function () { topicsP = null; }); });
  input.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(function () { loadTopics().then(showSugg, function () { topicsP = null; }); }, 120);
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
      e.preventDefault(); input.value = opts[sel].getAttribute("data-topic"); search(input.value, true);
    } else if (e.key === "Escape") hideSugg();
  });
  document.addEventListener("click", function (e) { if (!host.querySelector(".ts-field").contains(e.target)) hideSugg(); });

  // ---------- events ----------
  form.addEventListener("submit", function (e) { e.preventDefault(); search(input.value); });
  host.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var b;
    if ((b = t.closest("[data-topic]"))) {
      e.preventDefault();
      input.value = b.getAttribute("data-topic");
      search(input.value, true); return;
    }
    if ((b = t.closest("[data-alt]")) && cur) {
      if (b.getAttribute("data-alt") === "words") runWords(cur.q, cur.topicIdx); else runTopic(cur.q, cur.topicIdx);
      top(); return;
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
