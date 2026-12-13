// Luiso logo colour-flow + full-screen real chat + perfect-circle icon buttons.
// Robust iOS approach: NO canvas, NO IntersectionObserver, NO reduced-motion gate
// (those gates are why the hero lines stayed white on iPhone). The transparent
// PNG is the base (white/silver settle state) and the same PNG is a CSS mask
// over an animated gradient, so the actual logo lines flow through colour.
export function initLogoChatFix() {
  if (window.__luisoFix20261213) return;
  window.__luisoFix20261213 = true;
  document.documentElement.dataset.luisoFix = '20261213-logo2';
  var LOGO = '/media/luiso-logo-stroke-fixed-transparent.png?v=20261213-logo2';

  var style = document.createElement('style');
  style.id = 'luiso-fix-style';
  style.textContent = `
    img[src*="luiso-logo-stroke-fixed-transparent"]:not(.luiso-flow-base):not(.luiso-menu-logo){max-width:min(150px,42vw)!important;width:auto!important;height:auto!important;display:block;margin-left:auto!important;margin-right:auto!important;object-fit:contain;background:transparent!important} #logo-stage{background:transparent!important;height:auto!important;min-height:0!important}
    .luiso-flow-wrap{position:relative;width:min(52vw,280px);aspect-ratio:1/1;margin:0 auto;cursor:pointer;background:transparent;-webkit-tap-highlight-color:transparent}
    .luiso-flow-base{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:transparent!important;display:block}
    .luiso-flow-overlay{position:absolute;inset:0;opacity:0;pointer-events:none;background:linear-gradient(115deg,#19c37d 0%,#0aa2ff 22%,#ff3b30 45%,#f5c542 65%,#8a5a2b 82%,#e8edf2 100%);background-size:300% 300%}
    @supports (-webkit-mask-image:linear-gradient(#000,#000)) or (mask-image:linear-gradient(#000,#000)){
      .luiso-flow-overlay{-webkit-mask-image:url("${LOGO}");mask-image:url("${LOGO}");-webkit-mask-size:contain;mask-size:contain;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:center;mask-position:center}
      .luiso-flow-wrap.playing .luiso-flow-overlay{animation:luisoFlow 6s ease-in-out forwards}
    }
    @keyframes luisoFlow{0%{opacity:1;background-position:0% 50%}70%{opacity:1}88%{opacity:.9;background-position:100% 50%}100%{opacity:0;background-position:100% 50%}}
    #logo-stage{background:transparent!important;height:auto!important;min-height:0!important} body{padding-bottom:118px} .chat-open,.luiso-login-btn{opacity:0!important;pointer-events:none!important;visibility:hidden!important} .luiso-menu-bar{position:fixed;left:50%;transform:translateX(-50%);width:min(560px,calc(100vw - 36px));bottom:calc(14px + env(safe-area-inset-bottom));z-index:9980;display:flex;align-items:center;justify-content:space-around;gap:6px;padding:8px 16px;height:68px;border-radius:30px;background:rgba(10,12,14,.72);-webkit-backdrop-filter:blur(18px) saturate(1.25);backdrop-filter:blur(18px) saturate(1.25);border:1px solid rgba(255,255,255,.16);box-shadow:0 18px 50px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.12);font-family:Jost,system-ui,sans-serif;box-sizing:border-box;transition:opacity .25s,transform .25s,visibility .25s} .luiso-menu-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:0;color:#cfd6de;font-family:Jost,system-ui,sans-serif;font-size:12px;letter-spacing:.05em;padding:2px 6px;cursor:pointer;-webkit-tap-highlight-color:transparent} .luiso-menu-item svg{width:24px;height:24px;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round} .luiso-menu-item.active{color:#f5c542} .luiso-menu-ask img.luiso-menu-logo{width:34px!important;height:34px!important;max-width:34px!important;object-fit:contain;background:transparent!important;margin:-8px auto 0!important;display:block} .luiso-menu-ask{color:#fff} .luiso-menu-initial{width:26px;height:26px;border-radius:50%;border:1px solid currentColor;display:grid;place-items:center;font-size:13px} body.luiso-overlay-open .luiso-menu-bar{opacity:0;pointer-events:none;visibility:hidden;transform:translate(-50%,16px)} .chat-open img,.chat-head img{object-fit:contain;background:transparent!important;border-radius:0!important;flex:none}
    .chat-open img{width:38px;height:38px;margin:0!important;object-fit:contain} .chat-head img{margin:0!important;object-fit:contain}
    .chat-head img{width:48px!important;height:48px!important;max-width:48px!important}
    .chat-open{right:max(18px,calc((100vw - 1240px)/2))!important;bottom:calc(18px + env(safe-area-inset-bottom))!important;min-height:56px!important;box-sizing:border-box} .luiso-login-btn.luiso-floating-pill{left:max(18px,calc((100vw - 1240px)/2))!important;right:auto!important;bottom:calc(18px + env(safe-area-inset-bottom))!important;min-height:56px!important;box-sizing:border-box;display:inline-flex!important;align-items:center!important} .chat-open{background:rgba(5,6,7,.66)!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
    #chat-panel[hidden]{display:none!important} #chat-panel{position:fixed!important;inset:0!important;width:100%!important;max-width:none!important;height:100dvh!important;max-height:none!important;margin:0!important;border-radius:0!important;padding:0!important;z-index:9990!important;display:flex;flex-direction:column;background:#050607!important;box-sizing:border-box}
    .chat-head{flex:none;display:flex;align-items:center;gap:12px;padding:calc(14px + env(safe-area-inset-top)) 18px 12px;border-bottom:1px solid rgba(255,255,255,.12);font-family:Jost,system-ui,sans-serif}
    #chat-messages,.chat-messages{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;width:min(820px,100%);margin:0 auto;padding:22px 18px 28px;display:flex;flex-direction:column;gap:14px;box-sizing:border-box}
    .chat-msg{max-width:86%;padding:12px 16px;border-radius:20px;font-family:Jost,system-ui,sans-serif;font-size:17px;line-height:1.45;white-space:pre-wrap;word-break:break-word}
    .chat-msg.from-user{align-self:flex-end;background:linear-gradient(135deg,#123524,#0b2a3d);color:#fff;border:1px solid rgba(25,195,125,.35);border-bottom-right-radius:6px}
    .chat-msg.from-luiso{align-self:flex-start;background:rgba(255,255,255,.07);color:#f2f4f6;border:1px solid rgba(255,255,255,.12);border-bottom-left-radius:6px}
    .chat-msg.typing{letter-spacing:3px;animation:luisoPulse .8s ease-in-out infinite alternate}
    @keyframes luisoPulse{from{opacity:.45}to{opacity:1}}
    .luiso-join-btn{margin-bottom:12px!important} .luiso-guide-btn{border:1px solid rgba(220,228,238,.45)!important;background:transparent!important;color:rgba(235,240,246,.78)!important;font-size:13px!important;letter-spacing:.18em!important;box-shadow:none!important;margin-top:0!important} .luiso-guide-btn::before,.luiso-guide-btn::after{display:none!important;content:none!important} @media (max-width:640px){.luiso-guide-btn{margin-top:-16px!important}} .luiso-wait-counter{display:none;align-items:center;justify-content:center;gap:10px;margin:12px auto;font-family:Jost,system-ui,sans-serif;color:#d7dee8;font-size:14px} .luiso-wait-avatars{display:flex} .luiso-wait-avatars span{width:28px;height:28px;border-radius:50%;border:2px solid #050607;display:grid;place-items:center;font-size:12px;color:#fff;margin-left:-8px;background:linear-gradient(135deg,#19c37d,#0aa2ff)} .luiso-wait-avatars span:first-child{margin-left:0;background:linear-gradient(135deg,#f5c542,#8a5a2b)} .luiso-wait-avatars span:last-child{background:linear-gradient(135deg,#ff3b30,#8a5a2b)} .luiso-wait-steps{max-width:520px;margin:16px auto;text-align:center;font-family:Jost,system-ui,sans-serif;color:#f2f4f6} .luiso-wait-done{font-size:21px;margin:8px 0} .luiso-wait-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0} .luiso-wait-chips button,.luiso-wait-row button{padding:10px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.06);color:#fff;font-family:Jost,system-ui,sans-serif;font-size:15px;cursor:pointer} .luiso-wait-chips button.selected{border-color:#f5c542;color:#f5c542} .luiso-wait-input{display:block;width:100%;box-sizing:border-box;margin:10px 0;padding:13px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.07);color:#fff;font-family:Jost,system-ui,sans-serif;font-size:16px} .luiso-wait-row{display:flex;gap:8px;justify-content:center;margin-top:12px} .chat-chips{display:none!important} body.luiso-overlay-open .chat-open,body.luiso-overlay-open .luiso-login-btn,body.luiso-overlay-open .luiso-floating-pill{opacity:0!important;pointer-events:none!important;visibility:hidden!important}
    [class*="inside"] img[src*="luiso-logo"]{width:48px!important;height:48px!important;max-width:48px!important;margin:0 auto!important} .inside-ask img{width:44px!important;height:44px!important;max-width:44px!important} #chat-form,.chat-form{flex:none;width:min(820px,100%);margin:0 auto;padding:12px 14px calc(14px + env(safe-area-inset-bottom));display:flex;gap:10px;align-items:center;box-sizing:border-box;background:#050607;border-top:1px solid rgba(255,255,255,.1)}
    #chat-input{flex:1 1 auto;min-width:0;min-height:52px;border-radius:26px;padding:0 18px;font-size:17px;font-family:Jost,system-ui,sans-serif;background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.18);outline:none;box-sizing:border-box}
    #chat-send,.chat-send{width:52px!important;height:52px!important;flex:0 0 52px!important;aspect-ratio:1/1;border-radius:50%!important;display:grid;place-items:center;padding:0;background:linear-gradient(135deg,#19c37d,#0aa2ff);color:#fff;border:0;font-size:20px;cursor:pointer}
    .luiso-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.luiso-actions button{padding:10px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);color:#fff;font-family:Jost,system-ui,sans-serif;font-size:15px;cursor:pointer} .luiso-retry{margin-top:10px;display:inline-block;padding:8px 16px;border-radius:999px;border:1px solid rgba(245,197,66,.6);background:transparent;color:#f5c542;font-family:Jost,system-ui,sans-serif;font-size:15px;cursor:pointer}
    .luiso-circle,button.chat-close,button.sheet-close,button.auth-close,button.close-btn,button.icon-btn,button.info-btn,button.modal-close,button[class*="close"],button[aria-label="Close"],button[aria-label="Close chat"]{width:40px!important;height:40px!important;min-width:40px!important;max-width:40px!important;min-height:40px!important;max-height:40px!important;flex:0 0 40px!important;aspect-ratio:1/1!important;border-radius:50%!important;padding:0!important;display:inline-grid!important;place-items:center!important;line-height:1!important;box-sizing:border-box!important}
  `;
  document.head.appendChild(style);

  // Favicon / touch icon: correct transparent logo, cache-busted.
  document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]').forEach(function (l) { l.href = LOGO; });

  function swapLogos() {
    var sel = '.chat-open img,.chat-head img,.inside-ask img,img[src*="E4E2FB4C"],img[alt*="Luiso" i]';
    document.querySelectorAll(sel).forEach(function (img) {
      if (img.closest && img.closest('#logo-stage')) return;
      if ((img.getAttribute('src') || '').indexOf('luiso-logo-stroke-fixed-transparent') === -1) {
        img.removeAttribute('srcset');
        img.src = LOGO;
      }
      img.style.background = 'transparent';
      img.style.objectFit = 'contain';
    });
  }

  function tagCircles() { document.querySelectorAll('button').forEach(function (b) { if (!(b.closest && b.closest('.luiso-menu-bar')) && /log in/i.test((b.textContent || '').trim())) b.classList.add('luiso-login-btn'); }); document.querySelectorAll('button,a').forEach(function(b){ var t = (b.textContent || '').trim(); if (/read the guide/i.test(t)) b.classList.add('luiso-guide-btn'); if (/join the waitlist/i.test(t)) b.classList.add('luiso-join-btn'); if (/log in|sign up/i.test(t) && !(b.closest && (b.closest('.luiso-menu-bar') || b.closest('#chat-panel') || b.closest('[role="dialog"]')))) b.classList.add('luiso-login-btn'); });
    document.querySelectorAll('button').forEach(function (b) {
      var t = (b.textContent || '').trim();
      var label = (b.getAttribute('aria-label') || '').toLowerCase();
      if (t === '\u00d7' || t === '\u2715' || t === '\u2716' || label.indexOf('close') === 0) {
        b.classList.add('luiso-circle');
      }
    });
  }

  // Hero logo: replace JPG/canvas/glow with transparent PNG + masked gradient.
  var stage = document.getElementById('logo-stage');
  if (stage && !stage.dataset.luisoFix) {
    stage.dataset.luisoFix = '1';
    stage.innerHTML = '<div class="luiso-flow-wrap" role="button" tabindex="0" aria-label="Replay Luiso logo colour animation">' +
      '<img class="luiso-flow-base" src="' + LOGO + '" alt="Luiso logo">' +
      '<div class="luiso-flow-overlay" aria-hidden="true"></div></div>';
    var wrap = stage.querySelector('.luiso-flow-wrap');
    var started = false;
    var play = function () {
      wrap.classList.remove('playing');
      void wrap.offsetWidth;
      wrap.classList.add('playing');
    };
    var startOnce = function () {
      if (started) return;
      started = true;
      requestAnimationFrame(function () { requestAnimationFrame(play); });
    };
    var pre = new Image();
    pre.onload = startOnce;
    pre.onerror = startOnce;
    pre.src = LOGO;
    setTimeout(startOnce, 900);
    if (document.readyState !== 'complete') window.addEventListener('load', startOnce);
    stage.addEventListener('click', play);
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); }
    });
  }

  // Full-screen real chat: transform the existing panel in place so the live
  // brain, Bug unlock/lock, auth and waitlist handlers in boot.js stay intact.
  var panel = document.getElementById('chat-panel');
  var messages = document.getElementById('chat-messages');
  var form = document.getElementById('chat-form');
  var input = document.getElementById('chat-input');
  if (panel && panel.parentNode !== document.body) document.body.appendChild(panel); if (panel && form && form.parentNode !== panel) panel.appendChild(form); var chips = document.querySelector('.chat-chips'); if (chips) chips.remove();

  function greeting() {
    try {
      var token = localStorage.getItem('luiso.auth.idToken') || '';
      if (token.split('.').length === 3) {
        var payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
        var name = payload.name || payload.given_name || '';
        var email = payload.email || '';
        if (/luis/i.test(name) || /luis/i.test(email)) return 'Hey Luis. What can I do?';
        if (name) return 'Hey ' + name.split(' ')[0] + '. What can I do?';
      }
    } catch (e) {}
    return 'Hey. I can tell you what you can do with Luiso and how membership works. Would you like a demo?';
  }

  function scrollChat() {
    if (!messages) return;
    try { messages.scrollTo({ top: messages.scrollHeight, behavior: 'smooth' }); }
    catch (e) { messages.scrollTop = messages.scrollHeight; }
  }

  function applyGreeting() {
    if (!messages) return;
    if (messages.querySelector('.from-user')) return;
    var luisoMsgs = messages.querySelectorAll('.from-luiso'); var first = luisoMsgs[0]; for (var gi = 1; gi < luisoMsgs.length; gi++) { if (/^(welcome|hey|hello|hi)\b/i.test((luisoMsgs[gi].textContent || '').trim())) luisoMsgs[gi].remove(); }
    if (first && /^(welcome|hey|hello|hi)\b/i.test((first.textContent || '').trim())) {
      first.textContent = greeting(); try { if (!localStorage.getItem('luiso.auth.idToken') && !first.querySelector('.luiso-actions')) window.__luisoDemoActions && window.__luisoDemoActions(first); } catch (e) {}
    } else if (!first) {
      var d = document.createElement('div');
      d.className = 'chat-msg from-luiso';
      d.textContent = greeting(); try { if (!localStorage.getItem('luiso.auth.idToken')) window.__luisoDemoActions && window.__luisoDemoActions(d); } catch (e) {}
      messages.appendChild(d);
    }
  }

  // Landing guest scope: information only. Signed-in members and Bug unlock use boot.js full Luiso. var guestHistory = []; var demoOffered = true; function appendMsg(cls, text) { var d = document.createElement('div'); d.className = 'chat-msg ' + cls; d.textContent = text; messages.appendChild(d); scrollChat(); return d; } function guestActions(msg) { var row = document.createElement('div'); row.className = 'luiso-actions'; [['Join waitlist','waitlist'],['Read the guide','guide']].forEach(function(pair){ var b = document.createElement('button'); b.type = 'button'; b.textContent = pair[0]; b.addEventListener('click', function(){ var close = document.querySelector('.chat-close'); if (close) close.click(); setTimeout(function(){ var target = null; document.querySelectorAll('button,a').forEach(function(el){ if (target) return; var t = (el.textContent || '').trim(); if (pair[1] === 'guide' && /read the guide/i.test(t)) target = el; if (pair[1] === 'waitlist' && /join.*waitlist/i.test(t)) target = el; }); if (target) target.click(); }, 350); }); row.appendChild(b); }); msg.appendChild(row); } function demoActions(msg) { guestActions(msg); var row = msg.querySelector('.luiso-actions'); if (!row) return; var demo = document.createElement('button'); demo.type = 'button'; demo.textContent = 'Show me a demo'; demo.addEventListener('click', runDemo); row.insertBefore(demo, row.firstChild); if (row.children.length > 3) row.removeChild(row.lastChild); } function runDemo() { demoOffered = false; appendMsg('from-luiso', 'Demo \u2014 example only, no real booking or prices. A member might say:'); setTimeout(function(){ appendMsg('from-user', 'Demo request: Saturday in Miami \u2014 yacht in the morning, dinner for two at night, car in between.'); }, 650); setTimeout(function(){ appendMsg('from-luiso', ['Demo options Luiso could bring back:', 'Morning: private yacht with captain and crew', 'Evening: a table at a member-favourite restaurant', 'In between: a car on standby', 'Members tap to book inside Luiso, one conversation, no calls or forms.'].join(String.fromCharCode(10))); }, 1400); setTimeout(function(){ var m = appendMsg('from-luiso', 'That is what you can do with Luiso: stays, yachts, cars, tables, experiences and services, handled in one conversation for members. Want the real Luiso?'); guestActions(m); saveHistory(); }, 2200); } document.addEventListener('submit', function(e){ if (!form || e.target !== form || !input || !messages) return; var signedIn = false; try { signedIn = !!localStorage.getItem('luiso.auth.idToken'); } catch (err) {} var text = input.value.trim(); if (signedIn || !text || /bug/i.test(text)) return; if (panel.classList.contains('review-open') || panel.classList.contains('profile-open') || [].some.call(messages.querySelectorAll('.otp-card,.review-form,.chat-picker,.location-search'),function(el){return el.getClientRects().length;})) return; if (input.placeholder && !/ask/i.test(input.placeholder)) return; e.preventDefault(); e.stopPropagation(); input.value = ''; lastUserText = text; appendMsg('from-user', text); guestHistory.push({ role: 'user', content: text }); if (/demo/i.test(text) || (/^(yes|yeah|sure|ok|okay)\b/i.test(text) && demoOffered)) { runDemo(); saveHistory(); return; } var service = /trip|travel|book|reserv|quote|price|cost|availab|yacht|hotel|stay|villa|restaurant|dinner|lunch|table|ticket|flight|itinerary|plan|weekend|visit|miami|guests?|dates?|party|event|car|driver|chef|spa/i.test(text); var info = /what is luiso|what does luiso|what do you do|services|membership|waitlist|log ?in|sign ?up|contact|about luiso/i.test(text); if (service && !info) { var r = appendMsg('from-luiso', 'That is concierge work for members inside Luiso. Here on the landing page I can explain what Luiso is, membership and logging in. Join the waitlist and Luiso can plan and book for you inside.'); guestActions(r); guestHistory.push({ role: 'assistant', content: r.textContent }); saveHistory(); return; } var typing = appendMsg('from-luiso typing', '\u00b7 \u00b7 \u00b7'); fetch('https://mdwirmjgwa.execute-api.us-east-1.amazonaws.com/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: text, history: guestHistory.slice(-12), scope: 'landing-info', context: 'Landing page guest, information only: what Luiso is and does, services overview, membership and waitlist, how membership and the waitlist work, contact. Do not plan trips, book, quote, check availability or collect trip details. Miami is home base and hometown where the network is strongest; Luiso operates globally through its network, do not present it as Miami-only and do not invent availability. Redirect service requests to log in, sign up or join the waitlist.' }) }).then(function(res){ if (!res.ok) throw new Error('chat'); return res.json(); }).then(function(data){ typing.remove(); var reply = (data && (data.reply || data.message || data.text || data.response || data.answer)) || (typeof data === 'string' ? data : '') || 'Luiso is a private Miami concierge for members: stays, yachts, tables, tickets and local access, arranged for you inside Luiso. Log in, sign up or join the waitlist to get started.'; appendMsg('from-luiso', reply); var offer = appendMsg('from-luiso', 'Would you like a demo of what members can do with Luiso?'); demoActions(offer); demoOffered = true; guestHistory.push({ role: 'assistant', content: reply }); saveHistory(); }).catch(function(){ typing.remove(); var m = appendMsg('from-luiso', 'I could not reach Luiso just now. Please try again, or log in if you are a member.'); guestActions(m); saveHistory(); maybeRetry(); }); }, true); // Keep conversation history for the session.
  try {
    var saved = JSON.parse(sessionStorage.getItem('luiso.chat.session.v2') || '[]');
    if (messages && saved.length && !messages.children.length) {
      saved.forEach(function (m) {
        var d = document.createElement('div');
        d.className = 'chat-msg ' + (m.r === 'u' ? 'from-user' : 'from-luiso');
        d.textContent = m.t;
        messages.appendChild(d);
      });
    }
  } catch (e) {}

  var lastUserText = '';
  if (form && input) {
    form.addEventListener('submit', function () {
      if (input.value.trim()) lastUserText = input.value.trim();
    }, true);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (form.requestSubmit) form.requestSubmit();
        else form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      }
    });
  }

  function saveHistory() {
    if (!messages) return;
    try {
      var items = [];
      messages.querySelectorAll('.chat-msg:not(.typing)').forEach(function (m) {
        var t = (m.textContent || '').replace(/Retry$/, '').trim();
        if (t) items.push({ r: m.classList.contains('from-user') ? 'u' : 'l', t: t });
      });
      sessionStorage.setItem('luiso.chat.session.v2', JSON.stringify(items.slice(-60)));
    } catch (e) {}
  }

  function maybeRetry() {
    if (!messages || !lastUserText) return;
    var all = messages.querySelectorAll('.chat-msg.from-luiso:not(.typing)');
    var last = all[all.length - 1];
    if (!last || last.querySelector('.luiso-retry')) return;
    if (/could not|couldn't|failed|try again|connection|offline/i.test(last.textContent || '')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'luiso-retry';
      b.textContent = 'Retry';
      b.addEventListener('click', function () {
        if (!form || !input) return;
        input.value = lastUserText;
        if (form.requestSubmit) form.requestSubmit();
      });
      last.appendChild(document.createElement('br'));
      last.appendChild(b);
    }
  }

  if (messages && window.MutationObserver) {
    new MutationObserver(function () {
      applyGreeting();
      saveHistory();
      maybeRetry();
      scrollChat();
    }).observe(messages, { childList: true });
  }

  if (panel && window.MutationObserver) {
    new MutationObserver(function () {
      var open = !panel.hidden;
      document.body.style.overflow = open ? 'hidden' : ''; document.body.classList.toggle('luiso-chat-open', open);
      if (open) {
        swapLogos();
        tagCircles();
        applyGreeting();
        scrollChat();
        if (input && window.matchMedia && window.matchMedia('(hover:hover)').matches) {
          setTimeout(function () { input.focus(); }, 350);
        }
      }
    }).observe(panel, { attributes: true, attributeFilter: ['class', 'hidden'] });
  }

  swapLogos();
  tagCircles();
  applyGreeting();

  function initWaitCounter(){ var form = document.getElementById('waitlist-form'); if (!form || document.querySelector('.luiso-wait-counter')) return; var counter = document.createElement('div'); counter.className = 'luiso-wait-counter'; counter.innerHTML = '<span class="luiso-wait-avatars"><span>L</span><span>M</span><span>+</span></span><span class="luiso-wait-count-text"></span>'; form.parentNode.insertBefore(counter, form.nextSibling); function refresh(){ fetch('https://mdwirmjgwa.execute-api.us-east-1.amazonaws.com/waitlist/count').then(function(r){ if (!r.ok) throw new Error('count'); return r.json(); }).then(function(data){ var count = data && (data.count != null ? data.count : (data.total != null ? data.total : data.waitlistCount)); if (typeof count !== 'number' || !isFinite(count)) return; var formatted = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(count); counter.querySelector('.luiso-wait-count-text').textContent = formatted + ' people on the waitlist'; counter.style.display = 'flex'; }).catch(function(){}); } window.__luisoWaitCountRefresh = refresh; refresh(); } function initWaitlist(){ var form = document.getElementById('waitlist-form'); if (!form || form.dataset.luisoWait) return; form.dataset.luisoWait = '1'; form.addEventListener('submit', function(e){ e.preventDefault(); e.stopPropagation(); var emailInput = document.getElementById('waitlist-email'); var note = document.getElementById('waitlist-note'); var email = (emailInput.value || '').trim(); if (!email) return; if (note) note.textContent = 'Joining...'; fetch('https://mdwirmjgwa.execute-api.us-east-1.amazonaws.com/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, interest: 'waitlist' }) }).then(function(r){ if (!r.ok) throw new Error('waitlist'); return r.json().catch(function(){ return {}; }); }).then(function(){ showWaitSteps(form, email); }).catch(function(){ if (note) note.textContent = 'Could not join just now. Please try again.'; }); }, true); } function showWaitSteps(form, email){ if (window.__luisoWaitCountRefresh) window.__luisoWaitCountRefresh(); var answers = { email: email, interest: 'waitlist', source: 'landing-waitlist-steps' }; var box = document.createElement('div'); box.className = 'luiso-wait-steps'; form.style.display = 'none'; form.parentNode.insertBefore(box, form.nextSibling); function save(){ fetch('https://mdwirmjgwa.execute-api.us-east-1.amazonaws.com/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(answers) }).catch(function(){}); } function done(){ box.innerHTML = '<p class="luiso-wait-done">You are on the list. Thank you.</p>'; } function step1(){ box.innerHTML = '<p class="luiso-wait-done">You are on the list.</p><p>Quick optional questions. Are you mainly:</p><div class="luiso-wait-chips"></div><div class="luiso-wait-row"><button type="button" class="luiso-wait-skip">Skip</button></div>'; var chips = box.querySelector('.luiso-wait-chips'); ['Traveling','Hosting','Helping'].forEach(function(v){ var b = document.createElement('button'); b.type = 'button'; b.textContent = v; b.onclick = function(){ answers.role = v.toLowerCase(); step2(); }; chips.appendChild(b); }); box.querySelector('.luiso-wait-skip').onclick = done; } function step2(){ box.innerHTML = '<p>Which city are you based in?</p><input class="luiso-wait-input" type="text" placeholder="City" autocomplete="address-level2"><div class="luiso-wait-row"><button type="button" class="luiso-wait-next">Next</button><button type="button" class="luiso-wait-skip">Skip</button></div>'; box.querySelector('.luiso-wait-next').onclick = function(){ answers.city = box.querySelector('input').value.trim(); step3(); }; box.querySelector('.luiso-wait-skip').onclick = step3; } function step3(){ box.innerHTML = '<p>What interests you most?</p><div class="luiso-wait-chips"></div><input class="luiso-wait-input" type="text" placeholder="Name (optional)" autocomplete="name"><input class="luiso-wait-input" type="tel" placeholder="Phone (optional)" autocomplete="tel"><div class="luiso-wait-row"><button type="button" class="luiso-wait-next">Save</button><button type="button" class="luiso-wait-skip">Skip</button></div>'; var chips = box.querySelector('.luiso-wait-chips'); ['Stays','Yachts','Tables','Tickets','Experiences'].forEach(function(v){ var b = document.createElement('button'); b.type = 'button'; b.textContent = v; b.onclick = function(){ answers.interest = v.toLowerCase(); chips.querySelectorAll('button').forEach(function(x){ x.classList.remove('selected'); }); b.classList.add('selected'); }; chips.appendChild(b); }); box.querySelector('.luiso-wait-next').onclick = function(){ var ins = box.querySelectorAll('input'); answers.name = ins[0].value.trim(); answers.phone = ins[1].value.trim(); save(); done(); }; box.querySelector('.luiso-wait-skip').onclick = function(){ save(); done(); }; } step1(); } function buildMenu(){ if (document.querySelector('.luiso-menu-bar')) return; var nav = document.createElement('nav'); nav.className = 'luiso-menu-bar'; nav.setAttribute('aria-label', 'Luiso menu'); nav.innerHTML = '<button type="button" class="luiso-menu-item" data-menu="services"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17h16M5 17a7 7 0 0 1 14 0M12 10V8M10 8h4M3 20h18"/></svg><span>Services</span></button><button type="button" class="luiso-menu-item luiso-menu-ask active" data-menu="ask"><img class="luiso-menu-logo" src="' + LOGO + '" alt=""><span>Ask Luiso</span></button><button type="button" class="luiso-menu-item" data-menu="info"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg><span>Info</span></button>'; document.body.appendChild(nav); nav.querySelector('[data-menu="services"]').addEventListener('click', function(){ nav.querySelectorAll('.luiso-menu-item').forEach(function(i){ i.classList.remove('active'); }); this.classList.add('active'); var target = document.querySelector('#services,[id*="service" i],.services,.what-we-do'); if (!target) { document.querySelectorAll('h1,h2,h3').forEach(function(h){ if (!target && /what we do|services|experiences/i.test(h.textContent || '')) target = h; }); } if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); nav.querySelector('[data-menu="ask"]').addEventListener('click', function(){ var ask = document.querySelector('.chat-open'); if (ask) ask.click(); }); nav.querySelector('[data-menu="info"]').addEventListener('click', function(){ nav.querySelectorAll('.luiso-menu-item').forEach(function(i){ i.classList.remove('active'); }); this.classList.add('active'); var target = document.querySelector('#guide,#faq,[id*="guide" i],[id*="faq" i]'); if (!target) { document.querySelectorAll('h1,h2,h3').forEach(function(h){ if (!target && /frequently asked|guide|how luiso works|what is luiso/i.test(h.textContent || '')) target = h; }); } if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); } function syncOverlay(){ var chatOpen = panel && !panel.hidden; var authOpen = false; document.querySelectorAll('[role="dialog"]').forEach(function(d){ if (d === panel) return; var label = (d.getAttribute('aria-label') || '') + ' ' + (d.className || ''); if (/verify|log in|sign up|auth/i.test(label) && d.getClientRects().length && getComputedStyle(d).visibility !== 'hidden' && getComputedStyle(d).opacity !== '0') authOpen = true; }); document.querySelectorAll('button,a').forEach(function(b){ if (panel && panel.contains(b)) return; var t = (b.textContent || '').trim(); if (/log in|sign up|ask luiso|waitlist/i.test(t) && getComputedStyle(b).position === 'fixed') b.classList.add('luiso-floating-pill'); }); var overlay = !!(chatOpen || authOpen); if (document.body.classList.contains('luiso-overlay-open') !== overlay) document.body.classList.toggle('luiso-overlay-open', overlay); if (document.body.classList.contains('luiso-chat-open') !== !!chatOpen) document.body.classList.toggle('luiso-chat-open', !!chatOpen); document.body.style.overflow = overlay ? 'hidden' : ''; document.querySelectorAll('.chat-head p').forEach(function(p){ if (/logging in/i.test(p.textContent || '')) p.textContent = 'Miami home base, global network. Ask about Luiso, membership or the waitlist.'; }); var menuLabel = document.querySelector('.luiso-menu-nonexistent'); var menuIcon = document.querySelector('.luiso-menu-login-icon'); if (menuLabel) { var firstName = ''; try { var tok = localStorage.getItem('luiso.auth.idToken') || ''; if (tok.split('.').length === 3) { var pl = JSON.parse(atob(tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); firstName = (pl.name || pl.given_name || '').split(' ')[0]; } } catch (e) {} menuLabel.textContent = firstName || 'Log in'; if (menuIcon) menuIcon.innerHTML = firstName ? '<span class="luiso-menu-initial">' + firstName.charAt(0).toUpperCase() + '</span>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6"/></svg>'; } } buildMenu(); /* duplicate waitlist handler disabled; landingExtras is canonical */ initWaitCounter(); setInterval(syncOverlay, 400); syncOverlay(); // Auth sheet / other dynamic UI: keep logos transparent and X buttons circular.
  if (window.MutationObserver) {
    var queued = false;
    new MutationObserver(function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        swapLogos();
        tagCircles();
      });
    }).observe(document.body, { childList: true, subtree: true });
  }
}
