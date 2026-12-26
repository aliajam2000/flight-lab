(function (F) {
  'use strict';
  const digits = n => String(Math.round(n) % 360).padStart(3,'0');
  const plane = '<path fill="currentColor" d="M0 -25Q3 -24 3 -16L4 -7 24 0V5L3 3 2 16 10 20V23L0 21 -10 23V20L-2 16 -3 3 -24 5V0L-4 -7 -3 -16Q-3 -24 0 -25"/>';
  F.cdi = function (live=false) {
    // OBS 090 is at the top of the compass card, not north.
    const ticks = Array.from({length:72},(_,i)=>`<path transform="rotate(${i*5})" d="M0 -136v${i%6===0?13:i%2?5:9}"/>`).join('');
    const labels = ['N','3','6','E','12','15','S','21','24','W','30','33'].map((label,i)=>
      `<text transform="rotate(${i*30-90})" y="-101">${label}</text>`).join('');
    const dots = [-5,-4,-3,-2,-1,1,2,3,4,5].map(n=>`<circle cx="${n*14}" r="2.6"/>`).join('');
    return `<svg class="cdi" viewBox="-150 -150 300 300" aria-hidden="true">
      <circle r="146" fill="#07111e" stroke="#446078" stroke-width="2"/>
      <g stroke="#bdd1de" stroke-width="1.5">${ticks}</g>
      <g fill="#eaf2f8" text-anchor="middle" font-size="19" font-weight="600">${labels}</g>
      <path fill="#ffb547" d="M-9 -147H9L0 -132Z"/>
      <circle r="91" fill="#112436" stroke="#314c63"/><g fill="#bcd1df">${dots}</g>
      <circle r="8" fill="none" stroke="#eaf2f8" stroke-width="2"/>
      <path ${live?'id="needle"':''} d="M0 -56V56" stroke="#22d3ee" stroke-width="4" stroke-linecap="round"/>
      <text ${live?'id="vor-flag"':''} y="77" text-anchor="middle" font-size="15" fill="#eaf2f8">FROM</text></svg>`;
  };
  F.hero = text => `<section id="vor-bench" aria-labelledby="flight-title">
    <div class="intro"><div class="kicker">FLIGHT LAB / 01</div><h1 id="flight-title" lang="en">Learn flying by<br><em>making the call.</em></h1>
    ${text('Five playable aviation subjects. Start with radio navigation.','پنج موضوع هوانوردی را تمرین کنید. از ناوبری رادیویی شروع کنید.')}
    <button class="jump" data-nav="labs">Skip to games ↓</button></div>
    <div class="instruments" dir="ltr" lang="en">
      <div class="map-wrap"><svg id="vor-map" viewBox="0 0 400 400">
        <defs><pattern id="chart-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#1a3449"/></pattern></defs>
        <rect width="400" height="400" fill="url(#chart-grid)"/>
        <g fill="none" stroke="#345268" stroke-dasharray="4 5"><circle cx="200" cy="200" r="160"/><circle cx="200" cy="200" r="80"/><path d="M200 20V380M20 200H380"/></g>
        <g fill="#bdd1df" font-size="16" text-anchor="middle"><text x="200" y="24">N</text><text x="200" y="389">S</text><text x="18" y="206">W</text><text x="382" y="206">E</text></g>
        <path stroke="#ffb547" stroke-width="2" stroke-dasharray="7 4" d="M200 200H360"/>
        <text fill="#ffb547" font-size="16" x="276" y="157">R-090</text>
        <line id="bearing" x1="200" y1="200" stroke="#22d3ee" stroke-width="2"/>
        <path d="M180 200L190 183H210L220 200L210 217H190Z" fill="#0d1b2d" stroke="white" stroke-width="2"/>
        <circle cx="200" cy="200" r="5" fill="white"/><text x="184" y="242" fill="white" font-size="16">VOR</text>
        <g id="trainer" tabindex="0" role="application" aria-label="Aircraft. Drag or use arrow keys. Hold Shift for larger steps.">
          <circle r="31" fill="#0b3449" stroke="#22d3ee" stroke-width="2"/><g id="nose">${plane}</g></g>
      </svg><strong id="radial"></strong></div>
      <div class="gauge"><strong>OBS 090°</strong>${F.cdi(true)}<span id="cdi-reading"></span>
      <label for="hdg">Heading <output id="heading-value">070°</output></label><input type="range" id="hdg" min="0" max="359" value="70" disabled></div>
    </div>
    <div class="task"><div class="task-line"><strong id="phase"></strong><button id="vor-reset">Reset</button></div>
      <div id="instruction" aria-live="polite"></div><span class="sr-vor" aria-live="polite" id="announcement"></span>
      <div id="predictions" hidden><button class="btn btn-outline" data-predict="moves">Needle moves</button><button class="btn btn-outline" data-predict="stays">Needle stays</button></div>
      <div id="finish" hidden><button class="btn btn-primary" data-launch="radial-hunter">Play Radial Hunter ↗</button><button class="jump" id="whole-flight">See the whole flight ↓</button></div>
    </div></section>`;

  F.mountHero = function (text) {
    const get = id=>document.getElementById(id);
    const root=get('vor-bench'), map=get('vor-map'), trainer=get('trainer'), heading=get('hdg');
    const key='flightlab.vor.explored';
    let x,y,timer,pointer,choice,offset;
    function stage(name){
      root.dataset.stage=name;
      const finished=name==='done';
      get('predictions').hidden=name==='find';
      get('finish').hidden=!finished;
      heading.disabled=name==='find'||name==='predict';
      trainer.setAttribute('tabindex',name==='find'?'0':'-1');
      get('vor-reset').textContent=finished?'Try again':'Reset';
      get('phase').textContent={find:'Find your radial',predict:'Predict',reveal:'Act',done:'See why'}[name];
      const message={
        find:['Drag the aircraft onto Radial 090.','هواپیما را روی رادیال ۰۹۰ بکشید. با کلیدهای جهت هم می‌توانید حرکت کنید.'],
        predict:['On R-090. Turn the nose: what will the needle do?','روی رادیال ۰۹۰ هستید. با چرخش دماغه، عقربه چه می‌کند؟'],
        reveal:['Move the heading slider. Watch the needle.','لغزندهٔ سمت دماغه را حرکت دهید و عقربه را ببینید.'],
        done:['CDI shows where you are, not where you point.','با مسیر انتخابی ثابت، انحراف از مسیر به موقعیت بستگی دارد، نه جهت دماغه.']
      }[name];
      get('instruction').innerHTML=text(...message)+(name==='find'?'<small>Arrow keys · Shift for larger steps</small>':'');
      for(const button of root.querySelectorAll('[data-predict]')){
        button.disabled=name!=='predict';
        button.setAttribute('aria-pressed',String(button.dataset.predict===choice));
        const stays=button.dataset.predict==='stays';
        button.textContent=(stays?'Needle stays':'Needle moves')+(finished&&stays?' ✓':'')+(choice===button.dataset.predict?' · Your call':'');
      }
      if(name==='predict' && matchMedia('(max-width:639px)').matches){
        get('predictions').scrollIntoView({block:'nearest'});
      }
    }
    function draw(){
      const {radial,distance,flag,needle}=F.Vor.position(x,y);
      trainer.setAttribute('transform',`translate(${x} ${y})`);
      get('bearing').setAttribute('x2',x);get('bearing').setAttribute('y2',y);
      get('radial').textContent=distance<20?'Station · OFF':`R-${digits(radial)}`;
      get('needle').setAttribute('transform',`translate(${needle*70} 0)`);
      get('vor-flag').textContent=flag;
      get('cdi-reading').textContent=flag==='OFF'?'OFF · No guidance':`${flag} · ${Math.abs(needle)<0.00001?'Centered':needle<0?'Left':'Right'}`;
      return flag==='FROM'&&Math.abs(radial-90)<=2;
    }
    function move(a,b){
      if(root.dataset.stage!=='find')return;
      x=Math.min(365,Math.max(35,a));y=Math.min(365,Math.max(35,b));
      if(!draw()){clearTimeout(timer);timer=null;return}
      if(timer)return;
      timer=setTimeout(()=>{
        if(!root.isConnected)return;
        x=Math.max(x,220);y=200;draw();stage('predict');
        if(document.activeElement===trainer)root.querySelector('[data-predict]').focus({preventScroll:true});
      },500);
    }
    function point(event){return new DOMPoint(event.clientX,event.clientY).matrixTransform(map.getScreenCTM().inverse())}
    trainer.onpointerdown=e=>{
      if(root.dataset.stage!=='find'||!e.isPrimary||e.button!==0)return;
      pointer=e.pointerId;trainer.setPointerCapture(pointer);
      const p=point(e);offset=[x-p.x,y-p.y];
    };
    trainer.onpointermove=e=>{if(pointer===e.pointerId){const p=point(e);move(p.x+offset[0],p.y+offset[1])}};
    trainer.onlostpointercapture=()=>{pointer=null};
    trainer.onkeydown=e=>{
      const vector={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(!vector)return;
      e.preventDefault();const step=e.shiftKey?20:5;
      move(x+step*vector[0],y+step*vector[1]);
    };
    trainer.onkeyup=()=>{get('announcement').textContent=get('radial').textContent+' '+get('cdi-reading').textContent};
    for(const button of root.querySelectorAll('[data-predict]'))button.onclick=()=>{
      choice=button.dataset.predict;stage('reveal');heading.focus({preventScroll:true});
    };
    function rotate(){
      get('nose').setAttribute('transform',`rotate(${heading.value})`);
      get('heading-value').textContent=digits(+heading.value)+'°';
    }
    heading.oninput=()=>{
      rotate();
      if(root.dataset.stage==='reveal'&&heading.value!=='70'){
        stage('done');
        try{localStorage.setItem(key,choice)}catch{/* Optional local exploration marker. */}
      }
    };
    function start(saved){
      clearTimeout(timer);timer=null;choice=saved;
      x=200+125*Math.cos(40*Math.PI/180);y=saved?200:200+125*Math.sin(40*Math.PI/180);
      heading.value=saved?160:70;rotate();draw();stage(saved?'done':'find');
    }
    get('vor-reset').onclick=()=>{try{localStorage.removeItem(key)}catch{}start(null);trainer.focus({preventScroll:true})};
    get('whole-flight').onclick=()=>{const route=get('flight');route.focus({preventScroll:true});route.scrollIntoView()};
    let saved;
    try{saved=localStorage.getItem(key)}catch{}
    start(['moves','stays'].includes(saved)?saved:null);
  };
})(window.FlightLab);
