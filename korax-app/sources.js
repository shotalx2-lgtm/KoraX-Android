/* KORAX live data adapter.
   Uses the existing public KORAX Edge API; no provider secrets are exposed.
   Real publisher RSS news + cached SportScore fixtures from the existing backend. */
(() => {
  const API = "https://hwrsjmdcivdluztnhpxo.supabase.co/functions/v1/korax-api";
  const PUBLIC_KEY = "sb_publishable_qGcLhGeCxVU5MvFVQ2YlPQ_XKGS42QW";
  const ANON_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh3cnNqbWRjaXZkbHV6dG5ocHhvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ4NTgwOTMsImV4cCI6MjExMDQzNDA5M30.2agIjHrnIGtiFu_QAzrNSW5T1e-9s8Z0W4C4ahg1-KM";
  const headers = {
    apikey: PUBLIC_KEY,
    Authorization: "Bearer " + ANON_TOKEN,
    Accept: "application/json"
  };

  async function get(path) {
    const response = await fetch(API + path, {
      method: "GET",
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error("KORAX API " + response.status);
    return await response.json();
  }

  function cleanName(value) {
    return String(value || "").trim().replace(/\s+/g, " ");
  }
  function safeImage(value) {
    return typeof value === "string" && /^https:\/\//i.test(value) ? value : "";
  }

  function installInApp() {
    const norm = value => String(value || "").toLocaleLowerCase()
      .normalize("NFD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]/gu, "");
    const aliases = {
      realmadrid:0, realmadridcf:0, barcelona:1, fcbarcelona:1,
      alahly:2, alahlysc:2, alahlycairo:2, zamalek:3, zamaleksc:3,
      liverpool:4, liverpoolfc:4, manchestercity:5, manchestercityfc:5,
      alnassr:6, alnassrfc:6, alhilal:7, alhilalsfc:7,
      arsenal:15, arsenalfc:15, chelsea:16, chelseafc:16,
      manchesterunited:17, manchesterunitedfc:17, manutd:17,
      tottenham:18, tottenhamhotspur:18, bayernmunich:19, bayern:19,
      parisSaintGermain:20, psg:20, juventus:21, juventusfc:21,
      inter:22, intermilan:22, acmilan:23, milan:23, nottinghamforest:24,
      premierleague:9, englishpremierleague:9, egyptianpremierleague:8,
      egyptianleague:8, saudiprofessionalleague:10, saudiproleague:10,
      uefachampionsleague:11, championsleague:11, spanishlaliga:25,
      laliga:25, italianseriea:26, seriea:26, bundesliga:27,
      germanbundesliga:27, frenchligue1:28, ligue1:28,
      uefaeuropaleague:29, europaleague:29, worldcup:14, fifaworldcup:14
    };
    const aliasIds = Object.create(null);
    Object.keys(aliases).forEach(key => aliasIds[norm(key)] = aliases[key]);

    window.KORAX_REGISTER_ENTITY = (rawName, type, rawLogo) => {
      const name = cleanName(rawName);
      if (!name) return 0;
      const key = norm(name);
      let id = Number.isInteger(aliasIds[key]) ? aliasIds[key] :
        E.findIndex(entity => Array.isArray(entity.n) && entity.n.some(label => norm(label) === key));
      if (id < 0) {
        let hash = 0;
        for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
        const hue = Math.abs(hash) % 360;
        const words = name.split(/\s+/).filter(Boolean);
        const code = (words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)).toUpperCase();
        mk(name, name, name, name, code || "FC", "hsl(" + hue + " 58% 38%)", Number.isInteger(type) ? type : 0);
        id = E.length - 1;
      }
      const logo = safeImage(rawLogo);
      if (logo) E[id].img = logo;
      return id;
    };

    const statusOf = match => {
      const status = String(match.status || "").toLowerCase();
      if (/finished|full time|ended|after penalties|\baet\b|\bft\b/.test(status)) return "fin";
      if (/live|in.?play|half time|first half|second half|extra time|penalt/.test(status)) return "live";
      if (/not started|scheduled|upcoming|postponed|delayed|cancelled|canceled|pending/.test(status)) return "up";
      const now = Date.now();
      return now < match.st ? "up" : now < match.st + 110 * MIN ? "live" : "fin";
    };

    function patchCards() {
      try {
        document.querySelectorAll(".mc").forEach(card => {
          const label = card.querySelector("[data-m]");
          if (!label) return;
          const match = M[Number(label.dataset.m)];
          if (!match) return;
          const state = statusOf(match);
          const timerState = Date.now() < match.st ? "up" :
            Date.now() < match.st + 110 * MIN ? "live" : "fin";
          label.dataset.s = timerState;
          card.classList.remove("up", "live", "fin");
          card.classList.add(state);
          label.textContent = state === "live" ? t("livenow") :
            state === "fin" ? t("ended") :
            /postponed|delayed/i.test(String(match.status || "")) ? "تأجلت" :
            /cancel/i.test(String(match.status || "")) ? "أُلغيت" : cd(match.st - Date.now());
          const actualTime = Number(match.actualSt) || match.st;
          const timeLabel = card.querySelector(".hd .tm");
          if (timeLabel && Number.isFinite(actualTime)) timeLabel.textContent =
            new Date(actualTime).toLocaleTimeString(LOC[L()], { hour: "2-digit", minute: "2-digit" }) +
            " • " + locDate(actualTime, { day: "numeric", month: "short" });

          const score = card.querySelector(".vs b");
          if (score) {
            const hasScore = match.homeScore !== null && match.homeScore !== undefined &&
              match.awayScore !== null && match.awayScore !== undefined;
            score.textContent = state !== "up" && hasScore ?
              String(match.homeScore) + " - " + String(match.awayScore) : "VS";
          }

          const teams = card.querySelectorAll(".tm2");
          [match.homeLogo, match.awayLogo].forEach((url, index) => {
            const logo = safeImage(url);
            const holder = teams[index];
            if (!logo || !holder) return;
            const old = holder.querySelector("svg");
            const existing = holder.querySelector("img[data-korax-logo]");
            if (existing && existing.src === logo) return;
            const img = document.createElement("img");
            img.src = logo;
            img.alt = "";
            img.loading = "lazy";
            img.referrerPolicy = "no-referrer";
            img.dataset.koraxLogo = "1";
            img.style.cssText = "width:40px;height:46px;object-fit:contain;display:block;margin:0 auto 4px";
            if (old) old.replaceWith(img);
            else if (!existing) holder.prepend(img);
          });
          const leagueHolder = card.querySelector(".hd");
          const leagueLogo = safeImage(match.leagueLogo);
          if (leagueHolder && leagueLogo) {
            const old = leagueHolder.querySelector("svg");
            if (old) {
              const img = document.createElement("img");
              img.src = leagueLogo;
              img.alt = "";
              img.loading = "lazy";
              img.style.cssText = "width:16px;height:18px;object-fit:contain;vertical-align:middle";
              old.replaceWith(img);
            }
          }
        });

        document.querySelectorAll(".nc[data-n]").forEach(card => {
          const item = N[Number(card.dataset.n)];
          const holder = card.querySelector(".th");
          const url = safeImage(item && item.imageUrl);
          if (!holder || !url) return;
          const old = holder.querySelector("svg");
          const existing = holder.querySelector("img[data-korax-news-image]");
          if (existing && existing.src === url) return;
          const img = document.createElement("img");
          img.src = url;
          img.alt = "";
          img.loading = "lazy";
          img.referrerPolicy = "no-referrer";
          img.dataset.koraxNewsImage = "1";
          img.style.cssText = "width:100%;height:100%;object-fit:cover;border-radius:16px";
          if (old) old.replaceWith(img);
          else holder.replaceChildren(img);
        });
      } catch (error) {
        console.warn("[KORAX] UI refresh skipped", error);
      }
    }

    window.KORAX_APPLY_DATA = (news, matches) => {
      if (Array.isArray(news)) {
        N.length = 0;
        news.forEach(item => N.push(item));
        R = N.map(() => ({ like: 0, mine: 0 }));
        C = N.map(() => []);
      }
      if (Array.isArray(matches)) {
        M.length = 0;
        matches.forEach(item => M.push(item));
      }
      if (typeof render === "function") render();
      setTimeout(patchCards, 80);
    };
    window.KORAX_PATCH_CARDS = patchCards;
    window.KORAX_REFRESH_DATA = async () => {
      if (window.__KORAX_REFRESHING) return;
      window.__KORAX_REFRESHING = true;
      try {
        const [news, matches] = await Promise.all([
          window.KORAX_SOURCES.news(),
          window.KORAX_SOURCES.matches()
        ]);
        window.KORAX_APPLY_DATA(news, matches);
      } catch (error) {
        console.warn("[KORAX] refresh failed", error);
      } finally {
        window.__KORAX_REFRESHING = false;
      }
    };

    const view = document.querySelector("#view") || document.body;
    new MutationObserver(() => patchCards()).observe(view, { childList: true, subtree: true });
    setInterval(() => {
      if (document.visibilityState !== "hidden") patchCards();
    }, 1200);
    setInterval(() => {
      if (document.visibilityState !== "hidden") window.KORAX_REFRESH_DATA();
    }, 300000);
    setTimeout(patchCards, 250);
  }

  const ENTITY_READY = new Promise(resolve => {
    setTimeout(() => {
      try {
        const script = document.createElement("script");
        script.textContent = "(" + installInApp.toString() + ")();";
        document.head.appendChild(script);
      } catch (error) {
        console.warn("[KORAX] entity bridge unavailable", error);
      }
      resolve();
    }, 0);
  });

  function articleEntity(article) {
    const text = (String(article.title || "") + " " + String(article.summary || "")).toLowerCase();
    const teamRules = [
      [/real madrid|ريال مدريد/, 0], [/barcelona|برشلونة/, 1],
      [/al.?ahly|الأهلي المصري|الاهلي المصري/, 2], [/zamalek|الزمالك/, 3],
      [/liverpool|ليفربول/, 4], [/manchester city|مانشستر سيتي/, 5],
      [/al.?nassr|النصر السعودي|النصر/, 6], [/al.?hilal|الهلال السعودي|الهلال/, 7],
      [/arsenal|آرسنال|ارسنال/, 15], [/chelsea|تشيلسي/, 16],
      [/manchester united|مانشستر يونايتد/, 17], [/tottenham|توتنهام/, 18],
      [/bayern|بايرن/, 19], [/paris saint.?germain|\bpsg\b|باريس سان/, 20],
      [/juventus|يوفنتوس/, 21], [/inter milan|إنتر ميلان|انتر ميلان/, 22],
      [/ac milan|ميلان/, 23]
    ];
    for (const [pattern, id] of teamRules) if (pattern.test(text)) return id;
    const categories = {
      "premier-league": 9, "la-liga": 25, "serie-a": 26,
      bundesliga: 27, "ligue-1": 28, saudi: 10, egypt: 8
    };
    return categories[article.category] ??
      window.KORAX_REGISTER_ENTITY("كرة القدم العالمية", 1);
  }

  async function loadNews() {
    await ENTITY_READY;
    const payload = await get("/api/news?per_page=100&language=ar");
    const rows = Array.isArray(payload.data) ? payload.data : [];
    return rows.map(article => {
      const published = Date.parse(article.publishedAt || "");
      if (!article.title || !Number.isFinite(published)) return null;
      const category = String(article.category || "football");
      const title = String(article.title);
      const summary = String(article.summary || "");
      const group = /عاجل|breaking/i.test(title) ? "breaking" :
        category === "transfers" ? "transfer" :
        /إصابة|مصاب|غياب|injur/i.test(title + " " + summary) ? "injury" :
        /مباراة|مواجهة|لقاء|match|fixture/i.test(title) ? "match" : "general";
      return {
        id: String(article.id || article.url || title),
        e: articleEntity(article),
        h: Math.max(0, (Date.now() - published) / 3600000),
        g: group,
        t: title,
        b: summary + (article.source ? "\n\nالمصدر: " + article.source : ""),
        source: article.source || "",
        url: article.url || "",
        imageUrl: safeImage(article.imageUrl)
      };
    }).filter(Boolean);
  }

  function dateKey(offset) {
    const now = new Date();
    const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offset));
    return day.toISOString().slice(0, 10);
  }

  async function loadMatches() {
    await ENTITY_READY;
    const dates = [-1, 0, 1, 2, 3].map(dateKey);
    const results = await Promise.allSettled(dates.map(date =>
      get("/api/matches?date=" + date + "&mode=all&scope=main")
    ));
    const unique = new Map();
    for (const result of results) {
      if (result.status !== "fulfilled") continue;
      const rows = Array.isArray(result.value.data) ? result.value.data : [];
      for (const match of rows) {
        const kickoff = Date.parse(match.startTime || "");
        const homeName = cleanName(match.homeTeam && match.homeTeam.name || match.home);
        const awayName = cleanName(match.awayTeam && match.awayTeam.name || match.away);
        const leagueName = cleanName(match.competitionName ||
          match.competition && match.competition.name);
        if (!Number.isFinite(kickoff) || !homeName || !awayName || !leagueName) continue;
        const homeLogo = safeImage(match.homeTeam && (match.homeTeam.crest || match.homeTeam.logoUrl));
        const awayLogo = safeImage(match.awayTeam && (match.awayTeam.crest || match.awayTeam.logoUrl));
        const leagueLogo = safeImage(match.competition && match.competition.imageUrl);
        const leagueType = /champions|cup|copa|trophy/i.test(leagueName) ? 3 : 1;
        const statusText = String(match.status || "");
        const statusLower = statusText.toLowerCase();
        const now = Date.now();
        let effectiveKickoff = kickoff;
        if (/live|in.?play|half time|first half|second half|extra time|penalt/.test(statusLower) && now >= kickoff + 110 * MIN) effectiveKickoff = now - 60 * MIN;
        else if (/finished|full time|ended|after penalties|\\baet\\b|\\bft\\b/.test(statusLower) && now < kickoff + 110 * MIN) effectiveKickoff = now - 111 * MIN;
        else if (/not started|scheduled|upcoming|postponed|delayed|pending/.test(statusLower) && now >= kickoff) effectiveKickoff = now + 60 * 1000;
        const mapped = {
          id: String(match.id || [homeName, awayName, kickoff].join("-")),
          lg: window.KORAX_REGISTER_ENTITY(leagueName, leagueType, leagueLogo),
          a: window.KORAX_REGISTER_ENTITY(homeName, 0, homeLogo),
          b: window.KORAX_REGISTER_ENTITY(awayName, 0, awayLogo),
          st: effectiveKickoff,
          actualSt: kickoff,
          status: statusText,
          homeScore: match.homeScore ?? null,
          awayScore: match.awayScore ?? null,
          homeLogo,
          awayLogo,
          leagueLogo
        };
        unique.set(mapped.id, mapped);
      }
    }
    return [...unique.values()].sort((a, b) => a.st - b.st);
  }

  window.KORAX_SOURCES = {
    demo: false,
    news: loadNews,
    matches: loadMatches
  };

  document.addEventListener("click", event => {
    if (event.target.closest('[data-a="refresh"]') && window.KORAX_REFRESH_DATA) {
      window.KORAX_REFRESH_DATA();
    }
  }, true);
})();