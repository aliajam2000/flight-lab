(function(F){
'use strict';
let state=F.Storage.load(),language='en';
try{if(localStorage.getItem('flightlab.language')==='fa')language='fa'}catch{}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],main=$('#appMain'),toast=$('#toast');
const copy={
 en:{play:'Play',progress:'My Progress',profile:'Profile',explorePlans:'Explore plans',libraryTitle:'Less Interface. More Flying.',librarySub:'Choose a simulation to start or continue your training.',ready:'Ready to start',launches:'launches',open:'Open lab',details:'Details',back:'All simulations',whatLearn:'What you’ll explore',overview:'Overview',training:'Interactive aviation learning, at your own pace.',noAccount:'Your training, your way',guest:'Your progress is stored on this device. No account is connected.',membership:'Membership',free:'Free access',memberNote:'Your Flight Lab profile is local to this browser.',accountStatus:'Account status',notConnected:'Not connected',trainingRecord:'Training record',totalLaunches:'Total lab launches',activeLabs:'Labs opened',mastery:'Skill mastery',notMeasured:'Not yet measured',masteryNote:'External labs do not send verified mission results to Flight Lab. Mastery appears when progress data is available.',recent:'Recent activity',noActivity:'No lab launches yet. Pick a simulation to begin.',achievements:'Achievements',noAchievements:'No achievements yet. Launch a lab to begin your record.',plansTitle:'Unlock Full Training',plansSub:'Choose a single simulation or unlock all five Flight Labs.',individual:'Individual Game Access',allAccess:'Flight Lab All Access',preview:'Preview',previewNote:'Plans are a frontend preview. No purchase or premium access is activated.',perMonth:'/ month',choose:'Preview plan',popular:'MOST POPULAR',payment:'Payment & verification',pending:'Preview only',paymentNote:'This is a payment interface preview. No payment has been submitted or verified.',selectedPlan:'Selected plan',paymentSteps:'Verification steps',step1:'Choose a plan',step2:'Complete payment through an official Flight Lab channel',step3:'Submit payment details for manual verification',unavailable:'Secure payment verification is not connected yet.',continue:'Continue',selectPlan:'Select a plan first',profileTitle:'Your pilot profile',settings:'SETTINGS',sound:'Sound',soundNote:'Reserved for the shell and future native games',reducedMotion:'Reduced motion',motionNote:'Minimize interface animation',progressData:'Progress data',export:'EXPORT JSON',import:'IMPORT JSON',reset:'RESET PROGRESS',lab:'LAB',subject:'SUBJECT',skills:'Learning topics',launch:'Launch simulation',external:'External simulation',limited:'Progress link limited',planA:'Individual Lab',planB:'All Access',launchCount:'launches',savedDevice:'Saved on this device',noPremium:'No premium access is active',billing:'Billing',notAvailable:'Unavailable in preview',activity:'Activity',about:'About Flight Lab',next:'Next steps',cancel:'Back to plans',duration1:'1 Month',duration3:'3 Months',duration6:'6 Months',singleDesc:'Full access to all levels and missions inside one selected simulation.',allDesc:'Complete access to Radial Hunter, Loadmaster, Climb Lab, AeroLab, and AeroLingua.',benefitSingle:'All intermediate and advanced levels for 1 game',benefitProgress:'Saved progress and skill mastery tracking',benefitAll:'Every level and scenario across all 5 simulations',benefitAtc:'Full ATC phraseology drills in AeroLingua',benefitTransfer:'Manual bank transfer supported with verification'},
 fa:{play:'بازی',progress:'پیشرفت من',profile:'نمایه',explorePlans:'مشاهدهٔ طرح‌ها',libraryTitle:'رابط کمتر، پرواز بیشتر.',librarySub:'برای شروع یا ادامهٔ آموزش، یک شبیه‌ساز انتخاب کنید.',ready:'آمادهٔ شروع',launches:'بار اجرا',open:'ورود به آزمایشگاه',details:'جزئیات',back:'همهٔ شبیه‌سازها',whatLearn:'موضوعات آموزشی',overview:'نمای کلی',training:'آموزش تعاملی هوانوردی، با سرعت دلخواه شما.',noAccount:'آموزش به روش شما',guest:'پیشرفت شما در این دستگاه ذخیره می‌شود. حسابی متصل نیست.',membership:'عضویت',free:'دسترسی رایگان',memberNote:'نمایهٔ فلایت‌لب در همین مرورگر ذخیره شده است.',accountStatus:'وضعیت حساب',notConnected:'متصل نیست',trainingRecord:'گزارش آموزش',totalLaunches:'مجموع اجراها',activeLabs:'آزمایشگاه‌های بازشده',mastery:'تسلط بر مهارت‌ها',notMeasured:'هنوز سنجیده نشده',masteryNote:'آزمایشگاه‌های بیرونی نتیجهٔ تأییدشده به فلایت‌لب نمی‌فرستند. تسلط پس از دسترسی به دادهٔ واقعی نمایش داده می‌شود.',recent:'فعالیت اخیر',noActivity:'هنوز آزمایشگاهی اجرا نشده است. برای شروع یک شبیه‌ساز انتخاب کنید.',achievements:'دستاوردها',noAchievements:'هنوز دستاوردی ندارید. برای شروع یک آزمایشگاه اجرا کنید.',plansTitle:'آموزش کامل را باز کنید',plansSub:'یک شبیه‌ساز را انتخاب کنید یا به هر پنج آزمایشگاه دسترسی پیدا کنید.',individual:'دسترسی به یک بازی',allAccess:'دسترسی کامل فلایت‌لب',preview:'پیش‌نمایش',previewNote:'این طرح‌ها پیش‌نمایش رابط هستند. خریدی انجام نمی‌شود و دسترسی ویژه فعال نیست.',perMonth:'در ماه',choose:'پیش‌نمایش طرح',popular:'محبوب‌ترین',payment:'پرداخت و تأیید',pending:'پیش‌نمایش',paymentNote:'این پیش‌نمایش رابط پرداخت است. هیچ پرداختی ارسال یا تأیید نشده است.',selectedPlan:'طرح انتخاب‌شده',paymentSteps:'مراحل تأیید',step1:'یک طرح انتخاب کنید',step2:'از طریق کانال رسمی فلایت‌لب پرداخت کنید',step3:'اطلاعات پرداخت را برای بررسی دستی ارسال کنید',unavailable:'تأیید امن پرداخت هنوز متصل نیست.',continue:'ادامه',selectPlan:'ابتدا یک طرح انتخاب کنید',profileTitle:'نمایهٔ خلبان',settings:'تنظیمات',sound:'صدا',soundNote:'برای پوسته و بازی‌های بومی آینده در نظر گرفته شده',reducedMotion:'حرکت کمتر',motionNote:'کاهش پویانمایی رابط',progressData:'داده‌های پیشرفت',export:'خروجی JSON',import:'ورود JSON',reset:'بازنشانی پیشرفت',lab:'آزمایشگاه',subject:'موضوع',skills:'موضوعات آموزشی',launch:'اجرای شبیه‌ساز',external:'شبیه‌ساز بیرونی',limited:'اتصال پیشرفت محدود است',launchCount:'بار اجرا',savedDevice:'ذخیره‌شده در این دستگاه',noPremium:'دسترسی ویژه‌ای فعال نیست',billing:'صورتحساب',notAvailable:'در پیش‌نمایش در دسترس نیست',activity:'فعالیت',about:'دربارهٔ فلایت‌لب',next:'مراحل بعدی',cancel:'بازگشت به طرح‌ها',duration1:'یک ماه',duration3:'سه ماه',duration6:'شش ماه',singleDesc:'دسترسی کامل به همهٔ مراحل و مأموریت‌های یک شبیه‌ساز انتخابی.',allDesc:'دسترسی کامل به Radial Hunter، Loadmaster، Climb Lab، AeroLab و AeroLingua.',benefitSingle:'همهٔ مراحل میانی و پیشرفتهٔ یک بازی',benefitProgress:'ذخیرهٔ پیشرفت و سنجش مهارت',benefitAll:'همهٔ مراحل و سناریوها در هر پنج شبیه‌ساز',benefitAtc:'تمرین کامل مکالمات رادیویی در AeroLingua',benefitTransfer:'پشتیبانی از انتقال بانکی و تأیید'}
};
Object.assign(copy.en,{plansSub:'Choose a single simulation or preview all five Flight Labs.',planA:'Individual Game Access',planB:'Flight Lab All Access'});
Object.assign(copy.fa,{plansSub:'یک شبیه‌ساز را انتخاب کنید یا پیش‌نمایش هر پنج آزمایشگاه فلایت‌لب را ببینید.',planA:'دسترسی به یک بازی',planB:'دسترسی کامل فلایت‌لب'});
Object.assign(copy.en,{localPilot:'Flight Lab Learner',localPilotNote:'Your local training profile',manageMembership:'Manage membership',languageLayout:'Language & layout',englishLayout:'English · Left to right',persianLayout:'Persian · Right to left',savedProgress:'Saved progress',noSavedProgress:'No labs launched on this device yet.',lastOpened:'Last opened',launchesSaved:'launches saved locally'});
Object.assign(copy.fa,{localPilot:'هنرجوی فلایت‌لب',localPilotNote:'نمایهٔ آموزشی ذخیره‌شده در این دستگاه',manageMembership:'مدیریت عضویت',languageLayout:'زبان و چیدمان',englishLayout:'انگلیسی · راست‌چین نیست',persianLayout:'فارسی · راست‌چین',savedProgress:'پیشرفت ذخیره‌شده',noSavedProgress:'هنوز آزمایشگاهی در این دستگاه اجرا نشده است.',lastOpened:'آخرین آزمایشگاه',launchesSaved:'بار اجرا در این دستگاه ذخیره شده'});
Object.assign(copy.en,{footerText:'Online labs need internet and open in a new tab. Progress is not synced. For learning only.',payment:'Payment & Verification'});
Object.assign(copy.fa,{footerText:'بازی‌های آنلاین با اینترنت در زبانهٔ جدید باز می‌شوند. پیشرفت همگام نمی‌شود. فقط برای آموزش.',payment:'پرداخت و تأیید'});
const gameFa={
 'radial-hunter':{subject:'ناوبری VOR',description:'با رهگیری رادیال‌های VOR، خواندن نشانگرهای TO/FROM و اصلاح انحراف باد جانبی، در چالش‌های تعاملی مهارت ناوبری رادیویی خود را تقویت کنید.',skills:{vor:'مبانی VOR',radials:'رادیال‌ها',interception:'رهگیری',tracking:'رهگیری مسیر',dme:'فاصله‌یاب DME',adf:'جهت‌یاب ADF',rnav:'ناوبری منطقه‌ای RNAV',rnp:'مسیر موردنیاز RNP'}},
 loadmaster:{subject:'جرم و تعادل',description:'بارگذاری هواپیما را آزمایش کنید و ببینید توزیع جرم چگونه بر جرم و تعادل هواپیما اثر می‌گذارد.',skills:{mass:'جرم',arm:'بازو',moment:'گشتاور',cg:'مرکز ثقل',mac:'وتر آیرودینامیکی متوسط',weights:'جرم‌های پروازی'}},
 'climb-lab':{subject:'عملکرد هواپیما',description:'با آزمایش تعاملی، برای سرعت‌های بهترین زاویه و بهترین نرخ اوج‌گیری درک بهتری بسازید.',skills:{vx:'بهترین زاویه ـ Vx',vy:'بهترین نرخ ـ Vy',gradient:'شیب اوج‌گیری',rate:'نرخ اوج‌گیری'}},
 aerolab:{subject:'اصول پرواز',description:'در تونل باد تعاملی، فیزیک پرواز را تجربه کنید و درک آیرودینامیکی خود را تقویت کنید.',skills:{aoa:'زاویهٔ حمله',lift:'برا',drag:'پسا',stall:'واماندگی',camber:'انحنای بال',flow:'جریان هوا'}},
 aerolingua:{subject:'انگلیسی هوانوردی',description:'واژگان انگلیسی هوانوردی را تمرین کنید.',skills:{vocabulary:'واژگان هوانوردی'}}
};
const achievementFa={'First Flight':['اولین پرواز','نخستین تجربهٔ آموزشی فلایت‌لب را اجرا کردید.'],'Explorer':['کاوشگر','سه تجربهٔ متفاوت فلایت‌لب را اجرا کردید.'],'Three Labs':['سه آزمایشگاه','در سه آزمایشگاه متفاوت تمرین کردید.'],'Perfect Mission':['مأموریت بی‌نقص','در یک مأموریت بومی فلایت‌لب امتیاز کامل گرفتید.'],'Safety First':['ایمنی در اولویت','در یک مأموریت بومی امتیاز کامل ایمنی گرفتید.']};
const gameText=(g,key)=>language==='fa'?(gameFa[g.id]?.[key]||g[key]):g[key];
const skillText=(g,skill)=>language==='fa'?(gameFa[g.id]?.skills?.[skill.id]||skill.name):skill.name;
const t=k=>copy[language][k]||copy.en[k]||k, esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function total(){return Object.values(state.activity.launchCounts).reduce((a,b)=>a+(Number(b)||0),0)}
function image(g){return g.id==='radial-hunter'?F.cdi():`<img src="assets/labs/${g.id}-stitch.png" alt="">`}
const local=(en,fa)=>language==='fa'?fa:en;
const briefings={
 'radial-hunter':[
  ['Tell a VOR radial from a heading.','رادیال VOR را از سمت دماغه تشخیص دهید.'],
  ['Read the aircraft position relative to the station. Turn the nose and check what changes.','موقعیت هواپیما را نسبت به ایستگاه بخوانید. دماغه را بچرخانید و ببینید چه چیزی تغییر می‌کند.'],
  ['A radial points FROM a station. Confusing it with the bearing TO the station reverses the direction.','رادیال از ایستگاه به بیرون است. اگر آن را با جهت به‌سوی ایستگاه اشتباه بگیرید، جهت ۱۸۰ درجه برعکس می‌شود.']],
 loadmaster:[
  ['See how cargo shifts the centre of gravity.','اثر جابه‌جایی بار بر مرکز ثقل را ببینید.'],
  ['Move the same load forward and aft. Predict the shift in CG before checking it.','همان بار را جلو و عقب ببرید. پیش از بررسی، تغییر مکان CG را پیش‌بینی کنید.'],
  ['Equal total mass can produce different moments and different handling characteristics.','با جرم کل یکسان، تغییر بازوی بار می‌تواند گشتاور و رفتار هواپیما را تغییر دهد.']],
 'climb-lab':[
  ['Compare climb angle and climb rate.','زاویه و نرخ اوج‌گیری را مقایسه کنید.'],
  ['Compare Vx and Vy in still air. Look at altitude gained over equal distance, then equal time.','در هوای آرام، ارتفاع کسب‌شده در Vx و Vy را یک بار در مسافت برابر و بار دیگر در زمان برابر مقایسه کنید.'],
  ['The steepest climb (Vx) and the fastest gain in altitude (Vy) answer different questions.','بیشترین زاویهٔ اوج‌گیری با Vx و بیشترین نرخ افزایش ارتفاع با Vy به دست می‌آید.']],
 aerolab:[
  ['See how a narrow passage speeds up airflow.','اثر تنگ شدن مجرا بر سرعت هوا را ببینید.'],
  ['In Airflow, reduce Throat / inlet area from 1.00 to 0.80. Watch speed and mass flow.','در Airflow نسبت سطح گلوگاه به ورودی را از ۱ به ۰٫۸ کاهش دهید. سرعت و دبی جرمی را مقایسه کنید.'],
  ['In this steady, constant-density model, air moves faster through the smaller area to keep mass flow constant.','در این مدل پایا با چگالی ثابت، هوا از مقطع کوچک‌تر سریع‌تر عبور می‌کند تا دبی جرمی ثابت بماند.']],
 aerolingua:[
  ['Connect aviation terms to their meaning.','معنی اصطلاحات هوانوردی را تمرین کنید.'],
  ['Pick a term, recall its meaning, then check it and use it in a sentence.','یک اصطلاح را انتخاب کنید، معنی آن را به یاد بیاورید، بررسی کنید و در جمله به کار ببرید.'],
  ['Recognising technical vocabulary helps you follow English aviation lessons and manuals.','شناخت واژگان تخصصی به خواندن درس‌ها و راهنماهای انگلیسی هوانوردی کمک می‌کند.']]
};
function lessonText(en,fa){
 return `<p lang="en">${en}</p>${language==='fa'?`<p dir="rtl" lang="fa">${fa}</p>`:''}`;
}
function localized(value){
 const safe=esc(value);
 return language==='fa'?safe.replace(/[a-zA-Z]+/g,word=>`<bdi lang="en">${word}</bdi>`):safe;
}
const examples={
 'radial-hunter':['Flight 01: north of AST, enter 0 and press Check.','در پرواز اول، شمال AST هستید. صفر را وارد کنید و Check را بزنید.'],
 loadmaster:['In Lab, move one box aft and compare CG before and after.','در Lab یک جعبه را عقب ببرید و CG را قبل و بعد مقایسه کنید.'],
 aerolab:['Airflow: set the area ratio to 0.80. Look for 1.25× speed.','در Airflow نسبت سطح را روی ۰٫۸ بگذارید و سرعت ۱٫۲۵ برابر را بررسی کنید.'],
 'climb-lab':['Select the obstacle challenge. Try 70 kt in the model, then compare another speed.','عبور از مانع را انتخاب کنید. در مدل، ۷۰ گره را با سرعت دیگری مقایسه کنید.'],
 aerolingua:['Start the first flight. Explain “Runway 12 is closed” before moving on.','اولین پرواز را شروع کنید. پیش از واژهٔ بعدی، معنی جملهٔ مربوط به بسته بودن باند را بگویید.']
};
function card(g){
 const objective=briefings[g.id]?.[0];
 return `<article class="lab-card">
  <button class="lab-cover" data-detail="${g.id}" aria-label="Briefing: ${esc(g.name)}">${image(g)}</button>
  <div class="lab-card-body"><div><h2>${esc(g.name)}</h2><small>${esc(g.subject)}</small></div>
  <p lang="${language}" dir="${language==='fa'?'rtl':'ltr'}">${localized(objective?local(...objective):gameText(g,'description'))}</p>
  <div class="lab-links"><button data-detail="${g.id}">Briefing</button><button data-launch="${g.id}" aria-label="Open ${esc(g.name)} in a new tab">Open ↗</button></div></div></article>`;
}
function library(){
 const games=F.Games.filter(g=>g.status==='playable');
 return `<section class="academy-hero">
  <h1 lang="en">Master Aviation<br><span>by Playing.</span></h1>
  <p dir="auto">${local('Turn flight theory into decisions. Try a manoeuvre, see the result and find out why.','تئوری پرواز را در عمل ببینید. تصمیم بگیرید، نتیجه را بسنجید و دلیلش را کشف کنید.')}</p>
  <div class="lab-actions"><button class="btn btn-primary" data-nav="flight">Try VOR demo →</button><button class="btn btn-outline" data-nav="labs">Explore labs ↓</button></div>
 </section><section id="labs" tabindex="-1"><div class="lab-index"><h2>Flight labs</h2><small dir="auto">${local('Open ↗ launches an online lab in a new tab.','بازی آنلاین با Open در زبانهٔ جدید باز می‌شود.')}</small></div>
 <div class="library-grid">${games.map(card).join('')}</div></section>`;
}
function detail(id){
 const g=F.getGame(id);
 if(!g||g.status!=='playable')return library();
 const [goal,action,why]=(briefings[id]||[]).map(pair=>local(...pair));
 return `<button class="back-link" data-nav="${location.hash.endsWith('/flight')?'flight/'+id:'labs'}">← ${location.hash.endsWith('/flight')?'Back to flight':'All labs'}</button>
 <section class="detail-hero"><div class="detail-image">${image(g)}</div><div class="detail-copy">
 <div class="eyebrow">${esc(g.subject)}</div><h1>${esc(g.name)}</h1>
 <div class="brief" lang="${language}" dir="${language==='fa'?'rtl':'ltr'}"><strong>${localized(goal||gameText(g,'description'))}</strong>
 ${action?`<p>${localized(action)}</p><p><b>${local('Try this:','مثال:')}</b> ${localized(local(...examples[id]))}</p><p><b>${local('Why it matters:','اهمیت این تمرین:')}</b> ${localized(why)}</p>`:''}</div>
 <div class="lab-actions">${id==='radial-hunter'?'<button class="btn btn-primary" data-nav="demo">Try VOR demo →</button>':''}
 <button class="btn ${id==='radial-hunter'?'btn-outline':'btn-primary'}" data-launch="${id}">Open lab ↗</button></div>
 <p dir="auto">${local('Online lab · Opens in a new tab. Close it to return here.','بازی آنلاین در زبانهٔ جدید باز می‌شود. برای بازگشت آن را ببندید.')}</p></div></section>`;
}
function progress(){
 const games=F.Games.filter(g=>g.status==='playable');
 const active=games.filter(g=>state.activity.launchCounts[g.id]>0);
 const unlocked=F.Achievements.getUnlocked(state);
 const activity=active.map(g=>`<div class="activity-item">
  ${image(g)}
  <div class="activity-name"><strong>${esc(g.name)}</strong><span>${esc(g.subject)}</span></div>
  <div class="activity-number"><strong>${Number(state.activity.launchCounts[g.id])}</strong><span>${local('Opens','بار اجرا')}</span></div></div>`).join('');
 const badges=unlocked.map(a=>{
  const translated=language==='fa'?achievementFa[a.name]:null;
  const description=a.id==='three-labs'?local('Opened three different labs.','سه آزمایشگاه متفاوت باز شده است.'):translated?.[1]||a.desc;
  return `<div class="achievement"><span>✦</span><div><strong>${esc(translated?.[0]||a.name)}</strong><small dir="auto">${esc(description)}</small></div></div>`;
 }).join('');
 return `<section class="page-heading compact progress-heading"><h1>${t('progress')}</h1>
 <p dir="auto">${local('This browser records launches, not flight time or performance. Online labs do not send mission results back.','در این مرورگر فقط دفعات باز کردن بازی‌ها ثبت می‌شود، نه ساعت پرواز یا عملکرد. بازی‌های آنلاین نتیجهٔ مأموریت را برنمی‌گردانند.')}</p></section>
 <section class="stats-grid">
 <article class="stat-card stat-highlight"><span>${t('totalLaunches')}</span><strong>${total()}</strong><small>${t('savedDevice')}</small></article>
 <article class="stat-card"><span>${t('activeLabs')}</span><strong>${active.length} / ${games.length}</strong><small>${local('Distinct labs','آزمایشگاه‌های متفاوت')}</small></article>
 <article class="stat-card"><span>${t('mastery')}</span><strong>—</strong><small>${t('notMeasured')}</small></article></section>
 <section class="progress-columns"><article class="surface"><h2>${local('Lab activity','فعالیت در آزمایشگاه‌ها')}</h2>
 ${activity||`<p class="empty-state" dir="auto">${t('noActivity')}</p>`}<button class="btn btn-outline" data-nav="labs">Explore labs</button></article>
 <article class="surface"><h2>${t('achievements')}</h2>${badges||`<p class="empty-state" dir="auto">${t('noAchievements')}</p>`}</article></section>`;
}
function profile(){const last=F.getGame(state.activity.lastGameId),languageName=t(language==='fa'?'persianLayout':'englishLayout');return `<section class="profile-layout"><article class="surface profile-identity"><div class="profile-avatar">✈</div><div class="profile-summary"><h1>${t('localPilot')}</h1><p>${t('localPilotNote')}</p><span>${t('free')} · ${total()} ${t('launches')}</span></div><button class="btn btn-primary" data-nav="plans">${t('manageMembership')}</button></article><section class="surface profile-settings"><div class="profile-setting"><div><strong>${t('membership')}</strong><p>${t('memberNote')}</p></div><span class="profile-pill">${t('free')}</span></div><div class="profile-setting"><div><strong>${t('languageLayout')}</strong><p>${languageName}</p></div><span class="profile-value">${language.toUpperCase()}</span></div><div class="profile-setting"><div><strong>${t('savedProgress')}</strong><p>${last?`${t('lastOpened')}: ${esc(last.name)} · ${total()} ${t('launchesSaved')}`:t('noSavedProgress')}</p></div><span class="profile-value">${total()}</span></div></section><p class="profile-footnote">${t('guest')}</p></section>`}
function planPrice(kind,duration){return ({planA:{1:'$5',3:'$12',6:'$22'},planB:{1:'$12',3:'$30',6:'$54'}})[kind][duration]+' / '+duration+' mo'}
function plans(){const duration=sessionStorage.getItem('flightlab.duration')||'3',items=[['planA','singleDesc',0,['benefitSingle','benefitProgress']],['planB','allDesc',1,['benefitAll','benefitAtc','benefitTransfer']]];return `<section class="page-heading plans-heading"><div><h1>${t('plansTitle')}</h1><p>${t('plansSub')}</p></div><div class="duration-switch" role="group" aria-label="Billing duration">${['1','3','6'].map(d=>`<button data-duration="${d}" class="${d===duration?'selected':''}">${t('duration'+d)}</button>`).join('')}</div></section><p class="preview-inline"><span>ⓘ</span>${t('previewNote')}</p><section class="plans-grid">${items.map(([name,desc,pop,benefits])=>`<article class="plan-card ${pop?'plan-featured':''}">${pop?`<div class="popular-tag">${t('popular')}</div>`:''}<div class="plan-plan-head"><h2>${t(name)}</h2><span class="plan-price">${planPrice(name,duration)}</span></div><p>${t(desc)}</p><ul>${benefits.map(b=>`<li>${t(b)}</li>`).join('')}</ul><button class="btn ${pop?'btn-primary':'btn-outline'}" data-plan="${name}">${pop?t('allAccess'):t('choose')} <span>↗</span></button></article>`).join('')}</section>`}
function payment(){const selected=sessionStorage.getItem('flightlab.plan'),duration=sessionStorage.getItem('flightlab.duration')||'3';return `<button class="back-link" data-nav="plans">← ${t('cancel')}</button><section class="page-heading compact"><div class="eyebrow">FLIGHT LAB <span>·</span> ${t('preview').toUpperCase()}</div><h1>${t('payment')}</h1><p>${t('paymentNote')}</p></section><section class="payment-layout"><article class="surface"><div class="pending-banner"><span class="pending-icon">◷</span><div><strong>${t('pending')}</strong><small>${t('unavailable')}</small></div></div><div class="payment-label"><div class="eyebrow">${t('selectedPlan').toUpperCase()}</div><h2>${selected?`${t(selected)} — ${duration} ${language==='fa'?'ماه':'months'}`:t('selectPlan')}</h2>${selected?`<strong class="payment-amount">${planPrice(selected,duration)}</strong>`:''}</div><div class="payment-line"><span>${t('accountStatus')}</span><strong>${t('notConnected')}</strong></div><div class="payment-line"><span>${t('membership')}</span><strong>${t('noPremium')}</strong></div><button class="btn btn-primary btn-large" data-nav="plans">${t('explorePlans')}</button></article><article class="surface"><div class="eyebrow">${t('paymentSteps').toUpperCase()}</div><h2>${t('next')}</h2>${['step1','step2','step3'].map((k,i)=>`<div class="step"><span>${i+1}</span><p>${t(k)}</p></div>`).join('')}<div class="info-callout"><span>ⓘ</span><p>${t('unavailable')}</p></div></article></section>`}
function demo(inbound=false){
 const question=inbound?local('Which bearing leads back TO the station?','کدام جهت از هواپیما به‌سوی ایستگاه است؟'):local('Which radial is the aircraft on?','هواپیما روی کدام رادیال است؟');
 const position=inbound?local('East of the station','شرق ایستگاه'):local('North of the station','شمال ایستگاه');
 const ticks=Array.from({length:36},(_,i)=>`<path transform="rotate(${i*10})" d="M0 -149v${i%3?5:11}"/>`).join('');
 return `<button class="back-link" data-detail="radial-hunter">← Radial Hunter briefing</button>
 <section class="lesson"><svg viewBox="-190 -190 380 380" role="img" aria-label="${position}, HDG 070°">
 <circle r="150" fill="#0c2133" stroke="#456479"/><circle r="94" fill="none" stroke="#456479" stroke-dasharray="3 6"/>
 <g stroke="#90acbf" stroke-width="2">${ticks}</g>
 <g fill="currentColor" text-anchor="middle" font-size="16"><text y="-162">N</text><text x="168" y="6">E</text><text y="177">S</text><text x="-168" y="6">W</text><text y="32">VOR</text></g>
 <g transform="rotate(${inbound?90:0})"><path stroke="var(--cyan)" stroke-width="3" d="M0 -10V-92"/><path fill="var(--cyan)" d="${inbound?'M-7 -28L0 -15L7 -28':'M-7 -66L0 -79L7 -66'}Z"/>
 <path id="aircraft" transform="translate(0 -94) rotate(${inbound?-20:70})" fill="white" d="M0 -23Q4 -21 3 -6L23 5V9L3 4L2 15L9 20V23L0 21L-9 23V20L-2 15L-3 4L-23 9V5L-3 -6Q-4 -21 0 -23"/></g>
 <circle r="10" fill="#0c2133" stroke="white" stroke-width="2"/><circle r="3" fill="white"/></svg>
 <div><div class="eyebrow">VOR · OFFLINE DEMO / ${inbound?'02':'01'} OF 02</div>
 <h1 dir="auto">${question}</h1><div class="heading-control"><span>${position}</span><bdi>HDG 070°</bdi>${inbound?'':'<button class="btn btn-outline" id="turn">Rotate nose</button>'}</div>
 <div class="choices">${['000','070','090','270'].map(n=>`<button class="btn btn-outline" data-answer="${n}">${n}°</button>`).join('')}</div>
 <p class="result" role="status" dir="auto">${local('Choose a bearing. Follow the arrow, not the nose.','یک جهت انتخاب کنید. به پیکان دقت کنید، نه دماغهٔ هواپیما.')}</p>
 <div class="lab-actions"><button class="btn btn-primary" id="advance" hidden>${inbound?'Replay':'Next →'}</button><button class="btn btn-outline" data-detail="radial-hunter">View lab</button></div>
 <small dir="auto">${local('Concept demo only. No score or flight credit.','فقط برای نمایش مفهوم است. امتیاز یا سابقهٔ پروازی ثبت نمی‌شود.')}</small></div></section>`;
}
function wireDemo(inbound){
 const next=$('#advance'),result=$('.result');
 if(!inbound)$('#turn').onclick=()=>{
  const heading=$('.heading-control bdi').textContent==='HDG 070°'?'160':'070';
  $('#aircraft').setAttribute('transform',`translate(0 -94) rotate(${Number(heading)})`);
  $('.heading-control bdi').textContent=`HDG ${heading}°`;
  $('.lesson svg').setAttribute('aria-label', $('.heading-control span').textContent+`, HDG ${heading}°`);
  if(next.hidden)result.textContent=local('The nose turned, but the position stayed fixed. Did the radial change?','دماغه چرخید اما موقعیت ثابت ماند. آیا رادیال تغییر کرد؟');
 };
 for(const button of $$('[data-answer]'))button.onclick=()=>{
  const answer=button.dataset.answer,correct=answer===(inbound?'270':'000');
  for(const option of $$('[data-answer]'))option.removeAttribute('data-result');
  button.dataset.result=correct?'correct':'retry';
  if(!correct){
   result.textContent=answer==='070'?local('Try again. 070° was the initial heading, not the bearing.','دوباره امتحان کنید. ۰۷۰ جهت اولیهٔ دماغه بود، نه جهت خط بین هواپیما و ایستگاه.'):
    inbound?local('Try again. Start at the aircraft and look west toward the station.','دوباره تلاش کنید. از هواپیما به سمت غرب، یعنی ایستگاه نگاه کنید.'):local('Try again. Start at the station and look north toward the aircraft.','دوباره تلاش کنید. از ایستگاه به سمت شمال، یعنی هواپیما نگاه کنید.');
   return;
  }
  result.textContent=inbound?local('Correct. The 090° radial points east. The reciprocal bearing TO the station is 270°.','درست است. رادیال ۰۹۰ به شرق است؛ جهت معکوس به‌سوی ایستگاه ۲۷۰ درجه است.'):local('Correct. The 000° radial runs north FROM the station, regardless of heading.','درست است. رادیال ۰۰۰ از ایستگاه به شمال می‌رود و به جهت دماغه وابسته نیست.');
  for(const option of $$('[data-answer]'))option.disabled=true;
  next.hidden=false;
  next.focus({preventScroll:true});
 };
 next.onclick=()=>{main.innerHTML=demo(!inbound);wire();wireDemo(!inbound);main.focus()};
}
function route(){
 const [view,id]=(location.hash.slice(1)||'play').split('/');
 const screens={play:library,labs:library,flight:()=>F.hero(lessonText)+F.flightRoute(),demo,progress,profile,plans,payment};
 const activeView=['game','demo','labs','flight'].includes(view)?'play':view;
 main.innerHTML=view==='game'?detail(id):(Object.hasOwn(screens,view)?screens[view]:library)();
 document.documentElement.lang=language;
 document.documentElement.dir='ltr';
 document.body.classList.toggle('language-fa',language==='fa');
 $$('.nav [data-nav],.mobile-nav [data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav===activeView));
 $$('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n)});
 document.title=`Flight Lab · ${view==='game'?(F.getGame(id)?.name||'Academy'):view==='demo'?'VOR demo':activeView==='play'?'Academy':t(view)}`;
 wire();
 if(view==='profile')document.dispatchEvent(new Event('flightlab:profile'));
 if(view==='demo')wireDemo(false);
 if($('#vor-bench')){F.mountHero(lessonText);F.mountRoute(lessonText,image,launch,id)}
 if(view==='labs'||(view==='flight'&&id)){const target=$('#'+view);target.focus({preventScroll:true});target.scrollIntoView()}
 else window.scrollTo({top:0,behavior:'instant'});
}
function launch(id){
 const g=F.getGame(id);
 if(!g||g.status!=='playable')return;
 if(!navigator.onLine){notify(local('Online lab unavailable. Try the VOR demo in Academy.','این بازی به اینترنت نیاز دارد. تمرین VOR در Academy آفلاین است.'));return}
 // A noopener launch can return null even when the browser opened the tab.
 const tab=window.open('about:blank','_blank');
 if(!tab){notify(local('Allow new tabs and try again.','باز شدن زبانهٔ جدید را مجاز کنید و دوباره تلاش کنید.'));return}
 tab.opener=null;
 tab.location.replace(g.launchUrl||g.launchPath);
 state.activity.lastGameId=id;
 state.activity.lastLaunchAt=new Date().toISOString();
 state.activity.launchCounts[id]=(state.activity.launchCounts[id]||0)+1;
 if(!state.activity.launchedGames.includes(id))state.activity.launchedGames.push(id);
 F.Achievements.unlock(state,'first-flight');
 if(state.activity.launchedGames.length>=3){F.Achievements.unlock(state,'explorer');F.Achievements.unlock(state,'three-labs')}
 F.Storage.save(state);
}
function notify(s){toast.textContent=s;toast.hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(()=>toast.hidden=true,4000)}
function wire(){
 $$('[data-nav]').forEach(b=>b.onclick=e=>{
  e.preventDefault();
  if(location.hash==='#'+b.dataset.nav){
   if(b.dataset.nav==='labs')$('#labs').scrollIntoView();
   else window.scrollTo(0,0);
  }else location.hash=b.dataset.nav;
 });
 $$('[data-detail]').forEach(b=>b.onclick=()=>location.hash=`game/${b.dataset.detail}`);
 $$('[data-launch]').forEach(b=>b.onclick=()=>launch(b.dataset.launch));
 $$('[data-plan]').forEach(b=>b.onclick=()=>{sessionStorage.setItem('flightlab.plan',b.dataset.plan);location.hash='payment'});
 $$('[data-duration]').forEach(b=>b.onclick=()=>{sessionStorage.setItem('flightlab.duration',b.dataset.duration);route()});
}
$('#languageBtn').onclick=()=>{
 language=language==='en'?'fa':'en';
 try{localStorage.setItem('flightlab.language',language)}catch{}
 route();
};
$('#settingsBtn').onclick=()=>$('#settingsDialog').showModal();$('#closeSettings').onclick=()=>$('#settingsDialog').close();$('#soundToggle').onclick=()=>{state.settings.sound=!state.settings.sound;F.Storage.save(state);syncSettings()};$('#motionToggle').onclick=()=>{state.settings.reducedMotion=!state.settings.reducedMotion;F.Storage.save(state);syncSettings()};function syncSettings(){$('#soundToggle').setAttribute('aria-pressed',String(state.settings.sound));$('#motionToggle').setAttribute('aria-pressed',String(state.settings.reducedMotion));document.documentElement.classList.toggle('reduce-motion',state.settings.reducedMotion)}syncSettings();
$('#resetBtn').onclick=()=>{
 if(!confirm('Reset all Flight Lab platform progress on this browser?'))return;
 state=F.Storage.reset();
 try{localStorage.removeItem('flightlab.vor.explored')}catch{}
 syncSettings();route();$('#settingsDialog').close();notify('Flight Lab progress reset.');
};
$('#exportBtn').onclick=()=>{const blob=new Blob([F.Storage.exportJSON()],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='flight-lab-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),0)};$('#importBtn').onclick=()=>$('#importFile').click();$('#importFile').onchange=async e=>{try{if(e.target.files[0]){state=F.Storage.importJSON(await e.target.files[0].text());route();notify('Progress imported successfully.')}}catch(err){notify('Import failed: '+err.message)}finally{e.target.value=''}};window.addEventListener('hashchange',route);route();
})(window.FlightLab);
