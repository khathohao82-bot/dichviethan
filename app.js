const DEFAULT_ENDPOINT = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL = "gpt-4o-mini";
const SETTINGS_KEY = "vi-ko-interpreter-settings";
const HISTORY_KEY = "vi-ko-interpreter-history";

const CONTEXT_LABELS = {
  business: "công việc / họp",
  factory: "xưởng / nhà máy",
  travel: "du lịch / nhà hàng",
  medical: "y tế",
  daily: "đời sống",
};

const TONE_LABELS = {
  polite: "lịch sự tự nhiên",
  formal: "trang trọng",
  warm: "thân thiện",
  direct: "ngắn gọn",
};

const PHRASEBOOK = {
  "vi-ko": [
    {
      keys: ["xin chào", "xin chào rất vui được gặp anh chị", "rất vui được gặp bạn"],
      translation: "안녕하세요. 만나 뵙게 되어 반갑습니다.",
      note: "Trong lần gặp đầu, tiếng Hàn nên dùng 안녕하세요 và 만나 뵙게 되어 반갑습니다 để giữ sự trang trọng vừa đủ.",
    },
    {
      keys: ["cảm ơn", "cảm ơn anh chị", "cảm ơn bạn"],
      translation: "감사합니다.",
      note: "감사합니다 phù hợp trong hầu hết tình huống công việc, trang trọng hơn 고마워요.",
    },
    {
      keys: ["xin lỗi", "thành thật xin lỗi"],
      translation: "죄송합니다.",
      note: "Khi cần nhận lỗi trong môi trường Hàn Quốc, 죄송합니다 nghe chín chắn và đúng mực hơn 미안합니다.",
    },
    {
      keys: ["tôi không hiểu", "tôi chưa hiểu"],
      translation: "잘 이해하지 못했습니다.",
      note: "Câu này mềm và an toàn hơn nói thẳng không hiểu, đặc biệt khi trao đổi với cấp trên hoặc khách hàng.",
    },
    {
      keys: ["vui lòng nói chậm hơn", "vui lòng nói chậm hơn một chút được không", "bạn có thể nói chậm hơn không"],
      translation: "조금만 천천히 말씀해 주시겠어요?",
      note: "말씀해 주시겠어요 giữ kính ngữ và không làm người nghe cảm thấy bị yêu cầu quá trực tiếp.",
    },
    {
      keys: ["chúng ta bắt đầu họp được chưa", "bắt đầu họp được chưa"],
      translation: "회의를 시작해도 될까요?",
      note: "Cách hỏi -도 될까요 phù hợp văn hóa bàn bạc, tạo cảm giác xin phép nhẹ nhàng.",
    },
    {
      keys: ["vui lòng gửi báo giá", "xin gửi báo giá"],
      translation: "견적서를 보내 주시겠어요?",
      note: "Trong thương mại, 견적서 là báo giá chính thức. Thêm 주시겠어요 làm câu lịch sự hơn.",
    },
    {
      keys: ["tôi muốn đặt lịch hẹn", "tôi muốn đặt hẹn"],
      translation: "예약을 잡고 싶습니다.",
      note: "예약을 잡다 tự nhiên khi đặt lịch gặp, khám bệnh hoặc dùng dịch vụ.",
    },
    {
      keys: ["tôi bị đau bụng", "đau bụng"],
      translation: "배가 아픕니다.",
      note: "Khi đi khám, nên nói ngắn gọn triệu chứng chính trước, rồi bổ sung thời gian và mức độ đau.",
    },
    {
      keys: ["vui lòng giúp tôi", "giúp tôi với"],
      translation: "도와주시겠어요?",
      note: "도와주시겠어요 là lời nhờ lịch sự, phù hợp với người lạ hoặc nhân viên dịch vụ.",
    },
    {
      keys: ["tôi đến từ việt nam"],
      translation: "저는 베트남에서 왔습니다.",
      note: "저는 giúp giới thiệu bản thân tự nhiên; trong giao tiếp thân mật có thể bỏ chủ ngữ.",
    },
    {
      keys: ["hãy kiểm tra lại giúp tôi", "vui lòng kiểm tra lại giúp tôi"],
      translation: "다시 확인해 주시겠어요?",
      note: "Trong văn hóa Hàn, yêu cầu kiểm tra lại nên nói mềm để tránh tạo cảm giác đổ lỗi.",
    },
    {
      keys: ["chúng tôi cần giao hàng đúng hạn", "cần giao hàng đúng hạn"],
      translation: "저희는 납기를 지켜야 합니다.",
      note: "납기 là hạn giao hàng trong bối cảnh nhà máy, mua bán và hợp đồng.",
    },
    {
      keys: ["có vấn đề về chất lượng", "vấn đề chất lượng", "có vấn đề về chất lượng vui lòng kiểm tra lại giúp tôi"],
      translation: "품질 문제가 있어서 다시 확인해 주시겠어요?",
      note: "Nêu 품질 문제 kèm 다시 확인해 주시겠어요 giúp trao đổi nghiêm túc nhưng không quá đối đầu.",
    },
    {
      keys: ["tôi muốn đổi tiền", "đổi tiền"],
      translation: "환전하고 싶습니다.",
      note: "환전 là đổi ngoại tệ; ở ngân hàng hoặc sân bay nên dùng đuôi -습니다.",
    },
    {
      keys: ["cho tôi hóa đơn", "vui lòng cho tôi hóa đơn"],
      translation: "영수증을 주세요.",
      note: "영수증 là hóa đơn/biên lai thanh toán trong nhà hàng, taxi hoặc cửa hàng.",
    },
    {
      keys: ["tôi không ăn được cay", "không ăn cay"],
      translation: "매운 음식을 잘 못 먹습니다.",
      note: "Người Hàn quen đồ cay, nên nói rõ 잘 못 먹습니다 để họ hiểu là bạn khó ăn cay chứ không chỉ không thích.",
    },
  ],
  "ko-vi": [
    {
      keys: ["안녕하세요", "만나서 반갑습니다", "만나 뵙게 되어 반갑습니다"],
      translation: "Xin chào. Rất vui được gặp anh/chị.",
      note: "Có thể dịch kính ngữ Hàn bằng anh/chị hoặc quý vị tùy quan hệ, không cần dịch máy móc từng đuôi kính ngữ.",
    },
    {
      keys: ["감사합니다", "고맙습니다"],
      translation: "Cảm ơn anh/chị.",
      note: "감사합니다 mang sắc thái lịch sự, hợp dịch là cảm ơn anh/chị trong bối cảnh công việc.",
    },
    {
      keys: ["죄송합니다", "미안합니다"],
      translation: "Tôi xin lỗi.",
      note: "죄송합니다 thường nặng và trang trọng hơn 미안합니다; khi dịch nên giữ sắc thái nhận lỗi nghiêm túc.",
    },
    {
      keys: ["잘 이해하지 못했습니다", "이해하지 못했습니다"],
      translation: "Tôi chưa hiểu rõ.",
      note: "Dịch là chưa hiểu rõ nghe mềm hơn không hiểu, hợp với phong cách giao tiếp Việt trong công việc.",
    },
    {
      keys: ["천천히 말씀해 주시겠어요", "조금만 천천히 말씀해 주시겠어요", "천천히 말해 주세요"],
      translation: "Vui lòng nói chậm hơn một chút được không?",
      note: "말씀해 주시겠어요 là cách nhờ lịch sự, nên dịch đủ sắc thái vui lòng/được không.",
    },
    {
      keys: ["회의를 시작해도 될까요", "회의 시작해도 될까요"],
      translation: "Chúng ta bắt đầu họp được chưa?",
      note: "Đuôi -도 될까요 thể hiện xin phép hoặc thăm dò ý kiến, không phải mệnh lệnh.",
    },
    {
      keys: ["견적서를 보내 주시겠어요", "견적서를 보내 주세요"],
      translation: "Vui lòng gửi báo giá giúp tôi.",
      note: "견적서 là báo giá chính thức, thường dùng trong mua bán và hợp đồng.",
    },
    {
      keys: ["예약을 잡고 싶습니다", "예약하고 싶습니다"],
      translation: "Tôi muốn đặt lịch hẹn.",
      note: "예약 có thể là đặt hẹn, đặt bàn hoặc đặt chỗ; cần nhìn bối cảnh để dịch chính xác.",
    },
    {
      keys: ["배가 아픕니다", "복통이 있습니다"],
      translation: "Tôi bị đau bụng.",
      note: "Trong y tế, 복통 trang trọng hơn 배가 아픕니다; khi dịch cho bệnh nhân nên dùng từ dễ hiểu.",
    },
    {
      keys: ["도와주시겠어요", "도와주세요"],
      translation: "Vui lòng giúp tôi.",
      note: "도와주세요 trực tiếp hơn, nhưng vẫn lịch sự trong tình huống cần hỗ trợ.",
    },
    {
      keys: ["베트남에서 왔습니다", "저는 베트남에서 왔습니다"],
      translation: "Tôi đến từ Việt Nam.",
      note: "저는 là chủ ngữ lịch sự; tiếng Việt có thể giữ tôi để rõ người nói.",
    },
    {
      keys: ["다시 확인해 주시겠어요", "다시 확인해 주세요"],
      translation: "Vui lòng kiểm tra lại giúp tôi.",
      note: "Cách nói Hàn này mềm hơn mệnh lệnh; khi dịch nên giữ chữ vui lòng/giúp tôi.",
    },
    {
      keys: ["납기를 지켜야 합니다", "저희는 납기를 지켜야 합니다"],
      translation: "Chúng tôi cần giao hàng đúng hạn.",
      note: "납기 là hạn giao hàng, thường dùng trong nhà máy, mua hàng và sản xuất.",
    },
    {
      keys: ["품질 문제가 있습니다", "품질 문제가 있어서 다시 확인해 주시겠어요"],
      translation: "Có vấn đề về chất lượng, vui lòng kiểm tra lại giúp tôi.",
      note: "Khi dịch sang tiếng Việt, nên giữ sắc thái nghiêm túc nhưng tránh biến câu thành lời quy trách nhiệm.",
    },
    {
      keys: ["환전하고 싶습니다"],
      translation: "Tôi muốn đổi tiền.",
      note: "환전 là đổi ngoại tệ, không phải đổi món hoặc đổi hàng.",
    },
    {
      keys: ["영수증을 주세요"],
      translation: "Cho tôi xin hóa đơn/biên lai.",
      note: "영수증 gần với biên lai thanh toán; trong giao tiếp Việt có thể gọi chung là hóa đơn.",
    },
    {
      keys: ["매운 음식을 잘 못 먹습니다", "매운 거 잘 못 먹어요"],
      translation: "Tôi không ăn cay được.",
      note: "잘 못 먹습니다 nghĩa là khó ăn/không ăn được, không nhất thiết là chê món ăn.",
    },
  ],
};

