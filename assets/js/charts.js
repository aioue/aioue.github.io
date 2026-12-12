// Draws a chart above any Markdown table tagged with a kramdown attribute list, e.g.
//   | Path | Decode t/s |
//   |------|-----------:|
//   | CPU  | 3.52       |
//   {: .chart data-value="2" data-highlight="1" data-title="Decode, tokens per second"}
// The table moves into a "Show table" fold under the chart. Without JavaScript it stays as is.
//
// Bars (default):
//   data-value       column to plot, 1-based (labels come from column 1, or data-label)
//   data-title       chart title
//   data-highlight   body rows to draw in the accent colour, 1-based, comma separated
//   data-skip        body rows to leave out, 1-based, comma separated
//   data-zero        cell text that counts as 0, e.g. "flat"
//   data-sort        "desc" or "asc"; otherwise table order
//   data-ref         value for a dashed reference line; data-ref-label names it
//   data-axis-suffix text after each axis number, e.g. "%" or " W"
// Meters (data-type="meter"): data-used and data-total columns, data-unit for the caption.
// Rows whose plotted cell has no number (and isn't data-zero) are left out.
(function () {
  "use strict";

  function num(text) {
    var m = String(text).replace(/,/g, "").replace(/−/g, "-").match(/[-+]?\d*\.?\d+/);
    return m ? parseFloat(m[0]) : null;
  }

  function list(value) {
    return (value || "").split(",").map(function (s) { return parseInt(s, 10); }).filter(function (n) { return n > 0; });
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function niceTicks(lo, hi) {
    var span = hi - lo || Math.abs(hi) || 1;
    var raw = span / 4;
    var pow = Math.pow(10, Math.floor(Math.log10(raw)));
    var step = [1, 2, 2.5, 5, 10].map(function (f) { return f * pow; }).find(function (s) { return s >= raw; });
    var start = Math.floor(lo / step) * step;
    var end = Math.ceil(hi / step) * step;
    var ticks = [];
    for (var t = start; t <= end + step / 2; t += step) ticks.push(Math.round(t * 1e6) / 1e6);
    return ticks;
  }

  function headers(table) {
    return Array.prototype.map.call(table.querySelectorAll("thead th"), function (th) { return th.textContent.trim(); });
  }

  function bodyRows(table) {
    return Array.prototype.map.call(table.querySelectorAll("tbody tr"), function (tr) {
      return Array.prototype.map.call(tr.cells, function (td) { return td.textContent.trim(); });
    });
  }

  function tipText(head, cells) {
    return cells.map(function (c, i) { return (head[i] ? head[i] + ": " : "") + c; }).join("\n");
  }

  // Prepares a bar chart and returns draw(body, extra), or null when nothing can be plotted.
  // extra.lo and extra.hi widen the scale (in data units) past the outer ticks; draw returns
  // the scale it used.
  function bars(table) {
    var d = table.dataset;
    var head = headers(table);
    var labelCol = (parseInt(d.label, 10) || 1) - 1;
    var valueCol = (parseInt(d.value, 10) || 2) - 1;
    var highlight = list(d.highlight);
    var skip = list(d.skip);
    var rows = [];

    bodyRows(table).forEach(function (cells, i) {
      var n = i + 1;
      if (skip.indexOf(n) !== -1) return;
      var text = cells[valueCol] || "";
      var v = d.zero && text.toLowerCase() === d.zero.toLowerCase() ? 0 : num(text);
      if (v === null) return;
      rows.push({ label: cells[labelCol], text: text, v: v, hi: highlight.indexOf(n) !== -1, cells: cells });
    });
    if (!rows.length) return null;

    if (d.sort === "desc") rows.sort(function (a, b) { return b.v - a.v; });
    if (d.sort === "asc") rows.sort(function (a, b) { return a.v - b.v; });

    var ref = d.ref != null ? num(d.ref) : null;
    var values = rows.map(function (r) { return r.v; }).concat([0], ref === null ? [] : [ref]);
    var vmin = Math.min.apply(null, values);
    var vmax = Math.max.apply(null, values);

    return function draw(chart, extra) {
    var ticks = niceTicks(vmin * 1.15, vmax * 1.15);
    var lo = ticks[0] - extra.lo;
    var hi = ticks[ticks.length - 1] + extra.hi;
    var x = function (v) { return ((v - lo) / (hi - lo)) * 100; };
    var zero = x(0);

    rows.forEach(function (r) {
      var row = el("div", "chart-row");
      row.appendChild(el("span", "chart-label", r.label));
      var plot = el("div", "chart-plot");
      if (lo < 0) {
        var axis = el("div", "chart-zero");
        axis.style.left = zero + "%";
        plot.appendChild(axis);
      }
      if (r.v !== 0) {
        var bar = el("div", "chart-bar " + (r.v > 0 ? "is-pos" : "is-neg") + (r.hi ? " is-hi" : ""));
        bar.style.left = Math.min(x(r.v), zero) + "%";
        bar.style.width = Math.abs(x(r.v) - zero) + "%";
        bar.dataset.tip = tipText(head, r.cells);
        plot.appendChild(bar);
      }
      var value = el("span", "chart-value", r.text);
      if (r.v >= 0) value.style.left = "calc(" + x(r.v) + "% + 4px)";
      else value.style.right = "calc(" + (100 - x(r.v)) + "% + 4px)";
      plot.appendChild(value);
      if (ref !== null) {
        var line = el("div", "chart-ref");
        line.style.left = x(ref) + "%";
        plot.appendChild(line);
      }
      row.appendChild(plot);
      chart.appendChild(row);
    });

    var axisRow = el("div", "chart-axis");
    axisRow.appendChild(el("span"));
    var tickBox = el("div", "chart-ticks");
    var suffix = d.axisSuffix || "";
    ticks.forEach(function (t) {
      var sign = lo < 0 && t > 0 ? "+" : "";
      var tick = el("span", null, sign + t + suffix);
      tick.style.left = x(t) + "%";
      tickBox.appendChild(tick);
    });
    axisRow.appendChild(tickBox);
    chart.appendChild(axisRow);
    if (ref !== null && d.refLabel) chart.appendChild(el("p", "chart-ref-label", "Dashed line: " + d.refLabel));
    return { lo: lo, hi: hi };
    };
  }

  // How far value labels stick out of the plot on each side, as a share of the plot width.
  function overflow(body) {
    var out = { lo: 0, hi: 0 };
    Array.prototype.forEach.call(body.querySelectorAll(".chart-plot"), function (plot) {
      var box = plot.getBoundingClientRect();
      if (!box.width) return;
      Array.prototype.forEach.call(plot.querySelectorAll(".chart-value"), function (v) {
        var r = v.getBoundingClientRect();
        out.hi = Math.max(out.hi, (r.right - box.right) / box.width);
        out.lo = Math.max(out.lo, (box.left - r.left) / box.width);
      });
    });
    return out;
  }

  // Draw on the tick range, then widen it by each label's overflow until every value fits.
  function fit(body, draw) {
    var extra = { lo: 0, hi: 0 };
    for (var i = 0; i < 6; i += 1) {
      body.textContent = "";
      var scale = draw(body, extra);
      var over = overflow(body);
      if (over.lo <= 0 && over.hi <= 0) return;
      var span = scale.hi - scale.lo;
      if (over.lo > 0) extra.lo += (over.lo + 0.02) * span;
      if (over.hi > 0) extra.hi += (over.hi + 0.02) * span;
    }
  }

  var fitted = [];

  function meters(table, chart) {
    var d = table.dataset;
    var head = headers(table);
    var labelCol = (parseInt(d.label, 10) || 1) - 1;
    var usedCol = (parseInt(d.used, 10) || 2) - 1;
    var totalCol = (parseInt(d.total, 10) || 3) - 1;
    var highlight = list(d.highlight);
    var unit = d.unit ? " " + d.unit : "";
    var drawn = 0;

    bodyRows(table).forEach(function (cells, i) {
      var used = num(cells[usedCol]);
      var total = num(cells[totalCol]);
      if (used === null || !total) return;
      var pc = (used / total) * 100;
      var meter = el("div", "chart-meter");
      var top = el("div", "chart-meter-top");
      top.appendChild(el("b", null, cells[labelCol]));
      top.appendChild(el("span", null, pc.toFixed(1) + "% · " + cells[usedCol] + " of " + cells[totalCol] + unit));
      meter.appendChild(top);
      var track = el("div", "chart-track");
      var fill = el("div", highlight.indexOf(i + 1) !== -1 ? "is-hi" : null);
      fill.style.width = pc + "%";
      fill.dataset.tip = tipText(head, cells);
      track.appendChild(fill);
      meter.appendChild(track);
      chart.appendChild(meter);
      drawn += 1;
    });
    return drawn > 0;
  }

  function build(table) {
    var figure = el("figure", "chart");
    if (table.dataset.title) figure.appendChild(el("figcaption", "chart-title", table.dataset.title));
    var body = el("div", "chart-body");
    body.setAttribute("aria-hidden", "true");
    var draw = null;
    if (table.dataset.type === "meter") {
      if (!meters(table, body)) return;
    } else {
      draw = bars(table);
      if (!draw) return;
    }
    figure.appendChild(body);

    var fold = el("details", "chart-table");
    fold.appendChild(el("summary", null, "Show table"));
    table.parentNode.insertBefore(figure, table);
    if (draw) {
      fit(body, draw);
      fitted.push([body, draw]);
    }
    var wrap = el("div", "chart-table-scroll");
    wrap.appendChild(table);
    fold.appendChild(wrap);
    figure.appendChild(fold);
  }

  function tooltips() {
    var tip = el("div", "chart-tip");
    tip.setAttribute("role", "tooltip");
    document.body.appendChild(tip);
    document.addEventListener("pointermove", function (ev) {
      var target = ev.target.closest ? ev.target.closest(".chart [data-tip]") : null;
      if (!target) {
        tip.classList.remove("is-on");
        return;
      }
      tip.textContent = target.dataset.tip;
      tip.classList.add("is-on");
      var left = Math.min(ev.clientX + 12, window.innerWidth - tip.offsetWidth - 8);
      tip.style.left = Math.max(8, left) + "px";
      tip.style.top = ev.clientY + 14 + "px";
    });
  }

  function init() {
    var tables = document.querySelectorAll(".post-content table.chart");
    if (!tables.length) return;
    Array.prototype.forEach.call(tables, build);
    tooltips();
    var timer = null;
    window.addEventListener("resize", function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        fitted.forEach(function (f) { fit(f[0], f[1]); });
      }, 150);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
