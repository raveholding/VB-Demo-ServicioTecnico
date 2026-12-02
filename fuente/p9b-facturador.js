/* ===== Facturador del Sistema VB (como Almacén RAVE) para la venta de mostrador =====
   Barra de teclas F1–F12, buscador con lector de códigos, «⚡ Más vendidos», tarjetas por rubro con ícono,
   ticket con cantidad/precio/importe, cobro con F12 y barra inferior en el celular (si se corta la luz de la PC
   se sigue vendiendo desde el teléfono). Usa la misma venta y caja del sistema: saleCreate + payModal. */
UI.cart.method=UI.cart.method||'efectivo';UI.cart.cat=UI.cart.cat||'';UI.cart.sel=UI.cart.sel||0;
const FK_ST=[
 {n:1,l:'Efectivo',act:'fkPay',m:'efectivo'},{n:2,l:'Débito',act:'fkPay',m:'debito'},{n:3,l:'Crédito',act:'fkPay',m:'credito'},{n:4,l:'Transfer.',act:'fkPay',m:'transferencia'},
 {n:5,l:'QR / billetera',act:'fkPay',m:'qr'},{n:6,l:'Cta. cte.',act:'fkPay',m:'cc'},{n:7,l:'Borrar op.',act:'cartClear'},{n:8,l:'Cliente',act:'fkCli'},
 {n:9,l:'Cantidad',act:'fkQty'},{n:10,l:'Quitar línea',act:'fkDel'},{n:11,l:'Buscar',act:'fkSearch'},{n:12,l:'Cobrar',act:'cartPay',gold:true}];
const FAC_IC=[[/mouse|teclado/i,'🖱️'],[/disco|ssd|memoria|ram|pendrive|nvme/i,'💾'],[/celular|módulo|modulo|pin de carga|smart|teléfono|telefono/i,'📱'],[/parlante|audio|auricular|sonido|driver/i,'🔊'],[/batería|bateria|pila|18650/i,'🔋'],[/cargador|fuente|cable|usb|hdmi/i,'🔌'],
 [/mouse|teclado/i,'🖱️'],[/disco|ssd|memoria|ram|pendrive|nvme/i,'💾'],[/pantalla|display|monitor/i,'🖥️'],[/notebook|bisagra|pc\b|computadora/i,'💻'],[/impresora|cartucho|tóner|toner|tinta/i,'🖨️'],
 [/pasta|limpieza|alcohol|spray/i,'🧴'],[/funda|templado|protector/i,'🛡️'],[/consola|joystick/i,'🎮']];
const FAC_COL=['#EEF2FF','#FFEDD5','#DCFCE7','#FCE7F3','#E0F2FE','#FEF9C3','#EDE9FE','#F1F5F9'];
function facIcon(it){const t=it.name+' '+itemCat(it).name;const h=FAC_IC.find(x=>x[0].test(t));return h?h[1]:'📦';}
function facCol(it){let h=0;for(const ch of it.name)h=(h*31+ch.charCodeAt(0))>>>0;return FAC_COL[h%FAC_COL.length];}
function facTop(){const c={};for(const s of S.sales){if(s.status!=='ok')continue;for(const r of s.items)c[r.itemId]=(c[r.itemId]||0)+r.qty;}
 return Object.keys(c).sort((a,b)=>c[b]-c[a]).map(id=>S.items.find(i=>i.id===id)).filter(i=>i&&!i.archived&&i.sellable).slice(0,6);}
