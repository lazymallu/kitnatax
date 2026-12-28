// 142(1) guide tests: situation picker, days-left box at edges, junk dates, official links only.
const load=require('./_page');(async()=>{const {w,d,errs,ready}=load('guides/notice-142-1.html');await ready;let pass=0,fail=0;const ok=(c,m)=>c?pass++:(fail++,console.log('FAIL',m));
const all=[...d.querySelectorAll('.pick button')].map(b=>b.dataset.case);ok(all.length===4,'four situations');
ok(d.querySelectorAll('[data-show]').length===4&&all.every(c=>d.querySelector(`[data-show=${c}]`)),'every situation has steps');
for(const c of [...all,'docs']){d.querySelector(`[data-case=${c}]`).click();const vis=[...d.querySelectorAll('[data-show]')].filter(s=>!s.hidden).map(s=>s.dataset.show);ok(vis.length===1&&vis[0]===c,'picker '+c);ok(d.querySelectorAll('.pick [aria-pressed=true]').length===1,'one pressed '+c);}
const L=w.__left,T=new w.Date(2026,11,28);
for(const [iso,days] of [['2026-12-28',0],['2026-12-29',1],['2027-01-04',7],['2027-01-28',31],['2026-12-27',-1],['2027-03-01',63],['2028-02-29',428]])ok(L(iso,T)&&L(iso,T).days===days,`days to ${iso}: ${L(iso,T)&&L(iso,T).days} want ${days}`);
for(const bad of ['','2026-02-30','abc','2026-13-01','<script>','9999-99-99','2027-1-4',null,undefined])ok(L(bad,T)===null,'junk date '+bad);
const inp=d.getElementById('d'),out=d.getElementById('dates');
for(const v of ['2099-01-01','','2020-01-01','2026-02-30']){inp.value=v;inp.dispatchEvent(new w.Event('input'));const t=out.textContent;ok(t.length>10&&!/NaN|undefined|Invalid/.test(t),'render '+v+': '+t.slice(0,50));}
inp.value='2020-01-01';inp.dispatchEvent(new w.Event('input'));ok(/Passed/.test(out.textContent)&&out.querySelector('b.late'),'late shown in red');
const links=[...d.querySelectorAll('a[href^=http]')].map(a=>a.href);
ok(links.filter(u=>!/^https:\/\/kitnatax\.pages\.dev\/|^https:\/\/github\.com\/lazymallu\/kitnatax\/issues\//.test(u)).every(u=>/^https:\/\/(www\.|eportal\.)?incometax(india)?\.gov\.in\//.test(u)),'all outside links official');
ok([...d.querySelectorAll('a[href^=http]')].every(a=>a.rel.includes('noopener')||/kitnatax|github/.test(a.href)),'outside links noopener');
ok(d.querySelector('a[href="ais-26as-mismatch.html"]'),'links to the AIS guide');
const ld=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);ok(ld['@type']==='FAQPage'&&ld.mainEntity.length===3,'FAQ data valid');
ok(d.querySelectorAll('h1').length===1,'one h1');ok(d.querySelector('.tb-guides'),'Guides button');
ok(errs.length===0,'script errors: '+errs.join('; '));ok(/Last checked/.test(d.getElementById('fresh').textContent),'freshness note');
console.log(`${pass} 142(1) guide checks passed, ${fail} failed; ${links.length} official links`);process.exit(fail?1:0);})();
