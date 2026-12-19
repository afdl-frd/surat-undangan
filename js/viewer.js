const params = new URLSearchParams(window.location.search);
const invId = params.get("id");
const guestParam = params.get("to");

if (guestParam) {
  document.getElementById("cover-guest").innerText = `Kepada Yth. ${decodeURIComponent(guestParam)}`;
}

document.getElementById("btn-open-inv").addEventListener("click", () => {
  document.getElementById("inv-cover").classList.add("is-hidden");
  document.getElementById("inv-main").style.display = "block";
  const audio = document.getElementById("bg-audio");
  if (audio.src) audio.play().catch(() => {});
});

let isPlaying = false;
document.getElementById("btn-music").addEventListener("click", () => {
  const audio = document.getElementById("bg-audio");
  if (!audio.src) return;
  if (isPlaying) { audio.pause(); isPlaying = false; }
  else { audio.play().catch(() => {}); isPlaying = true; }
});

function startCountdown(targetIso) {
  const target = new Date(targetIso || "2026-12-06T09:00:00+07:00").getTime();
  const tick = () => {
    const diff = Math.max(0, target - Date.now());
    document.getElementById("cd-days").innerText = Math.floor(diff / 86400000);
    document.getElementById("cd-hours").innerText = Math.floor((diff % 86400000) / 3600000);
    document.getElementById("cd-mins").innerText = Math.floor((diff % 3600000) / 60000);
    document.getElementById("cd-secs").innerText = Math.floor((diff % 60000) / 1000);
  };
  tick();
  setInterval(tick, 1000);
}

