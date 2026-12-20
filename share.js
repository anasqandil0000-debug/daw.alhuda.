window.DawShare = {
  copyText(text, label = "تم نسخ النص") {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => window.DawAnim?.toast(label))
        .catch(() => this.fallbackCopy(text, label));
    } else {
      this.fallbackCopy(text, label);
    }
  },

  fallbackCopy(text, label) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      window.DawAnim?.toast(label);
    } catch (e) {
      window.DawAnim?.toast("تعذّر النسخ على هذا الجهاز");
    }
    document.body.removeChild(area);
  },

  sharePage(title = "ضوء الهدى") {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title, url }).catch(() => {});
    } else {
      this.copyText(url, "تم نسخ رابط الصفحة");
    }
  }
};
