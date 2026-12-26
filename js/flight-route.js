(function(F){
  'use strict';
  const legs=[
    ['BRIEF','aerolingua',['What does “Line up and wait” mean?','دستور <bdi>Line up and wait</bdi> چه معنایی دارد؟'],
      ['Hold short','Enter and line up','Take off'],1,['Enter the assigned runway, line up and wait. This is not a takeoff clearance.','وارد باند تعیین‌شده شوید، در راستای آن قرار بگیرید و منتظر بمانید. این مجوز برخاست نیست.']],
    ['LOAD','loadmaster',['Move cargo aft. Which way does the CG shift?','اگر همان بار را عقب ببریم، مرکز ثقل به کدام سمت می‌رود؟'],
      ['Forward','Aft','No change'],1,['The longer arm increases the moment. Total mass stays the same.','با افزایش بازوی بار، گشتاور بیشتر می‌شود. جرم کل ثابت است.']],
    ['LIFT','aerolab',['A low-speed airflow enters a narrower passage. What happens to speed?','در جریان کم‌سرعت، با تنگ شدن مجرا سرعت چگونه تغییر می‌کند؟'],
      ['Increases','Decreases'],0,['At constant density and steady mass flow, a smaller area requires a higher speed.','با چگالی و دبی جرمی ثابت، کم شدن سطح مقطع باعث افزایش سرعت می‌شود.']],
    ['CLIMB','climb-lab',['A ridge is close. In still air, which matters most?','در هوای آرام برای عبور از مانع نزدیک کدام مهم‌تر است؟'],
      ['Rate · Vy','Angle · Vx'],1,['Vx gives the most height per horizontal distance. Vy maximizes height per time.','در <bdi>Vx</bdi> بیشترین ارتفاع در مسافت معین و در <bdi>Vy</bdi> بیشترین ارتفاع در زمان معین به دست می‌آید.']],
    ['NAVIGATE','radial-hunter',['Turn the nose without moving. Does the radial change?','اگر موقعیت ثابت باشد، با چرخش دماغه رادیال تغییر می‌کند؟'],
      ['Yes','No'],1,['A radial runs FROM the station to your position, independent of heading.','رادیال از ایستگاه به موقعیت شماست و به سمت دماغه بستگی ندارد.']]
  ];
  let selected=0;
  function loadExercise(container,text){
    container.innerHTML=`<div class="cargo">
      <strong>Illustrative values</strong><p>700 kg @ 1.00 m + 100 kg box</p>
      <svg viewBox="0 0 300 100" aria-hidden="true">
        <path d="M24 68H276M25 63V73M275 63V73" stroke="#9db0c3" stroke-width="2"/>
        <rect id="box" y="26" width="36" height="36" rx="4" fill="#22d3ee"/>
        <rect x="70" y="66" width="20" height="8" fill="#4ade80"/>
        <path id="balance" fill="#ffb547" d="M0 75L-8 92H8Z"/>
        <text x="6" y="17" fill="white">FWD</text><text x="260" y="17" fill="white">AFT</text>
      </svg>
      <label for="cargo-arm">Box arm <output id="arm-value"></output></label>
      <input type="range" id="cargo-arm" min="0.5" max="3" value="1" step="0.1">
      <div role="status" id="cg-value"></div><small>CG limits: 0.950 to 1.150 m</small>
    </div>`;
    const arm=container.querySelector('input');
    arm.oninput=()=>{
      const x=arm.valueAsNumber,cg=(700+100*x)/800;
      const inside=cg>=0.95 && cg<=1.15;
      container.querySelector('#box').setAttribute('x',25+(x-0.5)*100-18);
      container.querySelector('#balance').setAttribute('transform',`translate(${25+(cg-0.5)*100} 0)`);
      container.querySelector('#arm-value').textContent=x.toFixed(2)+' m';
      const status=container.querySelector('#cg-value');
      status.dataset.limit=inside?'inside':'outside';
      status.innerHTML=`<strong>CG ${cg.toFixed(3)} m</strong>`+(inside?text('Within limits','در محدودهٔ فرضی'):text('Outside limits: move the box forward.','خارج از محدوده؛ جعبه را به جلو ببرید.'));
    };
    arm.oninput();
  }
  F.flightRoute=()=>`<section id="flight" tabindex="-1"><h2>One flight, five decisions.</h2>
    <div class="waypoints" role="tablist" aria-label="Flight route">${legs.map(([name,id],i)=>`<button role="tab" id="leg-${i}" aria-controls="decision"><span>0${i+1}</span>${name}<small>${F.getGame(id).name}</small></button>`).join('')}<svg aria-hidden="true" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="var(--cyan)"/><path d="M32 20L30 18 23 17 17 7H14L17 18 10 19 7 15H5L6 20 5 25H7L10 21 17 22 14 33H17L23 23 30 22Z" fill="var(--bg)"/></svg></div>
    <div id="decision" role="tabpanel"></div></section>`;
  F.mountRoute=function(text,image,launch,initial){
    const panel=document.getElementById('decision');
    const tabs=[...document.querySelectorAll('#flight [role=tab]')];
    function show(index){
      selected=index;
      tabs[0].parentElement.style.setProperty('--leg',index);
      tabs.forEach((tab,i)=>{tab.tabIndex=i===index?0:-1;tab.setAttribute('aria-selected',String(i===index))});
      const [,id,question,answers,right,why]=legs[index], game=F.getGame(id);
      panel.setAttribute('aria-labelledby',`leg-${index}`);
      panel.innerHTML=`<div class="leg-art">${image(game)}</div><div class="leg-body">
        <div class="kicker">${game.subject}</div><h3>${game.name}</h3>
        ${text(...question)}<div class="leg-options">${answers.map((a,i)=>`<button class="btn btn-outline" data-choice="${i}">${a}</button>`).join('')}</div>
        <div class="reason" role="status"></div>
        <div class="leg-actions"><a href="#game/${id}/flight">Briefing →</a><button class="jump">Play ↗</button></div></div>`;
      panel.querySelector('.jump').onclick=()=>launch(id);
      const choices=panel.querySelectorAll('[data-choice]');
      for(const choice of choices)choice.onclick=()=>{
        const correct=+choice.dataset.choice===right;
        choices.forEach(b=>{b.disabled=true});
        choice.setAttribute('aria-pressed','true');
        choice.textContent+=' · Your call';
        choices[right].textContent+=' ✓';
        choices[right].classList.add('answer-key');
        panel.querySelector('.reason').innerHTML=`<strong>${correct?'Correct':'Answer: '+answers[right]}</strong>${text(...why)}<button class="jump">Try again</button>`;
        panel.querySelector('.reason button').onclick=()=>{show(index);panel.querySelector('[data-choice]').focus()};
        if(id==='loadmaster'){
          const art=panel.querySelector('.leg-art');
          loadExercise(art,text);
          art.querySelector('input').focus({preventScroll:true});
        }
      };
    }
    tabs.forEach((tab,i)=>{
      tab.onclick=()=>show(i);
      tab.onkeydown=e=>{
        const next={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:4}[e.key];
        if(next===undefined)return;
        e.preventDefault();show((next+tabs.length)%tabs.length);tabs[selected].focus();
      };
    });
    const index=legs.findIndex(([,id])=>id===initial);
    show(index<0?selected:index);
  };
})(window.FlightLab);
