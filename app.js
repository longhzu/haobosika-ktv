const CONTENT_STORAGE_KEY = "haobusika-content-v1";
const CONTACT_STORAGE_KEY = "haobusika-contact-v1";
const UPDATE_CHANNEL_NAME = "haobusika-site-v1";
const siteChannel = "BroadcastChannel" in window ? new BroadcastChannel(UPDATE_CHANNEL_NAME) : null;
const defaultContent = window.HAOBUSIKA_CONTENT && typeof window.HAOBUSIKA_CONTENT === "object"
  ? window.HAOBUSIKA_CONTENT
  : {};
const messageElement = document.querySelector("#booking-message");
const copyStatus = document.querySelector("#copy-status");
let siteContent = { ...defaultContent };
let selectedRoomKey = "small";

function readStoredObject(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value && typeof value === "object" && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

function readContentConfig() {
  return { ...defaultContent, ...(readStoredObject(CONTENT_STORAGE_KEY) || {}) };
}

function getText(key, fallback = "") {
  const value = siteContent[key];
  return value === undefined || value === null ? fallback : String(value);
}

function normalizeWechat(value) {
  const wechat = String(value || "").trim().replace(/^(weixin|wechat|寰俊)\s*[:锛歖\s*/i, "");
  return /^[A-Za-z][A-Za-z0-9_-]{5,19}$/.test(wechat) ? wechat : "";
}

function normalizePrice(value, fallback) {
  const parsed = Number(String(value ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function formatPrice(value) {
  return Number(value).toLocaleString("zh-CN", { maximumFractionDigits: 2 });
}

function getCurrencySymbol() {
  return getText("currencySymbol", "楼");
}

function interpolate(template, values) {
  return String(template).replace(/\{(brand|room|price)\}/g, (_, key) => String(values[key] ?? ""));
}

function getRoomData() {
  return {
    small: {
      packageName: getText("roomSmallName", "灏忓寘寮€鏈哄"),
      shortName: getText("roomSmallShortName", "灏忓寘"),
      price: normalizePrice(siteContent.roomSmallPrice, 328)
    },
    medium: {
      packageName: getText("roomMediumName", "涓寘寮€鏈哄"),
      shortName: getText("roomMediumShortName", "涓寘"),
      price: normalizePrice(siteContent.roomMediumPrice, 580)
    },
    large: {
      packageName: getText("roomLargeName", "澶у寘寮€鏈哄"),
      shortName: getText("roomLargeShortName", "澶у寘"),
      price: normalizePrice(siteContent.roomLargePrice, 780)
    }
  };
}

function renderMessage(roomData) {
  const room = roomData[selectedRoomKey] || roomData.small;
  const template = getText(
    "bookingTemplate",
    "浣犲ソ锛屾垜鎯抽绾brand}銆傛棩鏈熸槸___锛屽ぇ绾__浜猴紝鎯充簡瑙room}娓告垙鍦猴紝寮€鏈哄浠锋牸涓簕price}鍏冦€傝纭绌烘埧銆佸寘鍚」鐩€佹椂闀裤€侀厭姘磋禒閫併€侀澶栨敹璐瑰拰璇︾粏鍦板潃銆�"
  );
  messageElement.textContent = interpolate(template, {
    brand: getText("businessName", "璞竷鏂崱KTV"),
    room: room.shortName,
    price: formatPrice(room.price)
  });
}

function selectRoom(key, roomData = getRoomData()) {
  const room = roomData[key];
  if (!room) return;
  selectedRoomKey = key;
  document.querySelectorAll(".room-option").forEach(button => {
    const active = button.dataset.room === key;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
    button.querySelector(".selection").textContent = active
      ? getText("roomSelectedLabel", "宸查€夋嫨 鉁�")
      : getText("roomUnselectedLabel", "閫夋嫨");
  });
  document.querySelector("#room-name").textContent = room.packageName;
  document.querySelector("#room-price").textContent = getCurrencySymbol() + formatPrice(room.price);
  renderMessage(roomData);
  copyStatus.textContent = "";
}

function renderContent() {
  siteContent = readContentConfig();

  document.title = getText("metaTitle", document.title);
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = getText("metaDescription", description.content);

  document.querySelectorAll("[data-content]").forEach(element => {
    element.textContent = getText(element.dataset.content, element.textContent);
  });
  document.querySelectorAll("[data-aria-content]").forEach(element => {
    element.setAttribute("aria-label", getText(element.dataset.ariaContent, element.getAttribute("aria-label") || ""));
  });

  const roomData = getRoomData();
  document.querySelectorAll("[data-site-price]").forEach(element => {
    const room = roomData[element.dataset.sitePrice];
    if (room) element.textContent = formatPrice(room.price);
  });
  selectRoom(selectedRoomKey, roomData);
  renderContact();
}

function renderContact() {
  let config = window.HAOBUSIKA_CONTACT || {};
  const saved = readStoredObject(CONTACT_STORAGE_KEY);
  if (saved && (normalizeWechat(saved.wechat) || String(saved.qrImage || "").trim())) {
    config = saved;
  }

  const wechat = normalizeWechat(config.wechat);
  const qrImage = String(config.qrImage || "").trim();
  const wechatElement = document.querySelector("#booking-wechat");
  const copyWechatButton = document.querySelector("#copy-wechat-button");
  const wechatCopyStatus = document.querySelector("#wechat-copy-status");
  const qr = document.querySelector("#booking-qr");
  const placeholder = document.querySelector("#qr-placeholder");
  const caption = document.querySelector("#qr-caption");
  const status = document.querySelector("#contact-status");

  wechatElement.textContent = wechat || getText("wechatPending", "寰俊鍙峰緟璁剧疆");
  wechatElement.classList.toggle("is-pending", !wechat);
  copyWechatButton.disabled = !wechat;
  wechatCopyStatus.textContent = "";

  qr.hidden = !qrImage;
  placeholder.hidden = !!qrImage;
  caption.hidden = true;
  qr.onload = () => {
    qr.hidden = false;
    placeholder.hidden = true;
    caption.hidden = false;
  };
  qr.onerror = () => {
    qr.hidden = true;
    placeholder.hidden = false;
    caption.hidden = true;
    status.textContent = wechat
      ? getText("qrErrorWithWechat", "浜岀淮鐮佹殏鏃舵棤娉曟樉绀猴紝璇峰鍒跺井淇″彿鑱旂郴銆�")
      : getText("qrErrorWithoutWechat", "浜岀淮鐮佹殏鏃舵棤娉曟樉绀猴紝寰俊棰勭害淇℃伅姝ｅ湪琛ュ厖銆�");
  };
  if (qrImage) qr.src = qrImage;
  else qr.removeAttribute("src");

  status.textContent = wechat || qrImage
    ? getText("contactStatusReady", "娣诲姞寰俊鍚庡彂閫佹棩鏈熴€佹椂闂淬€佷汉鏁板拰鎴垮瀷锛岄棬搴椾細纭绌烘埧涓庤垂鐢ㄣ€�")
    : getText("contactStatusPending", "寰俊棰勭害淇℃伅姝ｅ湪琛ュ厖锛屾殏涓嶈兘鍦ㄧ嚎鑱旂郴闂ㄥ簵銆�");

  const dataElement = document.querySelector('script[type="application/ld+json"]');
  if (!dataElement) return;
  try {
    const data = JSON.parse(dataElement.textContent);
    const roomData = getRoomData();
    const prices = Object.values(roomData).map(room => room.price);
    data.name = getText("businessName", data.name || "");
    data.description = getText("metaDescription", data.description || "");
    data.areaServed = { "@type": "City", name: getText("city", data.areaServed?.name || "") };
    data.address = {
      ...(data.address || {}),
      streetAddress: getText("streetAddress", data.address?.streetAddress || ""),
      addressLocality: getText("city", data.address?.addressLocality || ""),
      addressRegion: getText("region", data.address?.addressRegion || ""),
      addressCountry: "CN",
      "@type": "PostalAddress"
    };
    delete data.telephone;
    data.openingHoursSpecification = {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: getText("openingTimeStart", "16:00"),
      closes: getText("openingTimeEnd", "02:00")
    };
    data.additionalProperty = wechat
      ? [{ "@type": "PropertyValue", name: "棰勭害寰俊鍙�", value: wechat }]
      : [];
    const currencySymbol = getCurrencySymbol();
    data.priceRange = `${currencySymbol}${formatPrice(Math.min(...prices))}-${currencySymbol}${formatPrice(Math.max(...prices))}`;
    data.makesOffer = Object.values(roomData).map(room => ({
      "@type": "Offer",
      name: room.packageName,
      price: String(room.price),
      priceCurrency: "CNY"
    }));
    dataElement.textContent = JSON.stringify(data);
  } catch {
    /* Keep existing structured data when it cannot be parsed. */
  }
}

document.querySelectorAll(".room-option").forEach(button => {
  button.addEventListener("click", () => selectRoom(button.dataset.room));
});
document.querySelector("#copy-wechat-button").addEventListener("click", async () => {
  const saved = readStoredObject(CONTACT_STORAGE_KEY);
  const config = saved && (normalizeWechat(saved.wechat) || String(saved.qrImage || "").trim())
    ? saved
    : window.HAOBUSIKA_CONTACT || {};
  const wechat = normalizeWechat(config.wechat);
  const status = document.querySelector("#wechat-copy-status");
  if (!wechat) return;
  try {
    await navigator.clipboard.writeText(wechat);
    status.textContent = getText("copyWechatSuccess", "寰俊鍙峰凡澶嶅埗");
  } catch {
    status.textContent = getText("copyWechatError", "澶嶅埗澶辫触锛岃鎵嬪姩璁颁笅寰俊鍙枫€�");
  }
});
document.querySelector("#copy-button").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(messageElement.textContent.trim());
    copyStatus.textContent = getText("copySuccess", "宸插鍒躲€�");
  } catch {
    copyStatus.textContent = getText("copyError", "娴忚鍣ㄦ湭鍏佽澶嶅埗锛岃鎵嬪姩閫変腑涓婃柟鍐呭銆�");
  }
});

renderContent();

window.addEventListener("storage", event => {
  if (event.key === CONTENT_STORAGE_KEY) renderContent();
  else if (event.key === CONTACT_STORAGE_KEY) renderContact();
});
siteChannel?.addEventListener("message", event => {
  if (event.data?.type === "content-updated") renderContent();
  if (event.data?.type === "contact-updated") renderContact();
});
window.addEventListener("focus", renderContent);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) renderContent();
});
window.addEventListener("pageshow", renderContent);
