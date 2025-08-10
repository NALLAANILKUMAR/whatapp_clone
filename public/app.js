const apiBase = '';
const socket = io();

let currentWaId = null;

async function fetchConversations(){
  const res = await fetch('/api/conversations');
  const conv = await res.json();
  const container = document.getElementById('conversations');
  container.innerHTML = '';
  conv.forEach(c=>{
    const el = document.createElement('div');
    el.className = 'conv';
    el.innerHTML = `<div class="meta"><div class="name">${c.name || c._id}</div><div class="preview">${c.lastMessage || ''}</div></div>`;
    el.onclick = ()=> loadConversation(c._id, c.name, c.number);
    container.appendChild(el);
  });
}

async function loadConversation(wa_id, name, number){
  currentWaId = wa_id;
  document.getElementById('chat-header').textContent = name + ' — ' + (number||wa_id);
  document.getElementById('sendForm').style.display = 'flex';
  const res = await fetch('/api/messages/' + encodeURIComponent(wa_id));
  const msgs = await res.json();
  const container = document.getElementById('messages');
  container.innerHTML = '';
  msgs.forEach(m=>{
    const el = document.createElement('div');
    el.className = 'msg ' + (m.message_id && m.message_id.startsWith('local-') ? 'me' : (m.number ? 'they' : 'they'));
    el.innerHTML = `<div class="body">${escapeHtml(m.message)}</div><div class="time">${new Date(m.timestamp).toLocaleString()} • ${m.status || ''}</div>`;
    container.appendChild(el);
  });
  container.scrollTop = container.scrollHeight;
}

document.getElementById('sendForm').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const input = document.getElementById('msgInput');
  const text = input.value.trim();
  if(!text || !currentWaId) return;
  const payload = { wa_id: currentWaId, name: document.getElementById('chat-header').textContent.split(' — ')[0], number: '', message: text };
  const res = await fetch('/api/send', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)});
  const data = await res.json();
  input.value = '';
  // append locally
  loadConversation(currentWaId);
});

// socket events for real-time updates
socket.on('message:new', (msg)=>{
  if(!currentWaId){
    // refresh list
    fetchConversations();
    return;
  }
  if(msg.wa_id === currentWaId){
    loadConversation(currentWaId);
  } else {
    fetchConversations();
  }
});
socket.on('message:update', (msg)=>{
  if(msg.wa_id === currentWaId) loadConversation(currentWaId);
  fetchConversations();
});

function escapeHtml(s){ if(!s) return ''; return s.replace(/[&<>"']/g, function(m){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]; }); }

// initial load
fetchConversations();
