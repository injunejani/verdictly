// Usage: node tools/next-post.js  -> prints JSON {n,id,svg,caption} for the next case not yet in tools/posted.txt
// Needs: playwright (npm i playwright; npx playwright install chromium)
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.join(__dirname,'..');
const posted=fs.readFileSync(path.join(__dirname,'posted.txt'),'utf8').split('\n').map(s=>s.trim()).filter(Boolean);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const lines=html.split('\n');const close=lines.lastIndexOf('}');
lines.splice(close,0,'window.CASES=CASES;window.ill=ill;');
const tmp=path.join(root,'.tmp-test.html');fs.writeFileSync(tmp,lines.join('\n'));
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+tmp);await p.waitForTimeout(500);
const run=async(posted)=>p.evaluate((posted)=>{const order=['nokia','kodak','blockbuster'];const rest=CASES.map(c=>c.id).filter(id=>!order.includes(id));
const all=order.concat(rest);const id=all.find(x=>!posted.includes(x));if(!id)return null;const n=all.indexOf(id)+1;const c=CASES.find(x=>x.id===id);
const e=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const wrap=(s,n)=>{const w=s.split(' ');const L=[];let l='';for(const x of w){if((l+' '+x).trim().length>n){L.push(l.trim());l=x}else l+=' '+x}L.push(l.trim());return L};
const H="font-family:'Arial Black','Segoe UI Black',Arial,sans-serif;font-weight:900",B="font-family:'Segoe UI',Arial,sans-serif;font-weight:800";
const cols=['#ff6b4a','#ffc233','#12a4a0'],tc=['#fff','#1d1240','#fff'];
const bl=wrap(c.brief,46).slice(0,4);const ol=c.opts.map(o=>wrap(o.t,44));
let s=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="${c.col}"/><circle cx="1000" cy="80" r="220" fill="#fff" opacity=".08"/>`;
s+=`<text x="60" y="118" style="${H}" font-size="60" fill="#fff">Verdict<tspan fill="#ffc233">ly</tspan></text><rect x="830" y="66" width="190" height="64" rx="32" fill="#000" opacity=".2"/><text x="925" y="110" text-anchor="middle" style="${B}" font-size="30" fill="#fff">Case #${n}</text>`;
const cardH=320+70+bl.length*46+30;
s+=`<rect x="60" y="174" width="960" height="${cardH}" rx="36" fill="#000" opacity=".18"/><rect x="60" y="164" width="960" height="${cardH}" rx="36" fill="#fff"/>`;
s+=`<svg x="60" y="164" width="960" height="320" viewBox="0 20 360 120" preserveAspectRatio="xMidYMid slice">${ill(c)}</svg>`;
let y=164+320+50;s+=`<text x="100" y="${y}" style="${B}" font-size="30" fill="#6b5f8a">${e(c.role)} · ${e(c.year)}</text>`;
bl.forEach((l,i)=>{s+=`<text x="100" y="${y+50+i*46}" style="${B}" font-size="36" fill="#1d1240">${e(l)}</text>`});
y=164+cardH+86;s+=`<text x="540" y="${y}" text-anchor="middle" style="${H}" font-size="${c.ask.length>26?44:54}" fill="#fff">${e(c.ask)}</text>`;
y+=40;let yy=y;ol.forEach((L,i)=>{const h=L.length>1?130:100;s+=`<rect x="60" y="${yy+8}" width="960" height="${h}" rx="28" fill="#000" opacity=".22"/><rect x="60" y="${yy}" width="960" height="${h}" rx="28" fill="${cols[i]}" stroke="#fff" stroke-opacity=".85" stroke-width="4"/><rect x="88" y="${yy+h/2-32}" width="64" height="64" rx="18" fill="#fff" opacity=".28"/><text x="120" y="${yy+h/2+16}" text-anchor="middle" style="${H}" font-size="40" fill="${tc[i]}">${'ABC'[i]}</text>`;
L.forEach((t,j)=>{s+=`<text x="178" y="${yy+h/2+12+(j-(L.length-1)/2)*40}" style="${B}" font-size="${L.length>1?31:34}" fill="${tc[i]}">${e(t)}</text>`});yy+=h+22});
s+=`<text x="540" y="1305" text-anchor="middle" style="${B}" font-size="30" fill="#fff">Comment A, B or C · See what really happened at <tspan fill="#ffc233">verdictly.co.uk</tspan></text></svg>`;
const tag=c.co.toLowerCase().replace(/[^a-z0-9]/g,'');
const caption=`${c.year}. ${c.role}. ${c.brief}\nA, B or C? Comment your verdict \u{1F447}\nSee what really happened: link in bio.\n#business #businesshistory #${tag} #strategy #entrepreneur #quiz`;
return {n,id,svg:s,caption,bottom:yy}},posted);
if(process.env.ALL){const ids=await p.evaluate(()=>CASES.map(c=>c.id));const res=[];for(const id of ids){const o=await run(ids.filter(x=>x!==id));res.push([id,o.bottom])}fs.unlinkSync(tmp);console.log(JSON.stringify(res.filter(r=>r[1]>1250)));await b.close();return}
const out=await run(posted);
fs.unlinkSync(tmp);console.log(JSON.stringify(out));await b.close()})();
