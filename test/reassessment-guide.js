// Reassessment guide tests: notice picker, return deadline (end of month + 3 months) at month and leap-year edges, official links only.
const load=require('./_page');(async()=>{const {w,d,errs,ready}=load('guides/reassessment-148.html');await ready;let pass=0,fail=0;const ok=(c,m)=>c?pass++:(fail++,console.log('FAIL',m));
const all=[...d.querySelectorAll('.pick button')].map(b=>b.dataset.case);ok(all.length===4,'four notices');
ok(d.querySelectorAll('[data-show]').length===4&&all.every(c=>d.querySelector(`[data-show=${c}]`)),'every notice has steps');
for(const c of [...all,'a']){d.querySelector(`[data-case=${c}]`).click();const vis=[...d.querySelectorAll('[data-show]')].filter(s=>!s.hidden).map(s=>s.dataset.show);ok(vis.length===1&&vis[0]===c,'picker '+c);ok(d.querySelectorAll('.pick [aria-pressed=true]').length===1,'one pressed '+c);}
const L=w.__latest,T=new w.Date(2026,11,28),f=x=>x&&x.by.getFullYear()+'-'+(x.by.getMonth()+1)+'-'+x.by.getDate();
for(const [iso,want] of [['2026-12-10','2027-3-31'],['2026-12-01','2027-3-31'],['2026-11-30','2027-2-28'],['2027-11-15','2028-2-29'],['2026-10-31','2027-1-31'],['2026-09-01','2026-12-31'],['2026-01-31','2026-4-30']]){const got=f(L(iso,T));ok(got===want,`latest ${iso}: ${got} want ${want}`);}
ok(L('2026-09-15',T).days===3,'days left');ok(L('2026-08-31',T).days<0,'passed');ok(L('2026-12-29',T).future===true,'future flagged');
for(const bad of ['','2026-02-30','abc','2026-13-01','<script>','9999-99-99',null,undefined])ok(L(bad,T)===null,'junk date '+bad);
const inp=d.getElementById('d'),out=d.getElementById('dates');
for(const v of ['2026-12-10','','2020-01-01','2099-01-01','2026-02-30']){inp.value=v;inp.dispatchEvent(new w.Event('input'));const t=out.textContent;ok(t.length>10&&!/NaN|undefined|Invalid/.test(t),'render '+v+': '+t.slice(0,50));}
inp.value='2020-01-01';inp.dispatchEvent(new w.Event('input'));ok(/Passed/.test(out.textContent)&&out.querySelector('b.late'),'late shown in red');
const links=[...d.querySelectorAll('a[href^=http]')].map(a=>a.href);
ok(links.filter(u=>!/^https:\/\/kitnatax\.pages\.dev\/|^https:\/\/github\.com\/lazymallu\/kitnatax\/issues\//.test(u)).every(u=>/^https:\/\/(www\.|eportal\.)?incometax(india)?\.gov\.in\//.test(u)),'all outside links official');
ok([...d.querySelectorAll('a[href^=http]')].every(a=>a.rel.includes('noopener')||/kitnatax|github/.test(a.href)),'outside links noopener');
for(const g of ['ais-26as-mismatch.html','notice-142-1.html'])ok(d.querySelector(`a[href="${g}"]`),'links to '+g);
const ld=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);ok(ld['@type']==='FAQPage'&&ld.mainEntity.length===3,'FAQ data valid');
ok(d.querySelectorAll('h1').length===1,'one h1');ok(d.querySelector('.tb-guides'),'Guides button');
ok(errs.length===0,'script errors: '+errs.join('; '));ok(/Last checked/.test(d.getElementById('fresh').textContent),'freshness note');
console.log(`${pass} reassessment guide checks passed, ${fail} failed; ${links.length} official links`);process.exit(fail?1:0);})();
