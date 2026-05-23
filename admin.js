const KEY = "portfolioContentV1";

const $ = (sel, root = document) => root.querySelector(sel);

function setStatus(msg, type = "ok") {
  const box = $("#status");
  box.style.display = "block";
  box.classList.remove("is-ok", "is-bad");
  box.classList.add(type === "ok" ? "is-ok" : "is-bad");
  box.textContent = msg;
}

function clearStatus() {
  const box = $("#status");
  box.style.display = "none";
  box.classList.remove("is-ok", "is-bad");
  box.textContent = "";
}

function pretty(obj) {
  return JSON.stringify(obj, null, 2);
}

function parseEditor() {
  const raw = $("#jsonEditor").value;
  return JSON.parse(raw);
}

function validateMinimalShape(data) {
  // Validasi ringan supaya index.html tidak gampang error
  if (!data || typeof data !== "object") throw new Error("Root harus berupa object JSON.");
  if (!data.site) throw new Error("Wajib ada object 'site'.");
  if (!data.sections) throw new Error("Wajib ada object 'sections'.");
  if (!data.sections.utama) throw new Error("Wajib ada sections.utama.");
  if (!data.sections.kelompok) throw new Error("Wajib ada sections.kelompok.");
  if (!data.sections.kontak) throw new Error("Wajib ada sections.kontak.");
}

async function loadDefault() {
  const res = await fetch("./content.json", { cache: "no-store" });
  if (!res.ok) throw new Error(`Gagal memuat content.json (${res.status})`);
  return res.json();
}

function loadSaved() {
  const saved = localStorage.getItem(KEY);
  if (!saved) return null;
  return JSON.parse(saved);
}

function save(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

function download(filename, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function init() {
  const editor = $("#jsonEditor");

  // initial load: saved > default
  try {
    const saved = loadSaved();
    const data = saved ?? (await loadDefault());
    editor.value = pretty(data);
    clearStatus();
  } catch (e) {
    editor.value = "{}";
    setStatus(String(e), "bad");
  }

  $("#btnLoadDefault").addEventListener("click", async () => {
    try {
      const data = await loadDefault();
      editor.value = pretty(data);
      setStatus("Default dimuat. (Belum disimpan)", "ok");
    } catch (e) {
      setStatus(String(e), "bad");
    }
  });

  $("#btnLoadSaved").addEventListener("click", () => {
    try {
      const data = loadSaved();
      if (!data) return setStatus("Belum ada konten tersimpan di browser ini.", "bad");
      editor.value = pretty(data);
      setStatus("Konten tersimpan berhasil dimuat.", "ok");
    } catch (e) {
      setStatus(String(e), "bad");
    }
  });

  $("#btnSave").addEventListener("click", () => {
    try {
      const data = parseEditor();
      validateMinimalShape(data);
      save(data);
      setStatus("Berhasil disimpan. Buka 'Lihat Website' untuk melihat perubahan.", "ok");
    } catch (e) {
      setStatus(`Gagal simpan: ${String(e)}`, "bad");
    }
  });

  $("#btnReset").addEventListener("click", async () => {
    try {
      const data = await loadDefault();
      save(data);
      editor.value = pretty(data);
      setStatus("Sudah di-reset ke default dan disimpan.", "ok");
    } catch (e) {
      setStatus(String(e), "bad");
    }
  });

  $("#btnExport").addEventListener("click", () => {
    try {
      const data = parseEditor();
      validateMinimalShape(data);
      download("portfolio-content.json", pretty(data));
      setStatus("File JSON berhasil di-export.", "ok");
    } catch (e) {
      setStatus(`Gagal export: ${String(e)}`, "bad");
    }
  });

  const file = $("#fileImport");

  $("#btnImport").addEventListener("click", () => {
    file.value = "";
    file.click();
  });

  file.addEventListener("change", async () => {
    const f = file.files?.[0];
    if (!f) return;
    try {
      const text = await f.text();
      const data = JSON.parse(text);
      validateMinimalShape(data);
      editor.value = pretty(data);
      save(data);
      setStatus("Import sukses dan langsung disimpan.", "ok");
    } catch (e) {
      setStatus(`Gagal import: ${String(e)}`, "bad");
    }
  });

  // live check (ringan)
  let t = null;
  editor.addEventListener("input", () => {
    clearStatus();
    if (t) clearTimeout(t);
    t = setTimeout(() => {
      try {
        const data = parseEditor();
        validateMinimalShape(data);
        setStatus("JSON valid. (Klik Simpan untuk menerapkan)", "ok");
      } catch {
        // silent, jangan ganggu saat user masih ngetik
      }
    }, 600);
  });
}

init();

