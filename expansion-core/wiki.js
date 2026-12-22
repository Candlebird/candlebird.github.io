function ph(img) {
  var s = document.createElement("span");
  s.className = "ph " + img.getAttribute("data-c") + (img.getAttribute("data-s") ? " " + img.getAttribute("data-s") : "");
  s.setAttribute("aria-hidden", "true");
  s.textContent = img.getAttribute("data-n");
  if (img.parentNode) img.parentNode.replaceChild(s, img);
}
// Search every item and recipe (the list is in search.js). onPick takes the reader to a result.
function finder(onPick) {
  var box = document.getElementById("find"), input = document.getElementById("find-q"),
      drop = document.getElementById("find-drop"), list = document.getElementById("find-list"),
      none = document.getElementById("find-none"), index = window.WIKI_INDEX, links = [], at = 0;
  if (!box || !index) return;
  box.hidden = false;

  // 0: the name starts with it, 1: a word starts with it, 2: every term starts a word, 3: anywhere.
  function rank(name, q, terms) {
    var words = " " + name.replace(/[^a-z0-9]+/g, " ");
    if (!terms.every(function (t) { return name.indexOf(t) !== -1; })) return -1;
    if (name.indexOf(q) === 0) return 0;
    if (words.indexOf(" " + q) !== -1) return 1;
    return terms.every(function (t) { return words.indexOf(" " + t) !== -1; }) ? 2 : 3;
  }
  function el(tag, text) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    return e;
  }
  function pic(x) {
    var p;
    if (x.i === null) {
      p = el("span", x.a);
      p.className = "ph " + x.c + " m";
      p.setAttribute("aria-hidden", "true");
      return p;
    }
    p = el("img");
    p.className = "ico m";
    p.alt = "";
    p.setAttribute("data-n", x.a);
    p.setAttribute("data-c", x.c);
    p.setAttribute("data-s", "m");
    p.onerror = function () { ph(p); };
    p.src = "icons/" + x.i + ".png";
    return p;
  }
  function select(i) {
    if (links[at]) links[at].setAttribute("aria-selected", "false");
    at = i;
    if (!links[at]) { input.removeAttribute("aria-activedescendant"); return; }
    links[at].setAttribute("aria-selected", "true");
    input.setAttribute("aria-activedescendant", links[at].id);
    links[at].scrollIntoView({ block: "nearest" });
  }
  function close() {
    drop.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }
  function run() {
    var q = input.value.toLowerCase().trim().replace(/\s+/g, " "), terms = q.split(" ");
    list.textContent = "";
    links = [];
    if (!q) { close(); return; }
    index.map(function (x) { return { x: x, r: rank(x.n.toLowerCase(), q, terms) }; })
      .filter(function (m) { return m.r >= 0; })
      .sort(function (a, b) {
        return a.r - b.r || a.x.n.localeCompare(b.x.n) || a.x.k.localeCompare(b.x.k);
      })
      .forEach(function (m, i) {
        var a = el("a"), text = el("span");
        a.href = m.x.u;
        a.id = "find-" + i;
        a.tabIndex = -1;
        a.setAttribute("role", "option");
        a.setAttribute("aria-selected", "false");
        text.appendChild(el("b", m.x.n));
        text.appendChild(el("small", m.x.k + " · " + m.x.w));
        a.appendChild(pic(m.x));
        a.appendChild(text);
        a.addEventListener("click", function (e) {
          if (e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          pick(m.x.u);
        });
        list.appendChild(a);
        links.push(a);
      });
    none.textContent = links.length ? "" : "No item or recipe matches “" + input.value.trim() + "”.";
    drop.hidden = false;
    input.setAttribute("aria-expanded", "true");
    drop.scrollTop = 0;
    at = 0;
    select(0);
  }
  function pick(url) {
    close();
    input.value = "";
    input.blur();
    onPick(url);
  }
  input.addEventListener("input", run);
  input.addEventListener("focus", run);
  input.addEventListener("keydown", function (e) {
    if (e.isComposing) return;
    if (e.key === "Escape") {
      e.preventDefault();
      if (drop.hidden) { input.value = ""; input.blur(); } else close();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (drop.hidden) run();
      else if (links.length) select((at + (e.key === "ArrowDown" ? 1 : links.length - 1)) % links.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (!drop.hidden && links[at]) pick(links[at].getAttribute("href"));
    }
  });
  // Keep the focus in the input while a result is being pressed.
  drop.addEventListener("mousedown", function (e) { e.preventDefault(); });
  input.addEventListener("blur", close);
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    e.preventDefault();
    input.focus();
    input.select();
  });
}

document.addEventListener("DOMContentLoaded", function () {
  var page = document.body.getAttribute("data-page");
  if (page !== "items" && page !== "recipes") {
    finder(function (url) { location.href = url; });
    return;
  }
  var q = document.getElementById("q"), f = document.getElementById("f"),
      count = document.getElementById("count"), none = document.getElementById("none");
  var rows = page === "items"
    ? Array.prototype.slice.call(document.querySelectorAll(".item"))
    : Array.prototype.slice.call(document.querySelectorAll(".recipe"));
  var secs = Array.prototype.slice.call(document.querySelectorAll(".rsec"));
  function run() {
    var terms = q.value.toLowerCase().split(/\s+/).filter(Boolean), fv = f.value, shown = 0;
    rows.forEach(function (r) {
      var key = page === "items" ? r.getAttribute("data-type") : r.closest(".rsec").getAttribute("data-table");
      var hay = r.getAttribute("data-q") || "";
      var ok = (!fv || key === fv) && terms.every(function (t) { return hay.indexOf(t) !== -1; });
      r.hidden = !ok;
      if (ok) shown++;
    });
    secs.forEach(function (s) {
      s.hidden = !s.querySelector(".recipe:not([hidden])");
      if (terms.length || fv) s.open = true;
    });
    count.textContent = shown + (page === "items" ? " items" : " recipes");
    none.hidden = shown !== 0;
  }
  var all = Array.prototype.slice.call(document.querySelectorAll("details"));
  document.getElementById("ex").addEventListener("click", function () { all.forEach(function (d) { d.open = true; }); });
  document.getElementById("co").addEventListener("click", function () {
    all.forEach(function (d) { if (!d.classList.contains("rsec")) d.open = false; });
  });
  function openHash() {
    if (!location.hash) return;
    var el = document.getElementById(location.hash.slice(1));
    if (!el) return;
    // A page filter must not hide the card or row we were sent to.
    if (el.hidden || (el.closest(".rsec") || el).hidden) { q.value = ""; f.value = ""; run(); }
    for (var p = el; p; p = p.parentElement) if (p.tagName === "DETAILS") p.open = true;
    if (el.scrollIntoView) el.scrollIntoView();
  }
  window.addEventListener("hashchange", openHash);
  q.addEventListener("input", run);
  f.addEventListener("change", run);
  run();
  openHash();
  finder(function (url) {
    var parts = url.split("#");
    if (parts[0] !== page + ".html") location.href = url;
    else if (location.hash === "#" + parts[1]) openHash();
    else location.hash = parts[1];
  });
});
