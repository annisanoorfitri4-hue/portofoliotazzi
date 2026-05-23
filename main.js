const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = v;
    else node.setAttribute(k, String(v));
  });
  for (const child of children) {
    if (child === null || child === undefined) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

function renderMeta(meta) {
  const dl = $("#metaList");
  dl.innerHTML = "";
  meta.forEach((item) => {
    const wrap = el("div", { class: "meta__item" }, [
      el("span", { class: "meta__k" }, [item.label]),
      el("span", { class: "meta__v" }, [item.value]),
    ]);
    dl.append(wrap);
  });
}

function renderSplitBlock(block) {
  const blockEl = el("article", {
    class: `block reveal ${block.flip ? "block--flip" : ""}`.trim(),
  });

  const media = el("div", { class: "block__media", "data-preset": block.mediaPreset || "" }, [
    el("div", { class: "media__layer" }),
  ]);
  const content = el("div", { class: "block__content" }, [
    el("p", { class: "kicker" }, [block.kicker || ""]),
    el("h3", { class: "block__title" }, [block.title || ""]),
    el("p", { class: "block__text" }, [block.text || ""]),
  ]);

  if (Array.isArray(block.actions) && block.actions.length) {
    const actions = el("div", { class: "block__actions" });
    block.actions.forEach((a) => {
      actions.append(
        el(
          "a",
          {
            class: `btn btn--mini ${a.style === "primary" ? "btn--primary" : "btn--soft"}`,
            href: a.href || "#",
          },
          [a.label || "Buka"]
        )
      );
    });
    content.append(actions);
  }

  blockEl.append(media, content);
  return blockEl;
}

function renderCardsBlock(block) {
  const wrap = el("article", { class: "reveal" });
  if (block.anchor) wrap.id = block.anchor;

  wrap.append(el("h3", { class: "block__title", style: "margin:0 0 10px" }, [block.title || ""]));

  const grid = el("div", { class: "grid3" });
  (block.items || []).forEach((c) => {
    grid.append(
      el("div", { class: "card" }, [
        el("div", { class: "card__icon", title: c.title || "" }, [c.icon || "✨"]),
        el("h4", { class: "card__title" }, [c.title || ""]),
        el("p", { class: "card__text" }, [c.text || ""]),
      ])
    );
  });
  wrap.append(grid);
  return wrap;
}

function renderListBlock(block) {
  const wrap = el("article", { class: "reveal" });
  wrap.append(el("h3", { class: "block__title", style: "margin:0 0 10px" }, [block.title || ""]));

  const list = el("div", { class: "list" });
  (block.items || []).forEach((it, idx) => {
    const tags = el("div", { class: "listItem__tags" });
    (it.tags || []).forEach((t) => tags.append(el("span", { class: "tag" }, [t])));

    list.append(
      el("div", { class: "listItem" }, [
        el("div", { class: "listItem__num" }, [String(idx + 1)]),
        el("div", { class: "listItem__body" }, [
          el("div", { class: "listItem__title" }, [it.title || ""]),
          el("p", { class: "listItem__text" }, [it.text || ""]),
          tags,
        ]),
      ])
    );
  });
  wrap.append(list);
  return wrap;
}

function applyMediaPresets() {
  const presetMap = {
    "aurora-pink":
      "radial-gradient(900px 500px at 10% 30%, rgba(255,255,255,.55), transparent 60%), radial-gradient(700px 420px at 80% 20%, rgba(244,114,182,.42), transparent 60%), radial-gradient(800px 520px at 30% 90%, rgba(124,58,237,.30), transparent 65%), linear-gradient(135deg, rgba(124,58,237,.22), rgba(6,182,212,.12))",
    "mist-lilac":
      "radial-gradient(800px 460px at 20% 30%, rgba(255,255,255,.58), transparent 58%), radial-gradient(760px 520px at 70% 30%, rgba(167,139,250,.35), transparent 65%), radial-gradient(780px 560px at 40% 90%, rgba(6,182,212,.22), transparent 60%), linear-gradient(135deg, rgba(167,139,250,.18), rgba(244,114,182,.10))",
    "grain-mint":
      "radial-gradient(900px 520px at 20% 30%, rgba(255,255,255,.56), transparent 62%), radial-gradient(760px 520px at 80% 20%, rgba(44,255,185,.28), transparent 62%), radial-gradient(760px 520px at 40% 95%, rgba(6,182,212,.20), transparent 60%), linear-gradient(135deg, rgba(44,255,185,.14), rgba(6,182,212,.12))",
    "aurora-cyan":
      "radial-gradient(900px 520px at 15% 30%, rgba(255,255,255,.56), transparent 62%), radial-gradient(760px 520px at 80% 20%, rgba(6,182,212,.36), transparent 62%), radial-gradient(760px 520px at 30% 95%, rgba(124,58,237,.22), transparent 60%), linear-gradient(135deg, rgba(6,182,212,.16), rgba(124,58,237,.10))",
  };

  $$(".block__media").forEach((m) => {
    const preset = m.getAttribute("data-preset") || "";
    const layer = $(".media__layer", m);
    if (!layer) return;
    if (presetMap[preset]) layer.style.background = presetMap[preset];
  });
}

function setupReveal() {
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-visible");
        obs.unobserve(e.target);
      });
    },
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((n) => obs.observe(n));
}