const TERM_HINTS = {
  "vi-ko": [
    ["giao hàng", "납품"],
    ["đúng hạn", "기한 준수"],
    ["chất lượng", "품질"],
    ["báo giá", "견적"],
    ["hợp đồng", "계약"],
    ["thanh toán", "결제"],
    ["kiểm tra", "확인"],
    ["sản xuất", "생산"],
    ["lịch hẹn", "예약"],
    ["bệnh viện", "병원"],
    ["đau", "아픔"],
  ],
  "ko-vi": [
    ["납품", "giao hàng"],
    ["납기", "hạn giao hàng"],
    ["품질", "chất lượng"],
    ["견적", "báo giá"],
    ["계약", "hợp đồng"],
    ["결제", "thanh toán"],
    ["확인", "kiểm tra/xác nhận"],
    ["생산", "sản xuất"],
    ["예약", "đặt hẹn"],
    ["병원", "bệnh viện"],
    ["아픕니다", "bị đau"],
  ],
};

const VIETNAMESE_HINTS = [
  "toi",
  "ban",
  "anh",
  "chi",
  "em",
  "chung toi",
  "chung ta",
  "xin chao",
  "cam on",
  "xin loi",
  "vui long",
  "khong",
  "duoc",
  "can",
  "muon",
  "ngay mai",
  "hom nay",
  "giup toi",
  "kiem tra",
  "bao gia",
  "hop dong",
  "giao hang",
  "chat luong",
  "lich hen",
  "benh vien",
];

