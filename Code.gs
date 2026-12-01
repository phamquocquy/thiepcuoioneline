// Google Apps Script: tạo Google Sheet > Tiện ích mở rộng > Apps Script, dán file này.
// Triển khai > Ứng dụng web > Thực thi bằng: Tôi, Ai có quyền truy cập: Bất kỳ ai.
// Dán URL /exec vào CONFIG.endpoint. Lời chúc chỉ hiện khi bạn gõ x vào cột "Duyệt".
function sheet_(name, head) {
  var ss = SpreadsheetApp.getActive(), s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.appendRow(head); }
  return s;
}
function clean_(v, max) {            // cắt độ dài, chặn chèn công thức vào bảng tính
  v = String(v || '').trim().slice(0, max);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function wishes_() { return sheet_('LoiChuc', ['Thời gian', 'Tên', 'Lời chúc', 'Duyệt']); }
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = JSON.parse(e.postData.contents), name = clean_(d.name, 60);
    if (!name) return json_({ ok: false });
    if (d.type === 'rsvp') {
      sheet_('RSVP', ['Thời gian', 'Tên', 'Tham dự', 'Số người', 'Khách', 'Ghi chú']).appendRow(
        [new Date(), name, d.attend === 'yes' ? 'Có' : 'Không',
         d.attend === 'yes' ? Math.min(10, Math.max(1, parseInt(d.count, 10) || 1)) : 0,
         clean_(d.side, 20), clean_(d.note, 300)]);
    } else if (d.type === 'wish' && clean_(d.message, 500)) {
      wishes_().appendRow([new Date(), name, clean_(d.message, 500), '']);
    } else return json_({ ok: false });
    return json_({ ok: true });
  } catch (err) { return json_({ ok: false }); }
  finally { lock.releaseLock(); }
}
function doGet() {
  var rows = wishes_().getDataRange().getValues().slice(1)
    .filter(function (r) { return String(r[3]).trim().toLowerCase() === 'x'; }).slice(-50);
  return json_({ wishes: rows.map(function (r) { return { name: String(r[1]), message: String(r[2]), createdAt: r[0] instanceof Date ? r[0].toISOString() : '' }; }) });
}
