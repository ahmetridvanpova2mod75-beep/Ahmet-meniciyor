const STORAGE_KEY = "yanki-messenger-v1";

const initialChats = [
  {
    id: "elif",
    name: "Elif Yılmaz",
    initials: "EY",
    color: "lilac",
    online: true,
    unread: 2,
    preview: "Sunumun son halini gönderdim ✨",
    time: "14:32",
    messages: [
      { from: "them", text: "Selam Ahmet! Sunum dosyasına bakma fırsatın oldu mu?", time: "14:18" },
      { from: "me", text: "Evet, son iki slaytı da düzenledim. Gayet iyi görünüyor.", time: "14:24" },
      { from: "them", text: "Harika, eline sağlık! Görselleri de biraz güncelledim.", time: "14:27" },
      { from: "them", text: "Sunumun son halini gönderdim ✨", time: "14:32" },
    ],
  },
  {
    id: "mert",
    name: "Mert Kaya",
    initials: "MK",
    color: "blue",
    online: true,
    unread: 0,
    preview: "Hafta sonu için plan yapalım mı?",
    time: "13:45",
    messages: [
      { from: "them", text: "Bu hafta bayağı yoğun geçti 😅", time: "13:38" },
      { from: "me", text: "Kesinlikle! Biraz mola iyi gelecek.", time: "13:41" },
      { from: "them", text: "Hafta sonu için plan yapalım mı?", time: "13:45" },
    ],
  },
  {
    id: "tasarim",
    name: "Tasarım Ekibi",
    initials: "TE",
    color: "coral",
    online: false,
    group: true,
    unread: 0,
    preview: "Zeynep: Yeni taslakları paylaştım",
    time: "12:20",
    messages: [
      { from: "them", text: "Zeynep: Yeni taslakları paylaştım, yorumlarınızı bekliyorum.", time: "12:20" },
      { from: "me", text: "Çok iyi görünüyor, özellikle renk paleti!", time: "12:26" },
    ],
  },
  {
    id: "ayse",
    name: "Ayşe Demir",
    initials: "AD",
    color: "green",
    online: false,
    unread: 0,
    preview: "Teşekkür ederim, görüşürüz!",
    time: "Dün",
    messages: [
      { from: "me", text: "Notları sana e-posta ile de gönderdim.", time: "Dün" },
      { from: "them", text: "Teşekkür ederim, görüşürüz!", time: "Dün" },
    ],
  },
  {
    id: "can",
    name: "Can Özdemir",
    initials: "CÖ",
    color: "gold",
    online: false,
    unread: 0,
    preview: "Tamamdır, haberleşiriz.",
    time: "Pzt",
    messages: [
      { from: "them", text: "Tamamdır, haberleşiriz.", time: "Pzt" },
    ],
  },
];

const loadState = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.chats) && saved.chats.length) {
      return { chats: saved.chats, selectedId: saved.selectedId || saved.chats[0].id };
    }
  } catch (error) {
    console.warn("Kayıtlı sohbetler okunamadı:", error);
  }
  return { chats: initialChats, selectedId: "elif" };
};

const state = { ...loadState(), filter: "all", query: "", toastTimer: null };
const chatList = document.querySelector("#chat-list");
const chatCount = document.querySelector("#chat-count");
const conversationHeader = document.querySelector("#conversation-header");
const messagesArea = document.querySelector("#messages-area");
const messageForm = document.querySelector("#message-form");
const messageInput = document.querySelector("#message-input");
const typingIndicator = document.querySelector("#typing-indicator");
const toast = document.querySelector("#toast");

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[character]));

const currentChat = () => state.chats.find((chat) => chat.id === state.selectedId) || state.chats[0];
const saveState = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ chats: state.chats, selectedId: state.selectedId }));
  } catch (error) {
    console.warn("Sohbetler bu cihazda kaydedilemedi:", error);
    showToast("Sohbetler kaydedilemedi. Tarayıcı depolama alanını kontrol et.");
  }
};

function renderAvatar(person, sizeClass = "") {
  return `<div class="avatar avatar-${escapeHTML(person.color)} ${sizeClass}"><span>${escapeHTML(person.initials)}</span>${person.online ? '<i class="presence online"></i>' : ""}</div>`;
}

function renderChatList() {
  const filtered = state.chats.filter((chat) => {
    const matchesQuery = `${chat.name} ${chat.preview}`.toLocaleLowerCase("tr").includes(state.query.toLocaleLowerCase("tr"));
    const matchesFilter = state.filter === "all" || (state.filter === "unread" ? chat.unread > 0 : chat.group);
    return matchesQuery && matchesFilter;
  });
  chatCount.textContent = String(state.chats.reduce((total, chat) => total + (chat.unread ? 1 : 0), 0)).padStart(2, "0");
  if (!filtered.length) {
    chatList.innerHTML = '<div class="empty-state">Bu filtreye uygun sohbet yok.<br />Başka bir arama deneyebilirsin.</div>';
    return;
  }
  chatList.innerHTML = filtered.map((chat) => `
    <a class="chat-row${chat.id === state.selectedId ? " selected" : ""}" href="#${encodeURIComponent(chat.id)}" data-chat-id="${escapeHTML(chat.id)}" aria-current="${chat.id === state.selectedId ? "page" : "false"}">
      ${renderAvatar(chat)}
      <span class="chat-copy">
        <span class="chat-meta"><strong>${escapeHTML(chat.name)}</strong><time>${escapeHTML(chat.time)}</time></span>
        <span class="chat-preview">${chat.id !== "tasarim" && chat.preview.startsWith("Sen: ") ? '<span class="you">Sen: </span>' : ""}${escapeHTML(chat.preview.replace(/^Sen: /, ""))}</span>
      </span>
      ${chat.unread ? `<span class="chat-end"><span class="unread-badge">${chat.unread}</span></span>` : ""}
      ${chat.group ? '<span class="group-mark">● Grup</span>' : ""}
    </a>`).join("");
}