const KOREAN_HINTS = [
  "안녕",
  "감사",
  "고맙",
  "죄송",
  "미안",
  "주세요",
  "주시겠어요",
  "합니다",
  "입니다",
  "있습니다",
  "없습니다",
  "저는",
  "제가",
  "우리",
  "회의",
  "견적",
  "계약",
  "납기",
  "품질",
  "예약",
  "병원",
];

const KOREAN_ROMANIZED_HINTS = [
  "annyeong",
  "anyeong",
  "gamsa",
  "kamsa",
  "juseyo",
  "mian",
  "joesong",
  "sarang",
  "hanguk",
  "hangugeo",
];

const state = {
  recognition: null,
  finalTranscript: "",
  interimTranscript: "",
  isListening: false,
  translateAfterStop: false,
  activeDirection: "vi-ko",
  activeHoldButton: null,
  activeSourceLabel: "tiếng Việt",
  lastTarget: "ko",
  history: [],
};

const el = {
  body: document.body,
  engineBadge: document.querySelector("#engineBadge"),
  micBadge: document.querySelector("#micBadge"),
  holdButtons: document.querySelectorAll(".hold-button"),
  liveStatus: document.querySelector("#liveStatus"),
  context: document.querySelector("#context"),
  tone: document.querySelector("#tone"),
  sourceText: document.querySelector("#sourceText"),
  translateButton: document.querySelector("#translateButton"),
  clearButton: document.querySelector("#clearButton"),
  translationText: document.querySelector("#translationText"),
  culturalNote: document.querySelector("#culturalNote"),
  copyButton: document.querySelector("#copyButton"),
  speakButton: document.querySelector("#speakButton"),
  quickPhrases: document.querySelector(".quick-phrases"),
  clearHistoryButton: document.querySelector("#clearHistoryButton"),
  historyList: document.querySelector("#historyList"),
  apiEndpoint: document.querySelector("#apiEndpoint"),
  apiKey: document.querySelector("#apiKey"),
  apiModel: document.querySelector("#apiModel"),
  rememberApi: document.querySelector("#rememberApi"),
};

