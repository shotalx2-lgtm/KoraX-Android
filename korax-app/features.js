/* KORAX feature hub. Uses the existing provider adapter and never invents missing stats. */
(() => {
  'use strict';
  Object.assign(IC, {
    trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    'git-compare':'<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M6 9v3a6 6 0 0 0 6 6h3M18 15v-3a6 6 0 0 0-6-6H9"/>',
    'scan-search':'<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="10.5" cy="10.5" r="3.5"/><path d="m13.2 13.2 3 3"/>',
    archive:'<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v12h14V8M10 12h4"/>',
    'message-circle':'<path d="M21 11.5a8.5 8.5 0 0 1-9 8.5 9.8 9.8 0 0 1-4-.8L3 21l1.8-4.2A8.1 8.1 0 0 1 3 11.5 8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5z"/>',
    database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7"/>'
  });
  const esc = value => E(String(value ?? ''));
  const SOURCE_LEAGUES = new Set(['ksa','eng','esp','ita','ger','fra','ned','por','tur','bra','arg','usa','mex','jpn','ucl','uel','lib','wc','afc']);
  const REGIONS = [
    { title: 'أوروبا', flag: '🌍', ids: ['eng','esp','ita','ger','fra','ned','por','tur','ucl','uel'] },
    { title: 'العالم العربي', flag: '🌙', ids: ['ksa','egy','uae','qat','kwt','mar','alg','tun'] },
    { title: 'الأمريكتان', flag: '🌎', ids: ['usa','bra','arg','mex','lib'] },
    { title: 'آسيا وأفريقيا والمنتخبات', flag: '🌏', ids: ['jpn','afc','wc'] }
  ];
  const EXTRA_LEAGUES = [
    ['uae','دوري أدنوك للمحترفين','الإمارات'], ['qat','دوري نجوم قطر','قطر'],
    ['kwt','الدوري الكويتي','الكويت'], ['mar','البطولة الاحترافية','المغرب'],
    ['alg','الرابطة المحترفة الأولى','الجزائر'], ['tun','الرابطة المحترفة الأولى','تونس']
  ];
  let compareMode = 'players', compareA = 0, compareB = 1;
  let archiveOffset = -1;
  let aiLog = [];
  let sourceHealth = null;
  const featureCard = (key, icon, title, desc, badge='') => `
    <button class="fx-card" data-fx-go="${key}">
      <span class="fx-icon">${ic(icon,22)}</span>
      <span class="fx-copy"><b>${title}</b><small>${desc}</small></span>
      ${badge ? `<i class="fx-badge">${badge}</i>` : `<span class="fx-arrow">‹</span>`}
    </button>`;
  const top = (title, desc='') => `<div class="fx-head"><div><h2>${title}</h2>${desc?`<p>${desc}</p>`:''}</div><button class="pl" data-fx-go="more">رجوع</button></div>`;
  const none = message => `<div class="cd c mu">${message}</div>`;
  const dateFor = offset => { const d=new Date(); d.setDate(d.getDate()+offset); return d; };
  const fmtDate = d => d.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});
  const catalog = () => {
    const byId = new Map(LGS.map(row => [row[0], row]));
    EXTRA_LEAGUES.forEach(row => { if (!byId.has(row[0])) byId.set(row[0], [row[0], row[1], 'l']); });
    return byId;
  };
  PG.leagues = async () => {
    const all = catalog();
    const sections = REGIONS.map(region => {
      const rows = region.ids.map(id => all.get(id)).filter(Boolean);
      if (!rows.length) return '';
      return `<h3 class="fx-region">${region.flag} ${region.title}</h3><div class="fx-list">${rows.map(row => {
        const id=row[0], supported=SOURCE_LEAGUES.has(id), current=CUR===id;
        return `<button class="fx-league ${current?'on':''}" ${supported?`data-fx-league="${id}"`:''}>
          <span class="fx-league-logo">${supported?ic('trophy',21):ic('clock',20)}</span>
          <span class="fx-copy"><b>${esc(row[1])}</b><small>${supported?'مدرج في موصل بيانات ESPN':'قيد توسيع تغطية المصادر'}</small></span>
          <i class="fx-state ${supported?'ready':'pending'}">${supported?'متاح للفحص':'قريبًا'}</i>
        </button>`;
      }).join('')}</div>`;
    }).join('');
    return top('الدوريات والبطولات','اختر بطولة لعرض جدولها وهدافيها ومبارياتها. توفر التفاصيل يختلف من بطولة لأخرى.') +
      `<div class="cd fx-note"><b>ملاحظة التغطية</b><p>وجود البطولة في القائمة لا يعني أن كل الإحصائيات أو التشكيلات متاحة لها. لن يعرض KORAX ترتيبًا أو أرقامًا إلا عندما يرجعها المصدر.</p></div>${sections}`;
  };
  PG.clubs = async () => {
    const rows = await gS(CUR).catch(() => []);
    const title = lgn(CUR) || 'البطولة المحددة';
    return top('موسوعة الأندية',`أندية ${title} كما وصلت من جدول المصدر الحالي.`) +
      `<div class="fx-toolbar"><span class="mu">البطولة الحالية: <b>${esc(title)}</b></span><button class="pl" data-fx-go="leagues">تغيير البطولة</button></div>` +
      (rows.length ? `<div class="cd">${rows.map((x,i)=>`<button class="fx-player-row" data-ov="t:${esc(x.name)}">${crest(x.name,42)}<span class="fx-copy"><b>${esc(x.name)}</b><small>${x.p??'—'} مباراة • ${x.pts??'—'} نقطة</small></span><i class="fx-rank">${i+1}</i></button>`).join('')}</div>` : none('لا توجد بيانات ترتيب موثقة لهذه البطولة من المصدر الحالي. جرّب بطولة أخرى من دليل الدوريات.'));
  };
  PG.players = async () => {
    const rows = await gSc(CUR).catch(() => []);
    const title = lgn(CUR) || 'البطولة المحددة';
    return top('موسوعة اللاعبين',`قوائم الهدافين وصانعي اللعب التي يوفرها المصدر في ${title}.`) +
      `<div class="fx-toolbar"><span class="mu">البيانات المتاحة من المصدر</span><button class="pl" data-fx-go="leagues">تغيير البطولة</button></div>` +
      (rows.length ? `<div class="cd">${rows.map((p,i)=>`<button class="fx-player-row" data-ov="p:${esc(p.name)}|${esc(p.team||'')}|${Number(p.goals)||0}|${Number(p.assists)||0}">${pav(p.name,48,p.team)}<span class="fx-copy"><b>${esc(p.name)}</b><small>${esc(p.team||'الفريق غير محدد')}</small></span><span class="fx-stat"><b>${Number(p.goals)||0}</b><small>هدف</small></span><span class="fx-stat"><b>${Number(p.assists)||0}</b><small>صناعة</small></span></button>`).join('')}</div>` : none('لا توجد قائمة لاعبين أو هدافين موثقة لهذه البطولة حاليًا. لن نعرض أسماء أو إحصائيات تجريبية.'));
  };
  PG.compare = async () => {
    const playerMode = compareMode === 'players';
    const rows = playerMode ? await gSc(CUR).catch(()=>[]) : await gS(CUR).catch(()=>[]);
    const label = playerMode ? 'اللاعبون' : 'الأندية';
    if (!rows || rows.length < 2) return top('المقارنة','اختر نوع المقارنة والبطولة أولاً.') +
      `<div class="sg"><button class="${playerMode?'on':''}" data-fx-mode="players">اللاعبون</button><button class="${!playerMode?'on':''}" data-fx-mode="clubs">الأندية</button></div>` +
      none(`لا تتوفر بيانات كافية لمقارنة ${label} في ${esc(lgn(CUR))}. جرّب بطولة أخرى.`);
    compareA = Math.min(compareA, rows.length-1); compareB = Math.min(compareB, rows.length-1);
    if (compareA === compareB) compareB = (compareA+1)%rows.length;
    const a=rows[compareA], b=rows[compareB];
    const name=x=>x.name;
    const metrics = playerMode ? [['الأهداف','goals'],['التمريرات الحاسمة','assists']] : [['النقاط','pts'],['الانتصارات','w'],['المباريات','p'],['فارق الأهداف',null]];
    const value=(x,key)=>key?Number(x[key])||0:(Number(x.gf)||0)-(Number(x.ga)||0);
    const optionsA=rows.map((x,i)=>`<option value="${i}" ${i===compareA?'selected':''}>${esc(name(x))}</option>`).join('');
    const optionsB=rows.map((x,i)=>`<option value="${i}" ${i===compareB?'selected':''}>${esc(name(x))}</option>`).join('');
    return top('المقارنة','المقارنة تعرض فقط الأرقام التي يوفرها مصدر البطولة.') +
      `<div class="sg" style="margin-bottom:12px"><button class="${playerMode?'on':''}" data-fx-mode="players">اللاعبون</button><button class="${!playerMode?'on':''}" data-fx-mode="clubs">الأندية</button></div>
      <div class="cd"><label class="fx-select-label">الأول<select data-fx-compare="a">${optionsA}</select></label><label class="fx-select-label">الثاني<select data-fx-compare="b">${optionsB}</select></label>
      <div class="fx-versus"><div>${playerMode?pav(a.name,54,a.team):crest(a.name,54)}<b>${esc(name(a))}</b></div><strong>VS</strong><div>${playerMode?pav(b.name,54,b.team):crest(b.name,54)}<b>${esc(name(b))}</b></div></div>
      ${metrics.map(([title,key])=>{const av=value(a,key),bv=value(b,key),max=Math.max(av,bv,1);return `<div class="fx-compare-stat"><div><b>${av}</b><span>${title}</span><b>${bv}</b></div><div class="fx-compare-bars"><i style="width:${av/max*50}%"></i><i style="width:${bv/max*50}%"></i></div></div>`}).join('')}</div>
      <div class="fx-source-note">${playerMode?'إحصائيات الهدافين وصناع اللعب':'إحصائيات جدول البطولة'} • ${esc(lgn(CUR))}</div>`;
  };
  PG.scout = async () => {
    const rows = (await gSc(CUR).catch(()=>[])).slice().sort((a,b)=>(Number(b.goals)||0)+(Number(b.assists)||0)-(Number(a.goals)||0)-(Number(a.assists)||0));
    return top('كشاف المواهب','ترتيب استكشافي حسب الأهداف والتمريرات الحاسمة المتاحة فقط؛ لا نستنتج العمر أو المركز دون مصدر.') +
      `<div class="fx-toolbar"><b>${esc(lgn(CUR))}</b><button class="pl" data-fx-go="leagues">تغيير البطولة</button></div>` +
      (rows.length ? `<div class="cd">${rows.slice(0,15).map((p,i)=>`<button class="fx-player-row" data-ov="p:${esc(p.name)}|${esc(p.team||'')}|${Number(p.goals)||0}|${Number(p.assists)||0}"><i class="fx-rank">${i+1}</i>${pav(p.name,44,p.team)}<span class="fx-copy"><b>${esc(p.name)}</b><small>${esc(p.team||'')}</small></span><span class="fx-stat"><b>${Number(p.goals)||0}</b><small>هدف</small></span><span class="fx-stat"><b>${Number(p.assists)||0}</b><small>صناعة</small></span></button>`).join('')}</div>` : none('لا تتوفر بيانات هدافين وصانعي لعب لهذه البطولة حتى الآن.'));
  };
  PG.archive = async () => {
    const day = dateFor(archiveOffset);
    const matches = await gM(day).catch(()=>[]);
    const completed = (matches||[]).filter(m=>m.st==='ft' && m.hs!==null && m.as!==null);
    return top('أرشيف النتائج','نتائج حديثة يرجعها مصدر المباريات. هذا ليس أرشيفًا كاملًا لجميع المواسم.') +
      `<div class="hs" style="margin-bottom:12px">${[-3,-2,-1].map(d=>`<button class="pl ${archiveOffset===d?'on':''}" data-fx-archive="${d}">${fmtDate(dateFor(d))}</button>`).join('')}</div>` +
      (completed.length ? `<div class="cd">${completed.map(m=>`<button class="fx-result" data-ov="m:${esc(m.id)}"><span>${esc(lgn(m.lg)||'')}</span><div>${crest(m.h,32)}<b>${esc(m.h)}</b></div><strong>${m.hs} - ${m.as}</strong><div>${crest(m.a,32)}<b>${esc(m.a)}</b></div></button>`).join('')}</div>` : none(`لم يرجع المصدر نتائج مكتملة في ${fmtDate(day)}. جرّب يومًا آخر.`));
  };
  async function answerQuestion(question) {
    const q=String(question||'').trim();
    if(!q) return 'اكتب سؤالك أولاً.';
    const n=q.toLocaleLowerCase('ar');
    const league=LGS.find(x=>q.includes(x[1])||q.toLocaleLowerCase().includes(String(x[1]).toLocaleLowerCase()));
    const leagueId=league?league[0]:CUR;
    if(/ترتيب|جدول|نقاط|متصدر/.test(n)){
      const rows=await gS(leagueId).catch(()=>[]);
      if(!rows.length)return `لم أجد جدولًا موثقًا لـ ${lgn(leagueId)} من المصدر الحالي.`;
      return `ترتيب ${lgn(leagueId)} حسب البيانات المتاحة:\n`+rows.slice(0,8).map((x,i)=>`${i+1}. ${x.name} — ${x.pts} نقطة`).join('\n');
    }
    if(/هداف|أهداف|صانع|تمريرات|لاعب/.test(n)){
      const rows=await gSc(leagueId).catch(()=>[]);
      if(!rows.length)return `لا توجد قائمة هدافين أو صانعي لعب موثقة لـ ${lgn(leagueId)} حاليًا.`;
      return `أبرز اللاعبين في ${lgn(leagueId)}:\n`+rows.slice(0,8).map((x,i)=>`${i+1}. ${x.name} — ${Number(x.goals)||0} هدف، ${Number(x.assists)||0} صناعة`).join('\n');
    }
    if(/مباراة|مباريات|اليوم|نتيجة/.test(n)){
      const rows=await gM(new Date()).catch(()=>[]);
      if(!rows.length)return 'لم يرجع مصدر المباريات مواجهات لهذا اليوم.';
      return 'المباريات التي رجعها المصدر اليوم:\n'+rows.slice(0,10).map(x=>`${x.h} ${x.st==='ns'?'VS':`${x.hs}-${x.as}`} ${x.a} • ${lgn(x.lg)}`).join('\n');
    }
    return 'أقدر أبحث حاليًا في ترتيب البطولات، قوائم الهدافين وصانعي اللعب، ومباريات اليوم. اسألني مثلًا: ما ترتيب الدوري الإنجليزي؟ أو من هدافو الدوري الإسباني؟';
  }
  PG.assistant = async () => top('مساعد KORAX الكروي','بحث منظم في بيانات المباريات والجداول والهدافين التي يوفرها المصدر الحالي.') +
    `<div class="cd fx-ai"><div class="fx-ai-mark">${ic('message-circle',24)}</div><b>اسأل عن كرة القدم</b><p class="mu">الإجابات هنا مبنية على البيانات المسترجعة، وليست نموذج ذكاء اصطناعي توليديًا بعد.</p>
      <div class="fx-quick"><button class="pl" data-fx-question="ما ترتيب الدوري الحالي؟">ترتيب الدوري</button><button class="pl" data-fx-question="من أبرز الهدافين؟">أبرز الهدافين</button><button class="pl" data-fx-question="ما مباريات اليوم؟">مباريات اليوم</button></div>
      <textarea id="fx-ai-question" class="sb2" rows="3" placeholder="اكتب سؤالك الكروي هنا..."></textarea><button class="bt" data-fx-ask>اسأل KORAX</button>
      <div id="fx-ai-log" class="fx-ai-log">${aiLog.length?aiLog.map(x=>`<div class="fx-msg"><small>${x.who==='user'?'أنت':'KORAX'}</small><p>${esc(x.text).replace(/\n/g,'<br>')}</p></div>`).join(''):'<p class="mu c">ستظهر الإجابة هنا بعد السؤال.</p>'}</div></div>`;
  PG.sources = async () => top('مصادر البيانات','المصادر الموجودة في موصل التطبيق حاليًا، مع بيان حدود كل مصدر.') +
    `<div class="cd">${[
      ['ESPN Public Feeds','المباريات والنتائج والجداول والهدافون وتفاصيل المباراة حسب التغطية. واجهات غير موثقة وقد تتغير.'],
      ['Google News RSS','تجميع أخبار كرة القدم العربية وتقارير الانتقالات مع إظهار الناشر والرابط الأصلي.'],
      ['OpenLigaDB','مصدر احتياطي لجدول الدوري الألماني فقط، وليس مصدرًا عالميًا.']
    ].map(x=>`<div class="fx-source"><b>${x[0]}</b><p>${x[1]}</p></div>`).join('')}
    <p class="mu" style="font-size:12px">بعض الدوريات العربية غير مغطاة في الموصل الحالي، كما أن الصور والتشكيلات والإحصائيات التفصيلية تعتمد على استجابة المصدر وترخيص المحتوى.</p>
    <button class="bt" data-fx-test>اختبار المصادر الآن</button>
    ${sourceHealth?`<div class="fx-health"><b>آخر فحص</b>${sourceHealth.map(x=>`<div><span>${x.name}</span><b>${x.status}</b><small>${x.detail}</small></div>`).join('')}</div>`:''}</div>`;
  const originalMore = PG.more;
  PG.more = async () => {
    const base = originalMore ? await originalMore() : '';
    const marker = '<h2 class="sc">مركز KORAX الذكي</h2>';
    if (base.includes(marker)) return base;
    const hub = `<h2 class="sc">مركز KORAX الذكي</h2>
      <p class="mu" style="font-size:13px;margin:-5px 0 12px">أدوات كرة القدم الجديدة في مكان واحد. البيانات المعروضة تأتي من المصادر المتاحة فقط.</p>
      <div class="fx-grid">${featureCard('leagues','trophy','الدوريات والبطولات','دليل الدوريات حسب المنطقة')}${featureCard('clubs','shield','موسوعة الأندية','قائمة الأندية وبيانات الترتيب')}${featureCard('players','user','موسوعة اللاعبين','قوائم الهدافين وصناع اللعب')}${featureCard('compare','git-compare','المقارنة','قارن ناديين أو لاعبين')}${featureCard('scout','scan-search','كشاف المواهب','ترتيب اللاعبين حسب الأرقام المتاحة')}${featureCard('archive','archive','أرشيف النتائج','النتائج الحديثة من المصدر')}${featureCard('assistant','message-circle','مساعد KORAX','اسأل عن مباريات وترتيب وهدافين')}${featureCard('sources','database','مصادر البيانات','اعرف المصادر وحدود التغطية')}</div>`;
    return base + hub;
  };
  document.addEventListener('click', async event => {
    const el=event.target.closest('[data-fx-go],[data-fx-league],[data-fx-mode],[data-fx-archive],[data-fx-ask],[data-fx-question],[data-fx-test]');
    if(!el)return;
    if(el.dataset.fxGo){P=el.dataset.fxGo;await render();return;}
    if(el.dataset.fxLeague){CUR=el.dataset.fxLeague;P='table';TAB='t';await render();return;}
    if(el.dataset.fxMode){compareMode=el.dataset.fxMode;compareA=0;compareB=1;P='compare';await render();return;}
    if(el.dataset.fxArchive){archiveOffset=Number(el.dataset.fxArchive);P='archive';await render();return;}
    if(el.dataset.fxQuestion){const input=document.querySelector('#fx-ai-question');if(input){input.value=el.dataset.fxQuestion;input.focus();}return;}
    if(el.hasAttribute('data-fx-ask')){
      const input=document.querySelector('#fx-ai-question');const q=input&&input.value.trim();if(!q)return;
      aiLog.push({who:'user',text:q});aiLog.push({who:'bot',text:'جارٍ البحث في بيانات المصدر...'});P='assistant';await render();
      const answer=await answerQuestion(q);aiLog.pop();aiLog.push({who:'bot',text:answer});await render();return;
    }
    if(el.hasAttribute('data-fx-test')){
      el.disabled=true;el.textContent='جارٍ الاختبار...';
      const checks=await Promise.allSettled([gS(CUR),gSc(CUR),gN(CUR),gM(new Date())]);
      sourceHealth=[
        {name:'الجداول',status:checks[0].status==='fulfilled'&&checks[0].value?.length?'وصلت بيانات':'لا توجد بيانات',detail:`${checks[0].status==='fulfilled'?(checks[0].value||[]).length:0} فريق`},
        {name:'الهدافون',status:checks[1].status==='fulfilled'&&checks[1].value?.length?'وصلت بيانات':'لا توجد بيانات',detail:`${checks[1].status==='fulfilled'?(checks[1].value||[]).length:0} لاعب`},
        {name:'الأخبار',status:checks[2].status==='fulfilled'&&checks[2].value?.length?'وصلت بيانات':'لا توجد بيانات',detail:`${checks[2].status==='fulfilled'?(checks[2].value||[]).length:0} خبر`},
        {name:'مباريات اليوم',status:checks[3].status==='fulfilled'&&checks[3].value?.length?'وصلت بيانات':'لا توجد بيانات',detail:`${checks[3].status==='fulfilled'?(checks[3].value||[]).length:0} مباراة`}
      ];P='sources';await render();return;
    }
  });
  document.addEventListener('change', async event => {
    const el=event.target;
    if(el.matches('[data-fx-compare="a"]')){compareA=Number(el.value);P='compare';await render();}
    if(el.matches('[data-fx-compare="b"]')){compareB=Number(el.value);P='compare';await render();}
  });
  const style=document.createElement('style');
  style.textContent=`
    .fx-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:18px}
    .fx-card{display:flex;align-items:center;gap:10px;min-height:86px;text-align:start;background:var(--s2);border:1px solid var(--ln);border-radius:18px;padding:11px;color:var(--ink)}
    .fx-icon{width:38px;height:38px;border-radius:13px;background:#c6ff1a18;color:var(--lm);display:grid;place-items:center;flex:none}
    .fx-copy{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.fx-copy b{font-size:14px}.fx-copy small{font-size:11px;color:var(--mu);line-height:1.4}
    .fx-arrow,.fx-badge{color:var(--lm);font-size:18px;flex:none}.fx-badge{font-size:10px;border:1px solid var(--ln);border-radius:9px;padding:2px 5px}
    .fx-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:6px 0 14px}.fx-head h2{font-size:23px;margin:0}.fx-head p{font-size:13px;color:var(--mu);margin:3px 0 0;line-height:1.6}
    .fx-note{margin-bottom:14px;border-color:#c6ff1a40}.fx-note p{font-size:12px;color:var(--mu);line-height:1.7;margin:5px 0 0}
    .fx-region{margin:18px 0 8px}.fx-list{display:grid;gap:7px}.fx-league{display:flex;align-items:center;gap:10px;text-align:start;width:100%;padding:11px;border:1px solid var(--ln);border-radius:17px;background:var(--s2);color:var(--ink)}.fx-league.on{border-color:var(--lm)}.fx-league-logo{width:37px;height:37px;border-radius:12px;background:#c6ff1a16;color:var(--lm);display:grid;place-items:center;flex:none}.fx-state{font-style:normal;font-size:10px;white-space:nowrap}.fx-state.ready{color:var(--lm)}.fx-state.pending{color:var(--mu)}
    .fx-toolbar{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:12px 0}.fx-player-row{width:100%;display:flex;align-items:center;gap:10px;text-align:start;padding:11px 4px;border:0;border-bottom:1px solid var(--ln);background:transparent;color:var(--ink)}.fx-player-row:last-child{border:0}.fx-rank{font-style:normal;color:var(--lm);font-weight:900;min-width:22px;text-align:center}.fx-stat{text-align:center;min-width:33px}.fx-stat b{display:block;font-size:17px}.fx-stat small{font-size:10px;color:var(--mu)}
    .fx-select-label{display:block;color:var(--mu);font-size:12px;margin-bottom:10px}.fx-select-label select{display:block;width:100%;margin-top:5px;background:var(--s1);border:1px solid var(--ln);border-radius:12px;color:var(--ink);padding:11px;font:inherit}.fx-versus{display:flex;align-items:center;justify-content:space-around;text-align:center;margin:16px 0;gap:8px}.fx-versus>div{display:grid;justify-items:center;gap:7px;max-width:40%;font-weight:700}.fx-versus strong{color:var(--lm)}.fx-compare-stat{margin:14px 0}.fx-compare-stat>div:first-child{display:flex;justify-content:space-between;align-items:center}.fx-compare-stat>div span{color:var(--mu);font-size:12px}.fx-compare-bars{display:flex;gap:4px;height:7px;margin-top:7px}.fx-compare-bars i{background:var(--lm);border-radius:7px;flex:1}.fx-compare-bars i+ i{background:#87917b}.fx-source-note{font-size:11px;color:var(--mu);text-align:center;margin:10px 0}
    .fx-result{width:100%;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;padding:12px 2px;background:transparent;border:0;border-bottom:1px solid var(--ln);color:var(--ink);text-align:center}.fx-result>span{grid-column:1/-1;text-align:start;color:var(--mu);font-size:11px}.fx-result>div{display:flex;align-items:center;gap:6px;font-size:12px}.fx-result>div:last-child{justify-content:flex-end}.fx-result strong{font-size:17px;color:var(--lm);white-space:nowrap}
    .fx-ai{text-align:start}.fx-ai-mark{width:48px;height:48px;border-radius:16px;background:#c6ff1a18;color:var(--lm);display:grid;place-items:center;margin-bottom:10px}.fx-ai p{font-size:12px;line-height:1.7}.fx-quick{display:flex;gap:7px;flex-wrap:wrap;margin:12px 0}.fx-ai-log{margin-top:14px}.fx-msg{padding:10px 12px;border-radius:15px;background:var(--s2);margin-top:8px;border:1px solid var(--ln)}.fx-msg small{color:var(--lm);font-size:11px}.fx-msg p{white-space:normal;color:var(--ink);margin:4px 0 0;font-size:13px}
    .fx-source{padding:12px 0;border-bottom:1px solid var(--ln)}.fx-source p{font-size:12px;color:var(--mu);line-height:1.7;margin:4px 0 0}.fx-health{margin-top:16px}.fx-health>div{padding:9px 0;border-top:1px solid var(--ln);display:grid;grid-template-columns:1fr auto;gap:3px}.fx-health small{grid-column:1/-1;color:var(--mu)}.fx-health b{font-size:12px;color:var(--lm)}
    @media(max-width:380px){.fx-grid{grid-template-columns:1fr}.fx-card{min-height:74px}}
  `;
  document.head.appendChild(style);
})();