function facList(){const q=UI.cart.q.trim().toLowerCase();return S.items.filter(i=>!i.archived&&i.sellable&&(!UI.cart.cat||i.catId===UI.cart.cat)&&(!q||(i.name+' '+i.sku).toLowerCase().includes(q))).sort((a,b)=>a.name.localeCompare(b.name));}
function facTile(i,small){const av=availOf(i.id);const no=i.requireStock&&av<=0;
 return '<button type="button" class="fac-t'+(small?' sm':'')+'" data-act="cartAdd" data-id="'+i.id+'"'+(no?' disabled aria-disabled="true"':'')+' aria-label="'+esc(i.name+', '+fmt(i.priceCents)+(no?', sin stock':''))+'">'
  +'<span class="fac-ic" style="background:'+facCol(i)+'" aria-hidden="true">'+facIcon(i)+'</span><span class="fac-n">'+esc(i.name)+'</span><b class="fac-p num">'+esc(fmt(i.priceCents))+'</b>'
  +'<small class="'+(no?'bad':'mut')+'">'+(no?'Sin stock':'Stock '+esc(fq(av)))+'</small></button>';}
function facGrid(){const l=facList();return l.length?'<div class="fac-g">'+l.map(i=>facTile(i)).join('')+'</div>':'<p class="mut">No hay artículos con ese nombre o código.</p>';}
function facBar(){return '<div class="fac-fbar" role="toolbar" aria-label="Atajos de teclado F1 a F12">'+FK_ST.map(k=>'<button type="button" class="fk'+(k.gold?' gold':'')+(k.m&&UI.cart.method===k.m?' on':'')+'" data-act="'+k.act+'"'+(k.m?' data-m="'+k.m+'"':'')+' aria-label="'+esc(k.l)+' (F'+k.n+')"><b>'+esc(k.l)+'</b><small>F'+k.n+'</small></button>').join('')+'</div>';}
function facCart(){const L=UI.cart.items;const tot=cartTotal();if(UI.cart.sel>=L.length)UI.cart.sel=Math.max(0,L.length-1);
 return '<div class="card fac-cart"><div class="row spread"><h3 style="margin:0">Ticket</h3><span class="mut sm">'+L.length+' línea'+(L.length===1?'':'s')+'</span></div>'
  +(L.length?'<div class="fac-lines">'+L.map((r,i)=>{const it=getItem(r.itemId);return '<div class="fac-l'+(i===UI.cart.sel?' sel':'')+'" data-act="facSel" data-i="'+i+'"><div class="row" style="flex-wrap:nowrap;gap:.55rem"><span class="fac-ic sm" style="background:'+facCol(it)+'" aria-hidden="true">'+facIcon(it)+'</span><b class="grow">'+esc(it.name)+'</b><button type="button" class="btn xs fac-x" data-act="cartDel" data-i="'+i+'" aria-label="Quitar '+esc(it.name)+'">✕</button></div>'
   +'<div class="fac-q"><label>Cant.<input type="text" inputmode="decimal" id="fq-'+i+'" value="'+esc(fq(r.qty))+'" data-chg="cartQty" data-i="'+i+'"></label><label>Precio $<input type="text" value="'+esc(fmt(it.priceCents))+'" readonly tabindex="-1"></label><label>Importe $<input type="text" value="'+esc(fmt(Math.round(r.qty*it.priceCents)))+'" readonly tabindex="-1"></label></div></div>';}).join('')+'</div>'
   :'<p class="mut" style="margin:.6rem 0">Escaneá un código o tocá un artículo para agregarlo.</p>')
  +'<div class="field" style="margin-top:10px"><label for="ct-c">Cliente (opcional; necesario para cuenta corriente)</label><select id="ct-c" data-chg="cartCli">'+opts(S.clients.filter(c=>!c.anon).map(c=>[c.id,c.name]),UI.cart.clientId,'Consumidor final')+'</select></div>'
  +'<div class="row spread fac-tot"><span>Total</span><b class="num">'+esc(fmt(tot))+'</b></div><p class="mut sm" style="margin:.2rem 0 .6rem">Medio elegido: <b>'+esc(METHODS[UI.cart.method]||'Efectivo')+'</b></p>'
  +'<button type="button" class="btn p lg fac-go" data-act="cartPay"'+(L.length?'':' disabled')+'>Cobrar (F12)</button>'
  +'<div class="row" style="margin-top:8px"><button type="button" class="btn" data-act="cartClear"'+(L.length?'':' disabled')+'>Borrar operación (F7)</button></div></div>';}