function normalizeText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u0111/g, "d")
    .replace(/\u0110/g, "D")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s\uAC00-\uD7A3]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function selectedDirection() {
  return document.querySelector(".segment.is-active")?.dataset.direction || state.activeDirection || "vi-ko";
}

function makeDirection(key) {
  if (key === "ko-vi") {
    return { key: "ko-vi", source: "ko", target: "vi", label: "Hàn → Việt" };
  }

  return { key: "vi-ko", source: "vi", target: "ko", label: "Việt → Hàn" };
}

function setActiveDirection(directionKey) {
  state.activeDirection = directionKey === "ko-vi" ? "ko-vi" : "vi-ko";
  document.querySelectorAll(".segment").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.direction === state.activeDirection);
  });
}

function clearPressedButtons() {
  el.holdButtons.forEach((button) => button.classList.remove("is-pressed"));
}

function countNeedles(haystack, needles) {
  return needles.reduce((count, needle) => (haystack.includes(normalizeText(needle)) ? count + 1 : count), 0);
}

function countMatches(value, pattern) {
  return value.match(pattern)?.length || 0;
}

function detectLanguage(text) {
  const normalized = normalizeText(text);
  const hangulCount = countMatches(text, /[\uAC00-\uD7A3]/g);
  const vietnameseMarkCount = countMatches(text.normalize("NFD"), /[\u0300-\u036f]/g);
  const hasVietnameseD = /[\u0111\u0110]/.test(text);
  const viPhraseScore = findPhrase(text, "vi-ko") ? 10 : 0;
  const koPhraseScore = findPhrase(text, "ko-vi") ? 10 : 0;

  let viScore = viPhraseScore + vietnameseMarkCount * 2 + (hasVietnameseD ? 3 : 0);
  let koScore = koPhraseScore + hangulCount * 4;

  viScore += countNeedles(normalized, VIETNAMESE_HINTS) * 2;
  koScore += countNeedles(text, KOREAN_HINTS) * 3;
  koScore += countNeedles(normalized, KOREAN_ROMANIZED_HINTS) * 2;

  if (koScore - viScore >= 2) {
    return "ko";
  }

  if (viScore - koScore >= 2) {
    return "vi";
  }

  return state.activeDirection === "ko-vi" ? "ko" : "vi";
}

function resolveDirection(text) {
  const direction = selectedDirection();
  if (direction === "vi-ko") {
    return makeDirection("vi-ko");
  }

  if (direction === "ko-vi") {
    return makeDirection("ko-vi");
  }

  return makeDirection(state.activeDirection || (detectLanguage(text) === "ko" ? "ko-vi" : "vi-ko"));
}

function setStatus(message, micMessage) {
  el.liveStatus.textContent = message;
  if (micMessage) {
    el.micBadge.textContent = micMessage;
  }
}

function setEngine(engine) {
  el.engineBadge.textContent = engine;
}

function loadSettings() {
  const fallback = { endpoint: DEFAULT_ENDPOINT, model: DEFAULT_MODEL, remember: false };

  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") };
  } catch {
    return fallback;
  }
}

