const CONTENT_STORAGE_KEY = "haobusika-content-v1";
const CONTACT_STORAGE_KEY = "haobusika-contact-v1";
const UPDATE_CHANNEL_NAME = "haobusika-site-v1";
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const siteChannel = "BroadcastChannel" in window ? new BroadcastChannel(UPDATE_CHANNEL_NAME) : null;
const defaultContent = window.HAOBUSIKA_CONTENT && typeof window.HAOBUSIKA_CONTENT === "object"
  ? window.HAOBUSIKA_CONTENT
  : {};

const textField = (key, label, maxLength = 180, options = {}) => ({
  key,
  label,
  type: "text",
  maxLength,
  ...options
});
const longField = (key, label, options = {}) => ({
  key,
  label,
  type: "textarea",
  maxLength: 2000,
  rows: 3,
  wide: true,
  ...options
});
const priceField = (key, label) => ({ key, label, type: "number", min: 0, max: 999999 });

const CONTENT_GROUPS = [
  {
    title: "鍩虹涓庢悳绱俊鎭�",
    description: "闂ㄥ簵鍚嶇О銆佸湴鍖哄拰娴忚鍣ㄦ悳绱㈢粨鏋滄憳瑕併€�",
    fields: [
      textField("businessName", "闂ㄥ簵瀹屾暣鍚嶇О", 80),
      textField("city", "鍩庡競", 40),
      textField("region", "鐪佷唤 / 鍦板尯", 40),
      longField("streetAddress", "璇︾粏琛楅亾鍦板潃", { rows: 2 }),
      textField("openingHours", "钀ヤ笟鏃堕棿灞曠ず鏂囧瓧", 100),
      textField("openingTimeStart", "缁撴瀯鍖栨暟鎹紑濮嬫椂闂达紙濡� 16:00锛�", 5),
      textField("openingTimeEnd", "缁撴瀯鍖栨暟鎹粨鏉熸椂闂达紙濡� 02:00锛�", 5),
      textField("metaTitle", "娴忚鍣ㄦ爣绛炬爣棰�", 120),
      longField("metaDescription", "鎼滅储鎽樿", { rows: 4 })
    ]
  },
  {
    title: "瀵艰埅涓庡搧鐗�",
    description: "椤堕儴鍝佺墝銆佹爮鐩悕绉板拰棰勭害鎸夐挳銆�",
    fields: [
      textField("skipLink", "璺宠繃瀵艰埅閾炬帴"),
      textField("brandHomeLabel", "鍝佺墝鏃犻殰纰嶅悕绉�", 100),
      textField("brandMark", "鍝佺墝鏍囪瀛楁瘝", 12),
      textField("brandMarkSeparator", "鍝佺墝鏍囪鍒嗛殧绗�", 12),
      textField("brandName", "鍝佺墝鍚嶇О", 60),
      textField("brandCategory", "鍝佺墝绫诲瀷", 30),
      textField("brandEnglish", "鍝佺墝鍓爣棰�", 80),
      textField("navPrices", "鎴垮瀷浠锋牸瀵艰埅"),
      textField("navGame", "娓告垙鍦哄鑸�"),
      textField("navFaq", "甯歌闂瀵艰埅"),
      textField("navGuides", "鍒板簵鎸囧崡瀵艰埅"),
      textField("navBooking", "椤堕儴棰勭害鎸夐挳")
    ]
  },
  {
    title: "棣栧睆涓绘枃妗�",
    description: "椤惧鎵撳紑椤甸潰鏃舵渶鍏堢湅鍒扮殑鍐呭銆備富鏍囬鎸変笁娈电粍鍚堟樉绀恒€�",
    fields: [
      textField("heroLocation", "闂ㄥ簵鍦板尯灏忔爣棰�"),
      textField("heroStore", "闂ㄥ簵娓告垙鍦虹О鍛�"),
      textField("heroTitleLine1", "涓绘爣棰樼涓€琛�"),
      textField("heroTitleLine2", "涓绘爣棰樼浜岃"),
      textField("heroTitleAccent", "閲戣壊涓绘爣棰�"),
      textField("heroLeadLine1", "浠嬬粛绗竴琛�"),
      longField("heroLeadLine2", "浠嬬粛绗簩琛�", { rows: 2 }),
      textField("heroPrimaryCta", "涓婚绾︽寜閽�"),
      textField("heroSecondaryCta", "鏌ョ湅浠锋牸鎸夐挳"),
      textField("heroPriceLabel", "棣栧睆浠锋牸鍚嶇О"),
      textField("heroPriceSuffix", "棣栧睆浠锋牸琛ュ厖", 180),
      textField("introTitle", "妯悜鎻愮ず鏍囬"),
      longField("introItems", "妯悜鎻愮ず鍐呭", { rows: 2 })
    ]
  },
  {
    title: "鍞辩墖涓昏瑙夋枃瀛�",
    description: "棣栭〉鍞辩墖涓庡０娉㈠浘褰㈠唴鐨勬枃瀛楋紝鍙笌闂ㄥ簵鍝佺墝淇濇寔涓€鑷淬€�",
    fields: [
      textField("artTopLeft", "鍞辩墖妗嗗乏涓婃枃瀛�"),
      textField("artTopRight", "鍞辩墖妗嗗彸涓婃枃瀛�"),
      textField("artRecordName", "鍞辩墖涓績闂ㄥ簵鍚�"),
      textField("artRecordLine1", "鍞辩墖涓績绗竴琛�"),
      textField("artRecordLine2", "鍞辩墖涓績绗簩琛�"),
      textField("artRecordFoot", "鍞辩墖涓績鑻辨枃"),
      textField("artBottomLeft", "鍞辩墖妗嗗乏涓嬫枃瀛�"),
      textField("artBottomRight", "鍞辩墖妗嗗彸涓嬫枃瀛�")
    ]
  },
  {
    title: "鎴垮瀷涓庝环鏍�",
    description: "鎴垮瀷鍚嶇О銆佷环鏍笺€佸崱鐗囪鏄庡拰閰掓按璧犻€佹彁绀恒€備环鏍间細鑷姩鍚屾鍒伴绾﹁瘽鏈€�",
    fields: [
      textField("pricesEyebrow", "浠锋牸鍖哄皬鏍囬"),
      textField("pricesTitle", "浠锋牸鍖哄ぇ鏍囬"),
      longField("pricesIntroLine1", "浠锋牸鍖鸿鏄庣涓€琛�", { rows: 2 }),
      longField("pricesIntroLine2", "浠锋牸鍖鸿鏄庣浜岃", { rows: 2 }),
      textField("roomSmallName", "灏忓寘鎴垮瀷鍚嶇О"),
      textField("roomSmallShortName", "灏忓寘璇濇湳绠€绉�", 60),
      priceField("roomSmallPrice", "灏忓寘浠锋牸锛堝厓锛�"),
      textField("roomSmallCaption", "灏忓寘鍗＄墖璇存槑"),
      textField("roomSmallAction", "灏忓寘閫夋嫨鏂囧瓧"),
      textField("roomMediumName", "涓寘鎴垮瀷鍚嶇О"),
      textField("roomMediumShortName", "涓寘璇濇湳绠€绉�", 60),
      priceField("roomMediumPrice", "涓寘浠锋牸锛堝厓锛�"),
      textField("roomMediumCaption", "涓寘鍗＄墖璇存槑"),
      textField("roomMediumAction", "涓寘閫夋嫨鏂囧瓧"),
      textField("roomLargeName", "澶у寘鎴垮瀷鍚嶇О"),
      textField("roomLargeShortName", "澶у寘璇濇湳绠€绉�", 60),
      priceField("roomLargePrice", "澶у寘浠锋牸锛堝厓锛�"),
      textField("roomLargeCaption", "澶у寘鍗＄墖璇存槑"),
      textField("roomLargeAction", "澶у寘閫夋嫨鏂囧瓧"),
      textField("roomGroupAriaLabel", "鎴垮瀷閫夋嫨鏃犻殰纰嶅悕绉�", 100),
      textField("roomSelectedLabel", "閫変腑鐘舵€佹枃瀛�", 80),
      textField("roomUnselectedLabel", "鏈€変腑鐘舵€佹枃瀛�", 80),
      textField("roomSummaryPrefix", "宸查€夋埧鍨嬪墠缂€", 60),
      textField("roomSummaryAction", "鍜ㄨ璇ユ埧鍨嬫寜閽�"),
      textField("currencySymbol", "閲戦绗﹀彿", 12),
      textField("offerTitle", "閰掓按璧犻€佹彁绀烘爣棰�"),
      longField("offerDescription", "閰掓按璧犻€佹彁绀鸿鏄�")
    ]
  },
  {
    title: "娓告垙鍦鸿鏄�",
    description: "娓告垙鍦烘爣棰樸€佷粙缁嶃€佸叆鍙ｅ拰涓夊紶璇存槑鍗°€�",
    fields: [
      textField("gameEyebrow", "娓告垙鍦哄皬鏍囬"),
      longField("gameTitle", "娓告垙鍦哄ぇ鏍囬", { rows: 2, hint: "闇€瑕佹崲琛屾椂鐩存帴鎸� Enter銆�" }),
      longField("gameDescription", "娓告垙鍦轰粙缁�"),
      textField("gameCta", "娓告垙鍦洪绾︽寜閽�"),
      textField("gameFeature1Title", "璇存槑鍗′竴鏍囬"),
      longField("gameFeature1Description", "璇存槑鍗′竴鍐呭"),
      textField("gameFeature2Title", "璇存槑鍗′簩鏍囬"),
      longField("gameFeature2Description", "璇存槑鍗′簩鍐呭"),
      textField("gameFeature3Title", "璇存槑鍗′笁鏍囬"),
      longField("gameFeature3Description", "璇存槑鍗′笁鍐呭")
    ]
  },
  {
    title: "棰勭害鏂囨",
    description: "椤惧澶嶅埗鍚庡彂缁欓棬搴楃殑瀹屾暣璇濇湳鍜屾搷浣滃弽棣堛€�",
    fields: [
      textField("bookingEyebrow", "棰勭害鍖哄皬鏍囬"),
      textField("bookingTitle", "棰勭害鍖哄ぇ鏍囬"),
      longField("bookingDescription", "棰勭害鍖鸿鏄�", { rows: 2 }),
      textField("bookingTag", "棰勭害鍔╂墜鏍囩"),
      textField("bookingHeading", "棰勭害鍔╂墜鏍囬"),
      longField("bookingHelper", "棰勭害鍔╂墜璇存槑", { rows: 2 }),
      longField("bookingTemplate", "澶嶅埗鐨勮瘽鏈ā鏉�", {
        rows: 5,
        hint: "鍙敤鍙橀噺锛歿brand} 闂ㄥ簵鍚嶃€亄room} 鎴垮瀷绠€绉般€亄price} 褰撳墠浠锋牸銆�"
      }),
      textField("copyButton", "澶嶅埗鎸夐挳"),
      textField("copySuccess", "澶嶅埗鎴愬姛鎻愮ず"),
      textField("copyError", "澶嶅埗澶辫触鎻愮ず"),
      longField("bookingFinePrint", "澶嶅埗鍔熻兘璇存槑", { rows: 2 })
    ]
  },
  {
    title: "鑱旂郴鏂瑰紡鏂囨",
    description: "鑱旂郴鍗℃爣棰樸€佷簩缁寸爜璇存槑銆佸井淇℃爣绛惧拰鐘舵€佹彁绀恒€�",
    fields: [
      textField("contactEyebrow", "鑱旂郴鍗″皬鏍囬"),
      textField("contactTag", "鑱旂郴鍗℃爣绛�"),
      textField("contactTitle", "鑱旂郴鍗″ぇ鏍囬"),
      textField("qrAlt", "浜岀淮鐮佸浘鐗囪鏄�"),
      textField("qrPlaceholder", "浜岀淮鐮佸緟璁剧疆鏂囧瓧"),
      textField("qrCaption", "浜岀淮鐮佹壂鐮佹彁绀�"),
      textField("wechatLabel", "寰俊璇存槑鏍囩"),
      textField("wechatPending", "寰俊寰呰缃枃瀛�"),
      textField("copyWechatButton", "澶嶅埗寰俊鍙锋寜閽�"),
      textField("copyWechatSuccess", "澶嶅埗寰俊鍙锋垚鍔熸彁绀�"),
      textField("copyWechatError", "澶嶅埗寰俊鍙峰け璐ユ彁绀�"),
      longField("contactStatusReady", "鑱旂郴鏂瑰紡鍙敤鏃剁殑鎻愮ず", { rows: 2 }),
      longField("contactStatusPending", "鑱旂郴鏂瑰紡寰呰缃椂鐨勬彁绀�", { rows: 2 }),
      longField("qrErrorWithWechat", "浜岀淮鐮佸紓甯镐笖鏈夊井淇℃椂鐨勬彁绀�", { rows: 2 }),
      longField("qrErrorWithoutWechat", "浜岀淮鐮佸紓甯镐笖鏃犲井淇℃椂鐨勬彁绀�", { rows: 2 })
    ]
  },
  {
    title: "浣嶇疆涓庡父瑙侀棶棰�",
    description: "鍒板簵鎻愮ず涓庝簲缁勯棶绛斻€傛病鏈夌‘璁ょ殑淇℃伅缁х画淇濈暀涓洪绾︽椂纭銆�",
    fields: [
      textField("locationEyebrow", "浣嶇疆鍖哄皬鏍囬"),
      textField("locationTitle", "浣嶇疆鍖烘爣棰�"),
      textField("locationAddressLabel", "鍦板潃鏍囩"),
      textField("openingHoursLabel", "钀ヤ笟鏃堕棿鏍囩"),
      longField("locationDescription", "浣嶇疆璇存槑", { rows: 2 }),
      textField("locationCta", "鍒板簵璺嚎鎸夐挳"),
      textField("faqEyebrow", "FAQ 灏忔爣棰�"),
      textField("faqTitle", "FAQ 澶ф爣棰�"),
      textField("faq1Question", "闂涓€"),
      longField("faq1Answer", "绛旀涓€"),
      textField("faq2Question", "闂浜�"),
      longField("faq2Answer", "绛旀浜�"),
      textField("faq3Question", "闂涓�"),
      longField("faq3Answer", "绛旀涓�"),
      textField("faq4Question", "闂鍥�"),
      longField("faq4Answer", "绛旀鍥�"),
      textField("faq5Question", "闂浜�"),
      longField("faq5Answer", "绛旀浜�")
    ]
  },
  {
    title: "椤佃剼涓庢墜鏈烘爮",
    description: "椤甸潰鏈€搴曢儴鐨勯棬搴椾俊鎭拰鎵嬫満鍥哄畾棰勭害鏍忋€�",
    fields: [
      textField("footerName", "椤佃剼闂ㄥ簵鍚嶇О"),
      textField("footerLocation", "椤佃剼鍦板尯"),
      longField("footerStatus", "椤佃剼鐘舵€佽鏄�", { rows: 2 }),
      textField("footerAdminLink", "椤佃剼鍚庡彴閾炬帴"),
      textField("mobilePriceLabel", "鎵嬫満棰勭害鏍忎环鏍煎悕绉�"),
      textField("mobilePriceSuffix", "鎵嬫満棰勭害鏍忎环鏍煎悗缂€", 30),
      textField("mobileBookingCta", "鎵嬫満棰勭害鏍忔寜閽�")
    ]
  },
  {
    title: "鐭ヨ瘑鎸囧崡鍏ュ彛",
    description: "棣栭〉鈥滃叧浜庝环鏍笺€佺帺娉曚笌鍒板簵鈥濆尯鍩熴€傝繖閲屽彧淇敼鍏ュ彛鍗＄墖鏂囧瓧锛涙寚鍗楄鎯呴〉姝ｆ枃浣嶄簬 guides 鏂囦欢澶广€�",
    fields: [
      textField("guidesEyebrow", "鎸囧崡鍖哄皬鏍囬"),
      textField("guidesTitle", "鎸囧崡鍖哄ぇ鏍囬"),
      longField("guidesDescription", "鎸囧崡鍖鸿鏄�", { rows: 2 }),
      textField("guideRouteTag", "璺嚎鍗℃爣绛�"),
      textField("guideRouteTitle", "璺嚎鍗℃爣棰�"),
      longField("guideRouteDescription", "璺嚎鍗¤鏄�", { rows: 2 }),
      textField("guideReadMore1", "璺嚎鍗￠摼鎺ユ枃瀛�"),
      textField("guidePackageTag", "閫夊寘鍗℃爣绛�"),
      textField("guidePackageTitle", "閫夊寘鍗℃爣棰�"),
      longField("guidePackageDescription", "閫夊寘鍗¤鏄�", { rows: 2 }),
      textField("guideReadMore2", "閫夊寘鍗￠摼鎺ユ枃瀛�"),
      textField("guideGameTag", "娓告垙鍦哄崱鏍囩"),
      textField("guideGameTitle", "娓告垙鍦哄崱鏍囬"),
      longField("guideGameDescription", "娓告垙鍦哄崱璇存槑", { rows: 2 }),
      textField("guideReadMore3", "娓告垙鍦哄崱閾炬帴鏂囧瓧"),
      textField("guidePriceTag", "璐圭敤鍗℃爣绛�"),
      textField("guidePriceTitle", "璐圭敤鍗℃爣棰�"),
      longField("guidePriceDescription", "璐圭敤鍗¤鏄�", { rows: 2 }),
      textField("guideReadMore4", "璐圭敤鍗￠摼鎺ユ枃瀛�"),
      textField("guideDrinkTag", "璧犻厭鍗℃爣绛�"),
      textField("guideDrinkTitle", "璧犻厭鍗℃爣棰�"),
      longField("guideDrinkDescription", "璧犻厭鍗¤鏄�", { rows: 2 }),
      textField("guideReadMore5", "璧犻厭鍗￠摼鎺ユ枃瀛�"),
      textField("guideFirstVisitTag", "棣栨鍒板簵鍗℃爣绛�"),
      textField("guideFirstVisitTitle", "棣栨鍒板簵鍗℃爣棰�"),
      longField("guideFirstVisitDescription", "棣栨鍒板簵鍗¤鏄�", { rows: 2 }),
      textField("guideReadMore6", "棣栨鍒板簵鍗￠摼鎺ユ枃瀛�"),
      textField("guidePartyTag", "鑱氫細鍗℃爣绛�"),
      textField("guidePartyTitle", "鑱氫細鍗℃爣棰�"),
      longField("guidePartyDescription", "鑱氫細鍗¤鏄�", { rows: 2 }),
      textField("guideReadMore7", "鑱氫細鍗￠摼鎺ユ枃瀛�"),
      textField("guideBookingTag", "棰勭害娓呭崟鍗℃爣绛�"),
      textField("guideBookingTitle", "棰勭害娓呭崟鍗℃爣棰�"),
      longField("guideBookingDescription", "棰勭害娓呭崟鍗¤鏄�", { rows: 2 }),
      textField("guideReadMore8", "棰勭害娓呭崟鍗￠摼鎺ユ枃瀛�")
    ]
  }
];