function facMob(){const L=UI.cart.items;return '<div class="fac-mob" aria-label="Total y cobro"><div><small class="mut">'+L.length+' línea'+(L.length===1?'':'s')+'</small><b class="num">'+esc(fmt(cartTotal()))+'</b></div><button type="button" class="btn p" data-act="cartPay"'+(L.length?'':' disabled')+'>Cobrar</button></div>';}
SCREENS.mostrador.view=function(){const top=facTop();const cats=S.cats.filter(c=>S.items.some(i=>i.catId===c.id&&!i.archived&&i.sellable));
 return pageHead('Venta de mostrador','Accesorios y repuestos que se venden sin orden de reparación. Descuentan stock y entran a la caja.')
  +(!openSession()?'<div class="alert warn">'+ic('alert',18)+'La caja está cerrada. <a href="#panel/caja">Abrila</a> para poder cobrar.</div>':'')
  +facBar()+'<div class="fac"><div class="fac-a"><div class="card"><div class="field" style="margin:0"><label for="ct-q" class="sr-only">Buscar artículo o código</label><input type="search" id="ct-q" placeholder="🔎 Buscar o escanear código (F11) · Enter agrega" value="'+esc(UI.cart.q)+'" data-inp="cartQ" autocomplete="off"></div>'
  +(cats.length>1?'<div class="fac-chips" role="group" aria-label="Rubros"><button type="button" class="chip'+(UI.cart.cat?'':' on')+'" data-act="facCat" data-c="">Todos</button>'+cats.map(c=>'<button type="button" class="chip'+(UI.cart.cat===c.id?' on':'')+'" data-act="facCat" data-c="'+c.id+'"><i style="background:'+esc(c.color)+'"></i>'+esc(c.name)+'</button>').join('')+'</div>':'')
  +(top.length&&!UI.cart.q&&!UI.cart.cat?'<h3 class="fac-h">⚡ Más vendidos</h3><div class="fac-g top">'+top.map(i=>facTile(i,1)).join('')+'</div><h3 class="fac-h">Todos los artículos</h3>':'')
  +'<div id="ct-list">'+facGrid()+'</div></div></div><div class="fac-b" id="ct-cart">'+facCart()+'</div></div>'
  +'<div class="card" style="margin-top:16px"><h3>Últimas ventas</h3>'+salesTable()+'</div>';};
SCREENS.mostrador.after=function(){const o=document.querySelector('.fac-mob');if(o)o.remove();document.body.insertAdjacentHTML('beforeend',facMob());const q=$('#ct-q');if(q&&matchMedia('(min-width:900px)').matches)q.focus();};
{const _rv=renderView;renderView=function(){if(UI.screen!=='mostrador'){const o=document.querySelector('.fac-mob');if(o)o.remove();}return _rv.apply(this,arguments);};}
function facRefresh(){const c=$('#ct-cart');if(c)c.innerHTML=facCart();const m=$('.fac-mob');if(m)m.outerHTML=facMob();const b=$('.fac-fbar');if(b)b.outerHTML=facBar();}
INP.cartQ=el=>{UI.cart.q=el.value;const l=$('#ct-list');if(l)l.innerHTML=facGrid();};
ACTS.cartAdd=el=>{const it=getItem(el.dataset.id);if(it.requireStock){const cur=(UI.cart.items.find(x=>x.itemId===it.id)||{qty:0}).qty;if(availOf(it.id)<cur+1){toast('No hay más stock de "'+it.name+'".','bad');return;}}
 const i=UI.cart.items.findIndex(x=>x.itemId===it.id);if(i>=0){UI.cart.items[i].qty+=1;UI.cart.sel=i;}else{UI.cart.items.push({itemId:it.id,qty:1});UI.cart.sel=UI.cart.items.length-1;}facRefresh();};
