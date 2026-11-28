/**
 * Mana Rythu History & Storage Service
 */
const HistoryService = {
  STORAGE_KEY: 'mana_rythu_history',

  getAll() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Error reading history", e);
      return [];
    }
  },

  add(record) {
    const records = this.getAll();
    const newRecord = {
      id: 'rec_' + Date.now(),
      timestamp: new Date().toISOString(),
      ...record
    };
    records.unshift(newRecord);
    // keep max 50 items
    if (records.length > 50) records.pop();
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(records));
    } catch (e) {
      console.error("Error saving history", e);
    }
    return newRecord;
  },

  delete(id) {
    let records = this.getAll();
    records = records.filter(r => r.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(records));
    return records;
  },

  clear() {
    localStorage.removeItem(this.STORAGE_KEY);
  },

  formatReceiptText(record, lang = 'en') {
    const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
    const dateStr = new Date(record.timestamp).toLocaleString();

    let text = `🌾 *${t.app_title} (${t.app_subtitle})*\n`;
    text += `📋 *${record.title}*\n`;
    text += `📅 ${dateStr}\n`;
    try {
      const user = JSON.parse(localStorage.getItem('mana_rythu_user') || 'null');
      if (user && user.phone) {
        text += `📱 ${lang === 'te' ? 'రైతు ఫోన్' : 'Farmer Mobile'}: +91 ${user.phone}\n`;
      }
    } catch (e) {}
    text += `──────────────────────\n`;

    if (record.details) {
      for (const [key, val] of Object.entries(record.details)) {
        text += `• ${key}: ${val}\n`;
      }
    }

    text += `──────────────────────\n`;
    text += `💰 *${record.primaryResultLabel || t.net_payable}: ${record.primaryResultValue}*\n\n`;
    text += `🌾 Mana Rythu — Kisan Smart Calculator`;
    return text;
  },

  shareWhatsApp(record, lang = 'en') {
    const text = this.formatReceiptText(record, lang);
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    return { success: true, method: 'whatsapp' };
  },

  shareSMS(record, lang = 'en') {
    const text = this.formatReceiptText(record, lang);
    const url = `sms:?body=${encodeURIComponent(text)}`;
    window.location.href = url;
    return { success: true, method: 'sms' };
  },

  async copyReceipt(record, lang = 'en') {
    const text = this.formatReceiptText(record, lang);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    return { success: true, method: 'clipboard' };
  },

  printReceipt(record, lang = 'en') {
    const text = this.formatReceiptText(record, lang);
    const win = window.open('', '_blank', 'width=550,height=650');
    if (win) {
      win.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Mana Rythu - ${record.title}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace; padding: 20px; line-height: 1.6; color: #111; max-width: 480px; margin: 0 auto; }
            h2 { color: #15803d; margin: 0 0 4px 0; font-size: 20px; }
            .sub { color: #64748b; font-size: 12px; margin-bottom: 16px; }
            pre { white-space: pre-wrap; font-size: 13px; font-family: inherit; background: #f8fafc; padding: 14px; border: 1px dashed #cbd5e1; border-radius: 8px; margin-bottom: 16px; }
            .btn { background: #15803d; color: white; padding: 10px 20px; border: none; border-radius: 6px; cursor: pointer; font-size: 14px; font-weight: bold; width: 100%; }
            @media print { .btn { display: none; } }
          </style>
        </head>
        <body>
          <h2>🌾 Mana Rythu (మన రైతు)</h2>
          <div class="sub">Kisan Smart Calculator / రైతు ఆధునిక కాలిక్యులేటర్</div>
          <pre>${text}</pre>
          <button class="btn" onclick="window.print()">🖨️ ముద్రించు / Print Receipt</button>
          <script>
            window.onload = function() {
              setTimeout(function() { window.print(); }, 400);
            };
          <\/script>
        </body>
        </html>
      `);
      win.document.close();
      return { success: true, method: 'print' };
    } else {
      window.print();
      return { success: true, method: 'print' };
    }
  },

  async share(record, lang = 'en') {
    return this.shareNative(record, lang);
  },

  async shareNative(record, lang = 'en') {
    const text = this.formatReceiptText(record, lang);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Mana Rythu - ${record.title}`,
          text: text
        });
        return { success: true, method: 'share' };
      } catch (e) {
        if (e.name !== 'AbortError') {
          return this.copyReceipt(record, lang);
        }
        return { success: false };
      }
    } else {
      return this.copyReceipt(record, lang);
    }
  }
};