function saveSettings() {
  const settings = {
    endpoint: el.apiEndpoint.value.trim() || DEFAULT_ENDPOINT,
    model: el.apiModel.value.trim() || DEFAULT_MODEL,
    remember: el.rememberApi.checked,
  };

  if (el.rememberApi.checked) {
    settings.key = el.apiKey.value.trim();
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } else {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }
}

function loadHistory() {
  try {
    state.history = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  } catch {
    state.history = [];
  }
}

function saveHistory() {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history.slice(0, 20)));
}

function renderHistory() {
  if (!state.history.length) {
    el.historyList.innerHTML = '<p class="empty-history">Chưa có lượt dịch nào.</p>';
    return;
  }

  el.historyList.innerHTML = state.history
    .slice(0, 10)
    .map(
      (item) => `
        <article class="history-item">
          <div class="history-meta">${escapeHtml(item.direction)} · ${escapeHtml(item.context)} · ${escapeHtml(item.time)}</div>
          <p class="history-source">${escapeHtml(item.source)}</p>
          <p class="history-translation">${escapeHtml(item.translation)}</p>
        </article>
      `,
    )
    .join("");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function configureRecognition() {
  function configureRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    setStatus(
      "Trình duyệt không hỗ trợ nhận giọng nói.",
      "Mic không hỗ trợ"
    );
    return;
  }

  state.recognition = new SpeechRecognition();

  state.recognition.lang = "vi-VN";
  state.recognition.continuous = true;
  state.recognition.interimResults = true;

  state.recognition.onstart = () => {
    console.log("Mic started");
    setStatus("Đang nghe...", "Đang nghe");
  };

  state.recognition.onresult = (event) => {
    let text = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      text += event.results[i][0].transcript;
    }

    el.sourceText.value = text;
  };

  state.recognition.onerror = (event) => {
    console.error(event.error);

    setStatus(
      "Lỗi microphone: " + event.error,
      "Mic lỗi"
    );
  };

  state.recognition.onend = () => {
    console.log("Mic ended");
  };
}

  if (!SpeechRecognition) {
    el.holdButtons.forEach((button) => {
      button.disabled = true;
      button.classList.add("is-disabled");
    });
    setStatus("Trình duyệt này chưa hỗ trợ nhận giọng nói. Bạn có thể nhập văn bản rồi bấm Dịch ngay.", "Mic không hỗ trợ");
    return;
  }

  state.recognition = new SpeechRecognition();
  state.recognition.continuous = true;
  state.recognition.interimResults = true;
  state.recognition.maxAlternatives = 1;

  state.recognition.onstart = () => {
    state.isListening = true;
    el.body.classList.add("is-recording");
    state.activeHoldButton?.classList.add("is-pressed");
    setStatus(`Đang nghe ${state.activeSourceLabel}. Nói trọn ý rồi thả nút để dịch.`, "Đang nghe");
  };

  state.recognition.onresult = (event) => {
    let interim = "";
    for (let index = event.resultIndex; index < event.results.length; index += 1) {
      const transcript = event.results[index][0].transcript;
      if (event.results[index].isFinal) {
        state.finalTranscript += `${transcript} `;
      } else {
        interim += transcript;
      }
    }

    state.interimTranscript = interim;
    el.sourceText.value = `${state.finalTranscript}${state.interimTranscript}`.trim();
  };

  state.recognition.onerror = (event) => {
    state.isListening = false;
    state.translateAfterStop = false;
    el.body.classList.remove("is-recording");
    clearPressedButtons();
    const message = event.error === "not-allowed"
      ? "Trình duyệt chưa được cấp quyền microphone."
      : "Chưa nhận được giọng nói rõ. Thử nói gần mic hơn hoặc nhập văn bản.";
    setStatus(message, "Mic cần kiểm tra");
  };

  state.recognition.onend = () => {
    state.isListening = false;
    el.body.classList.remove("is-recording");
    clearPressedButtons();

    if (state.translateAfterStop) {
      state.translateAfterStop = false;
      const text = el.sourceText.value.trim();
      if (text) {
        translateCurrentText();
      } else {
        setStatus("Chưa nghe được câu nào. Hãy nhấn giữ và nói lại.", "Mic sẵn sàng");
      }
    } else {
      setStatus("Sẵn sàng nhận giọng nói.", "Mic sẵn sàng");
    }
  };
}

