const statusEl = document.getElementById('status');
const statusDotEl = document.getElementById('statusDot');
const roomLabelEl = document.getElementById('roomLabel');
const shareLinkEl = document.getElementById('shareLink');
const copyButtonEl = document.getElementById('copyButton');
const alertsEl = document.getElementById('alerts');
const messageHistoryEl = document.getElementById('messageHistory');
const floatingHeartsEl = document.getElementById('floatingHearts');

const urlParams = new URLSearchParams(window.location.search);
const room = urlParams.get('room') || 'love';
const name = urlParams.get('name') || 'suraj';
const partnerName = urlParams.get('partnerName') || 'Your Love';

roomLabelEl.textContent = `💑 ${room}`;
shareLinkEl.textContent = `${window.location.origin}${window.location.pathname}?room=${room}&name=${partnerName}&partnerName=${name}`;

const socket = io({
  auth: { room, name }
});

let messageCount = 0;
const maxHistoryMessages = 20;

socket.on('connect', () => {
  statusEl.textContent = 'Connected';
  statusDotEl.classList.add('connected');
  playSound('connect');
});

socket.on('disconnect', () => {
  statusEl.textContent = 'Disconnected';
  statusDotEl.classList.remove('connected');
});

socket.on('notification', (payload) => {
  if (payload.type === 'presence') {
    addToast(`👋 ${payload.text}`);
  }
});

socket.on('messageSent', (payload) => {
  addMessage(payload.from, payload.message, payload.emoji, true);
  createFloatingHearts();
  playSound('receive');
});

socket.on('typing', (payload) => {
  showTypingIndicator(payload.from);
});

// Get all message buttons
const messageButtons = document.querySelectorAll('[data-message]');

messageButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const message = btn.dataset.message;
    const emoji = btn.textContent.split(' ')[0];
    
    socket.emit('send-message', {
      message,
      emoji
    });
    
    addMessage(name, message, emoji, false);
    createFloatingHearts();
    playSound('send');
    
    // Button feedback
    btn.style.transform = 'scale(0.95)';
    setTimeout(() => {
      btn.style.transform = 'scale(1)';
    }, 100);
  });
});

copyButtonEl.addEventListener('click', () => {
  navigator.clipboard.writeText(shareLinkEl.textContent);
  const originalText = copyButtonEl.textContent;
  copyButtonEl.textContent = '✓ Copied!';
  setTimeout(() => {
    copyButtonEl.textContent = originalText;
  }, 2000);
});

function addMessage(sender, message, emoji, isReceived) {
  const msgEl = document.createElement('div');
  msgEl.className = `message ${isReceived ? 'received' : 'sent'}`;
  
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  msgEl.innerHTML = `
    <div class="message-content">
      <span class="emoji">${emoji}</span>
      <div class="message-text">
        <strong>${sender}</strong>
        <p>${message}</p>
        <span class="timestamp">${timestamp}</span>
      </div>
    </div>
  `;
  
  messageHistoryEl.prepend(msgEl);
  messageCount++;
  
  // Limit history
  while (messageHistoryEl.children.length > maxHistoryMessages) {
    messageHistoryEl.removeChild(messageHistoryEl.lastChild);
  }
}

function addToast(message, selfSent = false) {
  const toast = document.createElement('div');
  toast.className = `toast ${selfSent ? 'self-sent' : 'received'}`;
  toast.textContent = message;
  alertsEl.prepend(toast);
  
  // Auto-remove
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function showTypingIndicator(from) {
  const existing = messageHistoryEl.querySelector('.typing-indicator');
  if (existing) return;
  
  const typing = document.createElement('div');
  typing.className = 'typing-indicator';
  typing.innerHTML = `<strong>${from}</strong> is typing<span>.</span><span>.</span><span>.</span>`;
  messageHistoryEl.prepend(typing);
  
  setTimeout(() => typing.remove(), 3000);
}

function createFloatingHearts() {
  const hearts = ['❤️', '💕', '💖', '💗', '💝'];
  const heart = hearts[Math.floor(Math.random() * hearts.length)];
  
  const el = document.createElement('div');
  el.className = 'heart';
  el.textContent = heart;
  el.style.left = Math.random() * 100 + '%';
  
  floatingHeartsEl.appendChild(el);
  
  setTimeout(() => el.remove(), 3000);
}

function playSound(type) {
  // Create a simple beep using Web Audio API
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'send') {
      oscillator.frequency.value = 800;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } else if (type === 'receive') {
      oscillator.frequency.value = 600;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.15);
    } else if (type === 'connect') {
      oscillator.frequency.value = 700;
      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    }
  } catch (e) {
    // Audio context not supported
  }
}