function renderHeader(chat) {
  conversationHeader.innerHTML = `
    <div class="header-person">
      ${renderAvatar(chat)}
      <div class="header-person-copy">
        <strong>${escapeHTML(chat.name)}</strong>
        <span>${chat.group ? "5 üye · Tasarım ekibi" : `<i class="status-dot" style="${chat.online ? "" : "background:#c4c9d2"}"></i>${chat.online ? "Çevrimiçi" : "Çevrimdışı"}`}</span>
      </div>
    </div>
    <div class="header-actions">
      <button class="icon-button optional-action" type="button" data-action="call" aria-label="Sesli arama" title="Sesli arama"><svg viewBox="0 0 24 24"><path d="M21 16.4v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 1.1 3.7 2 2 0 0 1 3.1 1.5h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L7 9.5a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/></svg></button>
      <button class="icon-button optional-action" type="button" data-action="video" aria-label="Görüntülü arama" title="Görüntülü arama"><svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/></svg></button>
      <span class="header-divider"></span>
      <button class="icon-button" type="button" data-action="search" aria-label="Sohbette ara" title="Sohbette ara"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg></button>
      <button class="icon-button" type="button" data-action="details" aria-label="Sohbet bilgileri" title="Sohbet bilgileri"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg></button>
    </div>`;
}

function renderMessages() {
  const chat = currentChat();
  messagesArea.innerHTML = `<div class="day-divider">BUGÜN, 14 ARALIK</div>${chat.messages.map((message) => `
    <article class="message ${message.from === "me" ? "outgoing" : ""}">
      ${message.from === "them" ? renderAvatar(chat) : ""}
      <div class="message-content">
        <div class="message-bubble">${escapeHTML(message.text)}</div>
        <time class="message-time">${escapeHTML(message.time)}${message.from === "me" ? '<span class="read-check" aria-label="İletildi">✓✓</span>' : ""}</time>
      </div>
      ${message.from === "me" ? '<span class="sr-only">Sen</span>' : ""}
    </article>`).join("")}`;
  messagesArea.scrollTop = messagesArea.scrollHeight;
}

function render() {
  renderChatList();
  const chat = currentChat();
  if (!chat) return;
  renderHeader(chat);
  renderMessages();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2600);
}

chatList.addEventListener("click", (event) => {
  const row = event.target.closest("[data-chat-id]");
  if (!row) return;
  event.preventDefault();
  state.selectedId = row.dataset.chatId;
  const chat = currentChat();
  chat.unread = 0;
  saveState();
  render();
  document.querySelector(".messenger").classList.remove("menu-open");
});

document.querySelector("#chat-search").addEventListener("input", (event) => {
  state.query = event.target.value.trim();
  renderChatList();
});

document.querySelectorAll(".filter-tab").forEach((tab) => tab.addEventListener("click", () => {
  state.filter = tab.dataset.filter;
  document.querySelectorAll(".filter-tab").forEach((item) => {
    const active = item === tab;
    item.classList.toggle("active", active);
    item.setAttribute("aria-selected", String(active));
  });
  renderChatList();
}));

document.querySelector("#mark-read").addEventListener("click", () => {
  state.chats.forEach((chat) => { chat.unread = 0; });
  saveState();
  renderChatList();
  showToast("Tüm sohbetler okundu olarak işaretlendi.");
});

messageForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = messageInput.value.trim();
  if (!text) {
    messageInput.focus();
    return;
  }
  const chat = currentChat();
  if (!chat) return;
  const now = new Date();
  const time = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" }).format(now);
  chat.messages.push({ from: "me", text, time });
  chat.preview = `Sen: ${text}`;
  chat.time = time;
  chat.unread = 0;
  messageInput.value = "";
  messageInput.style.height = "auto";
  typingIndicator.textContent = "";
  saveState();
  render();
  messageInput.focus();
});

messageInput.addEventListener("input", () => {
  messageInput.style.height = "auto";
  messageInput.style.height = `${Math.min(messageInput.scrollHeight, 100)}px`;
});

messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    messageForm.requestSubmit();
  }
});

document.querySelector(".emoji-button").addEventListener("click", () => {
  messageInput.value += "😊";
  messageInput.dispatchEvent(new Event("input"));
  messageInput.focus();
});

document.querySelector(".compose-button").addEventListener("click", () => {
  const chat = state.chats.find((item) => item.id === "mert") || state.chats[0];
  state.selectedId = chat.id;
  chat.unread = 0;
  saveState();
  render();
  messageInput.focus();
  showToast(`${chat.name} sohbeti açıldı.`);
});

document.querySelector(".mobile-menu").addEventListener("click", () => {
  document.querySelector(".messenger").classList.toggle("menu-open");
});

conversationHeader.addEventListener("click", (event) => {
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;
  const messages = {
    call: "Sesli arama özelliği yakında burada.",
    video: "Görüntülü arama özelliği yakında burada.",
    search: "Sohbet mesajlarında arama yakında burada.",
    details: "Sohbet bilgileri yakında burada.",
  };
  showToast(messages[action]);
});

document.querySelector(".more-button").addEventListener("click", () => showToast("Profil ayarları yakında burada."));
document.querySelector(".footer-link").addEventListener("click", () => showToast("Yardım merkezi yakında burada."));
document.querySelector(".tool-button[aria-label='Dosya ekle']").addEventListener("click", () => showToast("Dosya paylaşımı yakında burada."));

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    document.querySelector("#chat-search").focus();
  }
  if (event.key === "Escape") document.querySelector(".messenger").classList.remove("menu-open");
});

render();
