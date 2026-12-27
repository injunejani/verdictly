// Shared lesson widgets for AI at Work. No tracking; nothing leaves the browser.
(function(){
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function esc(s){return String(s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}

// Tap-to-mark: data = {intro, parts:[[text, isTarget, note]|"plain text"], button, after}
window.tapMark=function(id,d){
 var box=document.getElementById(id);box.appendChild(el('p',null,d.intro));
 var ai=el('div','ai');var btns=[];
 d.parts.forEach(function(p){if(typeof p==='string'){ai.appendChild(document.createTextNode(p));return}
  var b=el('button','claim');b.textContent=p[0];b._t=!!p[1];b._n=p[2];b.onclick=function(){if(!box._done)b.classList.toggle('picked')};btns.push(b);ai.appendChild(b)});
 box.appendChild(ai);var go=el('button','btn',d.button||'Check my answers'),ag=el('button','btn ghost','Try again'),res=el('div','res');ag.hidden=true;
 box.appendChild(go);box.appendChild(ag);box.appendChild(res);
 go.onclick=function(){box._done=1;var n=0,c=0,f=0;btns.forEach(function(b){if(b._t){n++;if(b.classList.contains('picked'))c++}else if(b.classList.contains('picked'))f++;b.classList.remove('picked');b.classList.add(b._t?'bad':'ok')});
  var h='<p>You found <b>'+c+' of '+n+'</b>'+(f?' (and marked '+f+' that were fine)':'')+'.</p><ul>'+btns.map(function(b){return '<li>'+(b._t?'❌ ':'✅ ')+'<b>'+esc(b.textContent)+':</b> '+b._n+'</li>'}).join('')+'</ul>'+(d.after||'');
  res.innerHTML=h;go.hidden=true;ag.hidden=false};
 ag.onclick=function(){box._done=0;res.innerHTML='';btns.forEach(function(b){b.className='claim'});go.hidden=false;ag.hidden=true};
};

// Sort: data = {intro, a:"Safe", b:"Not safe", items:[[text, correct('a'|'b'), why]]}
window.sortIt=function(id,d){
 var box=document.getElementById(id);box.appendChild(el('p',null,d.intro));var rows=[];
 d.items.forEach(function(it){var r=el('div','srow');r.appendChild(el('span','stxt',esc(it[0])));
  var g=el('div','sbtns');['a','b'].forEach(function(k){var b=el('button','sb',d[k]);b.onclick=function(){if(box._done)return;r._v=k;g.querySelectorAll('.sb').forEach(function(x){x.classList.remove('on')});b.classList.add('on')};g.appendChild(b)});
  r.appendChild(g);var w=el('p','why',it[2]);r.appendChild(w);r._c=it[1];rows.push(r);box.appendChild(r)});
 var go=el('button','btn','Check my answers'),res=el('div','res');box.appendChild(go);box.appendChild(res);
 go.onclick=function(){box._done=1;var s=0;rows.forEach(function(r){var ok=r._v===r._c;if(ok)s++;r.classList.add(ok?'right':'wrong');r.querySelector('.why').style.display='block'});
  res.innerHTML='<p>You got <b>'+s+' of '+rows.length+'</b> right.</p>'+(d.after||'');go.hidden=true};
};

// Quiz: [{q,o:[...],a,w}]
window.quiz=function(id,Q){
 var qz=document.getElementById(id);
 Q.forEach(function(it,qi){var d=el('div','q','<h3>'+(qi+1)+'. '+esc(it.q)+'</h3>');var wy=el('p','why');wy.textContent=it.w;
  it.o.forEach(function(t,oi){var b=el('button','opt','<b>'+'ABC'[oi]+'</b>'+esc(t));b.onclick=function(){if(d._d)return;d._d=1;b.classList.add(oi===it.a?'right':'wrong');d.querySelectorAll('.opt')[it.a].classList.add('right');wy.style.display='block'};d.appendChild(b)});
  d.appendChild(wy);qz.appendChild(d)});
};

// Builder: fields [[label, placeholder]] -> composes text
window.builder=function(id,d){
 var box=document.getElementById(id);box.appendChild(el('p',null,d.intro));var ins=[];
 d.fields.forEach(function(f){var l=el('label','fl','<b>'+esc(f[0])+'</b>');var i=el('textarea','fi');i.rows=2;i.placeholder=f[1];l.appendChild(i);ins.push(i);box.appendChild(l)});
 var go=el('button','btn','Build my ask'),out=el('div','ai');out.hidden=true;box.appendChild(go);box.appendChild(out);
 go.onclick=function(){var v=ins.map(function(i){return i.value.trim()});var miss=d.fields.filter(function(f,k){return !v[k]}).map(function(f){return f[0]});
  out.hidden=false;out.innerHTML=esc(d.compose(v)).replace(/\n/g,'<br>')+(miss.length?'<p class="small">Missing: '+esc(miss.join(', '))+'. The answer will be better if you fill these in.</p>':'<p class="small">Copy this into an approved AI tool. Remember: no private details.</p>')};
};

// Try-first: textarea then reveal model + self-check list
window.tryFirst=function(id,d){
 var box=document.getElementById(id);box.appendChild(el('p',null,d.task));var t=el('textarea','fi');t.rows=5;t.placeholder='Your attempt (stays on your device)';box.appendChild(t);
 var go=el('button','btn','Compare with an example'),res=el('div','res');box.appendChild(go);box.appendChild(res);
 go.onclick=function(){res.innerHTML='<p><b>Example answer:</b></p><div class="ai">'+d.model+'</div><p><b>Check your own attempt:</b></p><ul>'+d.checks.map(function(c){return '<li>'+c+'</li>'}).join('')+'</ul>'};
};

// Checklist with ticks
window.ticks=function(id,items,done){
 var box=document.getElementById(id);var cs=[];
 items.forEach(function(s){var l=el('label','tk');var c=el('input');c.type='checkbox';c.onchange=upd;cs.push(c);l.appendChild(c);l.appendChild(el('span',null,s));box.appendChild(l)});
 var st=el('p','res');box.appendChild(st);
 function upd(){var n=cs.filter(function(c){return c.checked}).length;st.textContent=n+' of '+cs.length+' done';if(done)done(n===cs.length)}upd();
};
})();