function beginHold(event) {
  event.preventDefault();
  const button = event.currentTarget;
  if (!state.recognition) {
    configureRecognition();
  }

  if (!state.recognition || state.isListening) {
    return;
  }

  state.finalTranscript = "";
  state.interimTranscript = "";
  state.translateAfterStop = false;
  state.activeDirection = button.dataset.direction || "vi-ko";
  state.activeHoldButton = button;
  state.activeSourceLabel = button.dataset.sourceLabel || "giọng nói";
  el.sourceText.value = "";
  setActiveDirection(state.activeDirection);
  state.recognition.lang = button.dataset.speechLanguage || "vi-VN";

  try {
    state.recognition.start();
    button.setPointerCapture?.(event.pointerId);
  } catch {
    setStatus("Mic đang bận. Đợi một nhịp rồi nhấn giữ lại.", "Mic đang bận");
  }
}

function endHold(event) {
  event.preventDefault();
  if (!state.recognition || !state.isListening) {
    return;
  }

  state.translateAfterStop = true;
  setStatus("Đang chốt câu và chuẩn bị dịch.", "Đang xử lý");
  state.recognition.stop();
  state.activeHoldButton?.releasePointerCapture?.(event.pointerId);
}

function findPhrase(text, directionKey) {
  const normalized = normalizeText(text);
  const entries = PHRASEBOOK[directionKey] || [];

  const exact = entries.find((entry) => entry.keys.some((key) => normalized === normalizeText(key)));
  if (exact) {
    return exact;
  }

  return entries.find((entry) => entry.keys.some((key) => normalized.includes(normalizeText(key))));
}

function applyTone(translation, direction, tone) {
  if (direction.target === "ko") {
    if (tone === "direct") {
      return translation.replaceAll("해 주시겠어요?", "해 주세요.").replaceAll("될까요?", "됩니까?");
    }
    if (tone === "formal" && !translation.endsWith("감사합니다.")) {
      return `${translation} 감사합니다.`;
    }
  }

  if (direction.target === "vi") {
    if (tone === "direct") {
      return translation.replaceAll("Vui lòng ", "").replaceAll(" giúp tôi", "");
    }
    if (tone === "formal" && !translation.includes("quý")) {
      return translation.replaceAll("anh/chị", "quý anh/chị");
    }
  }

  return translation;
}

function localTranslate(text, direction) {
  const phrase = findPhrase(text, direction.key);
  const tone = el.tone.value;

  if (phrase) {
    return {
      translation: applyTone(phrase.translation, direction, tone),
      note: phrase.note,
      engine: "Phrasebook",
    };
  }

  const hints = TERM_HINTS[direction.key]
    .filter(([source]) => normalizeText(text).includes(normalizeText(source)))
    .map(([, target]) => target);

  if (direction.target === "ko") {
    return {
      translation: hints.length
        ? `번역 초안: 핵심어는 ${hints.join(", ")}입니다. 자연스러운 전체 번역은 AI 연결 후 확인해 주세요.`
        : `AI 번역 연결이 필요합니다. 원문: ${text}`,
      note: culturalAdvice(direction, false),
      engine: "Phrasebook",
    };
  }

  return {
    translation: hints.length
      ? `Bản nháp: các ý chính gồm ${hints.join(", ")}. Hãy kết nối AI để có bản dịch tự nhiên đầy đủ.`
      : `Cần kết nối AI để dịch chính xác câu này. Nguyên văn: ${text}`,
    note: culturalAdvice(direction, false),
    engine: "Phrasebook",
  };
}

function culturalAdvice(direction, matchedPhrase) {
  const context = CONTEXT_LABELS[el.context.value];
  const tone = TONE_LABELS[el.tone.value];

  if (direction.target === "ko") {
    return matchedPhrase
      ? "Bản dịch đã ưu tiên kính ngữ và cách nói mềm theo văn hóa Hàn."
      : `Trong bối cảnh ${context}, nên dùng đuôi kính ngữ và tránh nói quá thẳng. Sắc thái hiện tại: ${tone}.`;
  }

  return matchedPhrase
    ? "Bản dịch đã chuyển kính ngữ Hàn sang cách xưng hô tự nhiên trong tiếng Việt."
    : `Trong bối cảnh ${context}, nên diễn đạt rõ ý chính nhưng giữ sự tôn trọng quan hệ cấp bậc. Sắc thái hiện tại: ${tone}.`;
}

function apiConfigured() {
  const endpoint = el.apiEndpoint.value.trim() || DEFAULT_ENDPOINT;
  const key = el.apiKey.value.trim();
  return Boolean(endpoint && (key || endpoint !== DEFAULT_ENDPOINT));
}

