// Tax demand guide tests: situation picker, the 30-day date and 1%-a-month interest at edges, junk input, official links only.
const load=require('./_page');(async()=>{const {w,d,errs,ready}=load('guides/outstanding-tax-demand.html');await ready;let pass=0,fail=0;const ok=(c,m)=>c?pass++:(fail++,console.log('FAIL',m));
const all=[...d.querySelectorAll('.pick button')].map(b=>b.dataset.case);ok(all.length===4,'four situations');
ok(d.querySelectorAll('[data-show]').length===4&&all.every(c=>d.querySelector(`[data-show=${c}]`)),'every situation has steps');
for(const c of [...all,'pay']){d.querySelector(`[data-case=${c}]`).click();const vis=[...d.querySelectorAll('[data-show]')].filter(s=>!s.hidden).map(s=>s.dataset.show);ok(vis.length===1&&vis[0]===c,'picker '+c);ok(d.querySelectorAll('.pick [aria-pressed=true]').length===1,'one pressed '+c);}
const D=w.__demand,T=new w.Date(2026,11,14),f=x=>x&&x.by.getFullYear()+'-'+(x.by.getMonth()+1)+'-'+x.by.getDate();
for(const [iso,want] of [['2026-12-01','2026-12-31'],['2026-12-10','2027-1-9'],['2026-01-30','2026-3-1'],['2028-01-30','2028-2-29'],['2026-02-01','2026-3-3']]){const got=f(D(iso,T));ok(got===want,`due ${iso}: ${got} want ${want}`);}
// Due 14 Nov 2026 if received 15 Oct; interest starts 15 Nov. 14 Dec is still month 1; 15 Dec starts month 2.
const tday=(y,m,dd)=>new w.Date(y,m,dd);
for(const [today,months] of [[tday(2026,10,14),0],[tday(2026,10,15),1],[tday(2026,11,14),1],[tday(2026,11,15),2],[tday(2027,10,14),12],[tday(2027,10,15),13]]){const r=D('2026-10-15',null,today);ok(r.months===months,`months to ${today.toDateString()}: ${r.months} want ${months}`);}
// Month-end start: received 30 Dec 2026, due 29 Jan 2027, interest from 30 Jan; 27 Feb is still month 1, 2 Mar is month 2.
ok(D('2026-12-30',null,tday(2027,1,27)).months===1,'month end clamp 1');ok(D('2026-12-30',null,tday(2027,2,2)).months===2,'month end clamp 2');
ok(D('2026-10-15','1,00,000',tday(2026,11,15)).interest===2000,'interest 1% x 2 months');ok(D('2026-10-15','₹ 50000',tday(2026,10,15)).interest===500,'interest first day');
ok(D('2026-12-01','100000',T).interest===0&&D('2026-12-01','100000',T).days===17,'no interest inside 30 days');
ok(D('2026-10-15','abc',T).interest===null,'junk amount ignored');ok(D('2026-12-15','1',T).future===true,'future flagged');
for(const bad of ['','2026-02-30','abc','2026-13-01','<script>','9999-99-99',null,undefined])ok(D(bad,'1000',T)===null,'junk date '+bad);
const inp=d.getElementById('d'),amt=d.getElementById('amt'),out=d.getElementById('dates');
for(const [v,a] of [['2026-12-01',''],['','5000'],['2020-01-01','100000'],['2099-01-01',''],['2026-02-30','1'],['2020-01-01','<img src=x onerror=alert(1)>']]){inp.value=v;amt.value=a;inp.dispatchEvent(new w.Event('input'));const t=out.textContent;ok(t.length>10&&!/NaN|undefined|Invalid/.test(t),'render '+v+'/'+a+': '+t.slice(0,60));ok(!out.querySelector('img'),'no injected markup');}
inp.value='2020-01-01';amt.value='100000';amt.dispatchEvent(new w.Event('input'));ok(/Interest if you pay today/.test(out.textContent)&&out.querySelector('b.late'),'late interest shown');
const links=[...d.querySelectorAll('a[href^=http]')].map(a=>a.href);
ok(links.filter(u=>!/^https:\/\/kitnatax\.pages\.dev\/|^https:\/\/github\.com\/lazymallu\/kitnatax\/issues\//.test(u)).every(u=>/^https:\/\/(www\.|eportal\.)?incometax(india)?\.gov\.in\//.test(u)),'all outside links official');
ok([...d.querySelectorAll('a[href^=http]')].every(a=>a.rel.includes('noopener')||/kitnatax|github/.test(a.href)),'outside links noopener');
for(const g of ['intimation-143-1.html','ais-26as-mismatch.html','refund-not-received.html'])ok(d.querySelector(`a[href="${g}"]`),'links to '+g);
const ld=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);ok(ld['@type']==='FAQPage'&&ld.mainEntity.length===3,'FAQ data valid');
ok(d.querySelectorAll('h1').length===1,'one h1');ok(d.querySelector('.tb-guides'),'Guides button');
ok(errs.length===0,'script errors: '+errs.join('; '));ok(/Last checked/.test(d.getElementById('fresh').textContent),'freshness note');
console.log(`${pass} tax demand guide checks passed, ${fail} failed; ${links.length} official links`);process.exit(fail?1:0);})();
