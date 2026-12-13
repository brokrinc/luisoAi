// Landing extras: guest info/demo chat, bottom menu bar, waitlist flow.
// Kept separate from logoChatFix.js so long-line edits cannot lose functions.
export function initLandingExtras() {
  if (window.__luisoExtras) return;
  window.__luisoExtras = true;
  var LOGO = '/media/luiso-logo-stroke-fixed-transparent.png?v=20261213-logo2';
  var API = 'https://mdwirmjgwa.execute-api.us-east-1.amazonaws.com';
  var panel = document.getElementById('chat-panel');
  var messages = document.getElementById('chat-messages');
  var form = document.getElementById('chat-form');
  var input = document.getElementById('chat-input');
  var guestHistory = [];
  var demoOffered = true; var referral = { code: new URLSearchParams(window.location.search).get('ref') || '', position: null, link: '', count: null };

  var style = document.createElement('style');
  style.textContent = [
    '.luiso-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}',
    '.luiso-actions button{padding:10px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);color:#fff;font-family:Jost,system-ui,sans-serif;font-size:15px;cursor:pointer}',
    '.luiso-menu-bar{position:fixed;left:50%;transform:translateX(-50%);width:min(560px,calc(100vw - 36px));bottom:calc(14px + env(safe-area-inset-bottom));z-index:9980;display:flex;align-items:center;justify-content:space-around;gap:6px;padding:8px 16px;height:68px;border-radius:30px;background:rgba(10,12,14,.72);-webkit-backdrop-filter:blur(18px) saturate(1.25);backdrop-filter:blur(18px) saturate(1.25);border:1px solid rgba(255,255,255,.16);box-shadow:0 18px 50px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.12);font-family:Jost,system-ui,sans-serif;box-sizing:border-box;transition:opacity .25s,transform .25s,visibility .25s}',
    '.luiso-menu-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:0;color:#cfd6de;font-family:Jost,system-ui,sans-serif;font-size:11px;letter-spacing:.05em;padding:2px 6px;cursor:pointer}',
    '.luiso-menu-item svg{width:24px;height:24px;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}',
    '.luiso-menu-item.active{color:#f5c542}',
    '.luiso-menu-ask{color:#fff}',
    '.luiso-menu-ask img.luiso-menu-logo{width:34px!important;height:34px!important;max-width:34px!important;object-fit:contain;background:transparent!important;margin:-8px auto 0!important;display:block}',
    'body.luiso-overlay-open .luiso-menu-bar{opacity:0;pointer-events:none;visibility:hidden;transform:translate(-50%,16px)}',
    '.chat-open,.luiso-login-btn{opacity:0!important;pointer-events:none!important;visibility:hidden!important}',
    'main img[src*="luiso-logo"]{width:44px!important;height:44px!important;max-width:44px!important;max-height:44px!important;object-fit:contain!important}', '#chat-panel img[src*="luiso-logo"], [role="dialog"] img[src*="luiso-logo"]{width:48px!important;height:48px!important;max-width:48px!important;max-height:48px!important;object-fit:contain!important}', '.luiso-ref-place{font-family:Cormorant Garamond,serif;font-size:28px;margin:10px 0}', '.luiso-ref-pill{display:flex;align-items:center;gap:8px;max-width:520px;margin:12px auto;padding:6px 6px 6px 16px;border:1px solid rgba(255,255,255,.3);border-radius:999px;background:rgba(255,255,255,.06)}', '.luiso-ref-pill input{flex:1;min-width:0;background:none;border:0;color:#fff;font-family:Jost,system-ui,sans-serif;font-size:14px;outline:none}', '.luiso-ref-copy{width:40px!important;height:40px!important;flex:0 0 40px;aspect-ratio:1/1;border-radius:50%!important;border:1px solid rgba(245,197,66,.7);background:transparent;color:#f5c542;display:grid;place-items:center;cursor:pointer;padding:0}', '.luiso-ref-share{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0}', '.luiso-ref-share button{padding:9px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;font-family:Jost,system-ui,sans-serif;font-size:14px;cursor:pointer}', '.luiso-wait-steps{max-width:520px;margin:16px auto;text-align:center;font-family:Jost,system-ui,sans-serif;color:#f2f4f6}',
    '.luiso-wait-steps{max-width:520px;margin:18px auto;text-align:center;color:#fff;font-family:Jost,system-ui,sans-serif}', '.luiso-ref-place{font-family:Cormorant Garamond,serif;font-size:28px;margin:10px 0}', '.luiso-ref-pill{display:flex;align-items:center;gap:8px;max-width:520px;margin:12px auto;padding:6px 6px 6px 16px;border:1px solid rgba(255,255,255,.3);border-radius:999px;background:rgba(255,255,255,.06)}', '.luiso-ref-pill input{flex:1;min-width:0;background:none;border:0;color:#fff;font-family:Jost,system-ui,sans-serif;font-size:14px;outline:none}', '.luiso-ref-copy{width:40px!important;height:40px!important;flex:0 0 40px;aspect-ratio:1/1;border-radius:50%!important;border:1px solid rgba(245,197,66,.7);background:transparent;color:#f5c542;display:grid;place-items:center;cursor:pointer;padding:0}', '.luiso-ref-share{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0}', '.luiso-ref-share button{padding:9px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;font-family:Jost,system-ui,sans-serif;font-size:14px;cursor:pointer}', '.luiso-wait-done{font-size:21px;margin:8px 0}',
    '.luiso-wait-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0}',
    '.luiso-wait-chips button,.luiso-wait-row button{padding:10px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.06);color:#fff;font-family:Jost,system-ui,sans-serif;font-size:15px;cursor:pointer}',
    '.luiso-wait-chips button.selected{border-color:#f5c542;color:#f5c542}',
    '.luiso-wait-input{display:block;width:100%;box-sizing:border-box;margin:10px 0;padding:13px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.07);color:#fff;font-family:Jost,system-ui,sans-serif;font-size:16px}',
    '.luiso-wait-row{display:flex;gap:8px;justify-content:center;margin-top:12px}',
    '.luiso-wait-counter{display:none;align-items:center;justify-content:center;gap:10px;margin:12px auto;font-family:Jost,system-ui,sans-serif;color:#d7dee8;font-size:14px}',
    '.luiso-wait-avatars{display:flex}',
    '.luiso-wait-avatars span{width:28px;height:28px;border-radius:50%;border:2px solid #050607;display:grid;place-items:center;font-size:12px;color:#fff;margin-left:-8px;background:linear-gradient(135deg,#19c37d,#0aa2ff)}',
    '.luiso-wait-avatars span:first-child{margin-left:0;background:linear-gradient(135deg,#f5c542,#8a5a2b)}',
    '.luiso-wait-avatars span:last-child{background:linear-gradient(135deg,#ff3b30,#8a5a2b)}'
  ].join(' ');
  document.head.appendChild(style);

  function scrollChat() {
    if (!messages) return;
    try { messages.scrollTo({ top: messages.scrollHeight, behavior: 'smooth' }); }
    catch (e) { messages.scrollTop = messages.scrollHeight; }
  }
  function appendMsg(cls, text) {
    var d = document.createElement('div');
    d.className = 'chat-msg ' + cls;
    d.textContent = text;
    messages.appendChild(d);
    scrollChat();
    return d;
  }
  function guestActions(msg) {
    var row = document.createElement('div');
    row.className = 'luiso-actions';
    [['Join waitlist', 'waitlist'], ['Read the guide', 'guide']].forEach(function (pair) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = pair[0];
      b.addEventListener('click', function () {
        var close = document.querySelector('.chat-close');
        if (close) close.click();
        setTimeout(function () {
          var target = null;
          document.querySelectorAll('button,a').forEach(function (el) {
            if (target) return;
            var t = (el.textContent || '').trim();
            if (pair[1] === 'guide' && /read the guide/i.test(t)) target = el;
            if (pair[1] === 'waitlist' && /join.*waitlist/i.test(t)) target = el;
          });
          if (target) target.click();
        }, 350);
      });
      row.appendChild(b);
    });
    msg.appendChild(row);
  }
  function demoActions(msg) {
    guestActions(msg);
    var row = msg.querySelector('.luiso-actions');
    if (!row) return;
    var demo = document.createElement('button');
    demo.type = 'button';
    demo.textContent = 'Show me a demo';
    demo.addEventListener('click', runDemo);
    row.insertBefore(demo, row.firstChild);
  }
  window.__luisoDemoActions = demoActions;
  function runDemo() {
    demoOffered = false;
    appendMsg('from-luiso', 'Demo - example only, no real booking or prices. A member might say:');
    setTimeout(function () {
      appendMsg('from-user', 'Demo request: Saturday in Miami - yacht in the morning, dinner for two at night, car in between.');
    }, 650);
    setTimeout(function () {
      appendMsg('from-luiso', [
        'Demo options Luiso could bring back:',
        'Morning: private yacht with captain and crew',
        'Evening: a table at a member-favourite restaurant',
        'In between: a car on standby',
        'Members tap to book inside Luiso, one conversation, no calls or forms.'
      ].join(String.fromCharCode(10)));
    }, 1400);
    setTimeout(function () {
      var m = appendMsg('from-luiso', 'That is what you can do with Luiso: stays, yachts, cars, tables, experiences and services, handled in one conversation for members. Want the real Luiso?');
      guestActions(m);
    }, 2200);
  }

  document.addEventListener('submit', function (e) {
    if (!form || e.target !== form || !input || !messages) return;
    var signedIn = false;
    try { signedIn = !!localStorage.getItem('luiso.auth.idToken'); } catch (err) {}
    var text = input.value.trim();
    if (signedIn || !text || /bug/i.test(text)) return;
    if (panel && (panel.classList.contains('review-open') || panel.classList.contains('profile-open'))) return;
    var pickerVisible = [].some.call(
      messages.querySelectorAll('.otp-card,.review-form,.chat-picker,.location-search'),
      function (el) { return el.getClientRects().length; }
    );
    if (pickerVisible) return;
    if (input.placeholder && !/ask/i.test(input.placeholder)) return;
    e.preventDefault();
    e.stopPropagation();
    input.value = '';
    appendMsg('from-user', text);
    guestHistory.push({ role: 'user', content: text });
    if (/demo/i.test(text) || (/^(yes|yeah|sure|ok|okay)\b/i.test(text) && demoOffered)) {
      runDemo();
      return;
    }
    var service = /trip|travel|book|reserv|quote|price|cost|availab|yacht|hotel|stay|villa|restaurant|dinner|lunch|table|ticket|flight|itinerary|plan|weekend|visit|miami|guests?|dates?|party|event|car|driver|chef|spa/i.test(text);
    var info = /what is luiso|what does luiso|what do you do|services|membership|waitlist|contact|about luiso|where.*operate|global|worldwide/i.test(text);
    if (service && !info) {
      var r = appendMsg('from-luiso', 'That is concierge work for members inside Luiso. Here on the landing page I can explain what Luiso is, membership and the waitlist. Join the waitlist and Luiso can plan and book for you inside.');
      guestActions(r);
      guestHistory.push({ role: 'assistant', content: r.textContent });
      return;
    }
    var typing = appendMsg('from-luiso typing', '\u00b7 \u00b7 \u00b7');
    fetch(API + '/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        history: guestHistory.slice(-12),
        scope: 'landing-info',
        context: 'Landing page guest, information only: what Luiso is and does, services overview, membership and waitlist, contact. Miami is home base and hometown where the network is strongest; Luiso operates globally through its network, do not present it as Miami-only and do not invent availability. Do not plan trips, book, quote, check availability or collect trip details. Redirect service requests to join the waitlist.'
      })
    }).then(function (res) {
      if (!res.ok) throw new Error('chat');
      return res.json();
    }).then(function (data) {
      typing.remove();
      var reply = (data && (data.reply || data.message || data.text || data.response || data.answer)) ||
        (typeof data === 'string' ? data : '') ||
        'Luiso is a private concierge for members, with Miami as home base and a global network: stays, yachts, cars, tables, experiences and services in one conversation. Join the waitlist to get started.';
      appendMsg('from-luiso', reply);
      var offer = appendMsg('from-luiso', 'Would you like a demo of what members can do with Luiso?');
      demoActions(offer);
      demoOffered = true;
      guestHistory.push({ role: 'assistant', content: reply });
    }).catch(function () {
      typing.remove();
      var m = appendMsg('from-luiso', 'I could not reach Luiso just now. Please try again.');
      guestActions(m);
    });
  }, true);

  function buildMenu() {
    if (document.querySelector('.luiso-menu-bar')) return;
    var nav = document.createElement('nav');
    nav.className = 'luiso-menu-bar';
    nav.setAttribute('aria-label', 'Luiso menu');
    nav.innerHTML =
      '<button type="button" class="luiso-menu-item" data-menu="services">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17h16M5 17a7 7 0 0 1 14 0M12 10V8M10 8h4M3 20h18"/></svg><span>Services</span></button>' +
      '<button type="button" class="luiso-menu-item luiso-menu-ask active" data-menu="ask">' +
      '<img class="luiso-menu-logo" src="' + LOGO + '" alt=""><span>Ask Luiso</span></button>' +
      '<button type="button" class="luiso-menu-item" data-menu="info">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg><span>Info</span></button>';
    document.body.appendChild(nav);
    function setActive(btn) {
      nav.querySelectorAll('.luiso-menu-item').forEach(function (i) { i.classList.remove('active'); });
      btn.classList.add('active');
    }
    nav.querySelector('[data-menu="services"]').addEventListener('click', function () {
      setActive(this);
      var target = document.querySelector('#services,[id*="service" i],.services,.what-we-do');
      if (!target) {
        document.querySelectorAll('h1,h2,h3').forEach(function (h) {
          if (!target && /what we do|services|experiences/i.test(h.textContent || '')) target = h;
        });
      }
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    nav.querySelector('[data-menu="ask"]').addEventListener('click', function () {
      var ask = document.querySelector('.chat-open');
      if (ask) ask.click();
    });
    nav.querySelector('[data-menu="info"]').addEventListener('click', function () {
      setActive(this);
      var target = document.querySelector('#guide,#faq,[id*="guide" i],[id*="faq" i]');
      if (!target) {
        document.querySelectorAll('h1,h2,h3').forEach(function (h) {
          if (!target && /frequently asked|guide|how luiso works|what is luiso/i.test(h.textContent || '')) target = h;
        });
      }
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function syncOverlay() {
    var chatOpen = panel && !panel.hidden;
    var authOpen = false;
    document.querySelectorAll('[role="dialog"]').forEach(function (d) {
      if (d === panel) return;
      var label = (d.getAttribute('aria-label') || '') + ' ' + (d.className || '');
      if (/verify|log in|sign up|auth/i.test(label) && d.getClientRects().length &&
          getComputedStyle(d).visibility !== 'hidden' && getComputedStyle(d).opacity !== '0') {
        authOpen = true;
      }
    });
    document.querySelectorAll('.chat-head p').forEach(function (p) {
      if (/logging in/i.test(p.textContent || '')) {
        p.textContent = 'Miami home base, global network. Ask about Luiso, membership or the waitlist.';
      }
    });
    var overlay = !!(chatOpen || authOpen);
    if (document.body.classList.contains('luiso-overlay-open') !== overlay) {
      document.body.classList.toggle('luiso-overlay-open', overlay);
    }
    document.body.style.overflow = overlay ? 'hidden' : '';
  }

  function initWaitCounter() {
    var wform = document.getElementById('waitlist-form');
    if (!wform || document.querySelector('.luiso-wait-counter')) return;
    var counter = document.createElement('div');
    counter.className = 'luiso-wait-counter';
    counter.innerHTML = '<span class="luiso-wait-avatars"><span>L</span><span>M</span><span>+</span></span>' +
      '<span class="luiso-wait-count-text"></span>';
    wform.parentNode.insertBefore(counter, wform.nextSibling);
    function refresh() {
      fetch(API + '/waitlist/count').then(function (r) {
        if (!r.ok) throw new Error('count');
        return r.json();
      }).then(function (data) {
        var count = data && (data.count != null ? data.count : (data.total != null ? data.total : data.waitlistCount));
        if (typeof count !== 'number' || !isFinite(count)) return;
        var formatted = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(count);
        counter.querySelector('.luiso-wait-count-text').textContent = formatted + ' people on the waitlist';
        counter.style.display = 'flex';
      }).catch(function () {});
    }
    window.__luisoWaitCountRefresh = refresh;
    refresh();
  }

  function referralHtml() { var h = ''; if (referral.position) h += '<div class="luiso-ref-place">Your place in line: ' + referral.position + '</div>'; if (referral.link) { h += '<p>Skip ahead in line by referring friends using your link below. Each friend who joins with your link moves you up 1 place.</p>'; h += '<div class="luiso-ref-pill"><input readonly value="' + referral.link + '" aria-label="Your referral link"><button type="button" class="luiso-ref-copy" aria-label="Copy referral link">⧉</button></div>'; h += '<div class="luiso-ref-share"><button type="button" data-share="native">Share</button><button type="button" data-share="email">Email</button><button type="button" data-share="x">X</button><button type="button" data-share="facebook">Facebook</button><button type="button" data-share="whatsapp">WhatsApp</button></div>'; if (referral.count) h += '<p>' + referral.count + ' friends referred so far.</p>'; } return h; } function bindReferral(box) { var copy = box.querySelector('.luiso-ref-copy'); if (copy) copy.onclick = function () { var done = function () { copy.textContent = '✓'; }; if (navigator.clipboard) navigator.clipboard.writeText(referral.link).then(done).catch(done); else { var i = box.querySelector('.luiso-ref-pill input'); if (i) { i.select(); document.execCommand('copy'); } done(); } }; box.querySelectorAll('[data-share]').forEach(function (b) { b.onclick = function () { var text = 'Join me on the Luiso waitlist'; var url = encodeURIComponent(referral.link); var t = encodeURIComponent(text); var kind = b.getAttribute('data-share'); if (kind === 'native' && navigator.share) { navigator.share({ title: 'Luiso', text: text, url: referral.link }).catch(function () {}); return; } var href = kind === 'email' ? 'mailto:?subject=' + encodeURIComponent('Luiso waitlist') + '&body=' + t + '%20' + url : kind === 'x' ? 'https://twitter.com/intent/tweet?text=' + t + '&url=' + url : kind === 'facebook' ? 'https://www.facebook.com/sharer/sharer.php?u=' + url : kind === 'whatsapp' ? 'https://wa.me/?text=' + t + '%20' + url : ''; if (href) window.open(href, '_blank', 'noopener'); }; }); } function showWaitSteps(wform, email) {
    if (window.__luisoWaitCountRefresh) window.__luisoWaitCountRefresh();
    var answers = { email: email, interest: 'waitlist', source: 'landing-waitlist-steps', referredBy: referral.code || undefined, referralCode: referral.code || undefined };
    var box = document.createElement('div');
    box.className = 'luiso-wait-steps';
    wform.style.display = 'none';
    wform.parentNode.insertBefore(box, wform.nextSibling);
    function save() {
      fetch(API + '/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(answers)
      }).catch(function () {});
    }
    function done() {
      box.innerHTML = '<p class="luiso-wait-done">You are on the list.</p>' + referralHtml() + referralHtml(); bindReferral(box);
    }
    function step1() {
      box.innerHTML = '<p class="luiso-wait-done">You are on the list.</p>' + referralHtml() +
        '<p>Quick optional questions. Are you mainly:</p>' +
        '<div class="luiso-wait-chips"></div>' +
        '<div class="luiso-wait-row"><button type="button" class="luiso-wait-skip">Skip</button></div>';
      var chips = box.querySelector('.luiso-wait-chips');
      ['Traveling', 'Hosting', 'Helping'].forEach(function (v) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = v;
        b.onclick = function () { answers.role = v.toLowerCase(); step2(); };
        chips.appendChild(b);
      });
      bindReferral(box); box.querySelector('.luiso-wait-skip').onclick = done;
    }
    function step2() {
      box.innerHTML = '<p>Which city are you based in?</p>' +
        '<input class="luiso-wait-input" type="text" placeholder="City" autocomplete="address-level2">' +
        '<div class="luiso-wait-row"><button type="button" class="luiso-wait-next">Next</button>' +
        '<button type="button" class="luiso-wait-skip">Skip</button></div>';
      box.querySelector('.luiso-wait-next').onclick = function () {
        answers.city = box.querySelector('input').value.trim();
        step3();
      };
      box.querySelector('.luiso-wait-skip').onclick = step3;
    }
    function step3() {
      box.innerHTML = '<p>What interests you most?</p>' +
        '<div class="luiso-wait-chips"></div>' +
        '<input class="luiso-wait-input" type="text" placeholder="Name (optional)" autocomplete="name">' +
        '<input class="luiso-wait-input" type="tel" placeholder="Phone (optional)" autocomplete="tel">' +
        '<div class="luiso-wait-row"><button type="button" class="luiso-wait-next">Save</button>' +
        '<button type="button" class="luiso-wait-skip">Skip</button></div>';
      var chips = box.querySelector('.luiso-wait-chips');
      ['Stays', 'Yachts', 'Tables', 'Tickets', 'Experiences'].forEach(function (v) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = v;
        b.onclick = function () {
          answers.interest = v.toLowerCase();
          chips.querySelectorAll('button').forEach(function (x) { x.classList.remove('selected'); });
          b.classList.add('selected');
        };
        chips.appendChild(b);
      });
      box.querySelector('.luiso-wait-next').onclick = function () {
        var ins = box.querySelectorAll('input');
        answers.name = ins[0].value.trim();
        answers.phone = ins[1].value.trim();
        save();
        done();
      };
      box.querySelector('.luiso-wait-skip').onclick = function () { save(); done(); };
    }
    step1();
  }

  function initWaitlist() {
    var wform = document.getElementById('waitlist-form');
    if (!wform || wform.dataset.luisoWait) return;
    wform.dataset.luisoWait = '1';
    wform.addEventListener('submit', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var emailInput = document.getElementById('waitlist-email');
      var note = document.getElementById('waitlist-note');
      var email = (emailInput.value || '').trim();
      if (!email) return;
      if (note) note.textContent = 'Joining...';
      fetch(API + '/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, interest: 'waitlist', referredBy: referral.code || undefined, referralCode: referral.code || undefined })
      }).then(function (r) {
        if (!r.ok) throw new Error('waitlist');
        return r.json().catch(function () { return {}; });
      }).then(function () {
        var data = arguments[0] || {}; referral.position = data.position || data.place || data.queuePosition || null; referral.count = data.referralCount || data.referrals || null; referral.link = data.referralLink || data.referralUrl || (data.referralCode ? window.location.origin + '/?ref=' + encodeURIComponent(data.referralCode) : ''); showWaitSteps(wform, email);
      }).catch(function () {
        if (note) note.textContent = 'Could not join just now. Please try again.';
      });
    }, true);
  }

  buildMenu();
  initWaitlist();
  initWaitCounter();
  setInterval(syncOverlay, 400);
  syncOverlay();
  if (messages) {
    var first = messages.querySelector('.from-luiso');
    var signedIn = false;
    try { signedIn = !!localStorage.getItem('luiso.auth.idToken'); } catch (e) {}
    if (first && !signedIn && !first.querySelector('.luiso-actions') &&
        !messages.querySelector('.from-user')) {
      demoActions(first);
    }
  }
}