const contentFields = document.querySelector("#content-fields");
const contentForm = document.querySelector("#content-form");
const contentStatus = document.querySelector("#content-status");
const contentFieldCount = document.querySelector("#content-field-count");
const contentSearchInput = document.querySelector("#content-search-input");
const contentFilterStatus = document.querySelector("#content-filter-status");
const contentEmptyState = document.querySelector("#content-empty-state");
const expandContentButton = document.querySelector("#expand-content-button");
const collapseContentButton = document.querySelector("#collapse-content-button");
const clearContentButton = document.querySelector("#clear-content-button");
const downloadContentButton = document.querySelector("#download-content-button");
const previewContentBrand = document.querySelector("#preview-content-brand");
const previewContentTitle = document.querySelector("#preview-content-title");
const previewContentRoom = document.querySelector("#preview-content-room");
const previewContactEyebrow = document.querySelector("#preview-contact-eyebrow");
const previewContactTag = document.querySelector("#preview-contact-tag");
const previewContactTitle = document.querySelector("#preview-contact-title");
const previewWechatLabel = document.querySelector("#preview-wechat-label");

const form = document.querySelector("#contact-form");
const wechatInput = document.querySelector("#wechat-input");
const qrInput = document.querySelector("#qr-input");
const fileLabel = document.querySelector("#file-label");
const managerStatus = document.querySelector("#manager-status");
const previewWechat = document.querySelector("#preview-wechat");
const previewQrImage = document.querySelector("#preview-qr-image");
const previewQrPlaceholder = document.querySelector("#preview-qr-placeholder");
const previewQrCaption = document.querySelector("#preview-qr-caption");
const downloadButton = document.querySelector("#download-button");
const clearButton = document.querySelector("#clear-button");
const wechatError = document.querySelector("#wechat-error");
const qrError = document.querySelector("#qr-error");
const publishStatus = document.querySelector("#publish-status");
const tabs = [...document.querySelectorAll('[role="tab"]')];
const panels = [...document.querySelectorAll('[role="tabpanel"]')];
let processingImage = false;
let imageVersion = 0;
let qrData = "";
let uploadedFileName = "";

