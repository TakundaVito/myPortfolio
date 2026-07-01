// ── Mobile Sidebar ──
document.addEventListener('DOMContentLoaded', () => {
  const hamburger = document.getElementById('hamburgerBtn');
  const sidebar = document.getElementById('mobileSidebar');
  const overlayMenu = document.getElementById('overlayMenu');
  const closeSidebarBtn = document.getElementById('closeSidebarBtn');

  function openSidebar() { sidebar.classList.add('open'); overlayMenu.classList.add('active'); document.body.style.overflow = 'hidden'; }
  function closeSidebar() { sidebar.classList.remove('open'); overlayMenu.classList.remove('active'); document.body.style.overflow = ''; }

  hamburger?.addEventListener('click', openSidebar);
  closeSidebarBtn?.addEventListener('click', closeSidebar);
  overlayMenu?.addEventListener('click', closeSidebar);
  document.querySelectorAll('.sidebar a').forEach(link => {
    link.addEventListener('click', () => closeSidebar());
  });

  // ── Cursor follower (desktop only, skip on touch) ──
  const cursor = document.getElementById('cursor');
  if (cursor && !('ontouchstart' in window)) {
    document.addEventListener('mousemove', (e) => {
      cursor.style.transform = `translate(${e.clientX - 4}px, ${e.clientY - 4}px)`;
    });
  } else if (cursor) {
    cursor.style.display = 'none';
  }

  // ── Resume download ──
  function downloadResume() {
    const link = document.createElement('a');
    const content = `TAKUNDA VITO - RESUME\nAI ENGINEER & IOT SPECIALIST\n\nEXPERIENCE: 7+ years full-stack, AI, IoT, SolidWorks CAD, MATLAB.\nCONTACT: takunda@vito.ai | +263712251740`;
    const blob = new Blob([content], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = 'Takunda_Vito_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
  document.getElementById('downloadResumeBtn')?.addEventListener('click', downloadResume);
  document.getElementById('downloadResumeBtn2')?.addEventListener('click', downloadResume);

  // ── Card hover effects ──
  document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('mouseenter', () => { card.style.transform = 'translateY(-6px)'; card.style.borderColor = '#00D9FF'; card.style.boxShadow = '0 20px 35px -12px rgba(0,217,255,0.3)'; });
    card.addEventListener('mouseleave', () => { card.style.transform = 'translateY(0)'; card.style.borderColor = 'rgba(0,217,255,0.35)'; });
  });
  document.querySelectorAll('.project-3d-card').forEach(card => {
    card.addEventListener('mouseenter', () => { card.style.transform = 'translateY(-6px)'; card.style.borderColor = '#00D9FF'; card.style.boxShadow = '0 20px 35px -12px rgba(0,217,255,0.3)'; });
    card.addEventListener('mouseleave', () => { card.style.transform = 'translateY(0)'; card.style.borderColor = 'rgba(0,217,255,0.35)'; });
  });

  // ══════════════════════════════════════════════════
  //  GROQ-POWERED AI CHATBOT
  // ══════════════════════════════════════════════════
  const BACKEND_URL = 'https://takuai-1.onrender.com/api/chat';
  const chatHistory = [];

  const chatToggle = document.getElementById('chatToggle');
  const chatWindowDiv = document.getElementById('chatWindow');
  const closeChatBtn = document.getElementById('closeChat');
  const chatMessagesDiv = document.getElementById('chatMessages');
  const chatInput = document.getElementById('chatInput');
  const sendChatBtn = document.getElementById('sendChat');

  function addMessage(text, sender) {
    const div = document.createElement('div');
    div.style.cssText = `padding:0.6rem 1rem;border-radius:20px;max-width:85%;font-size:0.85rem;line-height:1.5;`;
    if (sender === 'user') {
      div.style.background = '#00D9FF'; div.style.color = '#010514';
      div.style.alignSelf = 'flex-end'; div.style.borderBottomRightRadius = '4px';
    } else {
      div.style.background = 'rgba(0,217,255,0.12)'; div.style.border = '1px solid #00D9FF40';
      div.style.alignSelf = 'flex-start'; div.style.borderBottomLeftRadius = '4px'; div.style.color = '#eef5ff';
    }
    div.textContent = text;
    chatMessagesDiv.appendChild(div);
    chatMessagesDiv.scrollTop = chatMessagesDiv.scrollHeight;
    return div;
  }

  function addTypingIndicator() {
    const div = document.createElement('div');
    div.id = 'typingIndicator';
    div.className = 'typing-indicator';
    div.style.alignSelf = 'flex-start';
    div.innerHTML = '<span></span><span></span><span></span>';
    chatMessagesDiv.appendChild(div);
    chatMessagesDiv.scrollTop = chatMessagesDiv.scrollHeight;
  }

  function removeTypingIndicator() {
    document.getElementById('typingIndicator')?.remove();
  }

  async function sendUserMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    addMessage(text, 'user');
    chatHistory.push({ role: 'user', content: text });
    chatInput.value = '';
    sendChatBtn.disabled = true;
    addTypingIndicator();

    try {
      const res = await fetch(BACKEND_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: chatHistory }),
      });

      removeTypingIndicator();
      if (!res.ok) throw new Error(`Server error ${res.status}`);

      const data = await res.json();
      const reply = data.reply || 'Sorry, I could not get a response. Please try again.';
      chatHistory.push({ role: 'assistant', content: reply });
      addMessage(reply, 'bot');
    } catch (err) {
      removeTypingIndicator();
      addMessage('⚠️ Could not reach the AI backend. Please try again in a moment.', 'bot');
      console.error('Chat error:', err);
    }

    sendChatBtn.disabled = false;
    chatInput.focus();
  }

  chatToggle?.addEventListener('click', () => {
    const isOpen = chatWindowDiv.style.display === 'flex';
    chatWindowDiv.style.display = isOpen ? 'none' : 'flex';
    if (!isOpen && chatMessagesDiv.children.length === 0) {
      addMessage("👋 Hey! I'm Taku, Takunda's AI concierge — powered by Groq. Ask me about AI projects, IoT systems, CAD, pricing, or anything else. How can I help? 😊", 'bot');
    }
    if (!isOpen) chatInput.focus();
  });

  closeChatBtn?.addEventListener('click', () => chatWindowDiv.style.display = 'none');
  sendChatBtn?.addEventListener('click', sendUserMessage);
  chatInput?.addEventListener('keypress', (e) => { if (e.key === 'Enter' && !sendChatBtn.disabled) sendUserMessage(); });

  // ── Lightbox for project galleries ──
  const lightbox = document.getElementById('lightboxOverlay');
  const lightboxImg = document.getElementById('lightboxImg');
  document.querySelectorAll('.gallery-grid img').forEach(img => {
    img.addEventListener('click', () => {
      if (lightbox && lightboxImg) {
        lightboxImg.src = img.src;
        lightbox.classList.add('active');
      }
    });
  });
  document.getElementById('lightboxClose')?.addEventListener('click', () => lightbox.classList.remove('active'));
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.classList.remove('active'); });

  // ── Star rating input (testimonial form) ──
  const starButtons = document.querySelectorAll('#starInput button');
  const ratingValueInput = document.getElementById('ratingValue');
  starButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const value = idx + 1;
      ratingValueInput.value = value;
      starButtons.forEach((b, i) => b.classList.toggle('active', i < value));
      starButtons.forEach((b, i) => b.textContent = i < value ? '★' : '☆');
    });
  });

  // ── Testimonial submission form ──
  const testimonialForm = document.getElementById('testimonialForm');
  testimonialForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const feedback = document.getElementById('testimonialFeedback');
    const submitBtn = document.getElementById('testimonialSubmitBtn');

    const payload = {
      client_name: document.getElementById('client_name').value,
      client_email: document.getElementById('client_email').value,
      client_company: document.getElementById('client_company').value,
      rating: ratingValueInput.value,
      comment: document.getElementById('comment').value,
    };

    submitBtn.disabled = true;
    feedback.textContent = '';
    feedback.className = 'form-feedback';

    try {
      const res = await fetch('/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success) {
        feedback.textContent = data.message;
        feedback.className = 'form-feedback success';
        testimonialForm.reset();
        starButtons.forEach((b) => { b.classList.remove('active'); b.textContent = '☆'; });
        ratingValueInput.value = '';
      } else {
        feedback.textContent = (data.errors || ['Something went wrong.']).join(' ');
        feedback.className = 'form-feedback error';
      }
    } catch (err) {
      feedback.textContent = 'Could not submit. Please check your connection and try again.';
      feedback.className = 'form-feedback error';
    }

    submitBtn.disabled = false;
  });

  // ── Smooth scroll for in-page anchors (works across pages too since they're prefixed with /) ──
  document.querySelectorAll('a[href^="/#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const [path, hash] = a.getAttribute('href').split('#');
      if ((path === '/' || path === '') && window.location.pathname === '/') {
        e.preventDefault();
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // ── WhatsApp contact form ──
  document.getElementById('whatsappBtn')?.addEventListener('click', () => {
    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const msg = document.getElementById('contactMsg').value;
    if (!name || !email || !msg) { document.getElementById('formFeedback').innerText = 'Please fill all fields.'; return; }
    const waMsg = `Hello Takunda!%0A*Name:* ${name}%0A*Email:* ${email}%0A*Project:* ${msg}`;
    window.open(`https://wa.me/263712251740?text=${waMsg}`, '_blank');
    document.getElementById('formFeedback').innerHTML = '✅ Opening WhatsApp...';
  });
});