function buildInterpreterPrompt(direction) {
  const sourceName = direction.source === "vi" ? "tiếng Việt" : "tiếng Hàn";
  const targetName = direction.target === "ko" ? "tiếng Hàn" : "tiếng Việt";
  return [
    "Bạn là phiên dịch viên Việt-Hàn có 20 năm kinh nghiệm, am hiểu văn hóa Việt Nam và Hàn Quốc.",
    `Dịch từ ${sourceName} sang ${targetName}.`,
    `Bối cảnh: ${CONTEXT_LABELS[el.context.value]}. Sắc thái: ${TONE_LABELS[el.tone.value]}.`,
    "Yêu cầu: dịch tự nhiên, đúng ý, giữ tên riêng/số liệu/ngày giờ/giá tiền.",
    "Nếu dịch sang tiếng Hàn, chọn kính ngữ và đuôi câu phù hợp, tránh lối nói quá trực diện.",
    "Nếu dịch sang tiếng Việt, chuyển kính ngữ Hàn thành cách xưng hô Việt tự nhiên, không dịch máy móc.",
    "Chỉ trả về JSON hợp lệ với các khóa: translation, cultural_note.",
  ].join("\n");
}

async function translateWithApi(text, direction) {
  const endpoint = el.apiEndpoint.value.trim() || DEFAULT_ENDPOINT;
  const key = el.apiKey.value.trim();
  const model = el.apiModel.value.trim() || DEFAULT_MODEL;

  const headers = { "Content-Type": "application/json" };
  if (key) {
    headers.Authorization = `Bearer ${key}`;
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: buildInterpreterPrompt(direction) },
        { role: "user", content: text },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`API error ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || data.output_text || "";
  const parsed = parseJsonContent(content);

  return {
    translation: parsed.translation || content || text,
    note: parsed.cultural_note || culturalAdvice(direction, false),
    engine: "AI",
  };
}

async function translateWithLocalServer(text, direction) {
  const response = await fetch("/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      source: direction.source,
      target: direction.target,
    }),
  });

  if (!response.ok) {
    throw new Error(`Local translate error ${response.status}`);
  }

  const data = await response.json();
  if (!data.translation) {
    throw new Error("Local translate returned empty text");
  }

  return {
    translation: data.translation,
    note: culturalAdvice(direction, false),
    engine: data.engine || "Online",
  };
}

async function translateWithGooglePublic(text, direction) {
  const url = new URL("https://translate.googleapis.com/translate_a/single");
  url.searchParams.set("client", "gtx");
  url.searchParams.set("sl", direction.source);
  url.searchParams.set("tl", direction.target);
  url.searchParams.set("dt", "t");
  url.searchParams.set("q", text);

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`Google translate error ${response.status}`);
  }

  const data = await response.json();
  const translation = (data?.[0] || []).map((segment) => segment?.[0] || "").join("").trim();

  if (!translation) {
    throw new Error("Google translate returned empty text");
  }

  return {
    translation,
    note: culturalAdvice(direction, false),
    engine: "Google",
  };
}

async function translateWithMyMemory(text, direction) {
  const url = new URL("https://api.mymemory.translated.net/get");
  url.searchParams.set("q", text);
  url.searchParams.set("langpair", `${direction.source}|${direction.target}`);

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`MyMemory translate error ${response.status}`);
  }

  const data = await response.json();
  const translation = data?.responseData?.translatedText?.trim();

  if (!translation) {
    throw new Error("MyMemory returned empty text");
  }

  return {
    translation,
    note: culturalAdvice(direction, false),
    engine: "MyMemory",
  };
}

async function translateOnline(text, direction) {
  const attempts = [
    () => translateWithGooglePublic(text, direction),
    () => translateWithMyMemory(text, direction),
  ];

  let lastError;
  for (const attempt of attempts) {
    try {
      return await attempt();
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("No translation service available");
}

function parseJsonContent(content) {
  if (!content) {
    return {};
  }

  try {
    return JSON.parse(content);
  } catch {
    const start = content.indexOf("{");
    const end = content.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(content.slice(start, end + 1));
      } catch {
        return {};
      }
    }
  }

  return {};
}

async function translateCurrentText() {
  const text = el.sourceText.value.trim();
  if (!text) {
    setStatus("Chưa có nội dung để dịch.", "Mic sẵn sàng");
    return;
  }

  const direction = resolveDirection(text);
  state.lastTarget = direction.target;
  el.body.classList.add("is-busy");
  el.translationText.textContent = "Đang dịch...";
  el.culturalNote.textContent = "Đang chọn sắc thái phù hợp.";
  setStatus(`Đang dịch ${direction.label} và hiệu chỉnh sắc thái.`, "Đang xử lý");

  let result;
  try {
    const phrase = findPhrase(text, direction.key);
    if (apiConfigured()) {
      result = await translateWithApi(text, direction);
    } else if (phrase) {
      result = localTranslate(text, direction);
    } else {
      result = await translateOnline(text, direction);
    }
  } catch (error) {
    try {
      result = await translateOnline(text, direction);
    } catch {
      result = localTranslate(text, direction);
      result.note = `${result.note} Chưa gọi được dịch online, đang dùng phrasebook dự phòng.`;
    }
  }

  el.translationText.textContent = result.translation;
  el.culturalNote.textContent = result.note || culturalAdvice(direction, Boolean(findPhrase(text, direction.key)));
  setEngine(result.engine);
  setStatus(`Đã dịch xong (${direction.label}).`, "Mic sẵn sàng");
  el.body.classList.remove("is-busy");

  state.history.unshift({
    source: text,
    translation: result.translation,
    direction: direction.label,
    context: CONTEXT_LABELS[el.context.value],
    time: new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit" }).format(new Date()),
  });
  state.history = state.history.slice(0, 20);
  saveHistory();
  renderHistory();
}

function clearCurrent() {
  state.finalTranscript = "";
  state.interimTranscript = "";
  el.sourceText.value = "";
  el.translationText.textContent = "Bản dịch sẽ xuất hiện sau khi bạn thả nút nói.";
  el.culturalNote.textContent = "Ứng dụng sẽ ưu tiên kính ngữ, chức danh và cách nói mềm phù hợp văn hóa Việt-Hàn.";
  setStatus("Sẵn sàng nhận giọng nói.", "Mic sẵn sàng");
}

async function copyTranslation() {
  const text = el.translationText.textContent.trim();
  if (!text || text.startsWith("Bản dịch sẽ")) {
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    setStatus("Đã sao chép bản dịch.", "Mic sẵn sàng");
  } catch {
    setStatus("Trình duyệt chưa cho phép sao chép tự động.", "Mic sẵn sàng");
  }
}

function speakTranslation() {
  const text = el.translationText.textContent.trim();
  if (!text || !window.speechSynthesis) {
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = state.lastTarget === "ko" ? "ko-KR" : "vi-VN";
  utterance.rate = 0.94;
  window.speechSynthesis.speak(utterance);
}

function wireEvents() {
  document.querySelectorAll(".segment").forEach((button) => {
    button.addEventListener("click", () => {
      setActiveDirection(button.dataset.direction);
    });
  });

  el.holdButtons.forEach((button) => {
    button.addEventListener("pointerdown", beginHold);
    button.addEventListener("pointerup", endHold);
    button.addEventListener("pointercancel", endHold);
    button.addEventListener("pointerleave", (event) => {
      if (state.isListening && state.activeHoldButton === button) {
        endHold(event);
      }
    });
  });

  el.translateButton.addEventListener("click", translateCurrentText);
  el.clearButton.addEventListener("click", clearCurrent);
  el.copyButton.addEventListener("click", copyTranslation);
  el.speakButton.addEventListener("click", speakTranslation);

  el.quickPhrases.addEventListener("click", (event) => {
    const button = event.target.closest("[data-phrase]");
    if (!button) {
      return;
    }
    setActiveDirection("vi-ko");
    el.sourceText.value = button.dataset.phrase;
    translateCurrentText();
  });

  el.clearHistoryButton.addEventListener("click", () => {
    state.history = [];
    saveHistory();
    renderHistory();
  });

  [el.apiEndpoint, el.apiKey, el.apiModel, el.rememberApi].forEach((input) => {
    input.addEventListener("change", saveSettings);
  });
}

function init() {
  const settings = loadSettings();
  el.apiEndpoint.value = settings.endpoint || DEFAULT_ENDPOINT;
  el.apiModel.value = settings.model || DEFAULT_MODEL;
  el.rememberApi.checked = Boolean(settings.remember);
  if (settings.remember && settings.key) {
    el.apiKey.value = settings.key;
  }

  loadHistory();
  renderHistory();
  setActiveDirection(selectedDirection());
  configureRecognition();
  wireEvents();
  setEngine(apiConfigured() ? "AI" : "Phrasebook");
}

init();
