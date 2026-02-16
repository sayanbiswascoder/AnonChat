// Connect to backend - using http protocol for initial handshake is often more robust with socket.io
const socket = io("http://localhost:8000");

const chatContainer = document.getElementById("chat-container");
const msgForm = document.getElementById("msgForm");
const msgInput = document.getElementById("msg");
const sendBtn = document.getElementById("sendBtn");
const skipBtn = document.getElementById("skipBtn");
const onlineCountDisplay = document.getElementById("online-count");
const typingIndicator = document.getElementById("typing-indicator");

let roomId;
let myName = localStorage.getItem("name");
let typingTimeout;
let isPartnerTyping = false;

// Helpers
if (!myName) {
  myName = prompt("Enter a display name:") || "Anonymous";
  localStorage.setItem("name", myName);
}

function appendSystemMessage(text) {
  const div = document.createElement("div");
  div.classList.add("system-message");
  div.innerText = text;
  chatContainer.appendChild(div);
  scrollToBottom();
}

function appendMessage(text, type) {
  const div = document.createElement("div");
  div.classList.add("mesg", type); // 'left' or 'right'
  div.innerText = text;
  chatContainer.appendChild(div);
  scrollToBottom();
}

function scrollToBottom() {
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

function setInputState(enabled) {
  msgInput.disabled = !enabled;
  sendBtn.disabled = !enabled;
  if (enabled) msgInput.focus();
}

// Initial State
appendSystemMessage("Connecting to server...");

// --- Socket Events ---

socket.on("connect", () => {
  appendSystemMessage("Connected to server. Searching for a partner...");
  socket.emit("request-new-chat", myName, (res) => {
    if (res && res.id) roomId = res.id;
  });
});

socket.on("online-count", (count) => {
  onlineCountDisplay.innerText = `${count} Online`;
});

// Partner Found
socket.on("start-chat", (id) => {
  roomId = id;
  chatContainer.innerHTML = ""; // Clear chat
  appendSystemMessage("You are now chatting with a stranger!");
  setInputState(true);
  socket.emit("send-user-cred", { id, name: myName });
});

socket.on("connectionStatus", (status) => {
  if (status) {
    // Just confirmation, maybe handled by start-chat primarily
  }
});

// Partner Disconnected
socket.on("partner-disconnected", () => {
  appendSystemMessage("Stranger has disconnected.");
  setInputState(false);
  typingIndicator.classList.add("hidden");
});

// Receive Message
socket.on("receive", (name, message) => {
  appendMessage(message, "left");
  typingIndicator.classList.add("hidden");
});

// Typing Indicators
socket.on("partner-typing", () => {
  typingIndicator.classList.remove("hidden");
  scrollToBottom();
});

socket.on("partner-stop-typing", () => {
  typingIndicator.classList.add("hidden");
});

// --- User Actions ---

// Send Message
function send(e) {
  e.preventDefault();
  const text = msgInput.value.trim();
  if (text && roomId) {
    socket.emit("send", roomId, myName, text);
    appendMessage(text, "right");
    msgInput.value = "";

    // Stop typing status immediately when sent
    socket.emit("stop-typing", roomId);
    clearTimeout(typingTimeout);
  }
}

// Typing Emitter
msgInput.addEventListener("input", () => {
  socket.emit("typing", roomId);

  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => {
    socket.emit("stop-typing", roomId);
  }, 1000);
});

// Skip Partner
function skipPartner() {
    if(!roomId && !sendBtn.disabled) return; // if already searching, don't spam
    
    appendSystemMessage("Skipping... Searching for a new partner.");
    setInputState(false);
    typingIndicator.classList.add('hidden');
    
    socket.emit("skip-partner", roomId);
    roomId = null; 

    // Immediately search for new partner
    socket.emit("request-new-chat", myName, (res) => {
        if (res && res.id) roomId = res.id;
    });
}
