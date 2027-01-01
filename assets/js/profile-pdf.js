(function () {
  "use strict";

  var PDFMAKE_SOURCES = [
    {
      core: "https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.12/pdfmake.min.js",
      fonts: "https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.12/vfs_fonts.min.js"
    },
    {
      core: "https://cdn.jsdelivr.net/npm/pdfmake@0.2.12/build/pdfmake.min.js",
      fonts: "https://cdn.jsdelivr.net/npm/pdfmake@0.2.12/build/vfs_fonts.js"
    }
  ];

  var COLORS = {
    navyDark: "#000000",
    navy: "#750014",
    accent: "#750014",
    emerald: "#212326",
    text: "#212326",
    textSecondary: "#40464c",
    muted: "#626a73",
    border: "#b8c2cc",
    borderLight: "#dde1e6",
    surface: "#f2f4f8",
    headerBg: "#f2f4f8"
  };

  var CONTENT_WIDTH = 515; // A4 (595.28pt) - left(40) - right(40)
  var pdfMakeLoadPromise = null;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[src="' + src + '"]');
      if (existing && existing.getAttribute("data-loaded") === "true") {
        resolve();
        return;
      }
      var script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = function () {
        script.setAttribute("data-loaded", "true");
        resolve();
      };
      script.onerror = function () {
        reject(new Error("Failed to load " + src));
      };
      document.head.appendChild(script);
    });
  }

  function ensurePdfMake() {
    if (window.pdfMake && window.pdfMake.createPdf && window.pdfMake.vfs) {
      return Promise.resolve(window.pdfMake);
    }
    if (pdfMakeLoadPromise) {
      return pdfMakeLoadPromise;
    }

    var attempt = function (index) {
      if (index >= PDFMAKE_SOURCES.length) {
        return Promise.reject(new Error("Unable to load PDF library from CDN."));
      }
      var pair = PDFMAKE_SOURCES[index];
      return loadScript(pair.core)
        .then(function () {
          return loadScript(pair.fonts);
        })
        .then(function () {
          if (window.pdfMake && window.pdfMake.createPdf) {
            if (!window.pdfMake.vfs && window.vfs) {
              window.pdfMake.vfs = window.vfs;
            }
            if (window.pdfMake.vfs) {
              return window.pdfMake;
            }
          }
          throw new Error("pdfMake initialized without virtual font system.");
        })
        .catch(function () {
          return attempt(index + 1);
        });
    };

    pdfMakeLoadPromise = attempt(0).catch(function (err) {
      pdfMakeLoadPromise = null;
      throw err;
    });

    return pdfMakeLoadPromise;
  }

  function isIconNode(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = el.tagName;
    if (tag === "SVG") return true;
    if (tag === "I" || tag === "SPAN") {
      var cls = el.className || "";
      if (typeof cls === "string" && /\b(fa|fas|far|fab|fal|ai)\b/.test(cls)) {
        return true;
      }
      if (el.getAttribute("aria-hidden") === "true" && !cleanText(el.textContent)) {
        return true;
      }
    }
    return false;
  }

  function cleanText(str) {
    return (str || "").replace(/\s+/g, " ").trim();
  }

  function extractInlineRuns(node, inherited) {
    var runs = [];
    var base = inherited || {};

    function walk(current, style) {
      if (!current) return;

      if (current.nodeType === 3) {
        var raw = current.nodeValue || "";
        var normalized = raw.replace(/[\r\n\t]+/g, " ").replace(/ {2,}/g, " ");
        if (runs.length > 0 && runs[runs.length - 1].text === "\n") {
          normalized = normalized.replace(/^ +/, "");
        }
        if (!normalized) return;
        if (normalized === " " && runs.length === 0) return;

        var chunk = { text: normalized };
        if (style.bold) chunk.bold = true;
        if (style.italics) chunk.italics = true;
        if (style.color) chunk.color = style.color;
        if (style.link) {
          chunk.link = style.link;
          chunk.color = style.color || COLORS.accent;
          chunk.decoration = "underline";
        }
        if (style.decoration) chunk.decoration = style.decoration;
        runs.push(chunk);
        return;
      }

      if (current.nodeType !== 1) return;
      if (isIconNode(current)) return;
      if (current.hasAttribute("data-pdf-ignore") || current.classList.contains("no-pdf")) {
        return;
      }

      var nextStyle = {
        bold: style.bold,
        italics: style.italics,
        color: style.color,
        link: style.link,
        decoration: style.decoration
      };

      var tag = current.tagName;
      if (tag === "STRONG" || tag === "B") {
        nextStyle.bold = true;
        if (current.classList.contains("pub-author-self")) {
          nextStyle.color = COLORS.navyDark;
        }
      } else if (tag === "EM" || tag === "I") {
        nextStyle.italics = true;
      } else if (tag === "A") {
        var href = current.getAttribute("href") || "";
        if (href && href.charAt(0) !== "#") {
          nextStyle.link = current.href || href;
          nextStyle.color = COLORS.accent;
        }
      } else if (tag === "BR") {
        runs.push({ text: "\n" });
        return;
      }

      var children = current.childNodes;
      for (var i = 0; i < children.length; i++) {
        walk(children[i], nextStyle);
      }
    }

    var children = node.childNodes;
    for (var i = 0; i < children.length; i++) {
      walk(children[i], base);
    }

    // Trim leading/trailing pure whitespace chunks cleanly
    while (runs.length > 0 && typeof runs[0].text === "string") {
      runs[0].text = runs[0].text.replace(/^ +/, "");
      if (runs[0].text === "") {
        runs.shift();
      } else {
        break;
      }
    }
    while (runs.length > 0 && typeof runs[runs.length - 1].text === "string") {
      runs[runs.length - 1].text = runs[runs.length - 1].text.replace(/ +$/, "");
      if (runs[runs.length - 1].text === "") {
        runs.pop();
      } else {
        break;
      }
    }

    return runs;
  }

  function loadCircularAvatarDataUrl(imgEl) {
    return new Promise(function (resolve) {
      if (!imgEl || !imgEl.getAttribute("src")) {
        resolve(null);
        return;
      }

      var renderToCanvas = function (image) {
        try {
          var size = 240;
          var canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          var ctx = canvas.getContext("2d");

          var w = image.naturalWidth || image.width;
          var h = image.naturalHeight || image.height;
          if (!w || !h) {
            resolve(null);
            return;
          }

          // Center square crop biased gently toward subject portrait framing
          var cropSize = Math.min(w, h);
          var sx = Math.max(0, (w - cropSize) / 2);
          var sy = h > w ? Math.round((h - cropSize) * 0.68) : 0;

          ctx.save();
          ctx.beginPath();
          ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
          ctx.closePath();
          ctx.fillStyle = "#f2f4f8";
          ctx.fill();
          ctx.clip();

          ctx.drawImage(image, sx, sy, cropSize, cropSize, 4, 4, size - 8, size - 8);
          ctx.restore();

          // Subtle ring border
          ctx.beginPath();
          ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
          ctx.lineWidth = 4;
          ctx.strokeStyle = "#b8c2cc";
          ctx.stroke();

          resolve(canvas.toDataURL("image/png"));
        } catch (_err) {
          resolve(null);
        }
      };

      if (imgEl.complete && imgEl.naturalWidth > 0) {
        renderToCanvas(imgEl);
        return;
      }

      var probe = new Image();
      probe.crossOrigin = "anonymous";
      probe.onload = function () {
        renderToCanvas(probe);
      };
      probe.onerror = function () {
        resolve(null);
      };
      probe.src = imgEl.src;
    });
  }

  function extractProfileHeaderData() {
    var box = document.querySelector("[data-pdf-profile]") || document.querySelector(".profile_box");
    var data = {
      name: cleanText(document.title.split(" - ")[0]) || "Academic Profile",
      bio: "",
      description: "",
      meta: [],
      links: [],
      avatarEl: null
    };

    if (!box) return data;

    var nameEl = box.querySelector("[data-pdf-name]") || box.querySelector(".author__name");
    var bioEl = box.querySelector("[data-pdf-bio]") || box.querySelector(".author__bio");
    var descEl = box.querySelector("[data-pdf-description]") || box.querySelector(".author__tagline");
    data.avatarEl = box.querySelector("[data-pdf-avatar]") || box.querySelector(".author__avatar img");

    if (nameEl) data.name = cleanText(nameEl.textContent) || data.name;
    if (bioEl) data.bio = cleanText(bioEl.textContent);
    if (descEl) data.description = cleanText(descEl.textContent);

    var metaNodes = box.querySelectorAll("[data-pdf-meta]");
    for (var i = 0; i < metaNodes.length; i++) {
      var val = cleanText(metaNodes[i].textContent);
      if (val) data.meta.push(val);
    }

    var linkNodes = box.querySelectorAll(".author__urls a[data-pdf-link]");
    for (var j = 0; j < linkNodes.length; j++) {
      var a = linkNodes[j];
      var label = a.getAttribute("data-pdf-link") || cleanText(a.textContent);
      var displayVal = a.getAttribute("data-pdf-value") || label;
      var href = a.href || a.getAttribute("href");
      if (href) {
        data.links.push({
          label: label,
          display: displayVal,
          href: href
        });
      }
    }

    return data;
  }

  function buildHeaderBlock(profile, avatarDataUrl) {
    var leftStack = [
      {
        text: profile.name,
        fontSize: 20,
        bold: true,
        color: COLORS.navyDark,
        margin: [0, 0, 0, 2]
      }
    ];

    var subtitleText = "";
    if (profile.description && profile.bio) {
      var bioWords = profile.bio.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ");
      var descLower = profile.description.toLowerCase();
      var overlaps = bioWords.every(function (w) {
        return !w || descLower.indexOf(w) !== -1;
      });
      subtitleText = overlaps ? profile.description : profile.bio + "  —  " + profile.description;
    } else {
      subtitleText = profile.description || profile.bio;
    }
    if (subtitleText) {
      leftStack.push({
        text: subtitleText,
        fontSize: 9.8,
        color: COLORS.accent,
        bold: true,
        margin: [0, 0, 0, 4]
      });
    }

    if (profile.meta.length > 0) {
      leftStack.push({
        text: profile.meta.join("   •   "),
        fontSize: 9,
        color: COLORS.textSecondary,
        margin: [0, 0, 0, 5]
      });
    }

    if (profile.links.length > 0) {
      var linkRuns = [];
      for (var i = 0; i < profile.links.length; i++) {
        var item = profile.links[i];
        if (i > 0) {
          linkRuns.push({ text: "   |   ", color: COLORS.border });
        }
        var labelText =
          item.display && item.display !== item.label
            ? item.label + ": " + item.display
            : item.label;
        linkRuns.push({
          text: labelText,
          link: item.href,
          color: COLORS.accent,
          decoration: "underline"
        });
      }
      leftStack.push({
        text: linkRuns,
        fontSize: 8.4,
        lineHeight: 1.4
      });
    }

    var columns = [{ width: "*", stack: leftStack }];
    if (avatarDataUrl) {
      columns.push({
        width: 68,
        image: avatarDataUrl,
        fit: [64, 64],
        alignment: "right"
      });
    }

    return {
      stack: [
        {
          columns: columns,
          columnGap: 12
        },
        {
          canvas: [
            {
              type: "line",
              x1: 0,
              y1: 0,
              x2: CONTENT_WIDTH,
              y2: 0,
              lineWidth: 1.5,
              lineColor: COLORS.accent
            }
          ],
          margin: [0, 9, 0, 8]
        }
      ]
    };
  }

  function buildSectionHeading(text) {
    return {
      headlineLevel: 1,
      unbreakable: true,
      margin: [0, 11, 0, 6],
      stack: [
        {
          text: text.toUpperCase(),
          fontSize: 10.8,
          bold: true,
          color: COLORS.navyDark,
          characterSpacing: 0.5,
          margin: [0, 0, 0, 3]
        },
        {
          canvas: [
            {
              type: "line",
              x1: 0,
              y1: 0,
              x2: CONTENT_WIDTH,
              y2: 0,
              lineWidth: 0.75,
              lineColor: COLORS.border
            }
          ]
        }
      ]
    };
  }

  function buildSubHeading(text) {
    return {
      headlineLevel: 2,
      text: text,
      fontSize: 9.8,
      bold: true,
      color: COLORS.navy,
      margin: [0, 7, 0, 4]
    };
  }

  function buildMetaGridBlock(el) {
    var items = el.querySelectorAll(".profile-meta-item");
    if (!items.length) return null;

    var rows = [];
    var buffer = [];

    var makeCell = function (itemEl, colSpan) {
      var label = cleanText((itemEl.querySelector(".profile-meta-label") || {}).textContent);
      var valEl = itemEl.querySelector(".profile-meta-value");
      var valRuns = valEl ? extractInlineRuns(valEl) : [];
      var cell = {
        stack: [
          {
            text: label.toUpperCase(),
            fontSize: 7.2,
            bold: true,
            color: COLORS.muted,
            margin: [0, 0, 0, 1.5]
          },
          {
            text: valRuns.length ? valRuns : cleanText(valEl ? valEl.textContent : ""),
            fontSize: 8.8,
            color: COLORS.text,
            lineHeight: 1.3
          }
        ],
        fillColor: COLORS.surface,
        margin: [4, 3, 4, 3]
      };
      if (colSpan > 1) {
        cell.colSpan = colSpan;
      }
      return cell;
    };

    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var isWide = item.classList.contains("profile-meta-item--wide");
      if (isWide) {
        if (buffer.length === 1) {
          buffer.push({ text: "", fillColor: COLORS.surface });
          rows.push(buffer);
          buffer = [];
        }
        rows.push([makeCell(item, 2), {}]);
      } else {
        buffer.push(makeCell(item, 1));
        if (buffer.length === 2) {
          rows.push(buffer);
          buffer = [];
        }
      }
    }

    if (buffer.length === 1) {
      buffer.push({ text: "", fillColor: COLORS.surface });
      rows.push(buffer);
    }

    return {
      unbreakable: true,
      margin: [0, 4, 0, 6],
      table: {
        widths: ["50%", "50%"],
        dontBreakRows: true,
        body: rows
      },
      layout: {
        hLineWidth: function (i, node) {
          return i === 0 || i === node.table.body.length ? 0.6 : 0.4;
        },
        vLineWidth: function (i, node) {
          return i === 0 || i === node.table.widths.length ? 0.6 : 0;
        },
        hLineColor: function () {
          return COLORS.borderLight;
        },
        vLineColor: function () {
          return COLORS.borderLight;
        },
        paddingLeft: function () {
          return 5;
        },
        paddingRight: function () {
          return 5;
        },
        paddingTop: function () {
          return 3;
        },
        paddingBottom: function () {
          return 3;
        }
      }
    };
  }

  function buildBadgesRun(containerEl) {
    var badges = containerEl.querySelectorAll(".cv-badge");
    if (!badges.length) return null;

    var runs = [];
    for (var i = 0; i < badges.length; i++) {
      var badge = badges[i];
      var text = cleanText(badge.textContent);
      if (!text) continue;
      if (runs.length > 0) {
        runs.push({ text: "   •   ", color: COLORS.border });
      }
      var run = { text: text, fontSize: 8.2 };
      if (badge.classList.contains("cv-badge--accent")) {
        run.bold = true;
        run.color = COLORS.emerald;
      } else if (badge.classList.contains("cv-badge--primary")) {
        run.bold = true;
        run.color = COLORS.accent;
      } else {
        run.color = COLORS.muted;
      }
      runs.push(run);
    }

    if (!runs.length) return null;
    return {
      text: runs,
      margin: [0, 3, 0, 0],
      lineHeight: 1.35
    };
  }

  function buildEntryBlock(el) {
    var stack = [];
    var titleEl = el.querySelector(".cv-entry__title");
    var dateEl = el.querySelector(".cv-entry__date");
    var actionEl = el.querySelector(".cv-entry__action a");
    var subtitleEl = el.querySelector(".cv-entry__subtitle");
    var vnEl = el.querySelector(".cv-entry__vn-title");
    var metaEl = el.querySelector(".cv-entry__meta");
    var descEl = el.querySelector(".cv-entry__desc");
    var badgesEl = el.querySelector(".cv-entry__badges");

    if (titleEl) {
      var headerCols = [
        {
          width: "*",
          text: extractInlineRuns(titleEl, { bold: true, color: COLORS.navyDark }),
          fontSize: 9.6,
          lineHeight: 1.3
        }
      ];

      if (dateEl) {
        headerCols.push({
          width: 96,
          text: cleanText(dateEl.textContent),
          fontSize: 8.4,
          bold: true,
          color: COLORS.accent,
          alignment: "right",
          noWrap: true
        });
      } else if (actionEl) {
        headerCols.push({
          width: "auto",
          text: cleanText(actionEl.textContent) + " (" + (actionEl.href || "") + ")",
          link: actionEl.href,
          fontSize: 8.2,
          color: COLORS.accent,
          decoration: "underline",
          alignment: "right"
        });
      }

      stack.push({
        columns: headerCols,
        columnGap: 10
      });
    }

    if (subtitleEl) {
      stack.push({
        text: extractInlineRuns(subtitleEl),
        fontSize: 8.9,
        color: COLORS.textSecondary,
        bold: true,
        margin: [0, 2, 0, 0]
      });
    }

    if (vnEl) {
      stack.push({
        text: cleanText(vnEl.textContent),
        fontSize: 8.4,
        italics: true,
        color: COLORS.muted,
        margin: [0, 2, 0, 0],
        lineHeight: 1.35
      });
    }

    if (metaEl) {
      var spans = metaEl.querySelectorAll("span");
      var metaRuns = [];
      for (var i = 0; i < spans.length; i++) {
        if (i > 0) metaRuns.push({ text: "   |   ", color: COLORS.border });
        var subRuns = extractInlineRuns(spans[i]);
        for (var k = 0; k < subRuns.length; k++) {
          metaRuns.push(subRuns[k]);
        }
      }
      if (metaRuns.length) {
        stack.push({
          text: metaRuns,
          fontSize: 8.5,
          color: COLORS.textSecondary,
          margin: [0, 2.5, 0, 0]
        });
      }
    }

    if (descEl) {
      var descRuns = extractInlineRuns(descEl);
      if (descRuns.length) {
        stack.push({
          text: descRuns,
          fontSize: 8.9,
          color: COLORS.text,
          margin: [0, 3, 0, 0],
          lineHeight: 1.38
        });
      }
    }

    if (badgesEl) {
      var badgeNode = buildBadgesRun(badgesEl);
      if (badgeNode) stack.push(badgeNode);
    }

    if (!stack.length) return null;

    return {
      unbreakable: true,
      margin: [0, 0, 0, 6],
      table: {
        widths: ["*"],
        body: [
          [
            {
              stack: stack,
              fillColor: "#ffffff"
            }
          ]
        ]
      },
      layout: {
        hLineWidth: function () {
          return 0.5;
        },
        vLineWidth: function (i) {
          return i === 0 ? 2 : 0.5;
        },
        hLineColor: function () {
          return COLORS.borderLight;
        },
        vLineColor: function (i) {
          return i === 0 ? COLORS.accent : COLORS.borderLight;
        },
        paddingLeft: function () {
          return 9;
        },
        paddingRight: function () {
          return 8;
        },
        paddingTop: function () {
          return 5.5;
        },
        paddingBottom: function () {
          return 5.5;
        }
      }
    };
  }

  function buildTagsBlock(el) {
    var tags = el.querySelectorAll(".skill-tag");
    if (!tags.length) return null;

    var runs = [];
    for (var i = 0; i < tags.length; i++) {
      var text = cleanText(tags[i].textContent);
      if (!text) continue;
      if (runs.length > 0) {
        runs.push({ text: "   •   ", color: COLORS.border });
      }
      runs.push({ text: text, color: COLORS.navy, bold: true });
    }

    return {
      text: runs,
      fontSize: 9,
      lineHeight: 1.5,
      margin: [0, 2, 0, 5]
    };
  }

  function buildPubListBlock(el) {
    var items = el.querySelectorAll(":scope > li");
    if (!items.length) return [];

    var nodes = [];
    for (var i = 0; i < items.length; i++) {
      var li = items[i];
      var citeEl = li.querySelector(".pub-item__citation") || li;
      var badgesEl = li.querySelector(".cv-entry__badges");

      var rightStack = [
        {
          text: extractInlineRuns(citeEl),
          fontSize: 9,
          color: COLORS.text,
          lineHeight: 1.4
        }
      ];

      if (badgesEl) {
        var badgeLine = buildBadgesRun(badgesEl);
        if (badgeLine) rightStack.push(badgeLine);
      }

      nodes.push({
        unbreakable: true,
        margin: [0, 0, 0, 6],
        columns: [
          {
            width: 20,
            text: "[" + (i + 1) + "]",
            fontSize: 8.6,
            bold: true,
            color: COLORS.accent
          },
          {
            width: "*",
            stack: rightStack
          }
        ],
        columnGap: 4
      });
    }

    return nodes;
  }

  function buildTableBlock(tableEl) {
    var rows = tableEl.querySelectorAll("tr");
    if (!rows.length) return null;

    var body = [];
    var headerCount = 0;
    var maxCols = 0;

    for (var r = 0; r < rows.length; r++) {
      var cells = rows[r].querySelectorAll("th, td");
      if (!cells.length) continue;
      if (cells.length > maxCols) maxCols = cells.length;

      var isHeader = rows[r].parentNode && rows[r].parentNode.tagName === "THEAD";
      if (isHeader) headerCount++;

      var rowData = [];
      for (var c = 0; c < cells.length; c++) {
        var runs = extractInlineRuns(cells[c]);
        rowData.push({
          text: runs.length ? runs : cleanText(cells[c].textContent),
          fontSize: 8.8,
          bold: isHeader || cells[c].tagName === "TH",
          color: isHeader ? COLORS.navyDark : COLORS.text,
          fillColor: isHeader ? COLORS.headerBg : r % 2 === 0 ? "#ffffff" : COLORS.surface
        });
      }
      body.push(rowData);
    }

    if (!body.length || maxCols === 0) return null;

    // Normalize row lengths
    for (var i = 0; i < body.length; i++) {
      while (body[i].length < maxCols) {
        body[i].push({ text: "" });
      }
    }

    var widths = [];
    for (var w = 0; w < maxCols; w++) {
      widths.push(w === 0 ? "24%" : "*");
    }

    return {
      unbreakable: body.length <= 6,
      margin: [0, 3, 0, 7],
      table: {
        headerRows: headerCount,
        dontBreakRows: true,
        widths: widths,
        body: body
      },
      layout: {
        hLineWidth: function () {
          return 0.5;
        },
        vLineWidth: function () {
          return 0.4;
        },
        hLineColor: function () {
          return COLORS.borderLight;
        },
        vLineColor: function () {
          return COLORS.borderLight;
        },
        paddingLeft: function () {
          return 7;
        },
        paddingRight: function () {
          return 7;
        },
        paddingTop: function () {
          return 4.5;
        },
        paddingBottom: function () {
          return 4.5;
        }
      }
    };
  }

  function buildGenericList(el, ordered) {
    var items = el.querySelectorAll(":scope > li");
    var list = [];
    for (var i = 0; i < items.length; i++) {
      var runs = extractInlineRuns(items[i]);
      if (runs.length) {
        list.push({
          text: runs,
          fontSize: 9.2,
          color: COLORS.text,
          lineHeight: 1.4,
          margin: [0, 0, 0, 2.5]
        });
      }
    }
    if (!list.length) return null;
    var node = { margin: [0, 2, 0, 6] };
    node[ordered ? "ol" : "ul"] = list;
    return node;
  }

  function buildPaperBoxBlock(el) {
    var stack = [];
    var titleEl = el.querySelector(".paper-box-title");
    var authorsEl = el.querySelector(".paper-box-authors");
    var venueEl = el.querySelector(".paper-box-venue");
    var vnEl = el.querySelector(".paper-box-vn");
    var actionsEl = el.querySelector(".paper-box-actions");
    var bulletEls = el.querySelectorAll(".paper-box-bullets li");
    var badgeRibbonEl = el.querySelector(".paper-box-image .badge");
    var rightDate = el.getAttribute("data-pdf-date") || (badgeRibbonEl ? cleanText(badgeRibbonEl.textContent) : "");

    if (titleEl) {
      var headerCols = [
        {
          width: "*",
          text: extractInlineRuns(titleEl, { bold: true, color: COLORS.navyDark }),
          fontSize: 9.5,
          lineHeight: 1.32
        }
      ];
      if (rightDate) {
        headerCols.push({
          width: 96,
          text: rightDate,
          fontSize: 8.3,
          bold: true,
          color: COLORS.accent,
          alignment: "right",
          noWrap: true
        });
      }
      stack.push({
        columns: headerCols,
        columnGap: 10
      });
    }

    if (authorsEl) {
      var authorRuns = extractInlineRuns(authorsEl);
      if (authorRuns.length) {
        stack.push({
          text: authorRuns,
          fontSize: 8.8,
          color: COLORS.textSecondary,
          margin: [0, 2, 0, 0],
          lineHeight: 1.35
        });
      }
    }

    if (venueEl) {
      var venueRuns = extractInlineRuns(venueEl);
      if (venueRuns.length) {
        stack.push({
          text: venueRuns,
          fontSize: 8.6,
          color: COLORS.muted,
          margin: [0, 1.5, 0, 0],
          lineHeight: 1.35
        });
      }
    }

    if (vnEl) {
      stack.push({
        text: cleanText(vnEl.textContent),
        fontSize: 8.3,
        italics: true,
        color: COLORS.muted,
        margin: [0, 2, 0, 0],
        lineHeight: 1.35
      });
    }

    if (bulletEls && bulletEls.length) {
      var ulItems = [];
      for (var b = 0; b < bulletEls.length; b++) {
        var bRuns = extractInlineRuns(bulletEls[b]);
        if (bRuns.length) {
          ulItems.push({
            text: bRuns,
            fontSize: 8.6,
            color: COLORS.text,
            lineHeight: 1.38
          });
        }
      }
      if (ulItems.length) {
        stack.push({
          ul: ulItems,
          margin: [4, 3, 0, 0]
        });
      }
    }

    if (actionsEl) {
      var actionRuns = [];
      var actionChildren = actionsEl.children;
      for (var c = 0; c < actionChildren.length; c++) {
        var child = actionChildren[c];
        if (child.tagName === "A" && child.classList.contains("paper-pill-btn")) {
          var linkText = cleanText(child.textContent);
          var href = child.href || child.getAttribute("href");
          if (!linkText || !href) continue;
          if (actionRuns.length > 0) {
            actionRuns.push({ text: "   •   ", color: COLORS.border });
          }
          actionRuns.push({
            text: linkText,
            link: href,
            fontSize: 8.2,
            bold: true,
            color: COLORS.accent,
            decoration: "underline"
          });
        } else if (child.classList.contains("cv-badge")) {
          var bText = cleanText(child.textContent);
          if (!bText || bText === rightDate) continue;
          if (actionRuns.length > 0) {
            actionRuns.push({ text: "   •   ", color: COLORS.border });
          }
          var run = { text: bText, fontSize: 8.1 };
          if (child.classList.contains("cv-badge--accent")) {
            run.bold = true;
            run.color = COLORS.emerald;
          } else if (child.classList.contains("cv-badge--primary")) {
            run.bold = true;
            run.color = COLORS.accent;
          } else {
            run.color = COLORS.muted;
          }
          actionRuns.push(run);
        }
      }
      if (actionRuns.length) {
        stack.push({
          text: actionRuns,
          margin: [0, 3.5, 0, 0],
          lineHeight: 1.35
        });
      }
    }

    if (!stack.length) return null;

    return {
      unbreakable: true,
      margin: [0, 0, 0, 4.5],
      table: {
        widths: ["*"],
        body: [
          [
            {
              stack: stack,
              fillColor: "#ffffff"
            }
          ]
        ]
      },
      layout: {
        hLineWidth: function () {
          return 0.5;
        },
        vLineWidth: function (i) {
          return i === 0 ? 2 : 0.5;
        },
        hLineColor: function () {
          return COLORS.borderLight;
        },
        vLineColor: function (i) {
          return i === 0 ? COLORS.accent : COLORS.borderLight;
        },
        paddingLeft: function () {
          return 9;
        },
        paddingRight: function () {
          return 8;
        },
        paddingTop: function () {
          return 4.5;
        },
        paddingBottom: function () {
          return 4.5;
        }
      }
    };
  }

  function extractContentBlocks() {
    var root = document.querySelector(".page__content");
    if (!root) return [];

    var content = [];

    function processElement(el) {
      if (!el || el.nodeType !== 1) return;
      if (el.hasAttribute("data-pdf-ignore") || el.classList.contains("no-pdf")) {
        return;
      }

      var blockType = el.getAttribute("data-pdf-block");
      if (blockType === "meta-grid") {
        var metaBlock = buildMetaGridBlock(el);
        if (metaBlock) content.push(metaBlock);
        return;
      }
      if (blockType === "entry") {
        var entryBlock = buildEntryBlock(el);
        if (entryBlock) content.push(entryBlock);
        return;
      }
      if (blockType === "paper-box") {
        var paperBlock = buildPaperBoxBlock(el);
        if (paperBlock) content.push(paperBlock);
        return;
      }
      if (blockType === "tags") {
        var tagsBlock = buildTagsBlock(el);
        if (tagsBlock) content.push(tagsBlock);
        return;
      }
      if (blockType === "pub-list") {
        var pubNodes = buildPubListBlock(el);
        for (var p = 0; p < pubNodes.length; p++) {
          content.push(pubNodes[p]);
        }
        return;
      }

      var tag = el.tagName;
      if (tag === "H1") {
        var h1Text = cleanText(el.textContent);
        if (h1Text) content.push(buildSectionHeading(h1Text));
      } else if (tag === "H2" || tag === "H3") {
        var h2Text = cleanText(el.textContent);
        if (h2Text) content.push(buildSubHeading(h2Text));
      } else if (tag === "P") {
        var pRuns = extractInlineRuns(el);
        if (pRuns.length) {
          var pNode = {
            text: pRuns,
            fontSize: 9.2,
            color: COLORS.text,
            lineHeight: 1.45,
            margin: [0, 0, 0, 5]
          };
          if (el.classList.contains("orcid-sync-bar")) {
            pNode.keepWithNext = true;
          }
          content.push(pNode);
        }
      } else if (tag === "UL") {
        var ulNode = buildGenericList(el, false);
        if (ulNode) content.push(ulNode);
      } else if (tag === "OL") {
        var olNode = buildGenericList(el, true);
        if (olNode) content.push(olNode);
      } else if (tag === "TABLE") {
        var tableNode = buildTableBlock(el);
        if (tableNode) content.push(tableNode);
      } else if (tag === "DIV" || tag === "SECTION" || tag === "ARTICLE") {
        var children = el.children;
        for (var i = 0; i < children.length; i++) {
          processElement(children[i]);
        }
      }
    }

    var topChildren = root.children;
    for (var i = 0; i < topChildren.length; i++) {
      processElement(topChildren[i]);
    }

    // Bind consecutive headings (and lead notes) with their immediately following item so no heading is ever orphaned
    var grouped = [];
    var idx = 0;
    while (idx < content.length) {
      if (content[idx] && (content[idx].headlineLevel || content[idx].keepWithNext)) {
        var pack = [];
        while (idx < content.length && content[idx] && (content[idx].headlineLevel || content[idx].keepWithNext)) {
          pack.push(content[idx]);
          idx++;
        }
        if (idx < content.length) {
          pack.push(content[idx]);
          idx++;
        }
        grouped.push({
          unbreakable: true,
          stack: pack
        });
      } else {
        grouped.push(content[idx]);
        idx++;
      }
    }

    return grouped;
  }

  function formatTodayIso() {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, "0");
    var d = String(now.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function buildFileName(authorName) {
    var slug = (authorName || "Academic_Profile")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
    return (slug || "Academic") + "_Profile.pdf";
  }

  function setStatus(statusEl, message, stateClass) {
    if (!statusEl) return;
    statusEl.textContent = message || "";
    statusEl.className = "profile-download-card__status" + (stateClass ? " " + stateClass : "");
  }

  function generateAndDownloadProfilePdf(buttonEl, statusEl) {
    var originalHtml = buttonEl.innerHTML;
    buttonEl.disabled = true;
    buttonEl.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i><span>Generating PDF...</span>';
    setStatus(statusEl, "Compiling all website profile sections into an A4 PDF...", "");

    var profile = extractProfileHeaderData();
    var rawHost = window.location.hostname || "";
    var pageUrl = !rawHost || rawHost === "localhost" || rawHost === "127.0.0.1"
      ? "thai1928.github.io"
      : rawHost;
    var generatedDate = formatTodayIso();

    Promise.all([ensurePdfMake(), loadCircularAvatarDataUrl(profile.avatarEl)])
      .then(function (results) {
        var pdfMake = results[0];
        var avatarDataUrl = results[1];

        var docContent = [buildHeaderBlock(profile, avatarDataUrl)].concat(extractContentBlocks());

        var docDefinition = {
          info: {
            title: profile.name + " - Academic Profile",
            author: profile.name,
            subject: profile.description || "Academic Profile",
            creator: pageUrl
          },
          pageSize: "A4",
          pageMargins: [40, 36, 40, 42],
          defaultStyle: {
            font: "Roboto",
            fontSize: 9.2,
            color: COLORS.text
          },
          content: docContent,
          footer: function (currentPage, pageCount) {
            return {
              margin: [40, 8, 40, 0],
              columns: [
                {
                  width: "*",
                  text: profile.name + " — Academic Profile (" + pageUrl + ")",
                  fontSize: 7.6,
                  color: COLORS.muted
                },
                {
                  width: "auto",
                  text: "Updated " + generatedDate + "   |   Page " + currentPage + " of " + pageCount,
                  fontSize: 7.6,
                  color: COLORS.muted,
                  alignment: "right"
                }
              ]
            };
          },
          pageBreakBefore: function (currentNode, followingNodesOnPage) {
            if (currentNode.headlineLevel && followingNodesOnPage.length === 0) {
              return true;
            }
            return false;
          }
        };

        var fileName = buildFileName(profile.name);
        pdfMake.createPdf(docDefinition).download(fileName);

        setStatus(
          statusEl,
          "Downloaded " + fileName + " — compiled directly from the live website profile.",
          "is-success"
        );
      })
      .catch(function (err) {
        if (window.console && console.warn) {
          console.warn("Direct PDF generation unavailable, falling back to browser print:", err);
        }
        setStatus(
          statusEl,
          "Direct PDF generator could not load offline. Opening browser Print / Save as PDF instead...",
          "is-error"
        );
        window.print();
      })
      .finally(function () {
        buttonEl.disabled = false;
        buttonEl.innerHTML = originalHtml;
      });
  }

  function init() {
    var downloadBtn = document.getElementById("btn-download-profile-pdf");
    var printBtn = document.getElementById("btn-print-profile");
    var statusEl = document.getElementById("pdf-export-status");

    if (downloadBtn) {
      downloadBtn.addEventListener("click", function () {
        generateAndDownloadProfilePdf(downloadBtn, statusEl);
      });
    }

    if (printBtn) {
      printBtn.addEventListener("click", function () {
        setStatus(statusEl, "Opening browser print dialog — select 'Save as PDF' to export.", "");
        window.print();
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
