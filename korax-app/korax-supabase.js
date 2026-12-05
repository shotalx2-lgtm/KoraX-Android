/* KORAX live Supabase bridge — primary news/fixtures, ESPN/RSS fallback. */
(function () {
  'use strict';
  var API = 'https://hwrsjmdcivdluztnhpxo.supabase.co/functions/v1/korax-api';
  var originalNews = typeof CONFIG.news === 'function' ? CONFIG.news.bind(CONFIG) : async function(){ return []; };
  var originalMatches = typeof CONFIG.matches === 'function' ? CONFIG.matches.bind(CONFIG) : async function(){ return []; };
  var originalTransfers = typeof CONFIG.transfers === 'function' ? CONFIG.transfers.bind(CONFIG) : async function(){ return []; };

  function text(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string' || typeof value === 'number') return String(value).trim();
    if (typeof value === 'object') return text(value.name || value.displayName || value.shortName || value.title || '');
    return '';
  }
  function norm(value) {
    return text(value).toLocaleLowerCase('ar')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
  }
  function api(path) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function(){ controller.abort(); }, 12000) : null;
    return fetch(API + path, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      cache: 'no-store',
      signal: controller ? controller.signal : undefined
    }).then(function(response) {
      if (!response.ok) throw new Error('KORAX_API_HTTP_' + response.status);
      return response.json();
    }).finally(function(){ if (timer) clearTimeout(timer); });
  }
  function timeLabel(value) {
    if (!value) return '';
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    try { return date.toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }); }
    catch (_) { return date.toLocaleString(); }
  }
  function mapNews(row) {
    var title = text(row && row.title);
    if (!title) return null;
    var category = text(row.category).toLowerCase();
    var tags = {
      transfers: 'سوق الانتقالات',
      egypt: 'الكرة المصرية',
      'premier-league': 'الدوري الإنجليزي',
      'la-liga': 'الدوري الإسباني',
      'serie-a': 'الدوري الإيطالي',
      bundesliga: 'الدوري الألماني',
      'ligue-1': 'الدوري الفرنسي',
      saudi: 'الدوري السعودي'
    };
    var image = text(row.imageUrl || row.image || row.img);
    if (!/^https:\/\//i.test(image)) image = '';
    return {
      id: text(row.id || row.url) || 'news-' + norm(title),
      title: title,
      desc: text(row.summary || row.description || row.desc).slice(0, 500),
      body: text(row.summary || row.description || row.desc).slice(0, 500),
      img: image,
      time: timeLabel(row.publishedAt || row.date || row.published_at),
      tag: tags[category] || 'أخبار كرة القدم',
      source: text(row.source || row.publisher || 'مصدر رياضي'),
      url: text(row.url)
    };
  }
  function leagueKey(value) {
    var valueNorm = norm(value);
    if (/egypt|egyptian|مصر|المصري/.test(valueNorm)) return 'egy';
    if (/saudi|روشن|السعود/.test(valueNorm)) return 'ksa';
    if (/premier league|english|انجليزي|إنجليزي/.test(valueNorm)) return 'eng';
    if (/la liga|spanish|اسبان|إسبان/.test(valueNorm)) return 'esp';
    if (/serie a|italian|ايطال|إيطال/.test(valueNorm)) return 'ita';
    if (/bundesliga|german|المان|ألمان/.test(valueNorm)) return 'ger';
    if (/ligue 1|french|فرنسي|فرنسا/.test(valueNorm)) return 'fra';
    if (/champions league|uefa champions|ابطال اوروبا|أبطال أوروبا/.test(valueNorm)) return 'ucl';
    if (/europa league|الدوري الاوروبي|الدوري الأوروبي/.test(valueNorm)) return 'uel';
    if (/eredivisie|dutch|هولند/.test(valueNorm)) return 'ned';
    if (/primeira|portuguese|برتغال/.test(valueNorm)) return 'por';
    if (/turkish|super lig|تركي/.test(valueNorm)) return 'tur';
    if (/brasileiro|brazil|برازيلي/.test(valueNorm)) return 'bra';
    if (/mls|usa|american|امريكي|أمريكي/.test(valueNorm)) return 'usa';
    if (/world cup|كاس العالم|كأس العالم/.test(valueNorm)) return 'wc';
    if (/africa cup|caf|امم افريقيا|أمم أفريقيا/.test(valueNorm)) return 'afc';
    return 'other';
  }
  function mapMatch(row) {
    var home = text(row && (row.home || row.home_team || row.homeTeam));
    var away = text(row && (row.away || row.away_team || row.awayTeam));
    if (!home || !away) return null;
    var competition = text(row.competitionName || row.competition || row.league || row.tournament);
    var state = text(row.status || row.state).toLowerCase();
    var live = row.is_live === true || row.isLive === true || /live|in.play|in_progress|مباشر|شوط/.test(state);
    var finished = row.is_finished === true || row.isFinished === true || /finished|full.time|ft|انتهت|نهاية/.test(state);
    var start = text(row.startTime || row.kickoff_at || row.kickoff || row.match_date || row.matchDate);
    var date = start ? new Date(start) : null;
    var validDate = date && !Number.isNaN(date.getTime());
    var scoreHome = row.homeScore !== undefined ? row.homeScore : row.home_score;
    var scoreAway = row.awayScore !== undefined ? row.awayScore : row.away_score;
    function logo(value) { value = text(value); return /^https:\/\//i.test(value) ? value : ''; }
    var homeTeam = row.homeTeam && typeof row.homeTeam === 'object' ? row.homeTeam : {};
    var awayTeam = row.awayTeam && typeof row.awayTeam === 'object' ? row.awayTeam : {};
    return {
      id: text(row.id || row.match_slug || row.matchSlug || row.external_id) || norm(home + '-' + away + '-' + start),
      lg: leagueKey(competition),
      h: home, a: away,
      hs: scoreHome === null || scoreHome === undefined || scoreHome === '' ? 0 : Number(scoreHome) || 0,
      as: scoreAway === null || scoreAway === undefined || scoreAway === '' ? 0 : Number(scoreAway) || 0,
      st: live ? 'live' : (finished ? 'ft' : 'ns'),
      mt: text(row.minute || row.displayClock || row.elapsed || row.clock),
      time: validDate ? date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) : '',
      dateTime: validDate ? date.toISOString() : start,
      homeLogo: logo(homeTeam.crest || homeTeam.logoUrl || row.home_image || row.homeLogo),
      awayLogo: logo(awayTeam.crest || awayTeam.logoUrl || row.away_image || row.awayLogo),
      homeId: text(homeTeam.id || row.home_team_id || row.homeId),
      awayId: text(awayTeam.id || row.away_team_id || row.awayId),
      venue: text(row.venue || row.stadium),
      koraxSource: text(row.source || row.sourceName || 'KORAX')
    };
  }
  function mergeNews(primary, fallback) {
    var seen = new Set(), out = [];
    (primary || []).concat(fallback || []).forEach(function(item) {
      var key = norm(item.url || item.title);
      if (!key || seen.has(key)) return;
      seen.add(key); out.push(item);
    });
    return out.slice(0, 50);
  }
  function mergeMatches(primary, fallback) {
    var seen = new Set(), out = [];
    (primary || []).concat(fallback || []).forEach(function(item) {
      var key = norm(item.lg + '|' + item.h + '|' + item.a + '|' + String(item.dateTime || '').slice(0, 10));
      if (!key || seen.has(key)) return;
      seen.add(key); out.push(item);
    });
    return out.sort(function(a,b) {
      if (a.st === 'live' && b.st !== 'live') return -1;
      if (b.st === 'live' && a.st !== 'live') return 1;
      return String(a.dateTime || '').localeCompare(String(b.dateTime || ''));
    });
  }

  CONFIG.news = async function(league) {
    var results = await Promise.allSettled([
      api('/api/news?per_page=100&language=ar'),
      originalNews(league)
    ]);
    var remote = results[0].status === 'fulfilled' && Array.isArray(results[0].value.data)
      ? results[0].value.data.map(mapNews).filter(Boolean) : [];
    var fallback = results[1].status === 'fulfilled' && Array.isArray(results[1].value)
      ? results[1].value : [];
    return mergeNews(remote, fallback);
  };
  CONFIG.transfers = async function() {
    var results = await Promise.allSettled([
      api('/api/news?per_page=100&language=ar&category=transfers'),
      originalTransfers()
    ]);
    var remote = results[0].status === 'fulfilled' && Array.isArray(results[0].value.data)
      ? results[0].value.data.map(mapNews).filter(Boolean) : [];
    var fallback = results[1].status === 'fulfilled' && Array.isArray(results[1].value)
      ? results[1].value : [];
    return mergeNews(remote, fallback);
  };
  CONFIG.matches = async function(date) {
    var dateValue = text(date) || new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
    var results = await Promise.allSettled([
      api('/api/matches?mode=all&scope=all&date=' + encodeURIComponent(dateValue)),
      originalMatches(dateValue)
    ]);
    var remote = results[0].status === 'fulfilled' && Array.isArray(results[0].value.data)
      ? results[0].value.data.map(mapMatch).filter(Boolean) : [];
    var fallback = results[1].status === 'fulfilled' && Array.isArray(results[1].value)
      ? results[1].value : [];
    return mergeMatches(remote, fallback);
  };
  window.KX_SUPABASE_BRIDGE = {
    ready: true, api: API, mapNews: mapNews, mapMatch: mapMatch, leagueKey: leagueKey
  };

  function refresh() {
    if (document.visibilityState === 'hidden' || typeof gN !== 'function' || typeof gM !== 'function') return;
    Promise.allSettled([gN(typeof CUR === 'string' ? CUR : 'eng'), gM(TODAY)]).then(function() {
      if (typeof render === 'function' && (P === 'home' || P === 'news' || P === 'matches' || P === 'transfers')) render();
    });
  }
  setTimeout(refresh, 900);
  setInterval(refresh, 5 * 60 * 1000);
  document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'visible') refresh(); });
})();