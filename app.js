(function () {
  "use strict";

  var DATA_URL = "https://raw.githubusercontent.com/fredrikht-hub/morning-briefing-data/main/latest.json";

  var CATEGORY_ORDER = ["MAKRO", "MARKEDER", "TEKNOLOGI", "ENERGI_RAAVARER", "GEOPOLITIKK", "NORGE", "VILLKORT"];
  var CATEGORY_LABELS = {
    MAKRO: "Makro",
    MARKEDER: "Markeder",
    TEKNOLOGI: "Teknologi",
    ENERGI_RAAVARER: "Energi og råvarer",
    GEOPOLITIKK: "Geopolitikk",
    NORGE: "Norge",
    VILLKORT: "Villkort"
  };

  var SHOW_LIMIT = 6;
  var VILLKORT_KEY = "VILLKORT";

  var app = document.getElementById("app");

  function el(tag, opts) {
    var node = document.createElement(tag);
    opts = opts || {};
    if (opts.className) {
      node.className = opts.className;
    }
    if (opts.text !== undefined) {
      node.textContent = opts.text;
    }
    if (opts.attrs) {
      for (var k in opts.attrs) {
        node.setAttribute(k, opts.attrs[k]);
      }
    }
    return node;
  }

  function buildStoryItem(item, index) {
    var li = document.createElement("li");

    var a = el("a", {
      className: "story" + (index === undefined ? " story--plain" : ""),
      attrs: {
        href: item.lenke || "#",
        target: "_blank",
        rel: "noopener"
      }
    });

    var inner = el("div", { className: "story-inner" });

    if (index !== undefined) {
      var num = index < 10 ? "0" + index : String(index);
      inner.appendChild(el("span", { className: "story-number", text: num }));
    }

    var body = el("div", { className: "story-body" });

    var title = el("p", { className: "story-title" });
    title.appendChild(document.createTextNode(item.tittel || ""));
    if (item.engelsk_kilde) {
      title.appendChild(document.createTextNode(" "));
      title.appendChild(el("span", { className: "story-en", text: "(EN)" }));
    }
    body.appendChild(title);

    var metaParts = [];
    if (item.kilde) {
      metaParts.push(item.kilde);
    }
    if (item.tid) {
      metaParts.push(item.tid);
    }
    body.appendChild(el("p", { className: "story-meta", text: metaParts.join(" · ") }));

    inner.appendChild(body);
    a.appendChild(inner);
    li.appendChild(a);
    return li;
  }

  function buildStoryList(items, numbered) {
    var ul = el("ul", { className: "story-list" });
    items.forEach(function (item, i) {
      ul.appendChild(buildStoryItem(item, numbered ? i + 1 : undefined));
    });
    return ul;
  }

  function renderDagensFokus(items) {
    var section = el("section");
    section.appendChild(el("h2", { className: "section-heading", text: "Dagens fokus" }));
    section.appendChild(buildStoryList(items, true));
    return section;
  }

  function renderCategory(key, items) {
    var label = CATEGORY_LABELS[key] || key;
    var isVillkort = key === VILLKORT_KEY;

    var section = el("section", { className: "category" });
    var body = el("div", { className: "category-body" });
    var heading;

    if (isVillkort) {
      heading = el("button", {
        className: "section-heading is-toggle",
        attrs: {
          type: "button",
          "aria-expanded": "false"
        }
      });

      var labelWrap = el("span");
      labelWrap.appendChild(document.createTextNode(label + " "));
      labelWrap.appendChild(el("span", { className: "count", text: "(" + items.length + ")" }));
      heading.appendChild(labelWrap);
      heading.appendChild(el("span", { className: "chevron", text: "▸" }));

      body.hidden = true;
      body.appendChild(buildStoryList(items, false));

      heading.addEventListener("click", function () {
        var open = heading.classList.toggle("is-open");
        heading.setAttribute("aria-expanded", open ? "true" : "false");
        body.hidden = !open;
      });
    } else {
      heading = el("h2", { className: "section-heading" });
      heading.appendChild(document.createTextNode(label + " "));
      heading.appendChild(el("span", { className: "count", text: "(" + items.length + ")" }));

      var visible = items.slice(0, SHOW_LIMIT);
      var rest = items.slice(SHOW_LIMIT);

      body.appendChild(buildStoryList(visible, false));

      if (rest.length > 0) {
        var btn = el("button", {
          className: "show-more",
          text: "Vis alle (" + items.length + ")",
          attrs: { type: "button" }
        });

        btn.addEventListener("click", function () {
          var restList = buildStoryList(rest, false);
          while (restList.firstChild) {
            body.insertBefore(restList.firstChild, btn);
          }
          btn.remove();
        });

        body.appendChild(btn);
      }
    }

    section.appendChild(heading);
    section.appendChild(body);
    return section;
  }

  function render(data) {
    app.innerHTML = "";

    app.appendChild(el("p", { className: "page-date", text: data.dato_norsk || "" }));

    if (Array.isArray(data.dagens_fokus) && data.dagens_fokus.length > 0) {
      app.appendChild(renderDagensFokus(data.dagens_fokus));
    }

    var kategorier = data.kategorier || {};
    CATEGORY_ORDER.forEach(function (key) {
      var items = kategorier[key];
      if (Array.isArray(items) && items.length > 0) {
        app.appendChild(renderCategory(key, items));
      }
    });
  }

  function renderStatus(text, isError) {
    app.innerHTML = "";
    app.appendChild(el("p", { className: "status" + (isError ? " is-error" : ""), text: text }));
  }

  function load() {
    renderStatus("Laster …");

    fetch(DATA_URL, { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) {
          throw new Error("HTTP " + res.status);
        }
        return res.json();
      })
      .then(render)
      .catch(function (err) {
        console.error("Kunne ikke hente briefing:", err);
        renderStatus("Kunne ikke laste briefingen. Sjekk tilkoblingen og prøv igjen.", true);
      });
  }

  load();
})();