function fieldId(key) {
  return `content-${key}`;
}

function createContentFields() {
  const fragment = document.createDocumentFragment();
  CONTENT_GROUPS.forEach((group, groupIndex) => {
    const details = document.createElement("details");
    details.className = "content-group";
    details.open = groupIndex === 0;
    details.dataset.contentGroupTitle = group.title;
    const summary = document.createElement("summary");
    const summaryText = document.createElement("span");
    const count = document.createElement("span");
    summaryText.textContent = group.title;
    count.textContent = `${group.fields.length} 椤筦;
    summary.append(summaryText, count);
    const description = document.createElement("p");
    description.className = "content-group-description";
    description.textContent = group.description;
    const body = document.createElement("div");
    body.className = "content-group-body";

    group.fields.forEach(field => {
      const wrapper = document.createElement("div");
      wrapper.className = field.wide ? "content-field is-wide" : "content-field";
      wrapper.dataset.searchText = [group.title, group.description, field.label, field.key].join(" ").toLocaleLowerCase("zh-CN");
      const label = document.createElement("label");
      const id = fieldId(field.key);
      label.htmlFor = id;
      label.textContent = field.label;
      const control = field.type === "textarea" ? document.createElement("textarea") : document.createElement("input");
      control.id = id;
      control.name = field.key;
      control.dataset.contentKey = field.key;
      control.dataset.fieldType = field.type;
      control.autocomplete = "off";
      if (field.type === "textarea") {
        control.rows = field.rows || 3;
      } else {
        control.type = field.type;
      }
      if (field.maxLength) control.maxLength = field.maxLength;
      if (field.type === "number") {
        control.min = String(field.min ?? 0);
        control.max = String(field.max ?? 999999);
        control.step = "1";
        control.inputMode = "numeric";
      }
      const descriptions = [];
      if (field.hint) {
        const hint = document.createElement("p");
        hint.className = "field-help";
        hint.id = `${id}-hint`;
        hint.textContent = field.hint;
        descriptions.push(hint.id);
        wrapper.append(label, control, hint);
      } else {
        wrapper.append(label, control);
      }
      const error = document.createElement("p");
      error.className = "field-error";
      error.id = `${id}-error`;
      error.dataset.fieldError = field.key;
      descriptions.push(error.id);
      control.setAttribute("aria-describedby", descriptions.join(" "));
      wrapper.append(error);
      body.append(wrapper);
    });

    details.append(summary, description, body);
    fragment.append(details);
  });
  contentFields.replaceChildren(fragment);
  contentFieldCount.textContent = `${CONTENT_GROUPS.flatMap(group => group.fields).length} 涓彲缂栬緫瀛楁`;
}

function filterContentFields() {
  const query = contentSearchInput.value.trim().toLocaleLowerCase("zh-CN");
  let visibleFields = 0;
  let visibleGroups = 0;

  document.querySelectorAll(".content-group").forEach(group => {
    let groupFields = 0;
    group.querySelectorAll(".content-field").forEach(wrapper => {
      const control = wrapper.querySelector("[data-content-key]");
      const searchableValue = control ? control.value.toLocaleLowerCase("zh-CN") : "";
      const matches = !query || `${wrapper.dataset.searchText || ""} ${searchableValue}`.includes(query);
      wrapper.hidden = !matches;
      if (matches) groupFields += 1;
    });
    const groupMatches = !query || groupFields > 0;
    group.hidden = !groupMatches;
    if (query && groupMatches) group.open = true;
    if (groupMatches) visibleGroups += 1;
    visibleFields += groupFields;
  });

  contentEmptyState.hidden = visibleFields > 0;
  contentFilterStatus.textContent = query
    ? `鎵惧埌 ${visibleFields} 涓瓧娈碉紝浣嶄簬 ${visibleGroups} 缁刞
    : `鏄剧ず鍏ㄩ儴 ${CONTENT_GROUPS.flatMap(group => group.fields).length} 涓枃瀛楀瓧娈礰;
}

function normalizeContentConfig(value) {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const normalized = {};
  CONTENT_GROUPS.flatMap(group => group.fields).forEach(field => {
    const valueForKey = source[field.key] ?? defaultContent[field.key] ?? "";
    normalized[field.key] = String(valueForKey);
  });
  return normalized;
}

function readSavedContentConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(CONTENT_STORAGE_KEY));
    return normalizeContentConfig(saved || defaultContent);
  } catch {
    return normalizeContentConfig(defaultContent);
  }
}

function fillContentForm(config = defaultContent) {
  const normalized = normalizeContentConfig(config);
  document.querySelectorAll("[data-content-key]").forEach(control => {
    control.value = normalized[control.dataset.contentKey] ?? "";
    clearFieldError(control);
  });
  renderContentPreview();
}

function contentFieldValue(key) {
  return document.querySelector(`[data-content-key="${key}"]`)?.value ?? defaultContent[key] ?? "";
}

function buildContentConfig() {
  const config = {};
  document.querySelectorAll("[data-content-key]").forEach(control => {
    config[control.dataset.contentKey] = String(control.value).trim();
  });
  return config;
}

function clearFieldError(control) {
  control.removeAttribute("aria-invalid");
  const error = document.querySelector(`[data-field-error="${control.dataset.contentKey}"]`);
  if (error) error.textContent = "";
}

function validateContent() {
  let firstInvalid = null;
  const numericKeys = new Set(CONTENT_GROUPS.flatMap(group => group.fields).filter(field => field.type === "number").map(field => field.key));
  const timeKeys = new Set(["openingTimeStart", "openingTimeEnd"]);
  document.querySelectorAll("[data-content-key]").forEach(control => {
    clearFieldError(control);
    if (numericKeys.has(control.dataset.contentKey)) {
      const value = Number(control.value);
      if (control.value.trim() === "" || !Number.isFinite(value) || value < 0 || value > 999999) {
        control.setAttribute("aria-invalid", "true");
        const error = document.querySelector(`[data-field-error="${control.dataset.contentKey}"]`);
        if (error) error.textContent = "璇疯緭鍏� 0 鑷� 999999 涔嬮棿鐨勪环鏍笺€�";
        firstInvalid ||= control;
      }
    } else if (timeKeys.has(control.dataset.contentKey) && !/^([01]\d|2[0-3]):[0-5]\d$/.test(control.value.trim())) {
      control.setAttribute("aria-invalid", "true");
      const error = document.querySelector(`[data-field-error="${control.dataset.contentKey}"]`);
      if (error) error.textContent = "璇蜂娇鐢� 24 灏忔椂鍒舵椂闂达紝渚嬪 16:00 鎴� 02:00銆�";
      firstInvalid ||= control;
    }
  });
  if (firstInvalid) {
    firstInvalid.focus();
    contentStatus.textContent = "鏈変环鏍兼垨钀ヤ笟鏃堕棿鏈～鍐欐纭紝璇锋鏌ュ悗鍐嶄繚瀛樸€�";
    return false;
  }
  return true;
}

function formatPrice(value) {
  const price = Number(value);
  return Number.isFinite(price) ? price.toLocaleString("zh-CN", { maximumFractionDigits: 2 }) : "0";
}

function renderContentPreview() {
  const brand = [contentFieldValue("brandName"), contentFieldValue("brandCategory")].filter(Boolean).join(" ") || "鏈～鍐欓棬搴楀悕绉�";
  const title = [contentFieldValue("heroTitleLine1"), contentFieldValue("heroTitleLine2") + contentFieldValue("heroTitleAccent")]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim() || "鏈～鍐欎富鏍囬";
  const roomName = contentFieldValue("roomSmallName") || "鏈～鍐欐埧鍨�";
  previewContentBrand.textContent = brand;
  previewContentTitle.textContent = title;
  previewContentRoom.textContent = `${roomName} 路 ${contentFieldValue("currencySymbol") || "楼"}${formatPrice(contentFieldValue("roomSmallPrice"))}`;
  previewContactEyebrow.textContent = contentFieldValue("contactEyebrow") || "鏈～鍐欏皬鏍囬";
  previewContactTag.textContent = contentFieldValue("contactTag") || "鏈～鍐欐爣绛�";
  previewContactTitle.textContent = contentFieldValue("contactTitle") || "鏈～鍐欒仈绯绘爣棰�";
  previewWechatLabel.textContent = contentFieldValue("wechatLabel") || "鏈～鍐欏井淇℃爣绛�";
  previewQrCaption.textContent = contentFieldValue("qrCaption");
  if (!qrData) previewQrPlaceholder.textContent = contentFieldValue("qrPlaceholder") || "鏈～鍐欎簩缁寸爜鎻愮ず";
}

function validateWechat() {
  const rawValue = wechatInput.value.trim();
  const wechat = normalizeWechat(rawValue);
  const valid = !rawValue || Boolean(wechat);
  wechatError.textContent = valid ? "" : "璇疯緭鍏ユ湁鏁堝井淇″彿锛氫互瀛楁瘝寮€澶达紝6鈥�20 浣嶏紝鍙娇鐢ㄥ瓧姣嶃€佹暟瀛椼€佷笅鍒掔嚎鎴栧噺鍙枫€�";
  wechatInput.setAttribute("aria-invalid", String(!valid));
  return valid;
}

function setProcessing(value) {
  processingImage = value;
  form.querySelector('button[type="submit"]').disabled = value;
  downloadButton.disabled = value;
}

function normalizeWechat(value) {
  const wechat = String(value || "").trim().replace(/^(weixin|wechat|寰俊)\s*[:锛歖\s*/i, "");
  return /^[A-Za-z][A-Za-z0-9_-]{5,19}$/.test(wechat) ? wechat : "";
}

function normalizeConfig(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  return {
    wechat: normalizeWechat(value.wechat),
    qrImage: typeof value.qrImage === "string" ? value.qrImage.trim() : ""
  };
}

function contactIsEmpty(config) {
  return !config.wechat && !config.qrImage;
}

function readSavedConfig() {
  try {
    const saved = localStorage.getItem(CONTACT_STORAGE_KEY);
    if (saved) {
      const localConfig = normalizeConfig(JSON.parse(saved));
      if (!contactIsEmpty(localConfig)) return localConfig;
    }
  } catch {
    /* Fall back to the file configuration. */
  }
  return normalizeConfig(window.HAOBUSIKA_CONTACT);
}

function buildConfig() {
  return {
    wechat: normalizeWechat(wechatInput.value),
    qrImage: qrData
  };
}

function renderPreview() {
  renderContentPreview();
  const wechat = normalizeWechat(wechatInput.value);
  previewWechat.textContent = wechat
    ? wechat
    : contentFieldValue("wechatPending") || "寰俊鍙峰緟璁剧疆";
  previewQrImage.alt = contentFieldValue("qrAlt");

  if (qrData) {
    if (previewQrImage.getAttribute("src") !== qrData) previewQrImage.src = qrData;
    previewQrImage.hidden = false;
    previewQrPlaceholder.hidden = true;
    previewQrCaption.hidden = false;
  } else {
    previewQrImage.removeAttribute("src");
    previewQrImage.hidden = true;
    previewQrPlaceholder.textContent = contentFieldValue("qrPlaceholder") || "浜岀淮鐮佸緟璁剧疆";
    previewQrPlaceholder.hidden = false;
    previewQrCaption.hidden = true;
  }
}

previewQrImage.addEventListener("error", () => {
  previewQrImage.hidden = true;
  previewQrPlaceholder.textContent = "浜岀淮鐮佸浘鐗囨棤娉曟樉绀�";
  previewQrPlaceholder.hidden = false;
  previewQrCaption.hidden = true;
  qrError.textContent = "褰撳墠浜岀淮鐮佹棤娉曢瑙堬紝璇烽噸鏂伴€夋嫨涓€寮犳竻鏅板浘鐗囥€�";
});

function resizeQrImage(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const maxSize = 800;
      const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight));
      const width = Math.max(1, Math.round(image.naturalWidth * scale));
      const height = Math.max(1, Math.round(image.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (!context) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("褰撳墠娴忚鍣ㄦ棤娉曞鐞嗚繖寮犲浘鐗囷紝璇锋崲涓€寮犲悗閲嶈瘯銆�"));
        return;
      }
      canvas.width = width;
      canvas.height = height;
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
      URL.revokeObjectURL(objectUrl);
      resolve(canvas.toDataURL("image/png"));
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("鏃犳硶璇诲彇杩欏紶鍥剧墖锛岃鎹竴寮� PNG銆丣PG 鎴� WebP 鏂囦欢銆�"));
    };
    image.src = objectUrl;
  });
}

function downloadFile(filename, contents) {
  const blob = new Blob([contents], { type: "text/javascript;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function activateTab(tab, focus = false) {
  tabs.forEach(item => {
    const active = item === tab;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-selected", String(active));
    item.tabIndex = active ? 0 : -1;
  });
  panels.forEach(panel => {
    panel.hidden = panel.id !== tab.getAttribute("aria-controls");
  });
  if (focus) tab.focus();
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activateTab(tab));
  tab.addEventListener("keydown", event => {
    let nextIndex = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    activateTab(tabs[nextIndex], true);
  });
});

createContentFields();
const savedContent = readSavedContentConfig();
fillContentForm(savedContent);
const savedConfig = readSavedConfig();
wechatInput.value = savedConfig.wechat || "";
qrData = savedConfig.qrImage || "";
renderPreview();

contentForm.addEventListener("input", event => {
  const control = event.target.closest("[data-content-key]");
  if (!control) return;
  clearFieldError(control);
  renderContentPreview();
  if (contentSearchInput.value.trim()) filterContentFields();
  contentStatus.textContent = "鏈夋湭淇濆瓨鐨勯〉闈㈡枃瀛椾慨鏀广€�";
});

contentSearchInput.addEventListener("input", filterContentFields);
contentSearchInput.addEventListener("keydown", event => {
  if (event.key === "Enter") event.preventDefault();
  if (event.key === "Escape" && contentSearchInput.value) {
    contentSearchInput.value = "";
    filterContentFields();
  }
});
expandContentButton.addEventListener("click", () => {
  document.querySelectorAll(".content-group").forEach(group => {
    if (!group.hidden) group.open = true;
  });
});
collapseContentButton.addEventListener("click", () => {
  document.querySelectorAll(".content-group").forEach(group => {
    group.open = false;
  });
});

contentForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!validateContent()) return;
  const config = buildContentConfig();
  try {
    localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(config));
    siteChannel?.postMessage({ type: "content-updated" });
    contentStatus.textContent = "椤甸潰鏂囧瓧宸蹭繚瀛樺埌褰撳墠娴忚鍣紝闂ㄥ簵椤典細鍚屾鏇存柊銆�";
    publishStatus.textContent = "";
  } catch {
    contentStatus.textContent = "娴忚鍣ㄦ棤娉曚繚瀛樿繖缁勬枃瀛楋紝璇峰噺灏戝唴瀹瑰悗閲嶈瘯銆�";
  }
});

clearContentButton.addEventListener("click", () => {
  try {
    localStorage.removeItem(CONTENT_STORAGE_KEY);
  } catch {
    contentStatus.textContent = "娴忚鍣ㄤ笉鍏佽淇敼淇濆瓨鐨勬暟鎹€�";
    return;
  }
  fillContentForm(defaultContent);
  contentSearchInput.value = "";
  filterContentFields();
  siteChannel?.postMessage({ type: "content-updated" });
  contentStatus.textContent = "鏈満淇敼宸叉竻闄わ紝褰撳墠鏄剧ず content-config.js 涓殑鏂囧瓧銆�";
});

downloadContentButton.addEventListener("click", () => {
  if (!validateContent()) return;
  const config = buildContentConfig();
  const fileContent = `window.HAOBUSIKA_CONTENT = ${JSON.stringify(config, null, 2)};\n`;
  downloadFile("content-config.js", fileContent);
  publishStatus.textContent = "宸插鍑� content-config.js銆傝鏇挎崲缃戠珯涓殑鍚屽悕鏂囦欢骞堕噸鏂伴儴缃层€�";
});

wechatInput.addEventListener("input", () => {
  renderPreview();
  if (wechatInput.getAttribute("aria-invalid") === "true") validateWechat();
});
wechatInput.addEventListener("blur", validateWechat);

qrInput.addEventListener("change", async () => {
  const [file] = qrInput.files;
  if (!file) return;
  const version = ++imageVersion;
  setProcessing(false);
  qrError.textContent = "";
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    qrError.textContent = "璇蜂笂浼� PNG銆丣PG 鎴� WebP 鍥剧墖銆�";
    qrInput.value = "";
    return;
  }
  if (file.size > MAX_FILE_SIZE) {
    qrError.textContent = "鍥剧墖瓒呰繃 5MB锛岃涓婁紶鏇村皬鐨勪簩缁寸爜鍥剧墖銆�";
    qrInput.value = "";
    return;
  }
  try {
    setProcessing(true);
    managerStatus.textContent = "姝ｅ湪澶勭悊浜岀淮鐮佸浘鐗団€�";
    const resizedImage = await resizeQrImage(file);
    if (version !== imageVersion) return;
    qrData = resizedImage;
    uploadedFileName = file.name;
    fileLabel.textContent = file.name;
    renderPreview();
    managerStatus.textContent = "浜岀淮鐮佸凡璇诲彇锛屼繚瀛樺悗浼氬悓姝ュ埌棰勭害鍖哄煙銆�";
  } catch (error) {
    if (version !== imageVersion) return;
    qrError.textContent = error.message;
    managerStatus.textContent = "鍥剧墖鏈兘璇诲彇锛岃閲嶆柊涓婁紶銆�";
    qrInput.value = "";
  } finally {
    if (version === imageVersion) setProcessing(false);
  }
});

function reportContactExportIssue(message) {
  managerStatus.textContent = message;
  publishStatus.textContent = message;
  const contactTab = document.querySelector("#tab-contact");
  activateTab(contactTab);
  wechatInput.focus();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (processingImage) return;
  if (!validateWechat()) {
    managerStatus.textContent = "璇疯緭鍏ユ湁鏁堝井淇″彿锛屼緥濡� ak788399銆�";
    wechatInput.focus();
    return;
  }
  const config = buildConfig();
  if (contactIsEmpty(config)) {
    managerStatus.textContent = "璇疯嚦灏戝～鍐欏井淇″彿鎴栦笂浼犱簩缁寸爜銆�";
    return;
  }
  try {
    localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(config));
    siteChannel?.postMessage({ type: "contact-updated" });
    managerStatus.textContent = "鑱旂郴鏂瑰紡宸蹭繚瀛樺埌褰撳墠娴忚鍣ㄣ€�";
    renderPreview();
    publishStatus.textContent = "";
  } catch {
    managerStatus.textContent = "浜岀淮鐮佸浘鐗囪緝澶э紝娴忚鍣ㄦ棤娉曚繚瀛樸€傝鎹竴寮犳洿灏忕殑鍥剧墖鍚庨噸璇曘€�";
  }
});

downloadButton.addEventListener("click", () => {
  if (processingImage) return;
  if (!validateWechat()) {
    reportContactExportIssue("璇峰厛濉啓鏈夋晥寰俊鍙枫€�");
    return;
  }
  const config = buildConfig();
  if (contactIsEmpty(config)) {
    reportContactExportIssue("璇峰厛鍦ㄢ€滆仈绯绘柟寮忊€濅腑濉啓寰俊鍙锋垨閫夋嫨浜岀淮鐮併€�");
    return;
  }
  const fileContent = `window.HAOBUSIKA_CONTACT = ${JSON.stringify(config, null, 2)};\n`;
  downloadFile("contact-config.js", fileContent);
  managerStatus.textContent = `宸插鍑�${uploadedFileName ? `锛屼簩缁寸爜鏉ユ簮锛�${uploadedFileName}` : ""}銆俙;
  publishStatus.textContent = "宸插鍑� contact-config.js銆傝鏇挎崲缃戠珯涓殑鍚屽悕鏂囦欢骞堕噸鏂伴儴缃层€�";
});

clearButton.addEventListener("click", () => {
  ++imageVersion;
  setProcessing(false);
  try {
    localStorage.removeItem(CONTACT_STORAGE_KEY);
  } catch {
    managerStatus.textContent = "娴忚鍣ㄤ笉鍏佽淇敼淇濆瓨鐨勬暟鎹紝璇蜂娇鐢ㄥ鍑洪厤缃姛鑳姐€�";
    return;
  }
  siteChannel?.postMessage({ type: "contact-updated" });
  const fileConfig = normalizeConfig(window.HAOBUSIKA_CONTACT);
  wechatInput.value = fileConfig.wechat;
  qrInput.value = "";
  qrData = fileConfig.qrImage;
  uploadedFileName = "";
  fileLabel.textContent = "鐐瑰嚮閫夋嫨 PNG銆丣PG 鎴� WebP 鍥剧墖";
  managerStatus.textContent = "鏈満鑱旂郴鏂瑰紡宸叉竻闄わ紝褰撳墠鏄剧ず contact-config.js 涓殑閰嶇疆銆�";
  renderPreview();
  validateWechat();
  qrError.textContent = "";
});
