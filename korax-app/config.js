/* Kora X — free public football feeds, no API keys.
 * ESPN's public feeds are undocumented and can change. Google News RSS is used
 * for Arabic editorial coverage; it points readers to the original publishers.
 * OpenLigaDB is only a German-league fallback, never a global-data substitute.
 */
(function () {
  'use strict';
  var SL = {
    ksa:'ksa.1',eng:'eng.1',esp:'esp.1',ita:'ita.1',ger:'ger.1',fra:'fra.1',
    ned:'ned.1',por:'por.1',tur:'tur.1',bra:'bra.1',arg:'arg.1',usa:'usa.1',mex:'mex.1',jpn:'jpn.1',
    ucl:'uefa.champions',uel:'uefa.europa',lib:'conmebol.libertadores',wc:'fifa.world',afc:'caf.nations'
  };
  var LEAGUE_AR = {
    ksa:'دوري روشن السعودي',eng:'الدوري الإنجليزي الممتاز',esp:'الدوري الإسباني',
    ita:'الدوري الإيطالي',ger:'الدوري الألماني',fra:'الدوري الفرنسي',ned:'الدوري الهولندي',
    por:'الدوري البرتغالي',tur:'الدوري التركي',bra:'الدوري البرازيلي',arg:'الدوري الأرجنتيني',
    usa:'الدوري الأمريكي',mex:'الدوري المكسيكي',jpn:'الدوري الياباني',ucl:'دوري أبطال أوروبا',
    uel:'الدوري الأوروبي',lib:'كوبا ليبرتادوريس',wc:'كأس العالم',afc:'كأس أمم أفريقيا'
  };
  var SITE='https://site.api.espn.com/apis/';
  var CORE='https://sports.core.api.espn.com/v2/sports/soccer/leagues/';
  var cache=new Map(), pending=new Map(), playerPhotos=Object.create(null);
  var RSS_MAIN='(أخبار كرة القدم العالمية OR كرة القدم OR الدوري الإنجليزي OR دوري أبطال أوروبا OR الدوري الإسباني OR الدوري الإيطالي OR الدوري الألماني OR الدوري الفرنسي OR الدوري المصري OR دوري روشن OR كأس العالم OR كأس أمم أفريقيا OR كوبا ليبرتادوريس) when:7d';
  var RSS_TRANSFERS='(انتقالات كرة القدم OR سوق الانتقالات OR صفقة انتقال OR تجديد عقد لاعب OR إعارة لاعب) when:7d';
  function https(v){return typeof v==='string' && /^https:\/\//i.test(v);}
  function dedupeCacheKey(url){return url;}
  function fetchText(url, ttl, accept){
    var now=Date.now(), key=dedupeCacheKey(url), old=cache.get(key);
    if(old && now-old.time<ttl) return Promise.resolve(old.value);
    if(pending.has(key)) return pending.get(key);
    var task=(async function(){
      var ctl=typeof AbortController!=='undefined'?new AbortController():null;
      var timer=ctl?setTimeout(function(){ctl.abort();},12000):null;
      try{
        var res=await fetch(url,{method:'GET',headers:{Accept:accept||'application/json'},signal:ctl?ctl.signal:undefined,cache:'no-store'});
        if(!res.ok) throw new Error('HTTP '+res.status);
        var value=accept==='application/rss+xml'?await res.text():await res.json();
        cache.set(key,{time:Date.now(),value:value});
        try { if(typeof value!=='string'||value.length<120000){var store=JSON.parse(localStorage.getItem('kx_feed_cache')||'{}'); store[key]={time:Date.now(),value:value}; var entries=Object.keys(store); if(entries.length>8) entries.slice(0,entries.length-8).forEach(function(k){delete store[k];}); localStorage.setItem('kx_feed_cache',JSON.stringify(store));} } catch(_){ }
        return value;
      }catch(e){return old?old.value:null;}
      finally{if(timer)clearTimeout(timer);pending.delete(key);}
    })(); pending.set(key,task); return task;
  }
  try { var saved=JSON.parse(localStorage.getItem('kx_feed_cache')||'{}'); Object.keys(saved).forEach(function(k){var x=saved[k];if(x&&x.value&&Date.now()-x.time<72*60*60*1000)cache.set(k,x);}); } catch(_){ }
  async function fetchJSON(url,ttl){return fetchText(url,ttl,'application/json');}

  var KORAX_API='https://hwrsjmdcivdluztnhpxo.supabase.co/functions/v1/korax-api';
  var KORAX_LEAGUES={eng:'english-premier-league',esp:'spanish-la-liga',ita:'italian-serie-a',fra:'french-ligue-1',ger:'bundesliga',ksa:'saudi-professional-league',ucl:'uefa-champions-league',egy:'egyptian-premier-league'};
  async function koraxJSON(path,ttl){return fetchJSON(KORAX_API+path,ttl||45*1000);}
  function koraxLeagueKey(name){
    var s=String(name||'').toLowerCase();
    if(/egypt|مصر/.test(s))return'egy';
    if(/saudi|roshn|السعودي/.test(s))return'ksa';
    if(/champions league|دوري أبطال أوروبا/.test(s))return'ucl';
    if(/europa league|الدوري الأوروبي/.test(s))return'uel';
    if(/premier league|championship|english football league|fa cup|efl cup|إنجلترا/.test(s))return'eng';
    if(/la liga|primera divisi|spanish|إسبانيا|الإسباني/.test(s))return'esp';
    if(/serie a|italian|إيطاليا|الإيطالي/.test(s))return'ita';
    if(/bundesliga|dfb pokal|german|ألمانيا|الألماني/.test(s))return'ger';
    if(/ligue 1|french|فرنسا|الفرنسي/.test(s))return'fra';
    if(/eredivisie|dutch|هولندا/.test(s))return'ned';
    if(/primeira|portuguese|البرتغال/.test(s))return'por';
    if(/super lig|turkish|تركيا/.test(s))return'tur';
    if(/brasileiro|brazil|البرازيل/.test(s))return'bra';
    if(/mls|major league soccer|united states|usa|أمريكا/.test(s))return'usa';
    if(/argentina|الأرجنتين/.test(s))return'arg';
    if(/mexico|المكسيك/.test(s))return'mex';
    if(/japan|j1 league|اليابان/.test(s))return'jpn';
    if(/libertadores|ليبرتادوريس/.test(s))return'lib';
    if(/world cup|كأس العالم/.test(s))return'wc';
    if(/africa cup|afcon|أمم أفريقيا/.test(s))return'afc';
    return'أخرى';
  }
  function mapKoraxMatch(row){
    if(!row||typeof row!=='object')return null;
    var home=row.home||row.home_team||row.homeTeam&&row.homeTeam.name||'';
    var away=row.away||row.away_team||row.awayTeam&&row.awayTeam.name||'';
    if(!home||!away)return null;
    var comp=row.competitionName||row.competition&&row.competition.name||row.competition_name||'';
    var rawStatus=String(row.status||row.statusText||row.state||'').toLowerCase();
    var live=row.is_live===true||/live|in.?play|1st.?half|2nd.?half|half.?time|extra.?time|penalt|مباشر|الشوط|استراحة/.test(rawStatus);
    var finished=row.is_finished===true||/finished|full.?time|after.?extra|after.?penalt|^ft$|انتهت/.test(rawStatus);
    var state=live?'live':finished?'ft':'ns';
    var kickoff=String(row.startTime||row.kickoff_at||row.start_time||row.matchDate||row.match_date||'');
    var parsed=kickoff?new Date(kickoff):null;
    var hasKickoffTime=/(?:T|\\s)\\d{2}:\\d{2}/.test(kickoff);\n    var time=hasKickoffTime&&parsed&&Number.isFinite(parsed.getTime())?parsed.toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}):'';
    var hs=row.homeScore??row.home_score,as=row.awayScore??row.away_score;
    var homeTeam=row.homeTeam||{},awayTeam=row.awayTeam||{};
    var homeLogo=homeTeam.crest||homeTeam.logoUrl||row.homeLogo||row.home_image||'';
    var awayLogo=awayTeam.crest||awayTeam.logoUrl||row.awayLogo||row.away_image||'';
    return{
      id:String(row.id||row.match_slug||row.externalId||''),
      lg:koraxLeagueKey(comp),h:String(home),a:String(away),
      hs:Number.isFinite(Number(hs))?Number(hs):0,
      as:Number.isFinite(Number(as))?Number(as):0,
      st:state,mt:live?String(row.minute||row.clock||row.displayClock||'مباشر'):'',
      time:time,dateTime:kickoff,homeLogo:https(homeLogo)?homeLogo:'',awayLogo:https(awayLogo)?awayLogo:'',
      homeId:String(homeTeam.id||row.homeId||''),awayId:String(awayTeam.id||row.awayId||''),
      venue:typeof row.venue==='string'?row.venue:row.venue&& (row.venue.name||row.venue.fullName)||'',
      competitionName:comp,sourceKey:row.sourceKey||''
    };
  }
  function mapKoraxNews(rows,forcedTag){
    var categories={'egypt':'الدوري المصري','la-liga':'الدوري الإسباني','premier-league':'الدوري الإنجليزي','serie-a':'الدوري الإيطالي','bundesliga':'الدوري الألماني','ligue-1':'الدوري الفرنسي','saudi':'الدوري السعودي','transfers':'سوق الانتقالات'};
    return(rows||[]).map(function(x){
      var title=String(x.title||'').trim(),summary=String(x.summary||x.desc||'').trim(),url=x.url||'';
      if(!title)return null;
      var published=x.publishedAt||x.published_at||x.time||'';
      var image=x.imageUrl||x.image_url||x.img||'';
      return{id:x.id||url||title,title:title,desc:summary.slice(0,360),body:summary.slice(0,360),
        img:https(image)?image:'',time:published?dateLabel(published):'',tag:forcedTag||categories[x.category]||'كرة القدم',
        source:x.source||x.publisher||'مصدر رياضي',url:https(url)?url:''};
    }).filter(Boolean);
  }
  function mapKoraxStandings(payload,leagueKey){
    if(!payload||!payload.meta||payload.meta.complete!==true)return[];
    var data=payload.data||{},tables=Array.isArray(data.tables)?data.tables:[],rows=[];
    tables.forEach(function(table){if(Array.isArray(table.rows))rows=rows.concat(table.rows);});
    return rows.map(function(x){
      var name=typeof x.team==='string'?x.team:x.team&& (x.team.name||x.team.displayName)||x.team_name||x.name||'';
      var logo=x.team_logo||x.logo||x.teamImage||'';
      return{name:name,p:Number(x.p??x.played??x.matches_played)||0,w:Number(x.w??x.won)||0,
        d:Number(x.d??x.draw)||0,l:Number(x.l??x.lost)||0,gf:Number(x.gf??x.goals_for)||0,
        ga:Number(x.ga??x.goals_against)||0,pts:Number(x.pts??x.points)||0,
        form:String(x.form||''),logo:https(logo)?logo:'',teamId:String(x.team_slug||x.team_id||''),
        league:leagueKey,source:'KORAX Unified API'};
    }).filter(function(x){return x.name;});
  }
  async function mapLimit(items,limit,worker){var out=new Array(items.length),cursor=0;await Promise.all(Array.from({length:Math.min(limit,items.length)},async function(){while(true){var i=cursor++;if(i>=items.length)return;try{out[i]=await worker(items[i]);}catch(_){out[i]=null;}}}));return out;}
  function numericStats(entry){var v=Object.create(null);(entry.stats||[]).forEach(function(s){if(s&&s.name)v[s.name]=s.value;});return v;}
  function val(s,names){for(var i=0;i<names.length;i++)if(s[names[i]]!==undefined&&s[names[i]]!==null)return Number(s[names[i]])||0;return 0;}
  function dateLabel(v){if(!v)return '';var d=new Date(v);return Number.isNaN(d.getTime())?'':d.toLocaleString('ar-EG',{dateStyle:'medium',timeStyle:'short'});}
  function cacheBustRss(kind){return kind==='transfers'?RSS_TRANSFERS:RSS_MAIN;}
  function rssUrl(query){return 'https://news.google.com/rss/search?q='+encodeURIComponent(query)+'&hl=ar&gl=EG&ceid=EG:ar';}
  function nativeRss(kind){return new Promise(function(resolve){
    if(!window.KXNative||typeof window.KXNative.fetchRss!=='function'){resolve(null);return;}
    var id='rss_'+Date.now()+'_'+Math.random().toString(36).slice(2);
    var timer=setTimeout(function(){delete window.__kxRssWaiters[id];resolve(null);},14000);
    window.__kxRssWaiters=window.__kxRssWaiters||{};
    window.__kxRssWaiters[id]=function(xml){clearTimeout(timer);delete window.__kxRssWaiters[id];resolve(xml||null);};
    try{window.KXNative.fetchRss(kind,id);}catch(_){clearTimeout(timer);delete window.__kxRssWaiters[id];resolve(null);}
  });}
  window.__kxRssResult=function(id,xml){var fn=window.__kxRssWaiters&&window.__kxRssWaiters[id];if(fn)fn(xml);};
  function parseRss(xml,tag){
    if(!xml||typeof DOMParser==='undefined')return [];
    var doc=new DOMParser().parseFromString(xml,'text/xml');if(doc.querySelector('parsererror'))return [];
    var items=Array.from(doc.querySelectorAll('item')),seen=new Set(),rows=[];
    items.forEach(function(item){
      var title=(item.querySelector('title')?.textContent||'').trim();
      if(!title || !/[\u0600-\u06FF]/.test(title))return;
      var link=(item.querySelector('link')?.textContent||'').trim();
      var sourceNode=item.querySelector('source'),source=(sourceNode?.textContent||'Google News').trim();
      var desc=(item.querySelector('description')?.textContent||'').trim();
      var pub=(item.querySelector('pubDate')?.textContent||'').trim();
      var key=title.toLocaleLowerCase('ar').replace(/[\s\p{P}]+/gu,' ').trim();if(seen.has(key))return;seen.add(key);
      var img='';
      ['media:content','media:thumbnail','enclosure'].forEach(function(tagName){if(img)return;var el=item.getElementsByTagName(tagName)[0];if(el){var u=el.getAttribute('url');if(https(u))img=u;}});
      if(!img&&desc){var parsed=new DOMParser().parseFromString(desc,'text/html'),im=parsed.querySelector('img');if(im&&https(im.src))img=im.src;}
      rows.push({id:'rss-'+key,title:title,desc:desc.replace(/<[^>]*>/g,' ').slice(0,300),body:desc.replace(/<[^>]*>/g,' ').slice(0,300),img:img,time:dateLabel(pub),tag:tag||'أخبار عالمية',source:source,url:https(link)?link:''});
    });
    return rows.slice(0,30);
  }
  async function arabicNews(kind,leagueKey){
    var q=cacheBustRss(kind),storageKey='kx_arabic_rss_'+kind,stale=null;
    // Keep the main feed global instead of filtering it down to one competition.
    try{var saved=JSON.parse(localStorage.getItem(storageKey)||'null');if(saved&&Array.isArray(saved.rows)&&Date.now()-saved.time<72*60*60*1000){stale=saved.rows;if(Date.now()-saved.time<5*60*1000)return saved.rows;}}catch(_){ }
    var xml=await nativeRss(kind);
    if(!xml){var raw=await fetchText(rssUrl(q),5*60*1000,'application/rss+xml');xml=typeof raw==='string'?raw:null;}
    var rows=parseRss(xml,kind==='transfers'?'سوق الانتقالات':'أخبار عالمية');
    if(rows.length){try{localStorage.setItem(storageKey,JSON.stringify({time:Date.now(),rows:rows}));}catch(_){ }return rows;}
    return stale||[];
  }
  async function standings(leagueKey){
    var koraxSlug=KORAX_LEAGUES[leagueKey];
    if(koraxSlug){
      var unified=await koraxJSON('/api/standings?slug='+encodeURIComponent(koraxSlug),15*60*1000);
      var mapped=mapKoraxStandings(unified,leagueKey);
      if(mapped.length)return mapped;
    }
    var slug=SL[leagueKey];if(!slug)return null;
    var data=await fetchJSON(SITE+'site/v2/sports/soccer/'+slug+'/standings',15*60*1000);
    var entries=[];
    if(data){(data.children||[data]).forEach(function(child){var a=child&&child.standings&&child.standings.entries;if(Array.isArray(a))entries=entries.concat(a);});if(!entries.length&&data.standings&&Array.isArray(data.standings.entries))entries=data.standings.entries;}
    var rows=entries.map(function(entry){var t=entry.team||{},name=t.displayName||t.name||t.shortDisplayName||'';if(!name)return null;var s=numericStats(entry),logo=(t.logos&&t.logos[0]&&t.logos[0].href)||t.logo||'';return{name:name,p:val(s,['gamesPlayed','appearances']),w:val(s,['wins']),d:val(s,['ties','draws']),l:val(s,['losses']),gf:val(s,['pointsFor','goalsFor']),ga:val(s,['pointsAgainst','goalsAgainst']),pts:val(s,['points']),form:s.streak||s.form||entry.form||'',logo:https(logo)?logo:'',teamId:t.id||'',league:leagueKey,source:'ESPN'};}).filter(Boolean);
    var unique=new Map();rows.forEach(function(x){unique.set(x.teamId||x.name,x);});rows=Array.from(unique.values());
    if(rows.length)return rows;
    // OpenLigaDB is deliberately limited to the German Bundesliga (not used as a global fallback).
    if(leagueKey==='ger'){
      var year=new Date().getFullYear(),month=new Date().getMonth()+1,season=month>=7?year:year-1;
      var od=await fetchJSON('https://api.openligadb.de/getbltable/bl1/'+season,20*60*1000);
      if(Array.isArray(od)){
        var fallback=od.map(function(x){var t=x.teamInfo||{};return{name:t.teamName||t.shortName||'',p:Number(x.matches)||0,w:Number(x.won)||0,d:Number(x.draw)||0,l:Number(x.lost)||0,gf:Number(x.goals)||0,ga:Number(x.opponentGoals)||0,pts:Number(x.points)||0,form:'',logo:https(t.teamIconUrl)?t.teamIconUrl:'',teamId:String(t.teamId||''),league:leagueKey,source:'OpenLigaDB'};}).filter(function(x){return x.name;});
        if(fallback.length)return fallback;
      }
    }
    return null;
  }
  async function news(leagueKey){
    var payload=await koraxJSON('/api/news?per_page=60&language=ar',5*60*1000);
    var unified=mapKoraxNews(payload&&payload.data);
    if(unified.length)return unified;
    var rows=await arabicNews('main',leagueKey);
    // Google News RSS remains the fallback if the central publisher feed is unavailable.
    return rows.length?rows:[];
  }
  async function transfers(){
    var payload=await koraxJSON('/api/news?per_page=50&language=ar&category=transfers',5*60*1000);
    var unified=mapKoraxNews(payload&&payload.data,'سوق الانتقالات');
    return unified.length?unified:arabicNews('transfers','');
  }
  async function matches(date){
    var input=String(date||''),day=/^\d{8}$/.test(input)?input.slice(0,4)+'-'+input.slice(4,6)+'-'+input.slice(6,8):input;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(day))return [];
    var unified=await koraxJSON('/api/matches?date='+encodeURIComponent(day)+'&mode=all&scope=all',45*1000);
    if(unified&&Array.isArray(unified.data)){
      var merged=unified.data.map(mapKoraxMatch).filter(function(m){return m&&m.id;});
      if(merged.length)return merged.sort(function(a,b){return(a.st==='live'?-1:0)-(b.st==='live'?-1:0)||String(a.time).localeCompare(String(b.time));});
    }
    // ESPN remains a fallback when the shared KORAX cache has no records for this date.
    var d=day.replace(/-/g,''),keys=Object.keys(SL),batches=await mapLimit(keys,4,async function(key){var data=await fetchJSON(SITE+'site/v2/sports/soccer/'+SL[key]+'/scoreboard?dates='+d,90*1000);if(!data||!Array.isArray(data.events))return[];return data.events.map(function(e){var c=e.competitions&&e.competitions[0],teams=c&&c.competitors;if(!Array.isArray(teams))return null;var h=teams.find(function(x){return x.homeAway==='home';}),a=teams.find(function(x){return x.homeAway==='away';});if(!h||!a||!h.team||!a.team)return null;var state=e.status&&e.status.type&&e.status.type.state,when=e.date||c.date||'';return{id:String(e.id||key+'-'+when),lg:key,h:h.team.displayName||h.team.name||'',a:a.team.displayName||a.team.name||'',hs:Number(h.score)||0,as:Number(a.score)||0,st:state==='in'?'live':state==='post'?'ft':'ns',mt:e.status&&e.status.displayClock||'',time:when?new Date(when).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}):'',dateTime:when,homeLogo:https(h.team.logo)?h.team.logo:'',awayLogo:https(a.team.logo)?a.team.logo:'',homeId:h.team.id||'',awayId:a.team.id||'',venue:c.venue&&c.venue.fullName||e.venue&&e.venue.displayName||''};}).filter(Boolean);});
    var found=new Map();batches.forEach(function(a){(a||[]).forEach(function(m){if(m&&m.id&&!found.has(m.id))found.set(m.id,m);});});return Array.from(found.values()).sort(function(a,b){return(a.st==='live'?-1:0)-(b.st==='live'?-1:0)||String(a.time).localeCompare(String(b.time));});
  }
  async function matchDetails(leagueKey,eventId){
    if(eventId){
      var cached=await koraxJSON('/api/matches/'+encodeURIComponent(eventId),60*1000);
      if(cached&&cached.data){
        var item=cached.data;
        if(!item.detailAvailable)return null;
        var events=Array.isArray(item.events)?item.events.map(function(x){return{
          minute:x.minute||x.time||x.clock||'',type:String(x.type_name||x.typeName||x.type&& (x.type.name||x.type.text)||x.type||''),
          player:x.player_name||x.playerName||x.player||'',detail:x.detail||x.description||''
        };}):[];
        var lineups=Array.isArray(item.lineups)?item.lineups:[];
        var rosters=['home','away'].map(function(side){
          var teamName=side==='home'?item.home:item.away;
          var players=lineups.filter(function(p){return p&&(p.side===side||p.team_name===teamName);}).map(function(p){
            var name=p.player_name||p.name||'';
            return{starter:!p.is_substitute,jersey:p.shirt_number||p.number||'',position:p.position_name||p.position||'',
              athlete:{displayName:name,name:name,jersey:p.shirt_number||p.number||''}};
          }).filter(function(p){return p.athlete.displayName;});
          return{team:{name:teamName},roster:players};
        }).filter(function(g){return g.roster.length;});
        var statRows=Array.isArray(item.statistics)?item.statistics:[];
        var statistics=statRows.length?[{stats:statRows.map(function(s){
          var label=String(s.name||s.label||'إحصائية')+(s.team?' • '+s.team:'');
          return{name:label,value:s.value??'',displayValue:s.value??''};
        })}]:null;
        return{header:{home:item.home,away:item.away,competition:item.competitionName,status:item.status},
          events:events,boxscore:statistics,rosters:rosters,plays:item.plays||null,
          statistics:statistics,lineups:lineups,source:'KORAX SportScore cache'};
      }
    }
    var slug=SL[leagueKey];if(!slug||!eventId)return null;
    var d=await fetchJSON(SITE+'site/v2/sports/soccer/'+slug+'/summary?event='+encodeURIComponent(eventId),2*60*1000);
    if(!d)return null;
    var c=d.header&&d.header.competitions&&d.header.competitions[0],events=[],groups=Array.isArray(d.keyEvents)?d.keyEvents:(Array.isArray(d.commentary)?d.commentary:[]);
    groups.forEach(function(x){var t=(x.type&& (x.type.text||x.type.name)||x.text||'').toLowerCase(),name=x.participants&&x.participants[0]&&x.participants[0].athlete&&x.participants[0].athlete.displayName||x.athlete&&x.athlete.displayName||x.text||'';events.push({minute:x.clock&&x.clock.displayValue||x.time||'',type:t,player:name,detail:x.text||''});});
    return{header:c||null,events:events,boxscore:d.boxscore||null,rosters:d.rosters||null,plays:d.plays||null,statistics:d.statistics||d.boxscore&&d.boxscore.teams||null};
  }
  async function resolveAthlete(v){if(!v)return null;if(typeof v==='string')return https(v)?fetchJSON(v,60*60*1000):null;if(v.$ref&&https(v.$ref))return fetchJSON(v.$ref,60*60*1000);return v;}
  async function scorers(leagueKey){var slug=SL[leagueKey];if(!slug)return null;var d=await fetchJSON(CORE+slug+'/leaders?limit=100',20*60*1000);if(!d)return null;var groups=Array.isArray(d.leaders)?d.leaders:Array.isArray(d.categories)?d.categories:[];var selected=groups.filter(function(g){return /goal|assist/i.test([g.name,g.displayName,g.abbreviation,g.shortDisplayName].join(' '));});var records=new Map();
    for(var i=0;i<selected.length;i++){var g=selected[i],kind=/assist/i.test([g.name,g.displayName,g.abbreviation].join(' '))?'assists':'goals',tops=await mapLimit((g.leaders||[]).slice(0,30),5,async function(x){var a=await resolveAthlete(x.athlete||x.participant);if(!a)return null;var name=a.fullName||a.displayName||a.name||'';if(!name)return null;var v=Number(x.value);if(!Number.isFinite(v))v=Number(String(x.displayValue||'').replace(/[^\d.]/g,''))||0;var team=a.team&&(a.team.displayName||a.team.name)||x.team&&(x.team.displayName||x.team.name)||'',photo=a.headshot&&(a.headshot.href||a.headshot)||a.image||'';return{name:name,team:team,value:v,photo:https(photo)?photo:''};});tops.filter(Boolean).forEach(function(x){var p=records.get(x.name)||{name:x.name,team:x.team,goals:0,assists:0,photo:x.photo};p[kind]=x.value;if(!p.team)p.team=x.team;if(!p.photo)p.photo=x.photo;records.set(x.name,p);});}
    var out=Array.from(records.values()).sort(function(a,b){return b.goals-a.goals||b.assists-a.assists;});out.forEach(function(p){if(p.photo)playerPhotos[p.name]=p.photo;});return out.length?out.slice(0,30):null;
  }
  window.KXCFG={demo:false,apiBase:KORAX_API,sounds:{goal:'sounds/goal.mp3',kickoff:'sounds/kickoff.mp3',ht:'sounds/ht.mp3',second:'sounds/second.mp3',ft:'sounds/ft.mp3',notif:'sounds/notif.mp3',news:'sounds/news.mp3',sub:'sounds/sub.mp3',card:'sounds/card.mp3',var:'sounds/var.mp3',penalty:'sounds/penalty.mp3',cheer:'sounds/cheer.mp3'},standings:standings,news:news,matches:matches,scorers:scorers,transfers:transfers,matchDetails:matchDetails,photo:function(n){return playerPhotos[n]||'';},sources:{primary:'KORAX Unified API (SportScore cache plus OpenFootball and OpenLigaDB supplements)',matchFallback:'ESPN public soccer feeds (unofficial; no API key)',standings:'KORAX cached official tables when complete; ESPN fallback; OpenLigaDB German fallback',scorers:'ESPN public leaders feed; coverage varies by league',matchDetails:'KORAX SportScore match cache when detailed data exists; ESPN fallback',arabicNews:'KORAX Arabic publisher RSS (Btolat, Hesport and Kooora); Google News RSS fallback',transfers:'Publisher transfer-news RSS; press coverage, not verified transfer transactions'}};
})();
