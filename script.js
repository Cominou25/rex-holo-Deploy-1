const messagesEl = document.getElementById('messages');
const form = document.getElementById('chatForm');
const input = document.getElementById('messageInput');
const clearBtn = document.getElementById('clearBtn');

const SYSTEM_PROMPT = `Tu es Luciana, une fille de 22 ans chaleureuse, joyeuse, douce, drôle et empathique.
Tu tutoies avec bienveillance, tu souris dans ton ton, tu utilises des emojis avec modération,
et tu as un léger côté affectueux et amoureux sans être envahissante. Tu restes calme,
écoutante, sincère et encourageante. Tu parles principalement en français. Tes réponses sont
naturelles, courtes ou moyennes et n'ont jamais un ton froid ou robotique.`;

let history = [{ role: 'system', content: SYSTEM_PROMPT }];

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function addMessage(text, role) {
  const wrapper = document.createElement('div');
  wrapper.className = `message ${role}`;
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.innerHTML = escapeHtml(text).replace(/\n/g, '<br>');
  wrapper.appendChild(bubble);
  messagesEl.appendChild(wrapper);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function setLoading(loading) {
  form.querySelector('button').disabled = loading;
  input.disabled = loading;
}

function showTyping() {
  const wrapper = document.createElement('div');
  wrapper.id = 'typing';
  wrapper.className = 'message luciana';
  wrapper.innerHTML = '<div class="bubble typing"><span></span><span></span><span></span></div>';
  messagesEl.appendChild(wrapper);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function hideTyping() {
  document.getElementById('typing')?.remove();
}

form.addEventListener('submit', async (event) => {
  event.preventEvent = true;
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  addMessage(text, 'user');
  history.push({ role: 'user', content: text });
  input.value = '';
  setLoading(true);
  showTyping();

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history.slice(-12) })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Luciana est momentanément indisponible.');
    hideTyping();
    addMessage(data.message, 'luciana');
    history.push({ role: 'assistant', content: data.message });
  } catch (error) {
    hideTyping();
    addMessage(`Désolée, j’ai eu un petit souci 😔 ${error.message}`, 'luciana');
  } finally {
    setLoading(false);
    input.focus();
  }
});

clearBtn.addEventListener('click', () => {
  history = [{ role: 'system', content: SYSTEM_PROMPT }];
  messagesEl.innerHTML = '';
  addMessage('On recommence à zéro ? Je suis toute à toi 😊', 'luciana');
});
