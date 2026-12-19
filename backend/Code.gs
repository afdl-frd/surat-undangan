const SHEET_NAME = "Undangan";

function doGet(e) {
  const action = e.parameter.action;
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];

  if (action === "getAll") {
    const rows = data.slice(1).map(row => Object.fromEntries(headers.map((h, i) => [h, row[i]])));
    return responseJSON({ status: "success", data: rows });
  }
  if (action === "getById") {
    const row = data.find(r => r[0] === e.parameter.id);
    if (!row) return responseJSON({ status: "error", message: "Undangan tidak ditemukan" });
    return responseJSON({ status: "success", data: Object.fromEntries(headers.map((h, i) => [h, row[i]])) });
  }
  return responseJSON({ status: "error", message: "Action tidak valid" });
}

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const body = JSON.parse(e.postData.contents);

  if (body.action === "create") {
    const id = "INV-" + Date.now();
    const waktu = new Date().toLocaleString("id-ID");
    const statusBayar = body.paket === "gratis" ? "AKTIF" : "PENDING";
    sheet.appendRow([
      id, body.nama_acara, body.paket, statusBayar, body.tema_bg, body.font,
      JSON.stringify(body.elemen || []), JSON.stringify(body.konten || {}), waktu, `view.html?id=${id}`
    ]);
    return responseJSON({ status: "success", id, status_bayar: statusBayar });
  }

  if (body.action === "approve") {
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === body.id) {
        sheet.getRange(i + 1, 4).setValue("LUNAS");
        return responseJSON({ status: "success", message: "Pembayaran dikonfirmasi" });
      }
    }
    return responseJSON({ status: "error", message: "ID tidak ditemukan" });
  }

  return responseJSON({ status: "error", message: "Action tidak valid" });

  if (body.action === "addWish") {
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === body.id) {
        const konten = JSON.parse(data[i][7] || "{}");
        konten.wishes = [body.wish, ...(konten.wishes || [])];
        sheet.getRange(i + 1, 8).setValue(JSON.stringify(konten));
        return responseJSON({ status: "success" });
      }
    }
  }
}

function responseJSON(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}