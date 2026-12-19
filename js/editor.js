const urlParams = new URLSearchParams(window.location.search);
const plan = urlParams.get("plan") === "premium" ? "premium" : "gratis";
let selectedStickers = [];

const titleEl = document.getElementById("plan-title");
const saveBtn = document.getElementById("btn-save");

if (plan === "premium") {
  titleEl.innerText = "Editor Premium";
  saveBtn.className = "btn btn-accent";
  document.getElementById("input-font").value = "'Cormorant Garamond', Georgia, serif";
  document.getElementById("input-bg").value = "linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #f5f0e1 100%)";
} else {
  titleEl.innerText = "Editor Gratis";
  document.getElementById("ad-editor").style.display = "block";
  document.getElementById("input-font").disabled = true;
  document.getElementById("input-bg").disabled = true;
  document.getElementById("lock-font").innerText = "🔒 Premium";
  document.getElementById("lock-bg").innerText = "🔒 Premium";
  document.getElementById("lock-el").innerText = "🔒 Premium";
}

function updatePreview() {
  document.getElementById("prev-judul").innerText = document.getElementById("input-judul").value;
  document.getElementById("prev-tanggal").innerText = document.getElementById("input-tanggal").value;
  document.getElementById("prev-lokasi").innerText = document.getElementById("input-lokasi").value;

  const font = document.getElementById("input-font").value;
  const bg = document.getElementById("input-bg").value;
  document.getElementById("preview-card").style.fontFamily = font;
  document.getElementById("preview-bg").style.background = bg;
  document.getElementById("preview-stickers").innerHTML = selectedStickers
    .map(s => `<span class="sticker-item">${s}</span>`).join("");
}

function addSticker(emoji) {
  if (plan === "gratis") return alert("Upgrade ke Paket Premium untuk menambahkan ornamen dekorasi!");
  selectedStickers.push(emoji);
  updatePreview();
}

["input-judul", "input-tanggal", "input-lokasi", "input-font", "input-bg"].forEach(id => {
  document.getElementById(id).addEventListener("input", updatePreview);
});
updatePreview();

saveBtn.addEventListener("click", async () => {
  saveBtn.disabled = true;
  saveBtn.innerText = "Menyimpan...";

  const payload = {
    action: "create",
    nama_acara: document.getElementById("input-judul").value,
    paket: plan,
    tema_bg: document.getElementById("input-bg").value,
    font: document.getElementById("input-font").value,
    elemen: selectedStickers,
    konten: {
      tanggal: document.getElementById("input-tanggal").value,
      lokasi: document.getElementById("input-lokasi").value
    }
  };

  try {
    const res = await fetch(CONFIG.API_URL, { method: "POST", body: JSON.stringify(payload) });
    const result = await res.json();

    if (result.status === "success") {
      if (plan === "premium") {
        document.getElementById("qris-img").src = CONFIG.QRIS_IMAGE_URL;
        document.getElementById("order-id-text").innerText = result.id;
        document.getElementById("qris-modal").style.display = "flex";
        document.getElementById("btn-confirm-paid").onclick = () => {
          window.location.href = `view.html?id=${result.id}`;
        };
      } else {
        window.location.href = `view.html?id=${result.id}`;
      }
    }
  } catch (err) {
    alert("Gagal terhubung ke Google Sheets. Pastikan API_URL di js/config.js sudah diisi.");
    saveBtn.disabled = false;
    saveBtn.innerText = "Simpan & Buat Link";
  }
});