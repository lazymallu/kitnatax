// Investment proofs guide tests: claim picker, landlord PAN box at the Rs 1,00,000 edge, junk input, official links only.
const load=require('./_page');(async()=>{const {w,d,errs,ready}=load('guides/investment-proofs-form-124.html');await ready;let pass=0,fail=0;const ok=(c,m)=>c?pass++:(fail++,console.log('FAIL',m));
const all=[...d.querySelectorAll('.pick button')].map(b=>b.dataset.case);ok(all.length===4,'four claims');
ok(d.querySelectorAll('[data-show]').length===4&&all.every(c=>d.querySelector(`[data-show=${c}]`)),'every claim has steps');
for(const c of [...all,'hra']){d.querySelector(`[data-case=${c}]`).click();const vis=[...d.querySelectorAll('[data-show]')].filter(s=>!s.hidden).map(s=>s.dataset.show);ok(vis.length===1&&vis[0]===c,'picker '+c);ok(d.querySelectorAll('.pick [aria-pressed=true]').length===1,'one pressed '+c);}
const P=w.__pan;
for(const [m,year,need] of [['8333',99996,false],['8334',100008,true],['8,333.33',99996,false],['₹ 25,000',300000,true],['0',0,false],['999999999',11999999988,true]]){const r=P(m);ok(r&&r.year===year&&r.need===need,`rent ${m}: ${r&&r.year}/${r&&r.need} want ${year}/${need}`);}
// Exactly Rs 1,00,000 a year is not "more than".
ok(P('100000')&&P('100000').need===true,'1 lakh a month needs PAN');
for(const bad of ['','abc','-5','1e5','<script>',null,undefined,'12,34,56,78,901'])ok(P(bad)===null,'junk '+bad);
const inp=d.getElementById('rent'),out=d.getElementById('dates');
for(const [v,re] of [['10000',/give your landlord/],['5000',/not needed/],['',/Enter your monthly rent/],['<img src=x onerror=alert(1)>',/Enter your monthly rent/]]){inp.value=v;inp.dispatchEvent(new w.Event('input'));ok(re.test(out.textContent)&&!/NaN|undefined/.test(out.textContent),'render '+v+': '+out.textContent.slice(0,60));ok(!out.querySelector('img'),'no injected markup');}
const links=[...d.querySelectorAll('a[href^=http]')].map(a=>a.href);
ok(links.filter(u=>!/^https:\/\/kitnatax\.pages\.dev\/|^https:\/\/github\.com\/lazymallu\/kitnatax\/issues\//.test(u)).every(u=>/^https:\/\/(www\.|eportal\.)?incometax(india)?\.gov\.in\//.test(u)),'all outside links official');
ok([...d.querySelectorAll('a[href^=http]')].every(a=>a.rel.includes('noopener')||/kitnatax|github/.test(a.href)),'outside links noopener');
ok(d.querySelector('a[href="../index.html"]'),'links to the calculator');
const ld=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);ok(ld['@type']==='FAQPage'&&ld.mainEntity.length===3,'FAQ data valid');
ok(d.querySelectorAll('h1').length===1,'one h1');ok(d.querySelector('.tb-guides'),'Guides button');
ok(errs.length===0,'script errors: '+errs.join('; '));ok(/Last checked/.test(d.getElementById('fresh').textContent),'freshness note');
console.log(`${pass} investment proofs guide checks passed, ${fail} failed; ${links.length} official links`);process.exit(fail?1:0);})();
