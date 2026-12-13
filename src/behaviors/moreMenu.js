// Attach to every email form; fix drawer logo size inline
setInterval(()=>{const img=document.querySelector('.luiso-drawer .brand img');if(img){img.style.setProperty('width','52px','important');img.style.setProperty('height','52px','important');img.style.setProperty('max-width','52px','important');}},400);
setInterval(()=>{
 document.querySelectorAll('form').forEach(form=>{
  if(true)return; // duplicate waitlist handler disabled; landingExtras is canonical form.dataset.wlCapture2='1';
  form.addEventListener('submit',async e=>{
   const email=form.querySelector('input[type="email"]').value.trim(); if(!email.includes('@'))return;
   e.preventDefault(); e.stopImmediatePropagation();
   const ref=new URLSearchParams(location.search).get('ref')||'';
   try{
    const r=await fetch('https://mdwirmjgwa.execute-api.us-east-1.amazonaws.com/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,ref,referredBy:ref,referralCode:ref,source:'landing'})});
    const d=await r.json(); if(!r.ok)throw new Error(d.error||'Could not join');
    const box=document.createElement('div');box.style.cssText='text-align:center;padding:18px;font-family:Jost,sans-serif;color:#eee';
    box.innerHTML='<h3 style="font-family:Cormorant Garamond,serif;font-size:34px;margin:0">You are on the list</h3>'+(d.position?'<p style="font-size:20px">You are <b>#'+d.position+'</b> in line</p>':'')+(d.referralLink?'<p>Each friend who joins with your link moves you up 1 place.</p><p style="word-break:break-all">'+d.referralLink+'</p><button type="button" id="wl-copy2" style="border-radius:999px;padding:11px 22px;border:1px solid #888;background:none;color:#eee">Copy referral link</button> <button type="button" id="wl-share2" style="border-radius:999px;padding:11px 22px;border:1px solid #888;background:none;color:#eee">Share</button>':'');
    form.replaceWith(box);
    const c=box.querySelector('#wl-copy2');if(c)c.onclick=()=>navigator.clipboard&&navigator.clipboard.writeText(d.referralLink);
    const s=box.querySelector('#wl-share2');if(s)s.onclick=()=>navigator.share?navigator.share({title:'Luiso',url:d.referralLink}):(navigator.clipboard&&navigator.clipboard.writeText(d.referralLink));
   }catch(err){alert(err.message)}
  },true);
 });
},300);
// Persistent More transform (bottom bar may be rebuilt after init)
setInterval(()=>{
 const b=document.querySelector('.luiso-menu-bar [data-menu="info"]');
 if(b && document.querySelector('.luiso-drawer')){
  b.dataset.menu='more'; b.setAttribute('aria-label','More');
  b.innerHTML='<span class="luiso-more-icon" style="display:grid;place-items:center;width:30px;height:30px;border-radius:50%;border:1.5px solid currentColor"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 10h10M7 14h10"/></svg></span><span>More</span>';
  if(!b.dataset.moreBound){b.dataset.moreBound='1';b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();document.body.classList.toggle('luiso-drawer-open');},true);}
 }
},400);
// Waitlist capture handler + visual fixes
const __wlStyle=document.createElement('style');__wlStyle.textContent='.luiso-drawer .brand img{width:38px!important;height:38px!important;max-width:38px!important}body.luiso-drawer-open .luiso-menu-bar{opacity:0;pointer-events:none}.luiso-menu-bar{max-height:76px}.luiso-more-icon{width:30px!important;height:30px!important}';document.head.appendChild(__wlStyle);
const __wlAttach=setInterval(()=>{return; // duplicate waitlist handler disabled; landingExtras is canonical
 const form=[...document.querySelectorAll('form')].find(f=>f.querySelector('input[type="email"]'));
 if(!form||form.dataset.wlCapture) return; form.dataset.wlCapture='1'; clearInterval(__wlAttach);
 form.addEventListener('submit',async e=>{
  e.preventDefault(); e.stopImmediatePropagation();
  const email=form.querySelector('input[type="email"]').value.trim();
  const ref=new URLSearchParams(location.search).get('ref')||'';
  const btn=form.querySelector('button'); if(btn){btn.disabled=true;btn.textContent='Joining…';}
  try{
   const r=await fetch('https://mdwirmjgwa.execute-api.us-east-1.amazonaws.com/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,ref,referredBy:ref,referralCode:ref,source:'landing'})});
   const d=await r.json(); if(!r.ok) throw new Error(d.error||'Could not join');
   const box=document.createElement('div'); box.style.cssText='text-align:center;padding:18px;font-family:Jost,sans-serif;color:#eee';
   box.innerHTML='<h3 style="font-family:Cormorant Garamond,serif;font-size:34px;margin:0">You are on the list</h3>'+(d.position?'<p style="font-size:20px">You are <b>#'+d.position+'</b> in line</p>':'')+(d.referralLink?'<p>Each friend who joins with your link moves you up 1 place.</p><p style="word-break:break-all">'+d.referralLink+'</p><button type="button" id="wl-copy" style="border-radius:999px;padding:11px 22px;border:1px solid #888;background:none;color:#eee">Copy referral link</button> <button type="button" id="wl-share" style="border-radius:999px;padding:11px 22px;border:1px solid #888;background:none;color:#eee">Share</button>':'');
   form.replaceWith(box);
   const c=box.querySelector('#wl-copy'); if(c)c.onclick=()=>navigator.clipboard&&navigator.clipboard.writeText(d.referralLink);
   const s=box.querySelector('#wl-share'); if(s)s.onclick=()=>navigator.share?navigator.share({title:'Luiso',url:d.referralLink}):(navigator.clipboard&&navigator.clipboard.writeText(d.referralLink));
   fetch('https://mdwirmjgwa.execute-api.us-east-1.amazonaws.com/waitlist/count').then(x=>x.json()).then(x=>{const el=document.querySelector('.luiso-wait-counter');if(el&&typeof x.count==='number')el.innerHTML=el.innerHTML.replace(/[0-9][0-9,.]*[KMB]?/,x.count.toLocaleString('en-US'))}).catch(()=>{});
  }catch(err){ if(btn){btn.disabled=false;btn.textContent='Join the Waitlist';} alert(err.message); }
 },true);
},250);
setTimeout(()=>clearInterval(__wlAttach),12000);
// Repair duplicate waitlist handler: older logo fix claims form before referral flow.
const __wlRepair = setInterval(() => {
  const form = document.querySelector('form[data-luiso-wait], form');
  const counter = document.querySelector('.luiso-wait-counter');
  if (form && counter && typeof window.initLandingExtras === 'function' && !window.__wlRepaired) {
    window.__wlRepaired = 1; clearInterval(__wlRepair);
    const clone = form.cloneNode(true); delete clone.dataset.luisoWait;
    form.replaceWith(clone); counter.remove();
    try { window.initLandingExtras(); } catch (e) {}
  }
}, 250);
setTimeout(() => clearInterval(__wlRepair), 12000);
// Luiso More side-slide menu, footer, language and privacy choices.
// Social links: Luis-provided only. Add future links here; empty = hidden.
export const SOCIAL_LINKS = {
  instagram: 'https://instagram.com/luiso.ai',
  tiktok: 'https://www.tiktok.com/@luiso.ai',
  x: 'https://twitter.com/luisoai',
  youtube: 'https://youtube.com/@luiso-ai',
  snapchat: 'https://snapchat.com/t/q4fQNA5y',
  facebook: 'https://www.facebook.com/ai.luiso',
  threads: 'https://www.threads.com/@luiso.ai',
  linkedin: 'https://www.linkedin.com/company/luisoai/'
};
const LANGS = [['en-US','English (US)'],['es','Español'],['pt','Português'],['fr','Français'],['it','Italiano'],['de','Deutsch']];
const ICONS = {
  instagram:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor"/>',
  tiktok:'<path d="M14 4v10.5a3.8 3.8 0 1 1-3.2-3.7"/><path d="M14 4c.4 2.6 2 4.4 5 4.8"/>',
  x:'<path d="M5 4l14 16M19 4L5 20"/>',
  youtube:'<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10.5 9.5l5 2.5-5 2.5z"/>',
  snapchat:'<path d="M12 4c3 0 5 2.2 5 5.2 0 1.8.7 2.8 1.8 3.6-.8 1-2 1.3-3 1.6.2 1 .9 1.8 2 2.2-1.8 1-3.6.4-5.8.4s-4 .6-5.8-.4c1.1-.4 1.8-1.2 2-2.2-1-.3-2.2-.6-3-1.6C6.3 12 7 11 7 9.2 7 6.2 9 4 12 4z"/>',
  facebook:'<path d="M15 4h-2.5A3.5 3.5 0 0 0 9 7.5V10H6.5v3H9v7h3v-7h2.6l.4-3H12V7.8c0-.5.4-.8.9-.8H15z"/>',
  threads:'<circle cx="12" cy="12" r="4"/><path d="M16 8.5c2.8.8 4.5 3.3 4 6.2-.6 3.4-4.2 5.5-8 5.3-4.5-.2-8-3.6-8-8s3.6-8 8-8c3 0 5.6 1.6 7 4"/>',
  linkedin:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 11v5M8 8v.1M12 16v-3a2.5 2.5 0 0 1 5 0v3"/>'
};
const svg = (p,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const socialEntries = ()=>Object.entries(SOCIAL_LINKS).filter(([,u])=>u);
function scrollToEl(el){ if(!el) return; el.scrollIntoView({behavior:'smooth',block:'start'}); }
function byHeading(txt){ return [...document.querySelectorAll('h1,h2,h3')].find(h=>h.textContent.trim().toLowerCase().includes(txt)); }

export function initMoreMenu(){
  if(document.body.dataset.luisoMore) return; document.body.dataset.luisoMore='1';
  const host=document.querySelector('[data-luiso-landing]')||document.body;
  const style=document.createElement('style'); style.textContent=`
  [data-luiso-landing]{transition:transform .45s cubic-bezier(.32,.72,.24,1),border-radius .45s;background:#050505;position:relative;z-index:2;padding-bottom:130px}
  body.luiso-drawer-open{overflow:hidden;background:#0a0a0a}
  body.luiso-drawer-open [data-luiso-landing]{transform:translateX(min(84vw,360px));border-radius:28px 0 0 28px;box-shadow:-30px 0 60px rgba(0,0,0,.7);overflow:hidden}
  .luiso-drawer{position:fixed;inset:0 auto 0 0;width:min(84vw,360px);z-index:1;background:linear-gradient(180deg,#0d0d0f,#050505);color:#e8e8e8;font-family:Jost,system-ui,sans-serif;padding:calc(env(safe-area-inset-top) + 22px) 22px 30px;overflow-y:auto;-webkit-overflow-scrolling:touch}
  .luiso-drawer .brand{display:flex;align-items:center;gap:12px;margin-bottom:26px}
  .luiso-drawer .brand img{width:38px;height:38px;object-fit:contain}
  .luiso-drawer .brand b{font-family:'Cormorant Garamond',serif;font-size:30px;font-weight:500;letter-spacing:.04em}
  .luiso-drawer .brand small{display:block;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#9a9a9a}
  .luiso-drawer h4{font-size:11px;letter-spacing:.28em;color:#8f8f8f;margin:24px 0 8px;font-weight:400}
  .luiso-row{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:none;border:0;color:#eee;font:300 17px Jost,system-ui,sans-serif;padding:11px 12px;border-radius:999px;cursor:pointer;text-decoration:none;box-sizing:border-box}
  .luiso-row:hover,.luiso-row:active{background:rgba(255,255,255,.09)}
  .luiso-row svg{color:#c9c9c9;flex:0 0 auto}
  .luiso-peek{position:fixed;inset:0 0 0 auto;width:16vw;min-width:52px;z-index:5;display:none;background:rgba(0,0,0,.18);border:0}
  body.luiso-drawer-open .luiso-peek{display:block}
  .luiso-close{position:absolute;top:calc(env(safe-area-inset-top) + 18px);right:18px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.06);color:#eee;font-size:20px;cursor:pointer;display:grid;place-items:center}
  .luiso-footer2{border-top:1px solid rgba(255,255,255,.14);padding:28px 24px 10px;font-family:Jost,system-ui,sans-serif;color:#ddd;text-align:left}
  .luiso-lang{display:inline-flex;align-items:center;gap:9px;background:none;border:0;color:#eee;font:300 16px Jost,system-ui,sans-serif;cursor:pointer;padding:8px 0}
  .luiso-socials{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}
  .luiso-socials a{width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.3);display:grid;place-items:center;color:#e8e8e8;text-decoration:none}
  .luiso-legal{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:14px;color:#bbb}
  .luiso-legal button{background:none;border:0;color:#ddd;font:300 14px Jost,system-ui,sans-serif;cursor:pointer;padding:6px 2px;text-decoration:underline;text-underline-offset:3px}
  .luiso-sheet-wrap{position:fixed;inset:0;z-index:60;display:none}
  .luiso-sheet-wrap.open{display:block}
  .luiso-sheet-bg{position:absolute;inset:0;background:rgba(0,0,0,.55);border:0;width:100%}
  .luiso-sheet{position:absolute;left:0;right:0;bottom:0;max-height:62vh;overflow-y:auto;background:#101012;color:#eee;border-radius:28px 28px 0 0;padding:14px 24px calc(env(safe-area-inset-bottom) + 28px);font-family:Jost,system-ui,sans-serif;box-shadow:0 -20px 50px rgba(0,0,0,.6)}
  .luiso-grab{width:44px;height:5px;border-radius:99px;background:#555;margin:4px auto 18px}
  .luiso-sheet h3{font-family:'Cormorant Garamond',serif;font-size:32px;font-weight:500;margin:0 0 14px}
  .luiso-sheet p{font-weight:300;line-height:1.55;color:#ccc}
  .luiso-opt{display:flex;justify-content:space-between;width:100%;background:none;border:0;border-bottom:1px solid rgba(255,255,255,.1);color:#eee;font:300 17px Jost,system-ui,sans-serif;padding:15px 2px;cursor:pointer;text-align:left}
  .luiso-toggle{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:14px 0;border-bottom:1px solid rgba(255,255,255,.1);font-weight:300}
  .luiso-toggle input{width:22px;height:22px;accent-color:#c9c9c9}
  .luiso-info-sec{padding:56px 24px;font-family:Jost,system-ui,sans-serif;color:#ddd}
  .luiso-info-sec h2{font-family:'Cormorant Garamond',serif;font-size:40px;font-weight:500;color:#f2f2f2}
  .luiso-info-sec p,.luiso-info-sec li{font-weight:300;line-height:1.6;color:#c8c8c8}
  body,[data-luiso-landing]{padding-bottom:calc(108px + env(safe-area-inset-bottom))!important}.luiso-menu-bar{height:68px!important;min-height:68px!important;max-height:68px!important;box-sizing:border-box!important;padding:6px 20px!important;bottom:calc(12px + env(safe-area-inset-bottom))!important;align-items:center!important}.luiso-menu-item{padding:2px 4px!important;gap:2px!important;min-height:0!important;align-items:center!important}.luiso-menu-item svg{width:24px!important;height:24px!important}.luiso-menu-bar img{width:32px!important;height:32px!important;max-width:32px!important;max-height:32px!important;margin:0 auto!important;object-fit:contain!important}.luiso-drawer{width:min(84vw,360px)!important}.luiso-drawer .brand{align-items:center!important}.luiso-drawer .brand img,.luiso-drawer .brand>img{width:52px!important;height:52px!important;max-width:52px!important;max-height:52px!important;object-fit:contain!important;flex:0 0 52px!important}.luiso-row{align-items:center!important}.luiso-guide-btn,#guide-open{scroll-margin-bottom:calc(108px + env(safe-area-inset-bottom))!important}.luiso-socials{flex-wrap:wrap!important;gap:10px!important;max-width:100%!important}.luiso-socials a{width:42px!important;height:42px!important;flex:0 0 42px!important;border-radius:50%!important}@media (max-width:480px){.luiso-socials{gap:6px!important}.luiso-socials a{width:36px!important;height:36px!important;flex-basis:36px!important}}`; document.head.appendChild(style);

  // FAQ + Privacy + Choices sections (real, reachable)
  const terms=document.querySelector('#terms');
  if(terms && !document.querySelector('#faq')){
    const sec=document.createElement('section'); sec.innerHTML=`
    <div class="luiso-info-sec" id="faq"><h2>FAQs</h2>
    <p><strong>What is Luiso?</strong><br>Luiso is a private concierge, based in Miami and working worldwide — stays, yachts, tables, tickets and the details around them, handled through one conversation.</p>
    <p><strong>How does the waitlist work?</strong><br>Join with your email to hold your place in line. Each friend who joins with your referral link moves you up 1 place.</p>
    <p><strong>Where does Luiso work?</strong><br>Miami is home base; the network is global.</p>
    <p><strong>How do I reach a person?</strong><br>Email <a href="mailto:hello@luiso.ai" style="color:#eee">hello@luiso.ai</a>.</p></div>
    <div class="luiso-info-sec" id="privacy"><h2>Privacy</h2>
    <p>Luiso Inc collects the minimum needed to run the waitlist and concierge: contact details you give us, your waitlist preferences and referral activity, and messages you send us.</p>
    <p>Your data belongs to you and to Luiso as its custodian. We do not sell your data, share it for advertising, or use it to train models. We use service providers (such as email and cloud hosting) only to operate Luiso.</p>
    <p>The site uses local storage for preferences such as language and privacy choices. Waitlist email includes an unsubscribe link.</p>
    <p>To access, export or delete your data, email <a href="mailto:hello@luiso.ai" style="color:#eee">hello@luiso.ai</a>.</p></div>
    <div class="luiso-info-sec" id="privacy-choices"><h2>Your Privacy Choices</h2>
    <p>Luiso Inc respects your privacy choices. Use the controls in the footer link “Your Privacy Choices” to set cookie, analytics and marketing-email preferences on this device. Account-level choices apply in the app, and every marketing email carries an unsubscribe link.</p></div>`;
    terms.parentNode.insertBefore(sec,terms);
  }

  // Drawer
  const drawer=document.createElement('aside'); drawer.className='luiso-drawer'; drawer.setAttribute('aria-label','More');
  const logo=document.querySelector('img[src*="logo" i]');
  const row=(icon,label,act)=>`<button class="luiso-row" data-act="${act}">${svg(icon)}<span>${label}</span></button>`;
  const dot='<circle cx="12" cy="12" r="8"/>';
  drawer.innerHTML=`<button class="luiso-close" data-act="close" aria-label="Close">×</button>
  <div class="brand">${logo?`<img src="${logo.src}" alt="Luiso">`:''}<div><b>Luiso</b><small>Miami · Worldwide</small></div></div>
  <h4>MORE</h4>
  ${row('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.1"/>','Info / What is Luiso','info')}
  ${row('<path d="M5 12h14M13 6l6 6-6 6"/>','How it works','how')}
  ${row('<path d="M6 3v18M6 8c4-3 8 3 12 0v9c-4 3-8-3-12 0"/>','Services','services')}
  ${row('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>','Read the Guide','guide')}
  ${row('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5A2.5 2.5 0 1 1 12 12v1M12 17v.1"/>','FAQs','faq')}
  ${row('<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>','Join the Waitlist','waitlist')}
  <h4>ABOUT / LEGAL</h4>
  ${row('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9z"/>','Language','language')}
  ${row(dot,'Miami · Worldwide','info')}
  ${row('<path d="M7 3h7l4 4v14H7z"/>','Terms','terms')}
  ${row('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>','Privacy','privacy')}
  ${row('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>','Your Privacy Choices','choices')}
  ${row('<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>','Contact hello@luiso.ai','contact')}
  <h4>FOLLOW US</h4>
  ${socialEntries().map(([k,u])=>`<a class="luiso-row" href="${u}" target="_blank" rel="noopener noreferrer">${svg(ICONS[k]||dot)}<span>${k==='x'?'X':k[0].toUpperCase()+k.slice(1)}</span></a>`).join('')}`;
  document.body.appendChild(drawer);
  const peek=document.createElement('button'); peek.className='luiso-peek'; peek.setAttribute('aria-label','Close menu'); document.body.appendChild(peek);
  const open=()=>document.body.classList.add('luiso-drawer-open');
  const close=()=>document.body.classList.remove('luiso-drawer-open');
  peek.addEventListener('click',close);
  let tx=null;
  drawer.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;},{passive:true});
  drawer.addEventListener('touchend',e=>{if(tx!==null && e.changedTouches[0].clientX-tx<-60) close(); tx=null;},{passive:true});

  // Bottom sheet (language / privacy choices)
  const wrap=document.createElement('div'); wrap.className='luiso-sheet-wrap';
  wrap.innerHTML='<button class="luiso-sheet-bg" aria-label="Close"></button><div class="luiso-sheet" role="dialog" aria-modal="true"><div class="luiso-grab"></div><div class="luiso-sheet-body"></div></div>';
  document.body.appendChild(wrap);
  const sheetBody=wrap.querySelector('.luiso-sheet-body');
  const closeSheet=()=>wrap.classList.remove('open');
  wrap.querySelector('.luiso-sheet-bg').addEventListener('click',closeSheet);
  const langLabel=()=>{const v=localStorage.getItem('luiso-lang')||'en-US'; return (LANGS.find(l=>l[0]===v)||LANGS[0])[1];};
  function openLanguage(){
    const cur=localStorage.getItem('luiso-lang')||'en-US';
    sheetBody.innerHTML='<h3>Language</h3><p>Your preference is saved on this device and shared with Ask Luiso.</p>'+LANGS.map(([v,l])=>`<button class="luiso-opt" data-lang="${v}"><span>${l}</span><span>${v===cur?'✓':''}</span></button>`).join('');
    wrap.classList.add('open');
    sheetBody.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{
      localStorage.setItem('luiso-lang',b.dataset.lang); document.documentElement.lang=b.dataset.lang;
      window.__luisoLang=b.dataset.lang; window.dispatchEvent(new CustomEvent('luiso:language',{detail:b.dataset.lang}));
      document.querySelectorAll('.luiso-lang-label').forEach(el=>el.textContent=langLabel()); closeSheet();
    }));
  }
  function openChoices(){
    let prefs={}; try{prefs=JSON.parse(localStorage.getItem('luiso-privacy')||'{}');}catch(e){}
    const t=(k,l,d)=>`<label class="luiso-toggle"><span>${l}</span><input type="checkbox" data-pref="${k}" ${prefs[k]===undefined?d:prefs[k]?'checked':''}></label>`;
    sheetBody.innerHTML='<h3>Your Privacy Choices</h3><p>Saved on this device. Account-level choices apply in the app; marketing email always includes unsubscribe.</p>'
      +t('essential','Essential cookies & local storage (always needed)','checked disabled')
      +t('analytics','Analytics','')+t('marketing','Marketing email','')
      +'<p>To access, export or delete your data, email hello@luiso.ai.</p>';
    wrap.classList.add('open');
    sheetBody.querySelectorAll('[data-pref]').forEach(i=>i.addEventListener('change',()=>{prefs[i.dataset.pref]=i.checked; localStorage.setItem('luiso-privacy',JSON.stringify(prefs));}));
  }

  drawer.addEventListener('click',e=>{
    const b=e.target.closest('[data-act]'); if(!b) return; const act=b.dataset.act;
    if(act==='close'){close(); return;}
    close();
    setTimeout(()=>{
      if(act==='info') scrollToEl(document.querySelector('#about')||byHeading('what is luiso')||host);
      if(act==='how') scrollToEl(document.querySelector('#how')||byHeading('how'));
      if(act==='services') scrollToEl(document.querySelector('#services'));
      if(act==='guide'){const g=document.querySelector('[data-guide-open]'); if(g) g.click(); else scrollToEl(document.querySelector('#guide'));}
      if(act==='faq') scrollToEl(document.querySelector('#faq'));
      if(act==='waitlist') scrollToEl(document.querySelector('#waitlist')||document.querySelector('form'));
      if(act==='terms') scrollToEl(document.querySelector('#terms'));
      if(act==='privacy') scrollToEl(document.querySelector('#privacy'));
      if(act==='language') openLanguage();
      if(act==='choices') openChoices();
      if(act==='contact') location.href='mailto:hello@luiso.ai';
    },360);
  });

  // Footer
  const footer=document.querySelector('footer');
  if(footer){
    footer.innerHTML=`<div class="luiso-footer2">
    <button class="luiso-lang" type="button">${svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9z"/>')}<span class="luiso-lang-label">${langLabel()}</span></button>
    <div class="luiso-socials">${socialEntries().map(([k,u])=>`<a href="${u}" target="_blank" rel="noopener noreferrer" aria-label="${k}">${svg(ICONS[k]||dot)}</a>`).join('')}</div>
    <div>© 2026 Luiso Inc</div>
    <div class="luiso-legal"><button data-foot="privacy">Privacy</button><span>·</span><button data-foot="terms">Terms</button><span>·</span><button data-foot="choices">Your Privacy Choices</button></div></div>`;
    footer.querySelector('.luiso-lang').addEventListener('click',openLanguage);
    footer.addEventListener('click',e=>{const b=e.target.closest('[data-foot]'); if(!b) return;
      if(b.dataset.foot==='choices') openChoices();
      else scrollToEl(document.querySelector('#'+b.dataset.foot));});
  }

  // Transform Info -> More (circular = icon)
  const infoBtn=document.querySelector('.luiso-menu-bar [data-menu="info"]');
  if(infoBtn){
    infoBtn.dataset.menu='more'; infoBtn.setAttribute('aria-label','More');
    infoBtn.innerHTML=`<span class="luiso-more-icon" style="display:grid;place-items:center;width:38px;height:38px;border-radius:50%;border:1.5px solid currentColor">${svg('<path d="M7 10h10M7 14h10"/>',20)}</span><span>More</span>`;
    infoBtn.addEventListener('click',e=>{e.preventDefault(); e.stopImmediatePropagation(); document.body.classList.contains('luiso-drawer-open')?close():open();},true);
  }
}