function downloadICS(title, locationText, dateLabel) {
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT",
    `SUMMARY:${title}`, `DESCRIPTION:${dateLabel}`, `LOCATION:${locationText}`,
    "DTSTART:20261206T020000Z", "DTEND:20261206T090000Z",
    "END:VEVENT", "END:VCALENDAR"
  ].join("\r\n");
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${title.replace(/\s+/g, "-").toLowerCase()}.ics`;
  a.click();
}

function renderWishes(items) {
  const wrap = document.getElementById("wish-list");
  wrap.innerHTML = items.map(w => `
    <div class="wish-item">
      <strong>${w.nama}</strong>
      <small>${w.waktu || ""}</small>
      <p>${w.pesan}</p>
    </div>
  `).join("");
}

async function loadInvitation() {
  if (!invId) return (document.getElementById("loading-text").innerText = "ID Undangan tidak ditemukan.");

  try {
    const res = await fetch(`${CONFIG.API_URL}?action=getById&id=${invId}`);
    const json = await res.json();
    if (json.status !== "success") return (document.getElementById("loading-text").innerText = "Undangan tidak ditemukan.");

    const data = json.data;
    const konten = JSON.parse(data.Konten_JSON || "{}");
    const elemen = JSON.parse(data.Elemen_JSON || "[]");

    document.getElementById("loading-text").style.display = "none";
    document.getElementById("view-content").style.display = "block";
    document.getElementById("view-body").style.background = data.Tema_BG || "#faf9f6";
    document.getElementById("view-content").style.fontFamily = data.Font || "'Cormorant Garamond', Georgia, serif";

    const judul = data.Nama_Acara || "Undangan Pernikahan";
    document.getElementById("cover-names").innerText = judul;
    document.getElementById("view-judul").innerText = judul;
    document.getElementById("view-closing-names").innerText = judul;

    const tgl = konten.tanggal || "";
    const lokasi = konten.lokasi || "";
    document.getElementById("cover-date").innerText = tgl;
    document.getElementById("view-tanggal-hero").innerText = tgl;
    document.getElementById("view-tanggal").innerText = tgl;
    document.getElementById("view-resepsi-date").innerText = konten.tanggal_resepsi || tgl;
    document.getElementById("view-akad-time").innerText = konten.waktu_akad || "09:00 WIB - Selesai";
    document.getElementById("view-resepsi-time").innerText = konten.waktu_resepsi || "13:00 - 19:00 WIB";
    document.getElementById("view-lokasi").innerText = lokasi;
    document.getElementById("view-lokasi-resepsi").innerText = konten.lokasi_resepsi || lokasi;

    const parts = judul.split("&").map(s => s.trim());
    document.getElementById("view-monogram").innerText = `${(parts[0] || "A")[0]}  ${(parts[1] || "B")[0]}`;

    document.getElementById("view-bride-name").innerText = konten.mempelai_wanita || parts[0] || "Mempelai Wanita";
    document.getElementById("view-bride-parents").innerText = konten.ortu_wanita || "";
    document.getElementById("view-groom-name").innerText = konten.mempelai_pria || parts[1] || "Mempelai Pria";
    document.getElementById("view-groom-parents").innerText = konten.ortu_pria || "";

    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;
    document.getElementById("link-map-akad").href = konten.map_akad || mapUrl;
    document.getElementById("link-map-resepsi").href = konten.map_resepsi || mapUrl;

    document.getElementById("btn-ics-akad").onclick = () => downloadICS(`Akad - ${judul}`, lokasi, tgl);
    document.getElementById("btn-ics-resepsi").onclick = () => downloadICS(`Resepsi - ${judul}`, konten.lokasi_resepsi || lokasi, konten.tanggal_resepsi || tgl);

    document.getElementById("view-stickers").innerHTML = elemen.map(s => `<span class="sticker-item">${s}</span>`).join("");

    if (Array.isArray(konten.story) && konten.story.length) {
      document.getElementById("section-story").style.display = "block";
      document.getElementById("view-story-list").innerHTML = konten.story.map(st => `
        <div class="story-item"><h4>${st.judul}</h4><p>${st.cerita}</p></div>
      `).join("");
    }

    if (Array.isArray(konten.gallery) && konten.gallery.length) {
      document.getElementById("section-gallery").style.display = "block";
      document.getElementById("view-gallery-grid").innerHTML = konten.gallery.map(url => `<img src="${url}" alt="Galeri">`).join("");
    }

    if (Array.isArray(konten.gifts) && konten.gifts.length) {
      document.getElementById("section-gift").style.display = "block";
      document.getElementById("view-gifts").innerHTML = konten.gifts.map(g => `
        <div class="gift-box">
          <strong>${g.bank}</strong>
          <p>${g.nama}</p>
          <code>${g.rekening}</code>
          <button type="button" class="btn btn-outline btn-sm" onclick="navigator.clipboard?.writeText('${g.rekening}');alert('Nomor rekening disalin')">Copy</button>
        </div>
      `).join("");
    }

    if (konten.music_url) document.getElementById("bg-audio").src = konten.music_url;
    startCountdown(konten.countdown_iso);
    renderWishes(Array.isArray(konten.wishes) ? konten.wishes : []);

    if (data.Paket === "gratis" || data.Status_Bayar === "PENDING") {
      document.getElementById("ad-top").style.display = "block";
      document.getElementById("ad-bottom").style.display = "block";
    }
  } catch (e) {
    document.getElementById("loading-text").innerText = "Gagal memuat undangan.";
  }
}

document.getElementById("wish-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nama = document.getElementById("wish-name").value.trim();
  const pesan = document.getElementById("wish-msg").value.trim();
  if (!nama || !pesan) return;

  const existing = Array.from(document.querySelectorAll("#wish-list .wish-item")).map(el => ({
    nama: el.querySelector("strong").innerText,
    waktu: el.querySelector("small").innerText,
    pesan: el.querySelector("p").innerText
  }));
  const updated = [{ nama, pesan, waktu: new Date().toLocaleString("id-ID") }, ...existing];
  renderWishes(updated);
  e.target.reset();

  await fetch(CONFIG.API_URL, {
    method: "POST",
    body: JSON.stringify({ action: "addWish", id: invId, wish: updated[0] })
  }).catch(() => {});
});

loadInvitation();