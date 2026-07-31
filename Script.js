(function(){
"use strict";
 
/* =====================================================================
   SOUND ENGINE — sonidos 8-bit sintetizados (Web Audio API).
   todo se genera con osciladores según lo que me explicaron
===================================================================== */
const Sound = (function(){
  let ctx = null;
  let enabled = true;
  function getCtx(){
    if(!ctx){
      try{ ctx = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; }
    }
    if(ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, delay, glideTo){
    if(!enabled) return;
    const c = getCtx(); if(!c) return;
    const t0 = c.currentTime + (delay||0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, t0);
    if(glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0+dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol!==undefined?vol:0.08, t0+0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0+dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t0); osc.stop(t0+dur+0.02);
  }
  return {
    setEnabled(v){ enabled = v; },
    isEnabled(){ return enabled; },
    click(){ tone(720,0.045,'square',0.06); },
    open(){ tone(392,0.06,'square',0.07,0); tone(523,0.08,'square',0.07,0.06); tone(659,0.1,'square',0.07,0.12); },
    close(){ tone(659,0.06,'square',0.06,0); tone(523,0.06,'square',0.06,0.05); tone(392,0.09,'square',0.06,0.1); },
    error(){ tone(160,0.15,'sawtooth',0.08,0); tone(120,0.2,'sawtooth',0.08,0.08); },
    type(){ tone(300+Math.random()*140,0.02,'square',0.03); },
    place(){ tone(220,0.05,'triangle',0.09); tone(440,0.04,'triangle',0.06,0.03); },
    success(){ tone(523,0.08,'square',0.07,0); tone(659,0.08,'square',0.07,0.08); tone(784,0.12,'square',0.07,0.16); },
    step(){ tone(120+Math.random()*40,0.05,'triangle',0.05); }
  };
})();
 
/* =====================================================================
   STORAGE — persistencia mediante window.storage (personal, no compartido)
===================================================================== */
const Store = {
  async get(key, fallback){
    try{
      const r = await window.storage.get(key, false);
      if(r && typeof r.value !== 'undefined') return JSON.parse(r.value);
      return fallback;
    }catch(e){ return fallback; }
  },
  async set(key, value){
    try{ await window.storage.set(key, JSON.stringify(value), false); }catch(e){ /* ignore */ }
  }
};

/* ==============================
   ICONOS SVG — bloques pixelados 
================================*/
function px(cells, size){
    const s = size||8;
    const scale = 32/s;
    let rects= '';
    const palette = px.palette;
  for(let y=0;y<cells.length;y++){
    for(let x=0;x<cells[y].length;x++){
        const c = cells[y][x];
        if(c==='.'||c===' ') continue;
      const color = palette[c] || c;
      rects += `<rect x="${x*scale}" y="${y*scale}" width="${scale}" height="${scale}" fill="${color}"/>`;
    }
  }
 return `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
}
px.palette = {
  g:'#6FA83C', G:'#5C8F30', d:'#8A5A34', D:'#5E3E22', s:'#9A9A9A', S:'#6E6E6E',
  w:'#B98A4E', W:'#6E4E28', b:'#4A2E14', p:'#F4E9CE', P:'#D8C79A', r:'#C43C2E',
  R:'#7A241A', k:'#222222', o:'#E8C13C', O:'#A9861F', c:'#5CE1E6', C:'#2B9DA1',
  n:'#3A3A3A', h:'#DCC8A0', x:'#FFFFFF', a:'#9CA3AF', A:'#5B6470', e:'#7A4B25'
};
 
const ICONS = {
  explorer: px([
    'GGGGGGGG','ggggggGg','ggggggGg','ddddddDd','dPPPPPPd','dPdPdPPd','dPPPdPPd','ddddddDd'
  ]),
  notepad: px([
    '.wwwwww.','.pppppw.','.pPPPpw.','.pxxxpw.','.pPPPpw.','.pxxxpw.','.pppppw.','.wwwwww.'
  ]),
  calc: px([
    'nnnnnnnn','ncccccxn','nnnnnnnn','nsnsnsnn','nnnnnnnn','nsnsnsnn','nnnnnnnn','nsnsonnn'
  ]),
  terminal: px([
    'kkkkkkkk','k......k','kg.gk..k','k.g.k..k','kg.gk..k','k......k','kggggg.k','kkkkkkkk'
  ]),
  paint: px([
    '..wwww..','.wPPPPw.','wPrPoPPw','wPPcPPPw','wPPoPgPw','.wPPPPw.','..wwww..','...ww...'
  ]),
  settings: px([
    '..sSSs..','.SssssS.','SssOOssS','SsOsOsOsS'.slice(0,8),'SssOOssS','.SssssS.','..sSSs..','........'
  ]),
  folder: px([
    '........','.OOOO...','OoooooOO','OoooooooO','OoooooooO','OoooooooO','OOOOOOOOO','........'.slice(0,8)
  ]),
  file: px([
    '.xxxxx..','.xPPPx..','.xPPPx..','.xPPPx..','.xPPPx..','.xPPPx..','.xxxxx..','........'
  ]),
  chest: px([
    '........','wwwwwwww','wDDDDDDw','wDoDDoDw'.replace('DoDDoDw','DoDDoDw'),'wDDDDDDw','wDDDDDDw','wwwwwwww','........'
  ]),
  book: px([
    '........','.rrrrr..','.rxxxr..','.rxxxr..','.rxxxr..','.rxxxr..','.rrrrr..','........'
  ]),
  clockicon: px([
    '..sSSs..','.SxxxxS.','SxxOxxxS'.slice(0,8),'SxxOOxxS'.slice(0,8),'SxxxxxxS'.slice(0,8),'.SxxxxS.','..sSSs..','........'
  ])
};
/* =====================================================================
   IMÁGENES REALES DE ICONOS (carpeta "capturasOS")
  estan incrustadas en base 64,
  así que este archivo HTML sigue siendo un único archivo portable
  Si en el futuro quiero reemplazar un icono, 
  solo cambio el valor base64 correspondiente.
===================================================================== */
const ICON_DATA = {
    explorer: 'icons/explorer.png',
    book:'icons/book.png',
    calc:'icons/calc.png',
    chest:'icons/chest.png',
    clockicon:'icons/clockicon.png',
    file:'icons/file.png',
    folder:'icons/folder.png',
    notepad:'icons/notepad.png',
    paint:'icons/paint.png',
    settings:'icons/settings.png',
    start:'icons/start.png',
    terminal:'icons/terminal.png'
};
window.iconFallback=function(imgEl, name){
  const svg=ICONS[name] || ICONS.file;
  const span=document.createElement('span');
  span.innerHTML=svg;
  imgEl.replaceWith(span.firstElementChild);
};
function iconHTML(name){
  if(ICON_DATA[name]){
    return `<img src="${ICON_DATA[name]}" alt="${name}" draggable="false" onerror="window.iconFallback(this,'${name}')">`;
  }
  return ICONS[name] || ICONS.file;
}
 
/* =====================================================================
   WINDOW MANAGER
===================================================================== */
const WM = {
  windows: {},
  zTop: 20,
  container: document.getElementById('windows-container'),
  hotbar: document.getElementById('hotbar'),
 
  open(appId, opts){
    if(this.windows[appId]){
      this.restore(appId);
      this.focus(appId);
      return this.windows[appId];
    }
    Sound.open();
    const def = APPS[appId];
    const winEl = document.createElement('div');
    winEl.className = 'win focused';
    winEl.style.left = (opts && opts.x) || (60 + Object.keys(this.windows).length*24) + 'px';
    winEl.style.top = (opts && opts.y) || (60 + Object.keys(this.windows).length*20) + 'px';
    winEl.style.width = (def.w||420)+'px';
    winEl.style.height = (def.h||320)+'px';
    winEl.innerHTML = `
      <div class="win-titlebar" data-role="drag">
        <div class="win-title">${iconHTML(def.icon)}<span>${def.title}</span></div>
        <div class="win-controls">
          <div class="win-btn" data-act="min">_</div>
          <div class="win-btn" data-act="max">□</div>
          <div class="win-btn close" data-act="close">X</div>
        </div>
      </div>
      <div class="win-body" data-role="body"></div>
      <div class="win-resize" data-role="resize"></div>
    `;
    this.container.appendChild(winEl);
    const body = winEl.querySelector('[data-role="body"]');
    def.render(body, appId);
 
    this.windows[appId] = { el: winEl, minimized:false, maximized:false, prevRect:null };
    this._wire(winEl, appId);
    this.focus(appId);
    this._addHotbarSlot(appId);
    return this.windows[appId];
  },
 
  close(appId){
    const w = this.windows[appId];
    if(!w) return;
    Sound.close();
    w.el.remove();
    delete this.windows[appId];
    const slot = this.hotbar.querySelector(`[data-app="${appId}"]`);
    if(slot) slot.remove();
  },
 
  minimize(appId){
    const w = this.windows[appId]; if(!w) return;
    w.minimized = true; w.el.classList.add('minimized');
    Sound.click();
    const slot = this.hotbar.querySelector(`[data-app="${appId}"]`);
    if(slot) slot.classList.remove('active');
  },
 
  restore(appId){
    const w = this.windows[appId]; if(!w) return;
    w.minimized = false; w.el.classList.remove('minimized');
  },
 
  toggleMax(appId){
    const w = this.windows[appId]; if(!w) return;
    Sound.click();
    if(!w.maximized){
      w.prevRect = { l:w.el.style.left, t:w.el.style.top, wd:w.el.style.width, ht:w.el.style.height };
      w.el.style.left='0px'; w.el.style.top='0px';
      w.el.style.width='100%'; w.el.style.height='calc(100% - 0px)';
      w.maximized = true;
    } else {
      w.el.style.left=w.prevRect.l; w.el.style.top=w.prevRect.t;
      w.el.style.width=w.prevRect.wd; w.el.style.height=w.prevRect.ht;
      w.maximized = false;
    }
  },
 
  focus(appId){
    Object.keys(this.windows).forEach(id=>{
      this.windows[id].el.classList.toggle('focused', id===appId);
    });
    const w = this.windows[appId]; if(!w) return;
    w.el.style.zIndex = ++this.zTop;
    this.restore(appId);
    this.hotbar.querySelectorAll('.hb-slot[data-app]').forEach(s=>s.classList.remove('active'));
    const slot = this.hotbar.querySelector(`[data-app="${appId}"]`);
    if(slot) slot.classList.add('active');
  },
 
  _addHotbarSlot(appId){
    const def = APPS[appId];
    const slot = document.createElement('div');
    slot.className = 'hb-slot active';
    slot.dataset.app = appId;
    slot.innerHTML = iconHTML(def.icon);
    slot.title = def.title;
    slot.addEventListener('click', ()=>{
      const w = this.windows[appId];
      if(!w) return;
      Sound.click();
      if(w.minimized){ this.restore(appId); this.focus(appId); }
      else if(w.el.classList.contains('focused')){ this.minimize(appId); }
      else { this.focus(appId); }
    });
    this.hotbar.insertBefore(slot, this.hotbar.firstChild.nextSibling ? this.hotbar.children[1] : null);
  },
 
  _wire(winEl, appId){
    const self = this;
    winEl.addEventListener('mousedown', ()=> self.focus(appId));
    // controls
    winEl.querySelector('[data-act="close"]').addEventListener('click', (e)=>{ e.stopPropagation(); self.close(appId); });
    winEl.querySelector('[data-act="min"]').addEventListener('click', (e)=>{ e.stopPropagation(); self.minimize(appId); });
    winEl.querySelector('[data-act="max"]').addEventListener('click', (e)=>{ e.stopPropagation(); self.toggleMax(appId); });
 
    // drag
    const bar = winEl.querySelector('[data-role="drag"]');
    let dragging=false, sx=0, sy=0, ox=0, oy=0;
    bar.addEventListener('mousedown', (e)=>{
      if(e.target.closest('.win-btn')) return;
      dragging=true; sx=e.clientX; sy=e.clientY;
      const rect = winEl.getBoundingClientRect();
      ox=rect.left; oy=rect.top;
      e.preventDefault();
    });
    window.addEventListener('mousemove', (e)=>{
      if(!dragging) return;
      const w = self.windows[appId]; if(w && w.maximized) return;
      const nx = ox + (e.clientX-sx), ny = Math.max(0, oy + (e.clientY-sy));
      winEl.style.left = nx+'px'; winEl.style.top = ny+'px';
    });
    window.addEventListener('mouseup', ()=>{ dragging=false; });
 
    // resize
    const rs = winEl.querySelector('[data-role="resize"]');
    let resizing=false, rsx=0, rsy=0, rw=0, rh=0;
    rs.addEventListener('mousedown', (e)=>{
      resizing=true; rsx=e.clientX; rsy=e.clientY;
      rw = winEl.offsetWidth; rh = winEl.offsetHeight;
      e.preventDefault(); e.stopPropagation();
    });
    window.addEventListener('mousemove', (e)=>{
      if(!resizing) return;
      winEl.style.width = Math.max(280, rw + (e.clientX-rsx)) + 'px';
      winEl.style.height = Math.max(180, rh + (e.clientY-rsy)) + 'px';
    });
    window.addEventListener('mouseup', ()=>{ resizing=false; });
  }
};
 
/* =====================================================================
   TOAST
===================================================================== */
function toast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._h);
  toast._h = setTimeout(()=> t.classList.remove('show'), 1800);
}
 
/* =====================================================================
   APP REGISTRY 
===================================================================== */
const APPS = {};
function APPS_REGISTER(id, def){ APPS[id] = def; }
 
/* =====================================================================
   APP: EXPLORADOR DE ARCHIVOS (sistema de archivos falso persistente)
===================================================================== */
const FE = {
  key: 'craftos:fs',
  root: null,
  path: [],
  async load(){
    this.root = await Store.get(this.key, {
      type:'folder', name:'Mundo', children:{
        'Notas.txt': {type:'file', name:'Notas.txt', content:'¡Bienvenido a CraftOS!'},
        'Construcciones': {type:'folder', name:'Construcciones', children:{}},
        'Recursos': {type:'folder', name:'Recursos', children:{}}
      }
    });
  },
  async save(){ await Store.set(this.key, this.root); },
  getCurrent(){
    let node = this.root;
    for(const p of this.path) node = node.children[p];
    return node;
  }
};
 
APPS_REGISTER('explorer', {
  title:'Explorador', icon:'explorer', w:460, h:340,
  render: async (body, appId)=>{
    await FE.load();
    body.innerHTML = `
      <div class="fe-wrap">
        <div class="app-toolbar">
          <button class="mc-btn" data-act="back">⟵ Atrás</button>
          <button class="mc-btn" data-act="newfolder">+ Carpeta</button>
          <button class="mc-btn" data-act="newfile">+ Archivo</button>
        </div>
        <div class="fe-path"></div>
        <div class="fe-list"></div>
      </div>`;
    const pathEl = body.querySelector('.fe-path');
    const listEl = body.querySelector('.fe-list');
 
    function renderList(){
      const node = FE.getCurrent();
      pathEl.textContent = '/' + FE.path.join('/');
      listEl.innerHTML = '';
      Object.values(node.children).sort((a,b)=> a.type===b.type ? a.name.localeCompare(b.name) : (a.type==='folder'?-1:1))
        .forEach(child=>{
          const item = document.createElement('div');
          item.className = 'fe-item';
          item.innerHTML = `${iconHTML(child.type==='folder'?'folder':'file')}<span>${child.name}</span>`;
          item.addEventListener('dblclick', ()=>{
            Sound.click();
            if(child.type==='folder'){
              FE.path.push(child.name);
              renderList();
            } else {
              openTextViewer(child);
            }
          });
          item.addEventListener('click', ()=> Sound.click());
          listEl.appendChild(item);
        });
    }
 
    function openTextViewer(fileNode){
      const winId = 'file_'+fileNode.name+'_'+Date.now();
      APPS_REGISTER(winId, {
        title: fileNode.name, icon:'notepad', w:360, h:280,
        render(b){
          b.innerHTML = `<textarea class="mc-input"></textarea>`;
          const ta = b.querySelector('textarea');
          ta.value = fileNode.content || '';
          ta.addEventListener('input', ()=>{ fileNode.content = ta.value; FE.save(); });
        }
      });
      WM.open(winId);
    }
 
    body.querySelector('[data-act="back"]').addEventListener('click', ()=>{
      Sound.click();
      if(FE.path.length){ FE.path.pop(); renderList(); }
    });
    body.querySelector('[data-act="newfolder"]').addEventListener('click', ()=>{
      const name = prompt('Nombre de la carpeta:');
      if(!name) return;
      Sound.place();
      FE.getCurrent().children[name] = {type:'folder', name, children:{}};
      FE.save(); renderList();
    });
    body.querySelector('[data-act="newfile"]').addEventListener('click', ()=>{
      const name = prompt('Nombre del archivo:');
      if(!name) return;
      Sound.place();
      FE.getCurrent().children[name] = {type:'file', name, content:''};
      FE.save(); renderList();
    });
 
    renderList();
  }
});
 
/* =====================================================================
   APP: BLOC DE NOTAS
===================================================================== */
APPS_REGISTER('notepad', {
  title:'Libro y Pluma', icon:'notepad', w:380, h:320,
  render: async (body)=>{
    body.style.padding='0';
    body.innerHTML = `<div class="app-toolbar"><button class="mc-btn" data-act="save">Guardar</button><span style="font-size:14px;margin-left:6px;color:#555" data-role="status"></span></div>
    <div style="padding:10px;height:calc(100% - 44px)"><textarea class="mc-input" placeholder="Escribe tus notas de construcción..."></textarea></div>`;
    const ta = body.querySelector('textarea');
    const status = body.querySelector('[data-role="status"]');
    ta.value = await Store.get('craftos:notepad', '');
    ta.addEventListener('keydown', ()=> Sound.type());
    body.querySelector('[data-act="save"]').addEventListener('click', async ()=>{
      Sound.success();
      await Store.set('craftos:notepad', ta.value);
      status.textContent = 'Guardado ✓';
      setTimeout(()=> status.textContent='', 1500);
    });
  }
});
 
/* =====================================================================
   APP: CALCULADORA
===================================================================== */
APPS_REGISTER('calc', {
  title:'Calculadora', icon:'calc', w:280, h:380,
  render:(body)=>{
    body.style.padding='8px';
    body.innerHTML = `<div class="calc-wrap">
      <div class="calc-screen">0</div>
      <div class="calc-grid"></div>
    </div>`;
    const screen = body.querySelector('.calc-screen');
    const grid = body.querySelector('.calc-grid');
    let expr = '';
    const keys = ['7','8','9','/','4','5','6','*','1','2','3','-','0','.','=','+','C'];
    keys.forEach(k=>{
      const b = document.createElement('div');
      b.className = 'calc-key' + (['/','*','-','+'].includes(k)?' op':'') + (k==='='?' eq':'');
      b.textContent = k;
      b.style.gridColumn = (k==='C')?'span 4':'span 1';
      b.addEventListener('click', ()=>{
        Sound.click();
        if(k==='C'){ expr=''; }
        else if(k==='='){
          try{
            if(!/^[0-9+\-*/.\s]+$/.test(expr)) throw new Error('bad');
            expr = String(Function('"use strict";return ('+expr+')')());
          }catch(e){ Sound.error(); expr='Error'; }
        } else {
          expr = (expr==='Error'?'':expr) + k;
        }
        screen.textContent = expr || '0';
      });
      grid.appendChild(b);
    });
  }
});
 
/* =====================================================================
   APP: TERMINAL (bloque de comandos)
===================================================================== */
APPS_REGISTER('terminal', {
  title:'Bloque de Comandos', icon:'terminal', w:460, h:320,
  render:(body)=>{
    body.style.padding='0';
    body.innerHTML = `<div class="term-wrap">
      <div class="term-log" data-role="log">CraftOS Terminal v1.0
Escribe "help" para ver comandos disponibles.
</div>
      <div class="term-line">&gt;<input class="term-input" data-role="input" autocomplete="off" spellcheck="false"></div>
    </div>`;
    const log = body.querySelector('[data-role="log"]');
    const input = body.querySelector('[data-role="input"]');
    function println(s){ log.textContent += s + '\n'; body.scrollTop = body.scrollHeight; }
    const cmds = {
      help(){ println('Comandos: help, echo <texto>, time, date, clear, whoami, sound on/off, say <texto>'); },
      echo(args){ println(args.join(' ')); },
      time(){ println(new Date().toLocaleTimeString()); },
      date(){ println(new Date().toLocaleDateString()); },
      clear(){ log.textContent=''; },
      whoami(){ println('Steve (Constructor)'); },
      sound(args){
        if(args[0]==='off'){ Sound.setEnabled(false); println('Sonido desactivado.'); }
        else { Sound.setEnabled(true); println('Sonido activado.'); Sound.click(); }
      },
      say(args){ println('📢 ' + args.join(' ')); Sound.success(); }
    };
    input.addEventListener('keydown', (e)=>{
      Sound.type();
      if(e.key==='Enter'){
        const raw = input.value.trim();
        println('> ' + raw);
        const [cmd, ...args] = raw.split(' ');
        if(cmds[cmd]) cmds[cmd](args);
        else if(raw) { println('Comando no reconocido: ' + cmd); Sound.error(); }
        input.value='';
      }
    });
    body.addEventListener('click', ()=> input.focus());
    setTimeout(()=> input.focus(), 50);
  }
});
 
/* =====================================================================
   APP: LIENZO DE PÍXELES
===================================================================== */
APPS_REGISTER('paint', {
  title:'Lienzo de Bloques', icon:'paint', w:420, h:420,
  render: async (body)=>{
    const GRID = 16, CELL = 16;
    body.style.padding='8px';
    body.innerHTML = `<div class="paint-wrap">
      <div class="app-toolbar" style="padding:0 0 6px 0;background:none;border:none;">
        <button class="mc-btn" data-act="clear">Limpiar</button>
        <button class="mc-btn" data-act="save">Guardar</button>
      </div>
      <div class="paint-palette"></div>
      <canvas id="paint-canvas" width="${GRID*CELL}" height="${GRID*CELL}"></canvas>
    </div>`;
    const palette = ['#6FA83C','#7A5230','#8A8A8A','#C43C2E','#5CE1E6','#E8C13C','#F4E9CE','#242015','#B98A4E','#4A2E14'];
    const palEl = body.querySelector('.paint-palette');
    let current = palette[0];
    palette.forEach((c,i)=>{
      const sw = document.createElement('div');
      sw.className = 'swatch' + (i===0?' selected':'');
      sw.style.background = c;
      sw.addEventListener('click', ()=>{
        Sound.click();
        current = c;
        palEl.querySelectorAll('.swatch').forEach(s=>s.classList.remove('selected'));
        sw.classList.add('selected');
      });
      palEl.appendChild(sw);
    });
    const canvas = body.querySelector('#paint-canvas');
    const ctx = canvas.getContext('2d');
    let grid = await Store.get('craftos:paint', null);
    if(!grid){ grid = Array.from({length:GRID},()=>Array(GRID).fill('#ffffff')); }
    function draw(){
      for(let y=0;y<GRID;y++) for(let x=0;x<GRID;x++){
        ctx.fillStyle = grid[y][x];
        ctx.fillRect(x*CELL,y*CELL,CELL,CELL);
      }
    }
    let painting=false;
    function paintAt(e){
      const r = canvas.getBoundingClientRect();
      const x = Math.floor((e.clientX-r.left)/CELL), y = Math.floor((e.clientY-r.top)/CELL);
      if(x<0||y<0||x>=GRID||y>=GRID) return;
      grid[y][x] = current;
      ctx.fillStyle = current; ctx.fillRect(x*CELL,y*CELL,CELL,CELL);
    }
    canvas.addEventListener('mousedown', (e)=>{ painting=true; Sound.place(); paintAt(e); });
    canvas.addEventListener('mousemove', (e)=>{ if(painting) paintAt(e); });
    window.addEventListener('mouseup', ()=>{ painting=false; });
    body.querySelector('[data-act="clear"]').addEventListener('click', ()=>{
      Sound.click();
      grid = Array.from({length:GRID},()=>Array(GRID).fill('#ffffff'));
      draw();
    });
    body.querySelector('[data-act="save"]').addEventListener('click', async ()=>{
      Sound.success();
      await Store.set('craftos:paint', grid);
      toast('Lienzo guardado');
    });
    draw();
  }
});
 
/* =====================================================================
   APP: AJUSTES
===================================================================== */
APPS_REGISTER('settings', {
  title:'Ajustes (Yunque)', icon:'settings', w:340, h:280,
  render: async (body)=>{
    const settings = await Store.get('craftos:settings', {sound:true, night:false});
    Sound.setEnabled(settings.sound);
    applyNight(settings.night);
    body.innerHTML = `
      <div class="set-row"><span>Sonido</span><button class="mc-btn" data-act="sound">${settings.sound?'ON':'OFF'}</button></div>
      <div class="set-row"><span>Modo noche</span><button class="mc-btn" data-act="night">${settings.night?'Noche':'Día'}</button></div>
      <div class="set-row"><span>Reiniciar mundo (borra archivos)</span><button class="mc-btn" data-act="reset">Reset</button></div>
    `;
    body.querySelector('[data-act="sound"]').addEventListener('click', async (e)=>{
      settings.sound = !settings.sound;
      Sound.setEnabled(settings.sound);
      Sound.click();
      e.target.textContent = settings.sound?'ON':'OFF';
      await Store.set('craftos:settings', settings);
    });
    body.querySelector('[data-act="night"]').addEventListener('click', async (e)=>{
      settings.night = !settings.night;
      Sound.click();
      applyNight(settings.night);
      e.target.textContent = settings.night?'Noche':'Día';
      await Store.set('craftos:settings', settings);
    });
    body.querySelector('[data-act="reset"]').addEventListener('click', async ()=>{
      if(!confirm('¿Borrar todos los archivos guardados?')) return;
      Sound.error();
      await Store.set('craftos:fs', null);
      toast('Mundo reiniciado. Reabre el explorador.');
    });
  }
});
function applyNight(isNight){
  document.getElementById('desktop').classList.toggle('night', !!isNight);
}
 
/* =====================================================================
   BOOT SEQUENCE
===================================================================== */
const bootMsgs = ['Cargando chunks...', 'Generando terreno...', 'Colocando bloques...', 'Encendiendo antorchas...', 'Invocando aldeanos...', '¡Listo!'];
function boot(){
  const bar = document.getElementById('boot-bar');
  const msg = document.getElementById('boot-msg');
  let pct = 0, mi = 0;
  const iv = setInterval(()=>{
    pct += 8 + Math.random()*10;
    if(pct>100) pct=100;
    bar.style.width = pct+'%';
    if(pct > (mi+1)*(100/bootMsgs.length) && mi < bootMsgs.length-1){ mi++; msg.textContent = bootMsgs[mi]; }
    if(pct>=100){
      clearInterval(iv);
      setTimeout(()=>{
        document.getElementById('boot').style.opacity='0';
        setTimeout(()=> document.getElementById('boot').remove(), 500);
        Sound.success();
      }, 300);
    }
  }, 140);
}
 
/* =====================================================================
   DESKTOP DECOR (clouds + stars)
===================================================================== */
function buildDecor(){
  const decor = document.getElementById('sky-decor');
  for(let i=0;i<6;i++){
    const c = document.createElement('div');
    c.className='cloud';
    const w = 60+Math.random()*80, h=18+Math.random()*10;
    c.style.width=w+'px'; c.style.height=h+'px';
    c.style.top = (10+Math.random()*40)+'%';
    c.style.left = (Math.random()*100)+'%';
    c.style.animation = `drift ${40+Math.random()*30}s linear infinite`;
    decor.appendChild(c);
  }
  for(let i=0;i<40;i++){
    const s = document.createElement('div');
    s.className='star';
    s.style.top=(Math.random()*60)+'%';
    s.style.left=(Math.random()*100)+'%';
    decor.appendChild(s);
  }
  const style = document.createElement('style');
  style.textContent = `@keyframes drift{from{transform:translateX(0)}to{transform:translateX(-120vw)}}`;
  document.head.appendChild(style);
}
 
/* =====================================================================
   DESKTOP ICONS + START MENU + CLOCK
===================================================================== */
const APP_ORDER = ['explorer','notepad','calc','terminal','paint','settings'];
 
function buildIcons(){
  const wrap = document.getElementById('icons');
  APP_ORDER.forEach(id=>{
    const def = APPS[id];
    const el = document.createElement('div');
    el.className='icon'; el.tabIndex=0;
    el.innerHTML = `<div class="slot">${iconHTML(def.icon)}</div><span>${def.title}</span>`;
    el.addEventListener('dblclick', ()=> WM.open(id));
    el.addEventListener('keydown', (e)=>{ if(e.key==='Enter') WM.open(id); });
    wrap.appendChild(el);
  });
}
 
function buildStartMenu(){
  const grid = document.getElementById('craft-grid');
  const slots = 9;
  for(let i=0;i<slots;i++){
    const id = APP_ORDER[i];
    const slot = document.createElement('div');
    slot.className='craft-slot';
    if(id){
      const def = APPS[id];
      slot.innerHTML = `${iconHTML(def.icon)}<div class="tip">${def.title}</div>`;
      slot.addEventListener('click', ()=>{
        Sound.click();
        WM.open(id);
        closeStart();
      });
    }
    grid.appendChild(slot);
  }
}
 
function openStart(){ document.getElementById('start-menu').classList.add('open'); }
function closeStart(){ document.getElementById('start-menu').classList.remove('open'); }
 
function buildHotbarStart(){
  const startSlot = document.createElement('div');
  startSlot.className = 'hb-slot start';
  ICONS.start = px([
    '........','.PPPPPP.','.PoPPoP.','.PPPPPP.','.PoooPPP','.PPPPPP.','.PPPPPP.','........'
  ]);
  startSlot.innerHTML = iconHTML('start');
  startSlot.title = 'Inicio';
  startSlot.addEventListener('click', (e)=>{
    e.stopPropagation();
    Sound.click();
    const sm = document.getElementById('start-menu');
    sm.classList.contains('open') ? closeStart() : openStart();
  });
  WM.hotbar.appendChild(startSlot);
  document.addEventListener('click', (e)=>{
    const sm = document.getElementById('start-menu');
    if(sm.classList.contains('open') && !sm.contains(e.target) && e.target!==startSlot && !startSlot.contains(e.target)){
      closeStart();
    }
  });
}
 
function tickClock(){
  const el = document.getElementById('clock');
  function upd(){
    const d = new Date();
    el.textContent = d.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
  }
  upd(); setInterval(upd, 1000*15);
}
 
/* =====================================================================
   INIT
===================================================================== */
window.addEventListener('DOMContentLoaded', async ()=>{
  const settings = await Store.get('craftos:settings', {sound:true, night:false});
  Sound.setEnabled(settings.sound);
  applyNight(settings.night);
 
  buildDecor();
  buildIcons();
  buildHotbarStart();
  buildStartMenu();
  tickClock();
  boot();
 
  // primer clic para desbloquear audio en navegadores
  document.body.addEventListener('click', ()=>{}, {once:true});
 
  WM.open('explorer', {x:'80px', y:'70px'});
});
 
})();
