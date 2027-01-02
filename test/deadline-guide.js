// Missed-deadline guide tests: situation picker, year box dates and extra-tax rate at edges, official links only.
const load=require('./_page');(async()=>{const {w,d,errs,ready}=load('guides/missed-itr-deadline.html');await ready;let pass=0,fail=0;const ok=(c,m)=>c?pass++:(fail++,console.log('FAIL',m));
const all=[...d.querySelectorAll('.pick button')].map(b=>b.dataset.case);ok(all.length===4,'four situations');
ok(d.querySelectorAll('[data-show]').length===4&&all.every(c=>d.querySelector(`[data-show=${c}]`)),'every situation has steps');
for(const c of [...all,'belated']){d.querySelector(`[data-case=${c}]`).click();const vis=[...d.querySelectorAll('[data-show]')].filter(s=>!s.hidden).map(s=>s.dataset.show);ok(vis.length===1&&vis[0]===c,'picker '+c);ok(d.querySelectorAll('.pick [aria-pressed=true]').length===1,'one pressed '+c);}
const O=w.__options,D=(y,m,dd)=>new w.Date(y,m,dd),ymd=x=>x.getFullYear()+'-'+(x.getMonth()+1)+'-'+x.getDate();
let r=O(2025,D(2026,11,28));ok(ymd(r.belated)==='2026-12-31'&&r.bOpen&&r.days===3,'AY 2026-27 belated 31 Dec 2026, 3 days left');ok(ymd(r.revised)==='2027-3-31'&&r.rOpen,'revise by 31 Mar 2027');ok(ymd(r.uEnd)==='2031-3-31'&&r.uOpen&&r.rate===null,'updated until 31 Mar 2031');
ok(O(2025,D(2026,11,31)).bOpen&&O(2025,D(2026,11,31)).days===0,'31 Dec is last day');ok(!O(2025,D(2027,0,1)).bOpen&&O(2025,D(2027,0,1)).rOpen,'1 Jan: belated closed, revise open');
ok(!O(2025,D(2027,3,1)).rOpen&&O(2025,D(2027,3,1)).rate===25,'1 Apr 2027: revise closed, 25%');
for(const [t,rate] of [[D(2028,2,31),25],[D(2028,3,1),50],[D(2029,3,1),60],[D(2030,3,1),70],[D(2031,2,31),70]])ok(O(2025,t).rate===rate,`AY 2026-27 rate on ${ymd(t)}: ${O(2025,t).rate} want ${rate}`);
ok(!O(2025,D(2031,3,1)).uOpen,'closed after 48 months');
r=O(2024,D(2026,11,28));ok(!r.bOpen&&!r.rOpen&&r.rate===25&&ymd(r.uEnd)==='2030-3-31','AY 2025-26: only updated, 25%');
ok(O(2023,D(2026,11,28)).rate===50,'AY 2024-25: 50%');ok(O(2022,D(2026,11,28)).rate===60,'AY 2023-24: 60%');
ok(O(2024,D(2026,2,31)).bOpen===false,'AY 2025-26 belated never shown as open here');
for(const bad of ['', 'abc', null, undefined, '1999', '2025.5', '<script>'])ok(O(bad,D(2026,11,28))===null,'junk year '+bad);
{const t=d.querySelector('[data-show=revise]').textContent;ok(/after 31 December 2026 carries a fee: ₹1,000/.test(t)&&/₹5,000 otherwise/.test(t)&&!/proposed/.test(t),'late revision fee stated as law');ok(d.querySelector('a[href="https://www.incometaxindia.gov.in/w/section-234i"]'),'links section 234-I');}
{const T=d.querySelector('main').textContent;ok(!/can still file a belated|file a belated return by|File by 31 December/i.test(T),'belated return never shown as open');const c=d.querySelector('[data-show=refund]').textContent;ok(/119\(2\)\(b\)/.test(c)&&/139\(9A\)/.test(c),'refund route explained');ok(/announced on 1 January 2027 that updated returns for assessment year 2026-27/.test(T),'ITR-U open for AY 2026-27');}
for(const [day,want] of [['2027-01-01T00:05:00',/Belated returnClosed.*31 March 2027.*Extra tax 25% if filed by 31 March 2028/],['2027-04-01T09:00:00',/Belated returnClosed.*Revised returnClosed.*25%/]]){const p=load('guides/missed-itr-deadline.html',{today:day});await p.ready;const x=p.d.getElementById('dates').textContent;ok(want.test(x),'box on '+day+': '+x);}
const sel=d.getElementById('fy'),out=d.getElementById('dates');
for(const o of [...sel.options]){sel.value=o.value;sel.dispatchEvent(new w.Event('change'));const t=out.textContent;ok(o.value!=='2025'||/fee from 1 January 2027/.test(t)||/Closed/.test(t),'fee date in box');ok(t.length>20&&!/NaN|undefined|Invalid/.test(t)&&out.children.length===3,'render '+o.value+': '+t.slice(0,60));}
const links=[...d.querySelectorAll('a[href^=http]')].map(a=>a.href);
ok(links.filter(u=>!/^https:\/\/kitnatax\.pages\.dev\/|^https:\/\/github\.com\/lazymallu\/kitnatax\/issues\//.test(u)).every(u=>/^https:\/\/(www\.|eportal\.)?incometax(india)?\.gov\.in\//.test(u)),'all outside links official');
ok([...d.querySelectorAll('a[href^=http]')].every(a=>a.rel.includes('noopener')||/kitnatax|github/.test(a.href)),'outside links noopener');
for(const g of ['ais-26as-mismatch.html','refund-not-received.html','notice-142-1.html'])ok(d.querySelector(`a[href="${g}"]`),'links to '+g);
const ld=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);ok(ld['@type']==='FAQPage'&&ld.mainEntity.length===3,'FAQ data valid');
ok(d.querySelectorAll('h1').length===1,'one h1');ok(d.querySelector('.tb-guides'),'Guides button');
ok(errs.length===0,'script errors: '+errs.join('; '));ok(/Last checked/.test(d.getElementById('fresh').textContent),'freshness note');
console.log(`${pass} missed deadline guide checks passed, ${fail} failed; ${links.length} official links`);process.exit(fail?1:0);})();
