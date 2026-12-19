async function loadOrders() {
  const tbody = document.getElementById("admin-table-body");
  try {
    const res = await fetch(`${CONFIG.API_URL}?action=getAll`);
    const json = await res.json();
    if (json.status !== "success" || json.data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:2rem; color:#52525b;">Belum ada data undangan masuk.</td></tr>`;
      return;
    }

    tbody.innerHTML = json.data.map(row => {
      const isPaid = row.Status_Bayar === "LUNAS" || row.Status_Bayar === "AKTIF";
      return `
      <tr>
        <td style="font-weight:600; font-family:monospace;">${row.ID}</td>
        <td>${row.Nama_Acara}</td>
        <td><strong>${row.Paket.toUpperCase()}</strong></td>
        <td><span class="pill ${isPaid ? 'pill-lunas' : 'pill-pending'}">${row.Status_Bayar}</span></td>
        <td style="color:#52525b;">${row.Waktu_Buat}</td>
        <td style="display:flex; gap:0.4rem;">
          <a href="${row.Link_Share}" target="_blank" class="btn btn-outline btn-sm">Lihat</a>
          ${row.Status_Bayar === "PENDING" ? `<button class="btn btn-accent btn-sm" onclick="approveOrder('${row.ID}')">ACC Bayar</button>` : ""}
        </td>
      </tr>`;
    }).join("");
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:2rem; color:#b91c1c;">Gagal memuat data. Periksa URL Apps Script di js/config.js.</td></tr>`;
  }
}

async function approveOrder(id) {
  if (!confirm(`Konfirmasi pembayaran QRIS untuk ${id}?`)) return;
  await fetch(CONFIG.API_URL, { method: "POST", body: JSON.stringify({ action: "approve", id }) });
  loadOrders();
}

loadOrders();