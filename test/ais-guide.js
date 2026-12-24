// AIS / 26AS guide tests: case picker, the Form 16 vs 26AS gap box at edges and with junk input, official links only.
const load=require('./_page');(async()=>{const {w,d,errs,ready}=load('guides/ais-26as-mismatch.html');await ready;let pass=0,fail=0;const ok=(c,m)=>c?pass++:(fail++,console.log('FAIL',m));
const all=[...d.querySelectorAll('.pick button')].map(b=>b.dataset.case);ok(all.length===4,'four cases');
ok(d.querySelectorAll('[data-show]').length===4&&all.every(c=>d.querySelector(`[data-show=${c}]`)),'every case has steps');
for(const c of [...all,'tds']){d.querySelector(`[data-case=${c}]`).click();const vis=[...d.querySelectorAll('[data-show]')].filter(s=>!s.hidden).map(s=>s.dataset.show);ok(vis.length===1&&vis[0]===c,'picker '+c);ok(d.querySelectorAll('.pick [aria-pressed=true]').length===1,'one pressed '+c);}
const G=w.__gap;
const cases=[['110000','98000',12000],['1,10,000','98,000',12000],['₹ 50,000','₹50000',0],['0','0',0],['98000','110000',-12000],['999999999999','0',999999999999],['1000.6','1000',1]];
for(const [a,b,want] of cases){const g=G(a,b);ok(g&&g.diff===want,`gap ${a} vs ${b}: ${g&&g.diff} want ${want}`);}
for(const [a,b] of [['','1000'],['abc','1000'],['1000','-5'],['<script>','1'],['1e5','1'],[null,undefined],['1000','1,0,0,0,0,0,0,0,0,0,0,0,0,0']])ok(G(a,b)===null,'junk '+a+' / '+b);
const f=d.getElementById('f16'),t=d.getElementById('as'),out=d.getElementById('gap');
for(const [a,b,re] of [['110000','98000',/₹12,000/],['98000','110000',/shows more/],['50000','50000',/No gap/],['','',/Enter both/],['<img src=x onerror=alert(1)>','1',/Enter both/]]){f.value=a;t.value=b;f.dispatchEvent(new w.Event('input'));ok(re.test(out.textContent)&&!/NaN|undefined/.test(out.textContent),'render '+a+'/'+b+': '+out.textContent.slice(0,60));ok(!out.querySelector('img'),'no injected markup');}
const links=[...d.querySelectorAll('a[href^=http]')].map(a=>a.href);
ok(links.filter(u=>!/^https:\/\/kitnatax\.pages\.dev\/|^https:\/\/github\.com\/lazymallu\/kitnatax\/issues\//.test(u)).every(u=>/^https:\/\/(www\.|eportal\.)?incometax(india)?\.gov\.in\//.test(u)),'all outside links official');
ok(d.querySelector('a[href="intimation-143-1.html"]'),'links to the 143(1) guide');
const ld=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);ok(ld['@type']==='FAQPage'&&ld.mainEntity.length===3,'FAQ data valid');
ok(/within 2 years from the end of the tax year/.test(d.querySelector('[data-show=tds]').textContent)&&d.querySelector('[data-show=tds] a[href*="engnew-397"]'),'TDS correction time limit shown with its source');
ok(d.querySelectorAll('h1').length===1,'one h1');ok(d.querySelector('.tb-guides'),'Guides button');
ok(errs.length===0,'script errors: '+errs.join('; '));ok(/Last checked/.test(d.getElementById('fresh').textContent),'freshness note');
console.log(`${pass} AIS guide checks passed, ${fail} failed; ${links.length} official links`);process.exit(fail?1:0);})();