ACTS.cartDel=el=>{UI.cart.items.splice(+el.dataset.i,1);facRefresh();};
ACTS.cartClear=()=>{UI.cart.items=[];UI.cart.clientId='';facRefresh();};
CHG.cartQty=el=>{const q=parseQty(el.value);const r=UI.cart.items[+el.dataset.i];if(!r)return;if(isNaN(q)||q<=0){toast('La cantidad tiene que ser mayor a cero.','bad');}else{const it=getItem(r.itemId);if(it.requireStock&&availOf(it.id)<q)toast('Sólo hay '+fq(availOf(it.id))+' de "'+it.name+'".','bad');else r.qty=q;}facRefresh();};
ACTS.facSel=el=>{UI.cart.sel=+el.dataset.i;$$('.fac-l').forEach((x,i)=>x.classList.toggle('sel',i===UI.cart.sel));};
ACTS.facCat=el=>{UI.cart.cat=el.dataset.c;renderView();};
ACTS.fkPay=el=>{UI.cart.method=el.dataset.m;if(UI.cart.items.length)ACTS.cartPay();else{facRefresh();toast('Medio elegido: '+METHODS[UI.cart.method]+'. Agregá artículos y cobrá con F12.');}};
ACTS.fkCli=()=>{const s=$('#ct-c');if(s){s.focus();s.scrollIntoView({block:'center'});}};
ACTS.fkQty=()=>{const i=$('#fq-'+UI.cart.sel);if(i){i.focus();i.select();}else toast('Agregá un artículo primero.');};
ACTS.fkDel=()=>{if(!UI.cart.items.length)return;UI.cart.items.splice(UI.cart.sel,1);facRefresh();};
ACTS.fkSearch=()=>{const q=$('#ct-q');if(q){q.focus();q.select();}};
ACTS.cartPay=()=>{
  if(!openSession()){toast('La caja está cerrada. Abrila para poder cobrar.','bad');return;}
  if(!UI.cart.items.length){toast('Agregá al menos un artículo.','bad');return;}
  const total=cartTotal();const c=UI.cart.clientId?getClient(UI.cart.clientId):null;const items=UI.cart.items.map(r=>({itemId:r.itemId,qty:r.qty}));
  payModal({title:'Cobrar venta de mostrador',amount:total,client:c,allowCc:true,pre:UI.cart.method,note:items.length+' artículo'+(items.length>1?'s':''),
    onSubmit:(lines,key)=>saleCreate({items,clientId:UI.cart.clientId||null,lines,key}),onDone:()=>{UI.cart.items=[];UI.cart.clientId='';UI.cart.q='';renderView();}});
};
/* lector de códigos / Enter en el buscador: código exacto o único resultado → al ticket */
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||!e.target||e.target.id!=='ct-q')return;e.preventDefault();const q=e.target.value.trim().toLowerCase();if(!q)return;
 const ex=S.items.find(i=>!i.archived&&i.sellable&&String(i.sku).toLowerCase()===q);const l=facList();const it=ex||(l.length===1?l[0]:null);
 if(it){ACTS.cartAdd({dataset:{id:it.id}});e.target.value='';UI.cart.q='';const g=$('#ct-list');if(g)g.innerHTML=facGrid();}else toast(l.length?'Hay varios artículos: tocá el que corresponde.':'No se encontró «'+e.target.value+'».','bad');});
/* teclas F: sólo en la venta de mostrador; en la ventana de cobro F12 confirma */
document.addEventListener('keydown',e=>{if(UI.screen!=='mostrador')return;const m=/^F(\d{1,2})$/.exec(e.key);if(!m)return;const n=+m[1];if(n<1||n>12)return;e.preventDefault();
 const dl=document.querySelectorAll('.ov .modal');const dlg=dl[dl.length-1];if(dlg){if(n===12){const b=[...dlg.querySelectorAll('button')].find(b=>/Confirmar cobro/.test(b.textContent));if(b)b.click();}return;}
 const k=FK_ST[n-1];if(ACTS[k.act])ACTS[k.act]({dataset:{m:k.m||''}});});