function setupActiveNav() {
  const links = $$(".nav__link[data-section]");
  const byId = new Map(links.map((a) => [a.dataset.section, a]));

  const ids = ["utama", "kelompok", "kontak"];
  const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
  const obs = new IntersectionObserver(
    (entries) => {
      // pilih yang paling terlihat
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;

      links.forEach((a) => a.classList.remove("is-active"));
      const id = visible.target.id;
      if (byId.get(id)) byId.get(id).classList.add("is-active");
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: [0.12, 0.2, 0.35, 0.5] }
  );
  sections.forEach((s) => obs.observe(s));
}

function renderContact(items) {
  const grid = $("#kontakGrid");
  grid.innerHTML = "";
  items.forEach((it) => {
    const v = it.href
      ? el("a", { class: "contact__v", href: it.href, target: "_blank", rel: "noreferrer" }, [it.value])
      : el("span", { class: "contact__v" }, [it.value]);
    grid.append(
      el("div", { class: "contact__item" }, [el("span", { class: "contact__k" }, [it.label]), v])
    );
  });
}

async function loadContent() {
  // 1) Coba ambil dari localStorage (hasil edit dari admin)
  const saved = localStorage.getItem("portfolioContentV1");
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // Kalau corrupt, lanjut ke default file
    }
  }

  // 2) Fallback ke file default
  const res = await fetch("./content.json", { cache: "no-store" });
  if (!res.ok) throw new Error(`Gagal memuat content.json (${res.status})`);
  return res.json();
}

function renderAll(data) {
  const { site, sections } = data;

  document.title = site.title || "Portofolio";
  $("#brandText").textContent = site.brand || "Portofolio";

  $("#heroBadge").textContent = site.badge || "";
  $("#heroTitle").textContent = `${site.authorName || "Nama"} — ${site.authorId || "NIM"}`;
  $("#heroSubtitle").textContent = site.subtitle || "";
  $("#heroCardText").textContent = site.heroCardText || "";

  $("#primaryCta").textContent = site.ctaPrimary?.label || "Mulai";
  $("#primaryCta").setAttribute("href", site.ctaPrimary?.href || "#utama");
  $("#secondaryCta").textContent = site.ctaSecondary?.label || "Lihat tugas";
  $("#secondaryCta").setAttribute("href", site.ctaSecondary?.href || "#kelompok");

  renderMeta(site.meta || []);

  // Utama
  $("#utamaTitle").textContent = sections.utama?.title || "Web Blog Utama";
  $("#utamaDesc").textContent = sections.utama?.description || "";
  const utamaBody = $("#utamaBody");
  utamaBody.innerHTML = "";
  (sections.utama?.blocks || []).forEach((b) => {
    if (b.type === "split") utamaBody.append(renderSplitBlock(b));
    if (b.type === "cards") utamaBody.append(renderCardsBlock(b));
    if (b.type === "list") utamaBody.append(renderListBlock(b));
  });

  // Kelompok
  $("#kelompokTitle").textContent = sections.kelompok?.title || "Tugas Kelompok";
  $("#kelompokDesc").textContent = sections.kelompok?.description || "";
  const kelompokBody = $("#kelompokBody");
  kelompokBody.innerHTML = "";
  (sections.kelompok?.blocks || []).forEach((b) => {
    if (b.type === "split") kelompokBody.append(renderSplitBlock(b));
    if (b.type === "cards") kelompokBody.append(renderCardsBlock(b));
    if (b.type === "list") kelompokBody.append(renderListBlock(b));
  });

  // Kontak
  $("#kontakTitle").textContent = sections.kontak?.title || "Kontak";
  $("#kontakDesc").textContent = sections.kontak?.description || "";
  $("#kontakLead").textContent = sections.kontak?.lead || "";
  renderContact(sections.kontak?.items || []);

  $("#footerText").textContent = site.footer || "";

  applyMediaPresets();
  setupReveal();
  setupActiveNav();
}

loadContent()
  .then(renderAll)
  .catch((err) => {
    console.error(err);
    document.body.insertAdjacentHTML(
      "afterbegin",
      `<div style="max-width:920px;margin:18px auto;padding:14px 16px;border:1px solid rgba(0,0,0,.12);border-radius:14px;background:#fff">
        <strong>Gagal memuat konten.</strong>
        <div style="margin-top:6px;color:rgba(0,0,0,.7);font-family:system-ui">Pastikan kamu membuka website lewat server lokal (bukan langsung double-click file). Lihat README.md.</div>
        <pre style="white-space:pre-wrap;margin-top:10px;color:#7c2d12">${String(err)}</pre>
      </div>`
    );
  });
