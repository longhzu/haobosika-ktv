const guideContact = window.HAOBUSIKA_CONTACT && typeof window.HAOBUSIKA_CONTACT === "object"
  ? window.HAOBUSIKA_CONTACT
  : {};
document.documentElement.dataset.guideScript = "ready";

function normalizeGuideWechat(value) {
  const wechat = String(value || "").trim().replace(/^(weixin|wechat|寰俊)\s*[:锛歖\s*/i, "");
  return /^[A-Za-z][A-Za-z0-9_-]{5,19}$/.test(wechat) ? wechat : "";
}

const guideWechat = normalizeGuideWechat(guideContact.wechat);
document.querySelectorAll("[data-guide-wechat]").forEach(element => {
  element.textContent = guideWechat || "寰俊鍙峰緟璁剧疆";
});

document.querySelectorAll("[data-guide-copy-wechat]").forEach(button => {
  const status = button.closest(".guide-cta")?.querySelector(".guide-copy-status") || null;
  button.addEventListener("click", async () => {
    if (!guideWechat) {
      if (status) status.textContent = "寰俊鍙锋殏鏈厤缃紝璇风◢鍚庨噸璇曘€�";
      return;
    }
    try {
      await navigator.clipboard.writeText(guideWechat);
      if (status) status.textContent = "寰俊鍙峰凡澶嶅埗銆�";
    } catch {
      if (status) status.textContent = `澶嶅埗澶辫触锛岃鎵嬪姩璁颁笅锛�${guideWechat}`;
    }
  });
});

document.querySelectorAll("[data-guide-copy-booking]").forEach(button => {
  const status = button.closest(".guide-cta")?.querySelector(".guide-copy-status") || null;
  const message = button.dataset.guideCopyBooking;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(message);
      if (status) status.textContent = "棰勭害闂宸插鍒讹紝鍙戦€佺粰闂ㄥ簵鍗冲彲銆�";
    } catch {
      if (status) status.textContent = "娴忚鍣ㄦ湭鍏佽澶嶅埗锛岃鎵嬪姩閫変腑椤甸潰涓殑棰勭害娓呭崟銆�";
    }
  });
});
