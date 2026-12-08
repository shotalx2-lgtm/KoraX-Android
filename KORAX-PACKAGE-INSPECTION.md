# KoraX audited package inspection

Generated from KoraX-package-audited.zip only.

## File inventory
KoraX/AUDIT-REPORT.md
KoraX/README.md
KoraX/capacitor-app/.gitignore
KoraX/capacitor-app/README.md
KoraX/capacitor-app/capacitor.config.json
KoraX/capacitor-app/package.json
KoraX/capacitor-app/scripts/check-inline.cjs
KoraX/capacitor-app/tests/sources.test.cjs
KoraX/capacitor-app/www/index.html
KoraX/capacitor-app/www/sources.js
KoraX/native-starter/app/build.gradle.kts
KoraX/native-starter/docs/AUDIO.md
KoraX/preview/kora-x-preview.html
KoraX/preview/src/app1.js
KoraX/preview/src/app2.js
KoraX/preview/src/app3.js
KoraX/preview/src/body.html
KoraX/preview/src/data.js
KoraX/preview/src/head.html

## Package metadata

### KoraX/capacitor-app/package.json
{
  "name": "kora-x-android",
  "version": "1.1.0",
  "private": true,
  "description": "Kora X Arabic-first football app (original uploaded UI + live data adapter)",
  "scripts": {
    "test": "node --test tests/*.test.cjs",
    "check": "node --check www/sources.js && node --check tests/sources.test.cjs && node scripts/check-inline.cjs"
  },
  "dependencies": {
    "@capacitor/android": "^7.4.3",
    "@capacitor/core": "^7.4.3"
  },
  "devDependencies": {
    "@capacitor/cli": "^7.4.3"
  }
}

### KoraX/capacitor-app/capacitor.config.json
{
  "appId": "com.korax.news",
  "appName": "Kora X",
  "webDir": "www",
  "server": { "androidScheme": "https" },
  "backgroundColor": "#050505"
}

### KoraX/AUDIT-REPORT.md
# Kora X — pre-download audit

## Review scope

Reviewed the exact package used by the GitHub Actions APK workflow: `KoraX/capacitor-app/`, including the HTML app, source adapter, package/build files, and tests. Also inspected the separate legacy Android/PWA tree in the repository, the separately supplied intelligent-engine archive, and the current KORAX API/web-hub interfaces. The repository README and workflow confirm that the APK being built is the uploaded-design package; the older `android/` and `korax-app/` tree is not included in that APK and was not overwritten.

## Problems found and corrected

1. **Source integration was incomplete.** The app used only the lightweight web hub. The adapter now uses the existing `korax-api` as primary and the web hub as fallback for news/matches.
2. **No real source failover state.** Added per-provider retry, exponential cooldown, health reporting, endpoint discovery from hub config, HTTPS validation, and stale-cache fallback.
3. **Duplicate handling was too weak.** News deduplication now checks canonical URL and normalized title; match deduplication checks source ID and teams/kickoff.
4. **Unknown entity IDs could be mapped to entity zero.** Null IDs now remain unknown rather than being mislabelled as Real Madrid.
5. **External text could contain markup.** Source text is stripped/normalized before display; images must use HTTPS URLs.
6. **No match detail interaction.** Match cards now open details and display available events, statistics, and lineups.
7. **Standings/player discovery was missing from the UI.** Added remote entity search/profile views, standings tables, and top-scorer lists where the backend has records.
8. **Favorites were not persistent.** Static favorites, dynamic followed entities, saved article IDs, reactions, and settings are now stored locally.
9. **Account/onboarding UI conflicted with the agreed scope.** Removed sign-in/account flows and mandatory onboarding. The app opens directly after the splash screen.
10. **Notification test was misleading.** Removed the simulated test notification and clearly state that background delivery is not configured.
11. **Sample news/match fixtures were embedded.** Removed sample news and match arrays from the production app. No sample match/news records are used as fallback.

## Automated verification

- `npm test`: **11 tests passed**.
- `npm run check`: **passed** (source syntax, test syntax, and inline app script parsing).
- Tests cover real-only mode, normalization, duplicate filtering, safe URLs/text, API schema mapping, retry, fallback, provider cooldown reporting, entity profile/catalogue calls, standings, and top scorers.

## Not certified yet

- A real Android phone install and interactive test has not been performed.
- Live upstream response quality was not verified from the phone/network during this audit. Active function status does not guarantee every route currently has data.
- League coverage and player/club photo completeness depend on records currently available in the KORAX backend. Missing images fall back to initials.
- Background push requires Firebase project credentials and native setup; it is not active.
- The separate Cloudflare intelligent-engine worker archive is not deployed and is not part of this APK.
- AI assistant and home-screen widget are not included.

A successful CI build proves that the project compiles; it does not prove all live endpoints or device-specific behaviors work.

## Web app HTML and script references
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark light">
<title>كورة X – معاينة التطبيق</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800&display=swap">
<style>
:root{color-scheme:dark;--bg:#050505;--c1:#101112;--c2:#17191b;--ln:#26292c;--tx:#f4f6f0;--mu:#8b9087;--ac:#c6ff00;--act:#c6ff00;--on:#0a0f00;--glow:0 0 22px rgba(198,255,0,.55);--sheet:#101112;--navbg:rgba(20,22,22,.97);--fs:1;--ease:cubic-bezier(.22,.8,.25,1);--spring:cubic-bezier(.3,1.3,.4,1);box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
:root[data-theme="light"]{color-scheme:light;--act:#476f00;--glow:0 4px 18px rgba(120,170,0,.38);--bg:#f1f4ea;--c1:#fff;--c2:#eef2e4;--ln:#dde3cf;--tx:#10140a;--mu:#6a7160;--sheet:#fff;--navbg:rgba(255,255,255,.97)}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{height:100%;margin:0}
body{background:#000;font-family:Cairo,system-ui,sans-serif;color:var(--tx);display:flex;align-items:center;justify-content:center;overflow:hidden}
button{font-family:inherit}
.i{fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;flex:none}
#phone{--dir:-1;position:relative;width:100%;height:100%;max-width:410px;max-height:860px;background:var(--bg);color:var(--tx);overflow:hidden;transition:background .5s,--ac .8s ease,--on .8s ease,--tint .8s ease;--act:var(--ac);--glow:0 0 22px rgba(198,255,0,0.55)}
#phone[dir=ltr]{--dir:1}
@media(min-width:520px){#phone{height:min(860px,96vh);border-radius:40px;border:8px solid #16181a;box-shadow:0 0 0 1px #2a2d30,0 30px 90px rgba(198,255,0,0.07)}}
.scr{position:absolute;inset:0;display:flex;flex-direction:column;transition:transform .55s var(--ease),opacity .45s var(--ease)}
.hide{opacity:0;pointer-events:none;transform:scale(.97)}
/* splash */
#splash{z-index:80;background:radial-gradient(ellipse at 50% 46%,#10160a 0,#070807 52%,#000 100%);align-items:center;justify-content:center;overflow:hidden;color:#fff;direction:rtl}
#splash.hide{transform:scale(1.08);transition:transform .9s var(--ease),opacity .8s var(--ease),visibility 0s .9s}
.glo{position:absolute;top:50%;left:50%;width:440px;height:440px;margin:-270px 0 0 -220px;border-radius:50%;background:radial-gradient(circle,rgba(198,255,0,.2),transparent 65%);animation:glo 3s ease-in-out infinite alternate}
@keyframes glo{from{transform:scale(.85);opacity:.55}to{transform:scale(1.1);opacity:1}}
.rg{position:absolute;top:50%;left:50%;width:150px;height:150px;margin:-125px 0 0 -75px;border-radius:50%;border:1.5px solid rgba(198,255,0,.5);opacity:0;animation:rg 2.8s var(--ease) infinite}
.rg:nth-of-type(2){animation-delay:.9s}.rg:nth-of-type(3){animation-delay:1.8s}
@keyframes rg{0%{transform:scale(.4);opacity:.7}100%{transform:scale(4.2);opacity:0}}
.dust i{position:absolute;bottom:-10px;left:var(--x);width:var(--s);height:var(--s);border-radius:50%;background:var(--ac);opacity:0;animation:rise var(--d) linear infinite;animation-delay:var(--l)}
@keyframes rise{0%{transform:translateY(0);opacity:0}15%{opacity:.7}100%{transform:translateY(-105vh);opacity:0}}
.bw{position:relative;z-index:2;width:112px;height:112px;margin-bottom:22px;animation:roll 1.5s cubic-bezier(.2,.8,.2,1) both,land .7s 1.45s ease-out forwards}
@keyframes roll{from{transform:translateX(150vw) rotate(900deg)}to{transform:none}}
@keyframes land{0%{transform:translateY(0)}30%{transform:translateY(-28px)}60%{transform:translateY(0)}78%{transform:translateY(-9px)}100%{transform:none}}
.bw svg{width:100%;height:100%;display:block;animation:flt 2.4s 2.2s ease-in-out infinite alternate}
@keyframes flt{to{transform:translateY(-7px) rotate(6deg)}}
.bsd{position:absolute;bottom:-16px;left:50%;width:74px;height:10px;margin-left:-37px;border-radius:50%;background:rgba(0,0,0,.65);animation:bsd 2.4s 2.2s ease-in-out infinite alternate}
@keyframes bsd{to{transform:scaleX(.72);opacity:.5}}
.lg{display:flex;align-items:center;gap:12px;position:relative;z-index:2;direction:rtl}
.wm{display:block;overflow:hidden;padding:6px 4px}
.lg .w{display:block;font-weight:800;font-size:66px;line-height:1.2;animation:wUp .9s 1.5s var(--ease) both}
.lg .x{font-weight:800;font-size:78px;line-height:1;color:var(--ac);text-shadow:0 0 18px rgba(198,255,0,.9),0 0 54px rgba(198,255,0,.55);animation:xIn .8s 1.75s var(--spring) both}
@keyframes wUp{from{transform:translateY(115%)}to{transform:none}}
@keyframes xIn{from{opacity:0;transform:scale(.3) rotate(-14deg)}to{opacity:1;transform:none}}
.bar{position:absolute;bottom:84px;z-index:2;width:150px;height:4px;border-radius:4px;background:#23262a;overflow:hidden;animation:up .6s 1.2s both}
.bar i{display:block;height:100%;background:var(--ac);width:0;border-radius:4px;box-shadow:0 0 12px var(--ac);animation:ld 1.9s 1.3s cubic-bezier(.5,0,.2,1) forwards}
@keyframes ld{to{width:100%}}
.tagl{position:absolute;bottom:44px;z-index:2;color:#9aa091;font-size:13px;animation:up .9s 2.1s var(--ease) both}
@keyframes up{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
.logo{font-weight:800;font-size:25px;line-height:1;display:flex;align-items:center;gap:6px;direction:rtl}
.logo b{color:var(--ac);text-shadow:0 0 14px rgba(198,255,0,0.7);font-size:30px}
:root[data-theme="light"] .logo b{text-shadow:none;color:#5a8c00}
/* common */
.pad{padding:18px}
h1{font-size:25px;margin:26px 0 4px;font-weight:800}p.m{color:var(--mu);margin:0 0 16px;font-size:14px}
.chips{display:flex;flex-wrap:wrap;gap:9px}
.chip{border:1px solid var(--ln);background:var(--c1);color:var(--tx);padding:9px 15px;border-radius:30px;font:600 14px Cairo;cursor:pointer;display:flex;align-items:center;gap:7px;transition:all .3s var(--ease);white-space:nowrap}
.chip:active{transform:scale(.93)}
.chip.on{background:var(--ac);border-color:var(--ac);color:var(--on);box-shadow:var(--glow)}
.btn{background:var(--ac);color:var(--on);border:0;border-radius:18px;padding:15px;font:800 16px Cairo;width:100%;cursor:pointer;box-shadow:var(--glow);display:flex;justify-content:center;gap:8px;align-items:center;transition:transform .2s var(--ease)}
.btn:active{transform:scale(.96)}.btn.ghost{background:var(--c1);color:var(--act);box-shadow:none;border:1px solid var(--ac)}
.btn.red{background:transparent;color:#ff5a67;box-shadow:none;border:1px solid rgba(255,90,103,.5)}
.top{display:flex;align-items:center;gap:9px;padding:14px 16px 10px}
.top h2{margin:0;font-size:22px;font-weight:800;flex:1}.top .sp{flex:1}
.ib{width:42px;height:42px;border-radius:14px;border:1px solid var(--ln);background:var(--c1);color:var(--tx);display:grid;place-items:center;cursor:pointer;position:relative;transition:transform .2s var(--ease),border-color .3s,color .3s}
.ib:active{transform:scale(.88)}
.ib.hot{color:var(--act);border-color:rgba(198,255,0,0.5)}
.ib em{position:absolute;top:7px;inset-inline-start:8px;width:8px;height:8px;border-radius:50%;background:var(--ac);box-shadow:var(--glow);animation:pop .4s var(--spring)}
@keyframes pop{from{transform:scale(0)}to{transform:scale(1)}}
.body{flex:1;overflow-y:auto;padding:4px 16px 104px;scrollbar-width:none;overscroll-behavior-y:contain;position:relative}.body::-webkit-scrollbar{display:none}
.enter{animation:enter .5s var(--ease) both}
@keyframes enter{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
.fr{display:flex;gap:14px;overflow-x:auto;padding:4px 0 14px;scrollbar-width:none}
.fr div{text-align:center;font-size:11px;color:var(--mu);width:62px;flex:none;cursor:pointer;transition:opacity .3s,transform .25s var(--ease)}.fr div:active{transform:scale(.92)}
.fr span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.crest{border-radius:50%;display:grid;place-items:center;font-weight:800;margin:0 auto 4px;border:2px solid var(--bg);outline:1.5px solid var(--ln);transition:outline-color .3s,box-shadow .3s}
.fr .sel .crest{outline-color:var(--ac);box-shadow:var(--glow)}
.car{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -16px;padding:0 16px}.car::-webkit-scrollbar{display:none}
.hero{flex:0 0 100%;scroll-snap-align:center;height:230px;border-radius:26px;padding:16px;display:flex;flex-direction:column;justify-content:flex-end;position:relative;overflow:hidden;cursor:pointer;border:1px solid rgba(198,255,0,0.18);background:radial-gradient(circle at 85% 0,rgba(198,255,0,0.3),transparent 55%),linear-gradient(160deg,#1c2110,#070707);color:#fff;transition:transform .25s var(--ease)}
.hero .cr{position:absolute;top:16px;inset-inline-end:16px}.hero .meta{color:#a9b09c}.hero .tag{color:var(--ac)}
.hero:active,.nc:active{transform:scale(.975)}
.dots{display:flex;gap:6px;justify-content:center;margin:12px 0 4px}.dots i{width:7px;height:7px;border-radius:7px;background:var(--ln);transition:all .4s var(--spring)}.dots i.on{width:24px;background:var(--ac);box-shadow:var(--glow)}
.sh{display:flex;align-items:center;margin:14px 2px 10px}.sh h3{margin:0;font-size:20px;font-weight:800;flex:1}.sh a{color:var(--act);font-size:14px;cursor:pointer;font-weight:700}
.dchips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin-bottom:12px}.dchips .chip{padding:10px 18px;border-radius:18px}
.tag{align-self:flex-start;background:rgba(198,255,0,0.14);color:var(--act);border:1px solid rgba(198,255,0,0.35);padding:3px 12px;border-radius:20px;font-size:12px;font-weight:700;display:inline-flex;gap:5px;align-items:center}
.nc{display:flex;gap:12px;background:var(--c1);border:1px solid var(--ln);border-radius:22px;padding:11px;margin-bottom:11px;cursor:pointer;transition:transform .25s var(--ease);animation:enter .55s var(--ease) both}
.th{width:88px;height:88px;border-radius:16px;flex:none;display:grid;place-items:center;background:linear-gradient(145deg,#1c2110,#0a0a0a);border:1px solid var(--ln)}
:root[data-theme="light"] .th{background:linear-gradient(145deg,#e7efd3,#f7faee)}
.nc h4{margin:0 0 7px;font-size:calc(14.5px*var(--fs));line-height:1.6}
.meta{font-size:12px;color:var(--mu);display:flex;gap:7px;align-items:center;flex-wrap:wrap}.meta .i{width:13px;height:13px}
.sk{height:112px;border-radius:22px;margin-bottom:11px;background:linear-gradient(90deg,var(--c1) 25%,var(--c2) 50%,var(--c1) 75%);background-size:200% 100%;animation:shm 1.2s infinite}
@keyframes shm{to{background-position:-200% 0}}
.cache{font-size:12px;color:var(--mu);text-align:center;margin:2px 0 10px;display:flex;gap:6px;justify-content:center;align-items:center}
/* nav */
.nav{position:absolute;bottom:14px;left:16px;right:16px;height:68px;background:var(--navbg);border:1px solid var(--ln);border-radius:26px;display:flex;z-index:5;padding:6px;box-shadow:0 12px 34px rgba(0,0,0,.28)}
.nav:before{content:"";position:absolute;top:6px;bottom:6px;inset-inline-start:6px;width:calc((100% - 12px)/var(--n,3));border-radius:20px;background:rgba(198,255,0,0.13);border:1px solid rgba(198,255,0,0.34);transform:translateX(calc(var(--i,0)*100%*var(--dir)));transition:transform .5s var(--spring)}
.nav button{flex:1;position:relative;border:0;background:none;color:var(--mu);font:700 11px Cairo;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;transition:color .3s}
.nav button .i{width:23px;height:23px;transition:transform .45s var(--spring)}
.nav button.on{color:var(--act)}.nav button.on .i{transform:translateY(-2px) scale(1.14)}
/* search */
#srch{z-index:25;background:linear-gradient(180deg,rgba(198,255,0,0.07),transparent 35%),var(--bg);transform:translateY(100%)}#srch.open{transform:none}
.sb{flex:1;display:flex;align-items:center;gap:9px;background:var(--c1);border:1px solid var(--ln);border-radius:18px;padding:0 14px;color:var(--mu);transition:border-color .3s}.sb:focus-within{border-color:var(--ac)}
.sb input{flex:1;border:0;background:none;color:var(--tx);font:600 15px Cairo;padding:13px 0;outline:0;min-width:0}
.seg{display:flex;gap:8px;padding:2px 16px 10px;overflow-x:auto;scrollbar-width:none}
.pill{padding:8px 18px;border-radius:30px;background:var(--c1);border:1px solid var(--ln);color:var(--mu);font:700 13px Cairo;cursor:pointer;white-space:nowrap;transition:all .3s var(--ease)}.pill:active{transform:scale(.94)}.pill.on{background:var(--ac);color:var(--on);border-color:var(--ac);box-shadow:var(--glow)}
.sec{color:var(--mu);font-weight:700;font-size:13px;margin:16px 6px 8px}
.row{display:flex;align-items:center;gap:12px;background:var(--c1);border:1px solid var(--ln);padding:10px 12px;border-radius:18px;margin-bottom:9px;animation:enter .45s var(--ease) both}
.row .nm{flex:1;font-weight:600}.row small{display:block;color:var(--mu);font-weight:400;font-size:12px}
.fb{border:1px solid var(--ac);color:var(--act);background:none;border-radius:20px;padding:6px 14px;font:700 13px Cairo;cursor:pointer;transition:all .3s var(--ease);display:flex;gap:4px;align-items:center}
.fb:active{transform:scale(.93)}.fb.on{background:var(--ac);color:var(--on);box-shadow:var(--glow)}.fb .i{width:15px;height:15px}
.rec{display:flex;align-items:center;gap:12px;padding:12px 6px;border-bottom:1px solid var(--ln);cursor:pointer}.rec span{flex:1}.rec .i{color:var(--mu);width:18px;height:18px}
/* settings */
.acc{display:flex;align-items:center;gap:14px;padding:16px;border-radius:24px;margin-bottom:18px;background:radial-gradient(circle at 92% 0,rgba(198,255,0,0.28),transparent 60%),var(--c1);border:1px solid rgba(198,255,0,0.28);cursor:pointer;transition:transform .25s var(--ease)}.acc:active{transform:scale(.98)}
.acc .t{flex:1}.acc b{display:block;font-size:16px}.acc small{color:var(--mu);font-size:12.5px;line-height:1.5;display:block;margin-top:2px}
.pa{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:var(--c2);border:1.5px dashed rgba(198,255,0,0.55);color:var(--act);flex:none;font-weight:800;font-size:22px}
.pa.in{background:var(--ac);color:var(--on);border:0;box-shadow:var(--glow)}
.grp{background:var(--c1);border:1px solid var(--ln);border-radius:22px;overflow:hidden;margin-bottom:6px}
.set{display:flex;align-items:center;gap:13px;padding:13px 14px;cursor:default;transition:background .2s}
.grp .set{border-bottom:1px solid var(--ln)}.grp .set:last-child{border-bottom:0}
.set[data-a]{cursor:pointer}.set[data-a]:active{background:var(--c2)}
.set .ic{width:40px;height:40px;border-radius:13px;background:rgba(198,255,0,0.12);color:var(--act);display:grid;place-items:center;flex:none}
.set .t{flex:1;font-weight:700;font-size:15px;min-width:0}.set small{display:block;color:var(--mu);font-weight:400;font-size:12px;margin-top:1px}
.set .ch{color:var(--mu)}
.sw{width:52px;height:30px;border-radius:20px;background:var(--ln);position:relative;cursor:pointer;transition:background .35s,box-shadow .35s;flex:none}
.sw:after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.3);transition:transform .4s var(--spring)}
.sw.on{background:var(--ac);box-shadow:var(--glow)}.sw.on:after{transform:translateX(calc(22px*var(--dir)))}
.mini{display:flex;gap:4px;background:var(--c2);padding:3px;border-radius:14px;flex:none}.mini i{font-style:normal;padding:6px 11px;border-radius:11px;font-size:12px;font-weight:700;cursor:pointer;color:var(--mu);transition:all .3s var(--ease)}.mini i.on{background:var(--ac);color:var(--on)}
.tiles{display:flex;gap:10px;padding:14px}.tile{flex:1;border:1.5px solid var(--ln);background:var(--c2);border-radius:18px;padding:14px 6px;text-align:center;cursor:pointer;font-weight:700;font-size:13px;color:var(--mu);transition:all .35s var(--ease);display:flex;flex-direction:column;align-items:center;gap:8px}
.tile:active{transform:scale(.95)}.tile.on{border-color:var(--ac);color:var(--act);box-shadow:var(--glow);background:rgba(198,255,0,0.08)}
.opt{display:flex;align-items:center;gap:13px;padding:14px;cursor:pointer;transition:background .2s}.opt:active{background:var(--c2)}
.opt .cd{width:38px;height:38px;border-radius:12px;background:var(--c2);display:grid;place-items:center;font-weight:800;font-size:12px;color:var(--mu);flex:none;transition:all .3s}
.opt .t{flex:1;font-weight:700}.opt .ok{color:var(--act);opacity:0;transform:scale(.4);transition:all .35s var(--spring)}
.opt.on .cd{background:var(--ac);color:var(--on)}.opt.on .ok{opacity:1;transform:none}
.grp .opt{border-bottom:1px solid var(--ln)}.grp .opt:last-child{border:0}
.pv{margin:14px;padding:14px;border-radius:16px;background:var(--c2);line-height:1.8;font-size:calc(15px*var(--fs));transition:font-size .3s}
.inp{width:100%;border:1px solid var(--ln);background:var(--c2);color:var(--tx);border-radius:16px;padding:13px 14px;font:600 15px Cairo;outline:0;margin:5px 0;transition:border-color .3s}.inp:focus{border-color:var(--ac)}
.pol{line-height:2;color:var(--tx);font-size:calc(14.5px*var(--fs))}.pol p{margin:0 0 14px;color:var(--mu)}
.big{display:grid;place-items:center;padding:20px 0 6px}.big .pa{width:84px;height:84px;font-size:34px}
/* screens */
#detail,#sub{background:var(--bg);z-index:20;transform:translateX(calc(var(--dir)*105%))}#detail.open,#sub.open{transform:none}
#sub{z-index:22}
.dh{height:250px;flex:none;display:flex;justify-content:space-between;padding:16px;position:relative;color:#fff;background:radial-gradient(circle at 80% 10%,rgba(198,255,0,0.32),transparent 55%),linear-gradient(160deg,#1c2110,#050505)}
.dh .ib{background:rgba(0,0,0,.4);color:#fff;border-color:rgba(255,255,255,.18)}.dh .ib.hot{color:var(--ac);border-color:var(--ac)}
.dh>svg.bg{position:absolute;inset:0;margin:auto;width:130px;height:130px;stroke:var(--ac);opacity:.14}
.dc{flex:1;margin-top:-28px;background:var(--bg);border-radius:30px 30px 0 0;padding:22px;overflow-y:auto;line-height:1.95;border-top:1px solid var(--ln);position:relative}
.dc h2{font-size:calc(21px*var(--fs));line-height:1.55;margin:10px 0}.dc p{color:var(--mu);font-size:calc(15px*var(--fs))}
.rx{display:flex;gap:9px;margin:14px 0}.rb{flex:1;border:1px solid var(--ln);background:var(--c1);color:var(--mu);border-radius:16px;padding:10px 0;font:700 14px Cairo;cursor:pointer;display:flex;gap:6px;justify-content:center;align-items:center;transition:all .3s var(--spring)}.rb:active{transform:scale(.9)}.rb.on{color:var(--on);background:var(--ac);border-color:var(--ac);box-shadow:var(--glow)}.rb .i{width:19px;height:19px}
.cm{display:flex;gap:10px;margin-bottom:14px;line-height:1.7;animation:enter .4s var(--ease) both}.cm .bd{flex:1;background:var(--c1);border:1px solid var(--ln);border-radius:18px;border-start-start-radius:4px;padding:9px 13px}.cm b{font-size:13px}.cm small{color:var(--mu);margin-inline-start:8px;font-size:11px}.cm p{margin:2px 0 4px;font-size:14px;color:var(--tx)}.cm .lk{display:inline-flex;gap:5px;align-items:center;color:var(--mu);font-size:12px;cursor:pointer}.cm .lk.on{color:var(--act)}.cm .lk .i{width:15px;height:15px}
.av{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:15px;color:#0a0f00;flex:none}
.cin{display:flex;gap:9px;padding:10px 14px 14px;border-top:1px solid var(--ln);background:var(--bg);flex:none}.cin input{flex:1;border:1px solid var(--ln);background:var(--c1);color:var(--tx);border-radius:16px;padding:0 14px;font:600 14px Cairo;outline:0;min-width:0;transition:border-color .3s}.cin input:focus{border-color:var(--ac)}
#back{position:absolute;inset:0;background:rgba(0,0,0,.6);z-index:30;opacity:0;pointer-events:none;transition:opacity .4s var(--ease)}#back.on{opacity:1;pointer-events:auto}
#sheet{position:absolute;left:0;right:0;bottom:0;background:var(--sheet);border-top:1px solid var(--ln);border-radius:30px 30px 0 0;z-index:31;padding:10px 18px 24px;transform:translateY(105%);transition:transform .55s var(--ease);max-height:82%;overflow:auto}
#sheet.on{transform:none}#sheet:before{content:"";display:block;width:44px;height:5px;border-radius:5px;background:var(--ln);margin:0 auto 14px}
#sheet h3{margin:0 0 4px;font-size:19px;display:flex;gap:8px;align-items:center}#sheet h3 .i{color:var(--act)}
.days{display:flex;gap:8px;overflow-x:auto;padding:2px 0 4px;scrollbar-width:none}
.dy{flex:none;width:52px;padding:9px 0;border-radius:16px;background:var(--c2);border:1px solid var(--ln);text-align:center;cursor:pointer;transition:all .3s var(--ease);font-weight:800;font-size:17px}.dy small{display:block;font-size:11px;color:var(--mu);font-weight:600}
.dy:active{transform:scale(.92)}.dy.on{background:var(--ac);color:var(--on);box-shadow:var(--glow);border-color:var(--ac)}.dy.on small{color:var(--on)}
/* net / toast / push */
#net{position:absolute;top:10px;left:12px;right:12px;z-index:90;padding:12px 14px;border-radius:18px;display:flex;gap:10px;align-items:center;font-weight:700;font-size:14px;transform:translateY(-140%);transition:transform .6s var(--spring);border:1px solid}
#net.on{transform:none}
#net.off{background:rgba(60,12,16,.94);border-color:#ff4d5e;color:#ffd7db}#net.weak{background:rgba(52,38,0,.94);border-color:#ffb81c;color:#ffe9b0}#net.ok{background:rgba(20,34,0,.95);border-color:var(--ac);color:var(--ac);box-shadow:var(--glow)}
#net button{margin-inline-start:auto;border:0;border-radius:12px;padding:7px 12px;font:700 12px Cairo;background:rgba(255,255,255,.15);color:inherit;cursor:pointer}
#push{position:absolute;top:10px;left:12px;right:12px;z-index:95;padding:12px;border-radius:20px;display:flex;gap:12px;align-items:center;background:rgba(22,24,24,.96);color:#f4f6f0;border:1px solid rgba(198,255,0,0.4);box-shadow:0 14px 40px rgba(0,0,0,.5),var(--glow);transform:translateY(-150%);transition:transform .6s var(--spring)}
#push.on{transform:none}#push .lo{width:42px;height:42px;border-radius:12px;background:#000;display:grid;place-items:center;color:var(--ac);font-weight:800;font-size:20px;flex:none}#push b{font-size:13.5px;display:block}#push small{color:#9aa091}
#toast{position:absolute;bottom:96px;left:50%;transform:translate(-50%,30px) scale(.9);background:var(--sheet);color:var(--tx);border:1px solid rgba(198,255,0,0.45);padding:11px 18px;border-radius:30px;font-size:13.5px;font-weight:600;z-index:100;opacity:0;transition:all .45s var(--spring);white-space:nowrap;max-width:92%;box-shadow:0 10px 30px rgba(0,0,0,.4),var(--glow);display:flex;gap:8px;align-items:center;pointer-events:none}
#toast .i{color:var(--act);width:18px;height:18px}#toast.on{opacity:1;transform:translate(-50%,0) scale(1)}
.empty{text-align:center;color:var(--mu);padding:46px 20px}.empty .i{width:50px;height:50px;color:var(--ln);margin-bottom:8px}
/* pull to refresh */
.ptr{position:absolute;top:-4px;left:50%;width:42px;height:42px;margin-left:-21px;border-radius:50%;background:var(--sheet);border:1px solid rgba(198,255,0,0.5);box-shadow:var(--glow);display:grid;place-items:center;color:var(--act);opacity:0;z-index:3;pointer-events:none}
.ptr.spin .i{animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.noanim *,.noanim *:before{transition:none!important;animation:none!important}
@media(prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:.01ms!important}}

.disc{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:2px 0 12px}
.dt{flex:none;width:74px;height:84px;border-radius:22px;background:var(--c1);border:1px solid var(--ln);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;font-size:11.5px;font-weight:700;color:var(--mu);cursor:pointer;transition:all .35s var(--ease)}
.dt:active{transform:scale(.92)}.dt .ic{width:38px;height:38px;border-radius:13px;display:grid;place-items:center;background:rgba(198,255,0,0.12);color:var(--act)}
.dt.on{border-color:var(--ac);color:var(--act);box-shadow:var(--glow);background:linear-gradient(160deg,rgba(198,255,0,0.14),var(--c1))}.dt.on .ic{background:var(--ac);color:var(--on)}
.dt span{max-width:66px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lg2{flex:none;width:96px;text-align:center;cursor:pointer;transition:transform .3s var(--ease)}.lg2:active{transform:scale(.92)}
.lg2 .bd{width:84px;height:84px;margin:0 auto 6px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 30% 20%,var(--c2),var(--c1));border:1.5px solid var(--ln);transition:all .35s}
.lg2.on .bd{border-color:var(--ac);box-shadow:var(--glow)}.lg2 span{font-size:12px;font-weight:700;color:var(--mu);display:block;line-height:1.4}.lg2.on span{color:var(--act)}
@keyframes pulseR{50%{box-shadow:0 0 0 7px rgba(214,0,28,0)}0%{box-shadow:0 0 0 0 rgba(214,0,28,.6)}}
.cmt{padding:14px 0;border-bottom:1px solid var(--ln);animation:enter .4s var(--ease) both}.cmt .h{display:flex;align-items:center;gap:10px}.cmt .h b{font-size:14px}.cmt .h small{color:var(--mu);margin-inline-start:auto;font-size:11.5px}
.cmt p{margin:8px 0 6px;font-size:calc(14.5px*var(--fs));line-height:1.8;overflow-wrap:anywhere}
.cmt .ac{display:flex;gap:18px;align-items:center;color:var(--mu);font-size:13px}.cmt .ac span{display:flex;gap:5px;align-items:center;cursor:pointer;transition:color .2s,transform .2s}.cmt .ac span:active{transform:scale(.85)}.cmt .ac .on{color:var(--act)}.cmt .ac .i{width:19px;height:19px}.cmt .rp{color:var(--act);font-weight:700}
.rep{margin-inline-start:48px;border-inline-start:2px solid var(--ln);padding-inline-start:10px}
.stk{width:84px;height:84px;border-radius:20px;background:linear-gradient(145deg,var(--c2),var(--c1));border:1px solid var(--ln);display:grid;place-items:center;margin:6px 0}.stk svg{width:66px;height:66px}
.sg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:10px 0}.sg .stk{width:100%;height:92px;cursor:pointer;margin:0;transition:transform .25s var(--spring)}.sg .stk:active{transform:scale(.9)}
.a-bounce{animation:bn 1s infinite ease-in-out;transform-box:fill-box;transform-origin:center}.a-pulse{animation:pl 1.2s infinite ease-in-out;transform-box:fill-box;transform-origin:center}.a-shake{animation:sk 1s infinite;transform-box:fill-box;transform-origin:center}.a-spin{animation:spin 3s linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes bn{50%{transform:translateY(-8px)}}@keyframes pl{50%{transform:scale(1.15)}}@keyframes sk{25%{transform:rotate(-10deg)}75%{transform:rotate(10deg)}}
.comp{display:flex;gap:8px;align-items:center;margin:12px 0}.comp .sb{height:48px;border-radius:24px}
.lk{display:flex;gap:10px;margin:12px 0}.lk .rb{flex:1}
.src{display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;border:1px solid var(--ln);background:var(--c1);font-weight:700;cursor:pointer;justify-content:center;margin-bottom:10px;transition:transform .2s}.src:active{transform:scale(.97)}
.or{text-align:center;color:var(--mu);font-size:12px;margin:10px 0}
.hbar{display:flex;gap:4px;padding:0}
.dots i.on{overflow:hidden;position:relative}.dots i.on:after{content:"";position:absolute;inset:0;background:#fff;opacity:.6;transform-origin:left;animation:fill 5s linear both}
@keyframes fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
#push .tp{display:flex;gap:6px;align-items:center;color:var(--ac);font-weight:800;font-size:12px;letter-spacing:2px}#push .ph2{width:60px;height:60px;border-radius:14px;background:radial-gradient(circle at 80% 0,rgba(198,255,0,0.4),transparent 60%),#12150a;display:grid;place-items:center;flex:none}#push .ld{font-weight:800;letter-spacing:3px;font-size:15px;color:#fff}#push p{margin:2px 0 0;font-size:12.5px;color:#b9bfae;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#push.on .tp .i{animation:pl 1s infinite}
@keyframes rot{to{transform:rotate(360deg)}}@keyframes drift{from{opacity:.55;transform:translateX(-4%)}to{opacity:1;transform:translateX(4%)}}@keyframes slide{from{transform:scale(1.15) translateX(-3%)}to{transform:scale(1.15) translateX(3%)}}
.ld{width:7px;height:7px;border-radius:50%;background:#fff;animation:pl 1s infinite}
@keyframes pulseR{0%{box-shadow:0 0 0 0 rgba(214,0,28,.6)}70%{box-shadow:0 0 0 8px rgba(214,0,28,0)}100%{box-shadow:0 0 0 0 rgba(214,0,28,0)}}
.mc{cursor:pointer;position:relative;overflow:hidden;border-radius:18px;padding:12px 14px 13px;margin-bottom:9px;background:#0f120c;border:1px solid #1f2418;color:#eef2e6;animation:enter .5s var(--ease) both}
.mc .hd{position:relative;display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;color:#8d9680}
.mc .hd .tm{margin-inline-start:auto;color:#aeb8a0;font-variant-numeric:tabular-nums}
.mc .tt{position:relative;display:flex;align-items:center;margin-top:10px}
.mc .tm2{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;font-weight:700;font-size:12.5px;line-height:1.35;text-align:center;min-width:0}.mc .tm2 svg{margin:0}
.mc .vs{width:92px;text-align:center}
.mc .vs b{display:block;font-size:11.5px;font-weight:700;letter-spacing:2px;color:#6d7662}
.mc .vs small{display:block;margin-top:3px;font-size:16px;font-weight:800;color:var(--ac);font-variant-numeric:tabular-nums}
.mc.live .vs small{color:#ff4d5e;display:flex;gap:6px;align-items:center;justify-content:center;font-size:13.5px}
.mc.fin .vs small{color:#8d9680;font-size:13.5px}
.mc.live .ld{background:#ff4d5e}
.mc .bgl{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.mc .bgl text{fill:none;font-family:Cairo,sans-serif;font-weight:800;stroke-linejoin:round}
.mc .bgl .tb{stroke:rgba(255,255,255,.08);stroke-width:1}
.mc .bgl .tm{stroke:rgba(255,255,255,.36);stroke-width:1.1;stroke-dasharray:80 620;animation:flow 8s linear infinite}
.mc .bgl .tm .xx{stroke:rgba(198,255,0,0.55)}
@keyframes flow{to{stroke-dashoffset:-700}}
.mc.fin .bgl .tm{animation-duration:24s;opacity:.5}
.fr .sel svg,.dt.on svg{filter:drop-shadow(0 0 8px rgba(198,255,0,0.9))}
#srch,#detail,#sub{visibility:hidden;transition:transform .55s var(--ease),opacity .45s var(--ease),visibility 0s .55s}
#srch.open,#detail.open,#sub.open{visibility:visible;transition-delay:0s}
.hide{visibility:hidden;transition:transform .55s var(--ease),opacity .45s var(--ease),visibility 0s .55s}
.nc,.row,.cmt{contain:layout style}
button,[data-a]{touch-action:manipulation}
.mc .bgl .tm{animation-play-state:paused}.mc.vis .bgl .tm{animation-play-state:running}
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute"><defs>
<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></symbol>
<symbol id="i-cal" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></symbol>
<symbol id="i-filter" viewBox="0 0 24 24"><path d="M3 6h9M16 6h5M3 12h3M10 12h11M3 18h11M18 18h3"/><circle cx="14" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="18" r="2"/></symbol>
<symbol id="i-bell" viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></symbol>
<symbol id="i-news" viewBox="0 0 24 24"><path d="M4 5h13v14a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v10a2 2 0 0 1-2 2M8 9h5M8 13h5M8 17h3"/></symbol>
<symbol id="i-star" viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></symbol>
<symbol id="i-gear" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></symbol>
<symbol id="i-right" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></symbol>
<symbol id="i-left" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></symbol>
<symbol id="i-bm" viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></symbol>
<symbol id="i-share" viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></symbol>
<symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></symbol>
<symbol id="i-vol" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></symbol>
<symbol id="i-vib" viewBox="0 0 24 24"><rect x="8" y="3" width="8" height="18" rx="2"/><path d="M4 8v8M20 8v8"/></symbol>
<symbol id="i-wifi" viewBox="0 0 24 24"><path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r=".8"/></symbol>
<symbol id="i-wifioff" viewBox="0 0 24 24"><path d="M2 8.8a15 15 0 0 1 4-2.6M10 5.1a15 15 0 0 1 12 3.7M5 12.5a10 10 0 0 1 3-2M12.5 10a10 10 0 0 1 6.5 2.5M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r=".8"/><path d="m3 3 18 18"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12 5 5L20 7"/></symbol>
<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
<symbol id="i-refresh" viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
<symbol id="i-info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>
<symbol id="i-bolt" viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></symbol>
<symbol id="i-ball" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m12 8 3.5 2.6-1.3 4.1H9.8l-1.3-4.1zM12 8V3M15.5 10.6l5-1.6M14.2 14.7l3 4M9.8 14.7l-3 4M8.5 10.6l-5-1.6"/></symbol>
<symbol id="i-box" viewBox="0 0 24 24"><path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/></symbol>
<symbol id="i-thumb" viewBox="0 0 24 24"><path d="M7 11v9H3v-9zM7 11l4-8a2 2 0 0 1 2 2v4h6a2 2 0 0 1 2 2.3l-1.3 7A2 2 0 0 1 17.7 20H7"/></symbol>
<symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/></symbol>
<symbol id="i-comment" viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z"/></symbol>
<symbol id="i-send" viewBox="0 0 24 24"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></symbol>
<symbol id="i-copy" viewBox="0 0 24 24"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></symbol>
<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/></symbol>
<symbol id="i-type" viewBox="0 0 24 24"><path d="M4 7V5h16v2M12 5v14M9 19h6"/></symbol>
<symbol id="i-logout" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></symbol>
<symbol id="i-trash" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></symbol>
<symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></symbol>
<symbol id="i-moon" viewBox="0 0 24 24"><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/></symbol>
<symbol id="i-phone" viewBox="0 0 24 24"><rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/></symbol>
<symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></symbol>
<symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 8 9 6 9-6"/></symbol>
<symbol id="i-doc" viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6"/></symbol>
<symbol id="i-rate" viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></symbol>
<symbol id="i-moonbell" viewBox="0 0 24 24"><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/></symbol>
<symbol id="i-flag" viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></symbol>
<symbol id="i-smile" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9.5h.01M15 9.5h.01"/></symbol>
<symbol id="i-swap" viewBox="0 0 24 24"><path d="M7 7h13l-4-4M17 17H4l4 4"/></symbol>
<symbol id="i-cross" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="18" rx="2"/><rect x="3" y="9" width="18" height="6" rx="2"/></symbol>
<symbol id="i-grid" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></symbol>
<symbol id="i-trophy" viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 20h8M10 17h4"/></symbol>
<symbol id="i-pitch" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14M3 12h3M18 12h3"/><circle cx="12" cy="12" r="2.5"/></symbol>
<symbol id="i-dis" viewBox="0 0 24 24"><path d="M17 13V4h4v9zM17 13l-4 8a2 2 0 0 1-2-2v-4H5a2 2 0 0 1-2-2.3l1.3-7A2 2 0 0 1 6.3 4H17"/></symbol>
<symbol id="i-dots" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/></symbol>
<symbol id="i-g" viewBox="0 0 24 24"><path fill="#ea4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3-3A10 10 0 0 0 2.2 7.7l3.5 2.7C6.5 7.6 9 5 12 5z"/><path fill="#4285f4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3l3.1 2.4c1.8-1.7 3.1-4.2 3.1-7.2z"/><path fill="#fbbc05" d="M5.7 14.3a6 6 0 0 1 0-4.6L2.2 7a10 10 0 0 0 0 9z"/><path fill="#34a853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.1-2.4c-.9.6-2 1-3.5 1-3 0-5.5-2-6.300-4.800L2.200 16.100A10 10 0 0 0 12 22z"/></symbol>
</defs></svg>
<div id="phone" dir="rtl">
  <div id="net"></div><div id="toast"></div>

  <section class="scr" id="splash"><div class="glo"></div><div class="rg"></div><div class="rg"></div><div class="rg"></div><div class="dust"><i style="--x:8%;--s:4px;--d:7s;--l:-1s"></i><i style="--x:22%;--s:3px;--d:9s;--l:-4s"></i><i style="--x:35%;--s:5px;--d:8s;--l:-2s"></i><i style="--x:48%;--s:3px;--d:10s;--l:-6s"></i><i style="--x:61%;--s:4px;--d:7.5s;--l:-3s"></i><i style="--x:74%;--s:5px;--d:9s;--l:-5s"></i><i style="--x:86%;--s:3px;--d:8.5s;--l:-0s"></i><i style="--x:93%;--s:4px;--d:10s;--l:-7s"></i></div><div class="bw"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#f4f6f0" stroke="#c6ff00" stroke-width="2.5"/><polygon points="50,33 65,44 59,62 41,62 35,44" fill="#101310"/><path d="M50 33V6M65 44l26-9M59 62l16 22M41 62 25 84M35 44 9 35" stroke="#101310" stroke-width="2.2" fill="none"/><polygon points="40,7 60,7 50,16" fill="#101310"/><polygon points="88,32 92,52 82,46" fill="#101310"/><polygon points="12,32 8,52 18,46" fill="#101310"/><polygon points="70,86 80,76 84,82 76,90" fill="#101310"/><polygon points="30,86 20,76 16,82 24,90" fill="#101310"/></svg><div class="bsd"></div></div><div class="lg"><span class="wm"><span class="w">كورة</span></span><span class="x">X</span></div><div class="bar"><i></i></div><div class="tagl" id="tagl"></div></section>

  <section class="scr hide" id="app">
    <div class="top" id="top"></div>
    <div id="view" style="flex:1;display:flex;flex-direction:column;min-height:0;position:relative"></div>
    <nav class="nav" id="nav"></nav>
  </section>

  <section class="scr" id="srch"></section>
  <section class="scr" id="detail"></section>
  <section class="scr" id="sub"></section>
  <div id="back"></div><div id="sheet"></div>
</div>
<script src="sources.js"></script>
<script>
const LN=["ar","en","fr","es"],NAT=["العربية","English","Français","Español"],LOC=["ar-EG","en-US","fr-FR","es-ES"];
const T={
news:["الأخبار","News","Actualités","Noticias"],favs:["المفضلة","Favorites","Favoris","Favoritos"],settings:["الإعدادات","Settings","Réglages","Ajustes"],
search_ph:["ابحث عن فريق أو دوري أو منتخب…","Search teams, leagues, nations…","Rechercher équipes, ligues…","Buscar equipos, ligas…"],
all:["الكل","All","Tout","Todo"],clubs:["الأندية","Clubs","Clubs","Clubes"],leagues:["الدوريات","Leagues","Ligues","Ligas"],nationals:["المنتخبات","National teams","Sélections","Selecciones"],tours:["البطولات","Tournaments","Compétitions","Torneos"],players:["اللاعبون","Players","Joueurs","Jugadores"],
ty0:["نادي","Club","Club","Club"],ty1:["دوري","League","Ligue","Liga"],ty2:["منتخب","National team","Sélection","Selección"],ty3:["بطولة","Tournament","Compétition","Torneo"],
refresh:["تحديث","Refresh","Actualiser","Actualizar"],today:["اليوم","Today","Aujourd'hui","Hoy"],yest:["أمس","Yesterday","Hier","Ayer"],tomo:["غداً","Tomorrow","Demain","Mañana"],pick:["اختر التاريخ","Pick a date","Choisir une date","Elegir fecha"],
cache:["نعرض آخر أخبار محفوظة على جهازك","Showing saved news from your device","Actualités enregistrées sur votre appareil","Mostrando noticias guardadas en tu dispositivo"],
nonews:["مفيش أخبار بالفلتر ده","No news for this filter","Aucune actualité pour ce filtre","Sin noticias para este filtro"],
date:["التاريخ","Date","Date","Fecha"],quick:["فترة سريعة","Quick range","Période rapide","Rango rápido"],h24:["آخر ٢٤ ساعة","Last 24 hours","Dernières 24 h","Últimas 24 h"],d3:["٣ أيام","3 days","3 jours","3 días"],w1:["أسبوع","1 week","1 semaine","1 semana"],pickday:["أو اختار يوم محدد","Or pick a day","Ou choisissez un jour","O elige un día"],show:["عرض الأخبار","Show news","Voir les actualités","Ver noticias"],
selnews:["تحديد الأخبار","Select news","Sélection","Seleccionar"],results:["النتائج","Results","Résultats","Resultados"],allfav:["كل مفضلاتي","All my favorites","Tous mes favoris","Todos mis favoritos"],noresults:["مفيش نتائج","No results","Aucun résultat","Sin resultados"],
recent:["آخر عمليات البحث","Recent searches","Recherches récentes","Búsquedas recientes"],sugg:["اقتراحات","Suggestions","Suggestions","Sugerencias"],
follow:["متابعة","Follow","Suivre","Seguir"],following:["متابَع","Following","Suivi","Siguiendo"],
comments:["التعليقات","Comments","Commentaires","Comentarios"],firstc:["كن أول من يعلق","Be the first to comment","Soyez le premier à commenter","Sé el primero en comentar"],writec:["اكتب تعليقك…","Write a comment…","Écrire un commentaire…","Escribe un comentario…"],
saved:["تم حفظ الخبر","News saved","Actualité enregistrée","Noticia guardada"],unsaved:["تم إلغاء الحفظ","Removed from saved","Retiré des enregistrés","Quitada de guardados"],posted:["تم نشر تعليقك","Comment posted","Commentaire publié","Comentario publicado"],copied:["تم نسخ الرابط","Link copied","Lien copié","Enlace copiado"],updated:["تم تحديث الأخبار","News updated","Actualités mises à jour","Noticias actualizadas"],offl:["لا يوجد اتصال – نعرض المحفوظ","Offline – showing saved","Hors ligne – données enregistrées","Sin conexión – mostrando guardadas"],applied:["تم تطبيق التصفية","Filter applied","Filtre appliqué","Filtro aplicado"],unf:["تم إلغاء المتابعة","Unfollowed","Désabonné","Dejaste de seguir"],nowf:["هتوصلك أخبار {n}","You'll get news about {n}","Vous recevrez les actus de {n}","Recibirás noticias de {n}"],
noconn:["لا يوجد اتصال بالإنترنت","No internet connection","Pas de connexion internet","Sin conexión a internet"],retry:["إعادة المحاولة","Retry","Réessayer","Reintentar"],weakc:["الاتصال ضعيف… قد يتأخر التحديث","Weak connection… updates may be slow","Connexion faible… mise à jour lente","Conexión débil… puede tardar"],backon:["رجع الاتصال","Back online","De retour en ligne","Conexión restablecida"],good:["ممتاز","Good","Bonne","Buena"],weak:["ضعيف","Weak","Faible","Débil"],off:["منقطع","Offline","Hors ligne","Sin conexión"],
choose:["اختار مفضلاتك","Choose your favorites","Choisissez vos favoris","Elige tus favoritos"],choosed:["هنركز أخبارك على الأندية والدوريات والمنتخبات اللي تختارها.","We'll focus your news on the teams, leagues and nations you pick.","Nous personnaliserons vos actus selon vos choix.","Personalizaremos tus noticias según tus elecciones."],start:["ابدأ الآن","Get started","Commencer","Empezar"],welcome:["أهلاً بيك في كورة X","Welcome to Kora X","Bienvenue sur Kora X","Bienvenido a Kora X"],tagline:["كل أخبار فريقك… أول بأول","All your team's news, first","Toute l'actu de votre équipe","Todas las noticias de tu equipo"],
favnews:["أخبار مفضلتي","My favorites news","Actus de mes favoris","Noticias de mis favoritos"],manage:["إدارة المفضلة","Manage favorites","Gérer les favoris","Gestionar favoritos"],nofav:["لسه ما اخترتش حاجة","You haven't picked anything yet","Rien de sélectionné","Aún no elegiste nada"],savedn:["أخبار محفوظة","Saved news","Actualités enregistrées","Noticias guardadas"],savehint:["احفظ الأخبار من داخل الخبر","Save news from inside an article","Enregistrez depuis un article","Guarda noticias desde un artículo"],

s_app:["المظهر","Appearance","Apparence","Apariencia"],s_appd:["الوضع الداكن والعادي وحجم الخط","Theme and text size","Thème et taille du texte","Tema y tamaño del texto"],
s_lang:["اللغة","Language","Langue","Idioma"],s_langd:["لغة التطبيق ولغة الأخبار","App and news language","Langue de l'app et des actus","Idioma de la app y noticias"],
s_notif:["الإشعارات","Notifications","Notifications","Notificaciones"],s_notifd:["العاجل وساعات الهدوء","Breaking news and quiet hours","Infos urgentes et heures calmes","Última hora y horas de silencio"],
s_news:["الأخبار","News","Actualités","Noticias"],s_newsd:["الترتيب والتحديث والصور","Order, refresh and images","Ordre, actualisation, images","Orden, actualización e imágenes"],
s_sound:["الصوت والاهتزاز","Sound & haptics","Son et vibrations","Sonido y vibración"],s_soundd:["المؤثرات الصوتية واللمس","Sound effects and touch","Effets sonores et toucher","Efectos de sonido y tacto"],
s_priv:["الخصوصية والسياسات","Privacy & policies","Confidentialité et conditions","Privacidad y políticas"],s_privd:["من يرد، الحظر، السياسات","Replies, blocking, policies","Réponses, blocage, conditions","Respuestas, bloqueo, políticas"],
s_store:["التخزين","Storage","Stockage","Almacenamiento"],s_stored:["مسح الأخبار المؤقتة","Clear cached news","Vider le cache","Borrar caché"],
s_about:["عن التطبيق","About","À propos","Acerca de"],s_aboutd:["الإصدار وأدوات المعاينة","Version and demo tools","Version et outils démo","Versión y herramientas demo"],
theme:["السمة","Theme","Thème","Tema"],dark:["داكن","Dark","Sombre","Oscuro"],light:["عادي","Light","Clair","Claro"],system:["حسب الهاتف","System","Système","Sistema"],font:["حجم الخط","Text size","Taille du texte","Tamaño del texto"],fS:["صغير","Small","Petit","Pequeño"],fM:["متوسط","Medium","Moyen","Medio"],fL:["كبير","Large","Grand","Grande"],anim:["الحركات والانتقالات","Animations","Animations","Animaciones"],animd:["إيقافها يوفر البطارية","Turn off to save battery","Désactiver pour économiser","Desactívalas para ahorrar batería"],pvt:["معاينة","Preview","Aperçu","Vista previa"],pvx:["هكذا سيظهر نص الأخبار بالحجم المختار.","This is how news text will look at this size.","Voici l'aspect du texte à cette taille.","Así se verá el texto con este tamaño."],
applang:["لغة التطبيق","App language","Langue de l'app","Idioma de la app"],newslang:["لغة الأخبار والتعليقات","News & comments language","Langue des actus","Idioma de noticias"],langchg:["تم تغيير اللغة","Language changed","Langue modifiée","Idioma cambiado"],
n_news:["إشعارات الأخبار","News notifications","Notifications d'actus","Notificaciones de noticias"],n_newsd:["تفضيلات محلية فقط؛ التنبيه في الخلفية غير مفعّل حاليًا","Local preference only; background delivery is not enabled","Préférence locale uniquement ; notifications en arrière-plan désactivées","Preferencia local; avisos en segundo plano desactivados"],n_brk:["العاجل فقط","Breaking only","Urgent seulement","Solo última hora"],n_brkd:["بدون الأخبار العادية","No regular news","Sans actus normales","Sin noticias normales"],n_quiet:["ساعات الهدوء","Quiet hours","Heures calmes","Horas de silencio"],n_quietd:["من ١٢ ص إلى ٧ ص","12 AM to 7 AM","De 00h à 7h","De 12 a. m. a 7 a. m."],n_test:["تنبيه تجريبي","Test alert","Alerte de test","Aviso de prueba"],n_msg:["رسميًا: تشكيل ريال مدريد","Official: Real Madrid lineup","Officiel : composition du Real","Oficial: alineación del Real Madrid"],n_off:["الإشعارات متوقفة","Notifications are off","Notifications désactivées","Notificaciones desactivadas"],
sort:["ترتيب الأخبار","Sort news","Trier","Ordenar"],newest:["الأحدث","Newest","Récent","Reciente"],top:["الأهم","Top","Populaire","Popular"],auto:["تحديث تلقائي","Auto refresh","Actualisation auto","Actualización auto"],autod:["كل ٥ دقائق وأنت داخل التطبيق","Every 5 min while in the app","Toutes les 5 min","Cada 5 min en la app"],wifiimg:["الصور على الواي فاي فقط","Images on Wi-Fi only","Images en Wi-Fi seulement","Imágenes solo con Wi-Fi"],wifiimgd:["لتوفير باقة الإنترنت","Save mobile data","Économisez vos données","Ahorra datos móviles"],
snd:["المؤثرات الصوتية","Sound effects","Effets sonores","Efectos de sonido"],sndd:["أصوات النقر والتنبيه","Tap and alert sounds","Sons de clic et d'alerte","Sonidos de toque y alerta"],hap:["الاهتزاز","Haptic feedback","Retour haptique","Vibración"],hapd:["عند اللمس والتفاعل","On touch and interaction","Au toucher","Al tocar"],
who:["مين يقدر يرد على تعليقاتي","Who can reply to my comments","Qui peut répondre","Quién puede responder"],everyone:["الكل","Everyone","Tout le monde","Todos"],nobody:["أنا فقط","Only me","Moi seul","Solo yo"],blocked:["المستخدمون المحظورون","Blocked users","Utilisateurs bloqués","Usuarios bloqueados"],blockedd:["إدارة قائمة الحظر","Manage block list","Gérer la liste","Gestionar bloqueados"],noblocked:["لا يوجد مستخدمون محظورون","No blocked users","Aucun utilisateur bloqué","Sin usuarios bloqueados"],privacy:["سياسة الخصوصية","Privacy Policy","Politique de confidentialité","Política de privacidad"],terms:["شروط الاستخدام","Terms of Service","Conditions d'utilisation","Términos de uso"],
cachesz:["حجم الأخبار المؤقتة","Cached news size","Taille du cache","Tamaño de caché"],clear:["مسح الأخبار المؤقتة","Clear cached news","Vider le cache","Borrar caché"],cleared:["تم مسح الأخبار المؤقتة","Cache cleared","Cache vidé","Caché borrada"],clearsv:["مسح الأخبار المحفوظة","Clear saved news","Supprimer les enregistrées","Borrar guardadas"],
ver:["الإصدار 1.1.0","Version 1.1.0","Version 1.1.0","Versión 1.1.0"],demo:["حالة الاتصال","Connection status","État de connexion","Estado de conexión"],netsim:["محاكاة حالة النت","Simulate network","Simuler le réseau","Simular red"],rate:["قيّم التطبيق","Rate the app","Noter l'app","Valorar la app"],contact:["تواصل معنا","Contact us","Nous contacter","Contáctanos"],soon:["قريبًا في النسخة الكاملة","Coming in the full version","Bientôt dans la version complète","Próximamente en la versión completa"],

p1:["نجمع فقط ما يلزم لتشغيل التطبيق: مفضلاتك وإعداداتك وتعليقاتك.","We only collect what the app needs: your favorites, settings and comments.","Nous ne collectons que le nécessaire : favoris, réglages et commentaires.","Solo recopilamos lo necesario: favoritos, ajustes y comentarios."],
p2:["لا نبيع بياناتك لأي طرف، ويمكنك حذف حسابك وبياناتك في أي وقت.","We never sell your data, and you can delete your account and data at any time.","Nous ne vendons jamais vos données ; vous pouvez les supprimer à tout moment.","Nunca vendemos tus datos y puedes eliminarlos cuando quieras."],
p3:["نستخدم الإشعارات فقط للأخبار التي اخترت متابعتها.","Notifications are only used for news you chose to follow.","Les notifications ne concernent que les actus que vous suivez.","Las notificaciones solo son para las noticias que sigues."],
t1:["باستخدامك التطبيق فأنت توافق على هذه الشروط.","By using the app you agree to these terms.","En utilisant l'application, vous acceptez ces conditions.","Al usar la app aceptas estos términos."],

t3:["الأخبار مصدرها جهات خارجية، ولا نضمن دقتها بالكامل.","News comes from third parties and we can't fully guarantee accuracy.","Les actus viennent de tiers ; leur exactitude n'est pas garantie.","Las noticias provienen de terceros y no garantizamos su exactitud."],
now:["الآن","Now","À l'instant","Ahora"],hago:["منذ {n} ساعة","{n}h ago","il y a {n} h","hace {n} h"],dago:["منذ {n} يوم","{n}d ago","il y a {n} j","hace {n} d"],
nores:["مفيش نتائج لـ “{q}”","No results for “{q}”","Aucun résultat pour « {q} »","Sin resultados para «{q}»"],
like:["أعجبني","Like","J'aime","Me gusta"],mb:["ميغابايت","MB","Mo","MB"],pulltxt:["اسحب للتحديث","Pull to refresh","Tirer pour actualiser","Desliza para actualizar"]};
const E=[
{n:["ريال مدريد","Real Madrid","Real Madrid","Real Madrid"],c:"RM",col:"#6b4de6",ty:0},{n:["برشلونة","Barcelona","Barcelone","Barcelona"],c:"FC",col:"#b3124f",ty:0},
{n:["الأهلي","Al Ahly","Al Ahly","Al Ahly"],c:"AH",col:"#d62839",ty:0},{n:["الزمالك","Zamalek","Zamalek","Zamalek"],c:"ZM",col:"#e8e8e8",ty:0},
{n:["ليفربول","Liverpool","Liverpool","Liverpool"],c:"LV",col:"#c8102e",ty:0},{n:["مانشستر سيتي","Manchester City","Manchester City","Manchester City"],c:"MC",col:"#6cabdd",ty:0},
{n:["النصر","Al Nassr","Al Nassr","Al Nassr"],c:"NS",col:"#f5c400",ty:0},{n:["الهلال","Al Hilal","Al Hilal","Al Hilal"],c:"HL",col:"#1459c7",ty:0},
{n:["الدوري المصري","Egyptian League","Championnat d'Égypte","Liga egipcia"],c:"EG",col:"#0c7a5a",ty:1},{n:["الدوري الإنجليزي","Premier League","Premier League","Premier League"],c:"PL",col:"#3d195b",ty:1},
{n:["الدوري السعودي","Saudi Pro League","Saudi Pro League","Liga saudí"],c:"SP",col:"#0a6b3c",ty:1},{n:["دوري أبطال أوروبا","Champions League","Ligue des champions","Liga de Campeones"],c:"UC",col:"#0a2a6e",ty:3},
{n:["منتخب مصر","Egypt","Égypte","Egipto"],c:"EGY",col:"#c8102e",ty:2},{n:["منتخب السعودية","Saudi Arabia","Arabie saoudite","Arabia Saudita"],c:"KSA",col:"#0a6b3c",ty:2},
{n:["كأس العالم","World Cup","Coupe du monde","Copa del Mundo"],c:"WC",col:"#8a1c3c",ty:3}];
const N=[];let R=[];
/* ---------- extra data ---------- */
const mk=(ar,en,fr,es,c,col,ty)=>E.push({n:[ar,en,fr,es],c,col,ty});
mk("أرسنال","Arsenal","Arsenal","Arsenal","AR","#ef0107",0);mk("تشيلسي","Chelsea","Chelsea","Chelsea","CH","#034694",0);

## JavaScript and JSON source files

### KoraX/capacitor-app/www/sources.js
/* KORAX resilient football data adapter.
 * Uses the existing KORAX API first, then the lightweight web hub as a fallback.
 * No credentials, demo records, or fabricated football data are embedded here.
 */
(function () {
  "use strict";

  const DEFAULT_BASES = [
    "https://hwrsjmdcivdluztnhpxo.supabase.co/functions/v1/korax-api",
    "https://hwrsjmdcivdluztnhpxo.supabase.co/functions/v1/korax-web-hub"
  ];
  const CACHE_PREFIX = "korax.engine.v2.";
  const TIMEOUT_MS = 11000;
  const RETRIES = 1;
  const STALE_MS = 7 * 86400000;
  const providerState = new Map();
  let discovered = false;
  let discoveryTask = null;
  let dynamicBases = [];

  const text = value => String(value == null ? "" : value).replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/\s+/g, " ").trim();
  const safeUrl = value => {
    if (typeof value !== "string") return "";
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
    } catch (_) { return ""; }
  };
  const parseTime = value => {
    if (typeof value === "number" && Number.isFinite(value)) return value < 1e12 ? value * 1000 : value;
    const parsed = Date.parse(value || "");
    return Number.isFinite(parsed) ? parsed : 0;
  };
  const cacheRead = (key, allowStale) => {
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + key);
      if (!raw) return null;
      const item = JSON.parse(raw);
      if (!item || !Array.isArray(item.value) && typeof item.value !== "object") return null;
      if (Date.now() <= item.expiresAt || allowStale && Date.now() - item.expiresAt <= STALE_MS) return item.value;
    } catch (_) {}
    return null;
  };
  const cacheWrite = (key, value, ttl = 180000) => {
    try { localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ value, expiresAt: Date.now() + ttl })); } catch (_) {}
  };
  function bases() {
    const configured = [];
    if (window.KORAX_API_BASE) configured.push(window.KORAX_API_BASE);
    if (Array.isArray(window.KORAX_API_BASES)) configured.push(...window.KORAX_API_BASES);
    if (window.KORAX_CONFIG && window.KORAX_CONFIG.apiBase) configured.push(window.KORAX_CONFIG.apiBase);
    configured.push(...dynamicBases, ...DEFAULT_BASES);
    return [...new Set(configured.map(x => String(x || "").replace(/\/+$/, "")).filter(x => safeUrl(x)))];
  }
  function isCoolingDown(key) {
    const state = providerState.get(key);
    return Boolean(state && state.retryAt > Date.now());
  }
  function recordSuccess(key) { providerState.set(key, { failures: 0, retryAt: 0, lastSuccess: Date.now() }); }
  function recordFailure(key) {
    const previous = providerState.get(key) || { failures: 0, retryAt: 0, lastSuccess: 0 };
    const failures = previous.failures + 1;
    const delay = Math.min(5 * 60 * 1000, 1000 * Math.pow(2, Math.min(failures, 8)));
    providerState.set(key, { failures, retryAt: Date.now() + delay, lastSuccess: previous.lastSuccess });
  }
  async function fetchJson(url) {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), TIMEOUT_MS) : null;
    try {
      const response = await fetch(url, {
        method: "GET", headers: { Accept: "application/json" }, cache: "no-store",
        signal: controller ? controller.signal : undefined
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const payload = await response.json();
      if (!payload || typeof payload !== "object") throw new Error("Invalid JSON payload");
      if (payload.error && !Array.isArray(payload.data) && !Array.isArray(payload.results)) throw new Error(text(payload.error));
      return payload;
    } finally { if (timer !== null) clearTimeout(timer); }
  }
  async function requestCandidates(candidates, kind) {
    let lastError = null;
    const expanded = [];
    for (const candidate of candidates) {
      for (const base of bases()) { const path = candidate.pathFor(base); if (path) expanded.push({ base, path, label: candidate.label || kind }); }
    }
    const unique = [...new Map(expanded.map(x => [x.base + x.path, x])).values()];
    for (const item of unique) {
      const key = kind + "|" + item.base;
      if (isCoolingDown(key)) continue;
      for (let attempt = 0; attempt <= RETRIES; attempt += 1) {
        try {
          const payload = await fetchJson(item.base + item.path);
          recordSuccess(key);
          return payload;
        } catch (error) {
          lastError = error;
          if (attempt < RETRIES) await new Promise(resolve => setTimeout(resolve, 250 * (attempt + 1)));
        }
      }
      recordFailure(key);
    }
    throw lastError || new Error("No healthy " + kind + " provider available");
  }
  async function discover(force) {
    if (discoveryTask && !force) return discoveryTask;
    discoveryTask = (async () => {
      const hub = bases().find(base => base.includes("korax-web-hub"));
      if (!hub) { discovered = true; return null; }
      try {
        const config = await fetchJson(hub + "/v1/config");
        const urls = Array.isArray(config.providers) ? config.providers.map(item => {
          try { return new URL(item.url).origin + new URL(item.url).pathname.replace(/\/(v1\/.*)$/, ""); }
          catch (_) { return ""; }
        }).filter(Boolean) : [];
        dynamicBases = [...new Set([...(config.apiBase ? [config.apiBase] : []), ...urls])].filter(safeUrl).map(x => x.replace(/\/+$/, ""));
        discovered = true;
        return config;
      } catch (_) { discovered = true; return null; }
    })();
    return discoveryTask;
  }
  const unwrapList = payload => Array.isArray(payload) ? payload :
    Array.isArray(payload.data) ? payload.data : Array.isArray(payload.results) ? payload.results :
    Array.isArray(payload.items) ? payload.items : Array.isArray(payload.news) ? payload.news : [];
  const teamName = value => typeof value === "string" ? text(value) : text(value && (value.name || value.displayName || value.title));
  const entityId = (name, fallback) => {
    const s = text(name).toLowerCase();
    const map = [
      [/real madrid|ريال مدريد/,0],[/barcelona|برشلونة/,1],[/al ahly|al-ahly|الأهلي/,2],[/zamalek|الزمالك/,3],
      [/liverpool|ليفربول/,4],[/manchester city|مانشستر سيتي/,5],[/al nassr|النصر/,6],[/al hilal|الهلال/,7],
      [/premier league|الدوري الإنجليزي/,9],[/saudi|الدوري السعودي/,10],[/champions league|دوري أبطال أوروبا/,11],
      [/egypt|الدوري المصري/,8],[/arsenal|أرسنال/,15],[/chelsea|تشيلسي/,16],[/manchester united|مانشستر يونايتد/,17],
      [/tottenham|توتنهام/,18],[/bayern|بايرن/,19],[/paris saint-germain|\bpsg\b|باريس سان جيرمان/,20],
      [/juventus|يوفنتوس/,21],[/inter milan|إنتر/,22],[/ac milan|ميلان/,23],[/la liga|laliga|الدوري الإسباني/,25],
      [/serie a|الدوري الإيطالي/,26],[/bundesliga|الدوري الألماني/,27],[/ligue 1|الدوري الفرنسي/,28]
    ];
    for (const [pattern, id] of map) if (pattern.test(s)) return id;
    if (fallback === null || fallback === undefined || fallback === "") return -1;
    const numeric = Number(fallback);
    return Number.isInteger(numeric) ? numeric : -1;
  };
  function normalizeNews(items) {
    const seen = new Set(), output = [];
    for (const item of unwrapList(items)) {
      if (!item || typeof item !== "object") continue;
      const title = text(item.t || item.title || item.headline);
      if (!title) continue;
      const url = safeUrl(item.url || item.link || item.articleUrl);
      const urlKey = url.replace(/[?#].*$/, "").toLowerCase();
      const titleKey = title.toLocaleLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]/gu, "");
      if (seen.has(urlKey) || seen.has(titleKey)) continue;
      if (urlKey) seen.add(urlKey);
      if (titleKey) seen.add(titleKey);
      const publishedAt = parseTime(item.publishedAt || item.date || item.pubDate || item.published_at);
      const age = Number(item.h);
      const ageHours = Number.isFinite(age) && item.h !== undefined ? Math.max(0, age) :
        publishedAt ? Math.max(0, (Date.now() - publishedAt) / 3600000) : 0;
      const rawCategory = text(item.g || item.category || item.type).toLowerCase();
      output.push({
        id: String(item.id || url || key), e: entityId(item.entity || item.team || title, item.e), h: ageHours,
        g: /break|عاجل/.test(rawCategory) ? "breaking" : /transfer|انتقال|صفقة/.test(rawCategory) ? "transfer" : /injur|إصابة/.test(rawCategory) ? "injury" : /match|مباراة/.test(rawCategory) ? "match" : "general",
        t: title, b: text(item.b || item.description || item.summary || title),
        image: safeUrl(item.image || item.imageUrl || item.thumbnail || item.image_url),
        url, source: text(item.source || item.publisher || item.sourceName || ""), publishedAt
      });
    }
    return output.sort((a, b) => a.h - b.h).slice(0, 100);
  }
  function normalizeMatches(payload) {
    const seen = new Set(), output = [];
    for (const item of unwrapList(payload)) {
      if (!item || typeof item !== "object") continue;
      const home = teamName(item.homeName || item.home || item.homeTeam || item.home_team);
      const away = teamName(item.awayName || item.away || item.awayTeam || item.away_team);
      if (!home || !away) continue;
      const id = String(item.match_slug || item.slug || item.id || [home, away, item.startTime || item.st || ""].join("|"));
      const start = parseTime(item.st || item.startTime || item.kickoff_at || item.match_date || item.date);
      if (!start) continue;
      const matchKey = [home.toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, ""), away.toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, ""), Math.floor(start / 3600000)].join("|");
      if (seen.has(id) || seen.has(matchKey)) continue;
      seen.add(id);seen.add(matchKey);
      const status = text(item.status || item.state || item.statusText).toLowerCase();
      let relative = (start - Date.now()) / 60000;
      if (/live|in[_ -]?progress|inprogress|half[_ -]?time|مباشر/.test(status)) relative = -45;
      else if (/finished|full[_ -]?time|completed|ended|انتهت/.test(status)) relative = -130;
      const comp = item.competition && typeof item.competition === "object" ? item.competition : {};
      const leagueName = text(item.competitionName || item.leagueName || item.league || comp.name || item.competition_name);
      const knownSlug = /premier league|الدوري الإنجليزي/i.test(leagueName) ? "english-premier-league" : /la liga|laliga|الدوري الإسباني/i.test(leagueName) ? "spanish-la-liga" : /serie a|الدوري الإيطالي/i.test(leagueName) ? "italian-serie-a" : /bundesliga|الدوري الألماني/i.test(leagueName) ? "bundesliga" : /ligue 1|الدوري الفرنسي/i.test(leagueName) ? "french-ligue-1" : /saudi|الدوري السعودي/i.test(leagueName) ? "saudi-professional-league" : /egypt|الدوري المصري/i.test(leagueName) ? "egyptian-premier-league" : /champions league|دوري أبطال أوروبا/i.test(leagueName) ? "uefa-champions-league" : "";
      output.push({
        id, matchSlug: id, detailAvailable: Boolean(item.detailAvailable || item.detail),
        lg: entityId(leagueName, item.lg), a: entityId(home, item.a), b: entityId(away, item.b), s: relative, st: start,
        homeName: home, awayName: away,
        homeLogo: safeUrl(item.homeLogo || item.home_logo || item.homeTeam?.crest || item.homeTeam?.logoUrl || item.home_image),
        awayLogo: safeUrl(item.awayLogo || item.away_logo || item.awayTeam?.crest || item.awayTeam?.logoUrl || item.away_image),
        homeScore: item.homeScore == null ? null : String(item.homeScore),
        awayScore: item.awayScore == null ? null : String(item.awayScore),
        competitionSlug: text(item.competitionSlug || comp.slug || item.competition_slug || knownSlug)
      });
    }
    return output.sort((a, b) => a.s - b.s).slice(0, 300);
  }
  async function loadCached(key, loader, ttl) {
    try { const value = await loader(); cacheWrite(key, value, ttl); return value; }
    catch (_) { return cacheRead(key, true) || []; }
  }
  async function news() {
    await discover(false);
    return loadCached("news", async () => normalizeNews(await requestCandidates([
      { pathFor: base => base.includes("korax-api") ? "/api/news?language=ar&per_page=100" : "" },
      { pathFor: base => base.includes("korax-web-hub") ? "/v1/news" : "" }
    ], "news")), 180000);
  }
  async function matches() {
    await discover(false);
    return loadCached("matches", async () => {
      const today = new Date();
      const dates = [];
      for (let offset = -1; offset <= 7; offset += 1) {
        const d = new Date(today); d.setDate(d.getDate() + offset); dates.push(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10));
      }
      const requests = [requestCandidates([{ pathFor: base => base.includes("korax-api") ? "/api/matches?mode=live" : "" }], "live-matches")];
      for (const date of dates) requests.push(requestCandidates([{ pathFor: base => base.includes("korax-api") ? "/api/matches?mode=all&date=" + date : "" }], "matches-" + date));
      const results = await Promise.allSettled(requests);
      const rows = results.filter(x => x.status === "fulfilled").flatMap(x => normalizeMatches(x.value));
      const unique = new Map(rows.map(item => [item.id, item]));
      if (unique.size) return [...unique.values()].sort((a, b) => a.s - b.s).slice(0, 300);
      const fallback = await requestCandidates([{ pathFor: base => base.includes("korax-web-hub") ? "/v1/matches" : "" }], "matches-fallback");
      return normalizeMatches(fallback);
    }, 60000);
  }
  async function matchDetail(slug) {
    if (!slug) return null;
    const payload = await requestCandidates([{ pathFor: () => "/api/matches/" + encodeURIComponent(slug) }], "match-detail");
    return payload && (payload.data || payload.match || payload);
  }
  async function searchEntities(query) {
    const q = text(query).slice(0, 100);
    if (!q) return [];
    const payload = await requestCandidates([{ pathFor: base => base.includes("korax-api") ? "/api/entities/search?search=" + encodeURIComponent(q) + "&per_page=30" : "" }], "entity-search");
    return unwrapList(payload).map(item => ({
      id: text(item.id || item.slug), name: text(item.name || item.name_ar || item.name_en),
      image: safeUrl(item.imageUrl || item.image_path || item.logoUrl), type: text(item.koraxKind || item.kind || item.type),
      source: text(item.source || "")
    })).filter(item => item.name);
  }
  async function competitions() {
    const payload = await requestCandidates([{ pathFor: base => base.includes("korax-api") ? "/api/competitions?per_page=50" : "" }], "competitions");
    return unwrapList(payload);
  }
  async function entityCatalogue(types = ["club", "national", "league", "tournament"]) {
    const payload = await requestCandidates([{ pathFor: base => base.includes("korax-api") ? "/api/entities/catalogue?types=" + encodeURIComponent(types.join(",")) + "&per_page=50" : "" }], "entity-catalogue");
    return unwrapList(payload);
  }
  async function entityDetail(id, kind) {
    if (!id) throw new Error("Entity id is required");
    const type = String(kind || "").toLowerCase();
    const route = ["player", "coach"].includes(type) ? "players" : ["league", "tournament"].includes(type) ? "competitions" : "teams";
    const payload = await requestCandidates([{ pathFor: base => base.includes("korax-api") ? "/api/" + route + "/" + encodeURIComponent(id) : "" }], "entity-detail");
    return payload && (payload.data || payload);
  }
  async function standings(slug, name) {
    const query = "?slug=" + encodeURIComponent(slug || "") + (name ? "&name=" + encodeURIComponent(name) : "");
    return await requestCandidates([{ pathFor: base => base.includes("korax-api") ? "/api/standings" + query : "" }], "standings");
  }
  async function topScorers(slug, stat = "goals") {
    const query = "?slug=" + encodeURIComponent(slug || "") + "&stat=" + encodeURIComponent(stat || "goals") + "&limit=30";
    return await requestCandidates([{ pathFor: base => base.includes("korax-api") ? "/api/topscorers" + query : "" }], "top-scorers");
  }
  async function searchAssets(query, type) {
    const q = text(query).slice(0, 100);
    if (!q) return [];
    try { return await searchEntities(q); }
    catch (_) {
      const payload = await requestCandidates([{ pathFor: base => base.includes("korax-web-hub") ? "/v1/assets/search?q=" + encodeURIComponent(q) + "&type=" + encodeURIComponent(type || "all") : "" }], "assets");
      return unwrapList(payload).map(item => ({ name: text(item.name), url: safeUrl(item.url), image: safeUrl(item.image), type: text(item.type) })).filter(item => item.name);
    }
  }
  window.KORAX_SOURCES = {
    demo: false,
    news, matches, matchDetail, searchEntities, searchAssets, competitions, entityCatalogue, entityDetail, standings, topScorers,
    refresh: async () => {
      const results = await Promise.allSettled([news(), matches()]);
      return { news: results[0], matches: results[1], health: health() };
    },
    health,
    discover: () => discover(true)
  };
  function health() {
    return { discovered, providers: [...providerState.entries()].map(([name, state]) => ({ name, failures: state.failures, coolingDown: state.retryAt > Date.now(), lastSuccess: state.lastSuccess || null })) };
  }
  window.KORAX_SOURCES_TEST = { safeUrl, normalizeNews, normalizeMatches, entityId };
})();

## Feature markers
KoraX/capacitor-app/package.json:8:    "check": "node --check www/sources.js && node --check tests/sources.test.cjs && node scripts/check-inline.cjs"
KoraX/capacitor-app/README.md:3:The APK workflow builds this folder. The original supplied UI remains in `www/index.html`; `www/sources.js` is the source manager.
KoraX/capacitor-app/README.md:20:- Primary: `korax-api` Supabase Edge Function.
KoraX/capacitor-app/README.md:21:- Fallback: `korax-web-hub` for news and matches.
KoraX/capacitor-app/README.md:22:- The manager tries available endpoints, retries temporary errors, records provider failures with a cooldown, reads the hub configuration for discovered endpoint bases, validates HTTPS image links, normalizes text, removes duplicate articles/matches, and keeps a local cache for temporary offline use.
KoraX/capacitor-app/README.md:23:- When all live sources fail, the app shows no new live records or a previously cached response; it does not inject sample articles or sample matches.
KoraX/capacitor-app/README.md:24:- Entity search/profile, competition standings, and top-scorer requests use the existing `korax-api` routes.
KoraX/capacitor-app/README.md:28:Background Android push notifications are not active in this build because FCM credentials and the native notification configuration have not been supplied. The notification page states this limitation instead of presenting a fake test notification.
KoraX/capacitor-app/capacitor.config.json:2:  "appId": "com.korax.news",
KoraX/capacitor-app/www/sources.js:2: * Uses the existing KORAX API first, then the lightweight web hub as a fallback.
KoraX/capacitor-app/www/sources.js:9:    "https://hwrsjmdcivdluztnhpxo.supabase.co/functions/v1/korax-api",
KoraX/capacitor-app/www/sources.js:10:    "https://hwrsjmdcivdluztnhpxo.supabase.co/functions/v1/korax-web-hub"
KoraX/capacitor-app/www/sources.js:16:  const providerState = new Map();
KoraX/capacitor-app/www/sources.js:49:    if (window.KORAX_API_BASE) configured.push(window.KORAX_API_BASE);
KoraX/capacitor-app/www/sources.js:50:    if (Array.isArray(window.KORAX_API_BASES)) configured.push(...window.KORAX_API_BASES);
KoraX/capacitor-app/www/sources.js:51:    if (window.KORAX_CONFIG && window.KORAX_CONFIG.apiBase) configured.push(window.KORAX_CONFIG.apiBase);
KoraX/capacitor-app/www/sources.js:52:    configured.push(...dynamicBases, ...DEFAULT_BASES);
KoraX/capacitor-app/www/sources.js:56:    const state = providerState.get(key);
KoraX/capacitor-app/www/sources.js:57:    return Boolean(state && state.retryAt > Date.now());
KoraX/capacitor-app/www/sources.js:59:  function recordSuccess(key) { providerState.set(key, { failures: 0, retryAt: 0, lastSuccess: Date.now() }); }
KoraX/capacitor-app/www/sources.js:61:    const previous = providerState.get(key) || { failures: 0, retryAt: 0, lastSuccess: 0 };
KoraX/capacitor-app/www/sources.js:64:    providerState.set(key, { failures, retryAt: Date.now() + delay, lastSuccess: previous.lastSuccess });
KoraX/capacitor-app/www/sources.js:85:      for (const base of bases()) { const path = candidate.pathFor(base); if (path) expanded.push({ base, path, label: candidate.label || kind }); }
KoraX/capacitor-app/www/sources.js:103:    throw lastError || new Error("No healthy " + kind + " provider available");
KoraX/capacitor-app/www/sources.js:112:        const urls = Array.isArray(config.providers) ? config.providers.map(item => {
KoraX/capacitor-app/www/sources.js:125:    Array.isArray(payload.items) ? payload.items : Array.isArray(payload.news) ? payload.news : [];
KoraX/capacitor-app/www/sources.js:127:  const entityId = (name, fallback) => {
KoraX/capacitor-app/www/sources.js:139:    if (fallback === null || fallback === undefined || fallback === "") return -1;
KoraX/capacitor-app/www/sources.js:140:    const numeric = Number(fallback);
KoraX/capacitor-app/www/sources.js:143:  function normalizeNews(items) {
KoraX/capacitor-app/www/sources.js:160:      output.push({
KoraX/capacitor-app/www/sources.js:165:        url, source: text(item.source || item.publisher || item.sourceName || ""), publishedAt
KoraX/capacitor-app/www/sources.js:190:      output.push({
KoraX/capacitor-app/www/sources.js:207:  async function news() {
KoraX/capacitor-app/www/sources.js:209:    return loadCached("news", async () => normalizeNews(await requestCandidates([
KoraX/capacitor-app/www/sources.js:210:      { pathFor: base => base.includes("korax-api") ? "/api/news?language=ar&per_page=100" : "" },
KoraX/capacitor-app/www/sources.js:211:      { pathFor: base => base.includes("korax-web-hub") ? "/v1/news" : "" }
KoraX/capacitor-app/www/sources.js:212:    ], "news")), 180000);
KoraX/capacitor-app/www/sources.js:220:        const d = new Date(today); d.setDate(d.getDate() + offset); dates.push(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10));
KoraX/capacitor-app/www/sources.js:223:      for (const date of dates) requests.push(requestCandidates([{ pathFor: base => base.includes("korax-api") ? "/api/matches?mode=all&date=" + date : "" }], "matches-" + date));
KoraX/capacitor-app/www/sources.js:228:      const fallback = await requestCandidates([{ pathFor: base => base.includes("korax-web-hub") ? "/v1/matches" : "" }], "matches-fallback");
KoraX/capacitor-app/www/sources.js:229:      return normalizeMatches(fallback);
KoraX/capacitor-app/www/sources.js:244:      source: text(item.source || "")
KoraX/capacitor-app/www/sources.js:258:    const route = ["player", "coach"].includes(type) ? "players" : ["league", "tournament"].includes(type) ? "competitions" : "teams";
KoraX/capacitor-app/www/sources.js:262:  async function standings(slug, name) {
KoraX/capacitor-app/www/sources.js:264:    return await requestCandidates([{ pathFor: base => base.includes("korax-api") ? "/api/standings" + query : "" }], "standings");
KoraX/capacitor-app/www/sources.js:279:  window.KORAX_SOURCES = {
KoraX/capacitor-app/www/sources.js:281:    news, matches, matchDetail, searchEntities, searchAssets, competitions, entityCatalogue, entityDetail, standings, topScorers,
KoraX/capacitor-app/www/sources.js:283:      const results = await Promise.allSettled([news(), matches()]);
KoraX/capacitor-app/www/sources.js:284:      return { news: results[0], matches: results[1], health: health() };
KoraX/capacitor-app/www/sources.js:290:    return { discovered, providers: [...providerState.entries()].map(([name, state]) => ({ name, failures: state.failures, coolingDown: state.retryAt > Date.now(), lastSuccess: state.lastSuccess || null })) };
KoraX/capacitor-app/www/sources.js:292:  window.KORAX_SOURCES_TEST = { safeUrl, normalizeNews, normalizeMatches, entityId };
KoraX/capacitor-app/package.json:8:    "check": "node --check www/sources.js && node --check tests/sources.test.cjs && node scripts/check-inline.cjs"
KoraX/capacitor-app/README.md:3:The APK workflow builds this folder. The original supplied UI remains in `www/index.html`; `www/sources.js` is the source manager.
KoraX/capacitor-app/README.md:20:- Primary: `korax-api` Supabase Edge Function.
KoraX/capacitor-app/README.md:21:- Fallback: `korax-web-hub` for news and matches.
KoraX/capacitor-app/README.md:22:- The manager tries available endpoints, retries temporary errors, records provider failures with a cooldown, reads the hub configuration for discovered endpoint bases, validates HTTPS image links, normalizes text, removes duplicate articles/matches, and keeps a local cache for temporary offline use.
KoraX/capacitor-app/README.md:23:- When all live sources fail, the app shows no new live records or a previously cached response; it does not inject sample articles or sample matches.
KoraX/capacitor-app/README.md:24:- Entity search/profile, competition standings, and top-scorer requests use the existing `korax-api` routes.
KoraX/capacitor-app/README.md:28:Background Android push notifications are not active in this build because FCM credentials and the native notification configuration have not been supplied. The notification page states this limitation instead of presenting a fake test notification.
KoraX/capacitor-app/capacitor.config.json:2:  "appId": "com.korax.news",
KoraX/capacitor-app/www/sources.js:2: * Uses the existing KORAX API first, then the lightweight web hub as a fallback.
KoraX/capacitor-app/www/sources.js:9:    "https://hwrsjmdcivdluztnhpxo.supabase.co/functions/v1/korax-api",
KoraX/capacitor-app/www/sources.js:10:    "https://hwrsjmdcivdluztnhpxo.supabase.co/functions/v1/korax-web-hub"
KoraX/capacitor-app/www/sources.js:16:  const providerState = new Map();
KoraX/capacitor-app/www/sources.js:49:    if (window.KORAX_API_BASE) configured.push(window.KORAX_API_BASE);
KoraX/capacitor-app/www/sources.js:50:    if (Array.isArray(window.KORAX_API_BASES)) configured.push(...window.KORAX_API_BASES);
KoraX/capacitor-app/www/sources.js:51:    if (window.KORAX_CONFIG && window.KORAX_CONFIG.apiBase) configured.push(window.KORAX_CONFIG.apiBase);
KoraX/capacitor-app/www/sources.js:52:    configured.push(...dynamicBases, ...DEFAULT_BASES);
KoraX/capacitor-app/www/sources.js:56:    const state = providerState.get(key);
KoraX/capacitor-app/www/sources.js:57:    return Boolean(state && state.retryAt > Date.now());
KoraX/capacitor-app/www/sources.js:59:  function recordSuccess(key) { providerState.set(key, { failures: 0, retryAt: 0, lastSuccess: Date.now() }); }
KoraX/capacitor-app/www/sources.js:61:    const previous = providerState.get(key) || { failures: 0, retryAt: 0, lastSuccess: 0 };
KoraX/capacitor-app/www/sources.js:64:    providerState.set(key, { failures, retryAt: Date.now() + delay, lastSuccess: previous.lastSuccess });
KoraX/capacitor-app/www/sources.js:85:      for (const base of bases()) { const path = candidate.pathFor(base); if (path) expanded.push({ base, path, label: candidate.label || kind }); }
KoraX/capacitor-app/www/sources.js:103:    throw lastError || new Error("No healthy " + kind + " provider available");
KoraX/capacitor-app/www/sources.js:112:        const urls = Array.isArray(config.providers) ? config.providers.map(item => {
KoraX/capacitor-app/www/sources.js:125:    Array.isArray(payload.items) ? payload.items : Array.isArray(payload.news) ? payload.news : [];
KoraX/capacitor-app/www/sources.js:127:  const entityId = (name, fallback) => {
KoraX/capacitor-app/www/sources.js:139:    if (fallback === null || fallback === undefined || fallback === "") return -1;
KoraX/capacitor-app/www/sources.js:140:    const numeric = Number(fallback);
KoraX/capacitor-app/www/sources.js:143:  function normalizeNews(items) {
KoraX/capacitor-app/www/sources.js:160:      output.push({
KoraX/capacitor-app/www/sources.js:165:        url, source: text(item.source || item.publisher || item.sourceName || ""), publishedAt
KoraX/capacitor-app/www/sources.js:190:      output.push({
KoraX/capacitor-app/www/sources.js:207:  async function news() {
KoraX/capacitor-app/www/sources.js:209:    return loadCached("news", async () => normalizeNews(await requestCandidates([
KoraX/capacitor-app/www/sources.js:210:      { pathFor: base => base.includes("korax-api") ? "/api/news?language=ar&per_page=100" : "" },
KoraX/capacitor-app/www/sources.js:211:      { pathFor: base => base.includes("korax-web-hub") ? "/v1/news" : "" }
KoraX/capacitor-app/www/sources.js:212:    ], "news")), 180000);
KoraX/capacitor-app/www/sources.js:220:        const d = new Date(today); d.setDate(d.getDate() + offset); dates.push(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10));
KoraX/capacitor-app/www/sources.js:223:      for (const date of dates) requests.push(requestCandidates([{ pathFor: base => base.includes("korax-api") ? "/api/matches?mode=all&date=" + date : "" }], "matches-" + date));
KoraX/capacitor-app/www/sources.js:228:      const fallback = await requestCandidates([{ pathFor: base => base.includes("korax-web-hub") ? "/v1/matches" : "" }], "matches-fallback");
KoraX/capacitor-app/www/sources.js:229:      return normalizeMatches(fallback);
KoraX/capacitor-app/www/sources.js:244:      source: text(item.source || "")
KoraX/capacitor-app/www/sources.js:258:    const route = ["player", "coach"].includes(type) ? "players" : ["league", "tournament"].includes(type) ? "competitions" : "teams";
KoraX/capacitor-app/www/sources.js:262:  async function standings(slug, name) {
KoraX/capacitor-app/www/sources.js:264:    return await requestCandidates([{ pathFor: base => base.includes("korax-api") ? "/api/standings" + query : "" }], "standings");
KoraX/capacitor-app/www/sources.js:279:  window.KORAX_SOURCES = {
KoraX/capacitor-app/www/sources.js:281:    news, matches, matchDetail, searchEntities, searchAssets, competitions, entityCatalogue, entityDetail, standings, topScorers,
KoraX/capacitor-app/www/sources.js:283:      const results = await Promise.allSettled([news(), matches()]);
KoraX/capacitor-app/www/sources.js:284:      return { news: results[0], matches: results[1], health: health() };
KoraX/capacitor-app/www/sources.js:290:    return { discovered, providers: [...providerState.entries()].map(([name, state]) => ({ name, failures: state.failures, coolingDown: state.retryAt > Date.now(), lastSuccess: state.lastSuccess || null })) };
KoraX/capacitor-app/www/sources.js:292:  window.KORAX_SOURCES_TEST = { safeUrl, normalizeNews, normalizeMatches, entityId };
KoraX/preview/src/app2.js:31: const tabs=[["home","news",t("news")],["match","pitch",t("matches")],["fav","star",t("favs")],["set","gear",t("settings")]];
KoraX/preview/src/app2.js:45:  <div class="sh"><h3>${t("news")}</h3><a data-a="refresh">${t("refresh")}</a></div>
KoraX/preview/src/app2.js:47:  <div id="feed">${Lz.length?Lz.map(card).join(""):`<div class="empty">${I("search")}<div>${t("nonews")}</div></div>`}</div></div>`;
KoraX/preview/src/app2.js:62:  <div class="sh"><h3>${t("favnews")}</h3></div><div id="feed">${S.fav.size?(Lz.length?Lz.map(card).join(""):`<div class="empty">${I("search")}<div>${t("nonews")}</div></div>`):`<div class="empty">${I("star")}<div>${t("nofav")}</div></div>`}</div>
KoraX/preview/src/app2.js:67:  const rows=[["app","sun"],["lang","globe"],["notif","bell"],["news","news"],["sound","vol"],["priv","shield"],["store","box"],["about","info"]];
KoraX/preview/src/app2.js:75: const titles={app:"s_app",lang:"s_lang",notif:"s_notif",news:"s_news",sound:"s_sound",priv:"s_priv",store:"s_store",about:"s_about",acc:"myacc",blk:"blocked",pp:"privacy",tt:"terms"};ti=t(titles[sp]);
KoraX/preview/src/app2.js:78: if(sp=="lang")h=[["lang","applang"],["nlang","newslang"]].map(x=>`<div class="sec">${t(x[1])}</div><div class="grp">${NAT.map((n,j)=>`<div class="opt ${S.set[x[0]]==j?"on":""}" data-a="lg" data-k="${x[0]}" data-n="${j}"><div class="cd">${LN[j].toUpperCase()}</div><div class="t">${n}</div><span class="ok">${I("check")}</span></div>`).join("")}</div>`).join("");
KoraX/preview/src/app2.js:79: if(sp=="notif")h=`<div class="grp">${sw("notif","bell","n_news","n_newsd")}${sw("breaking","bolt","n_brk","n_brkd")}${sw("quiet","clock","n_quiet","n_quietd")}</div><div class="sec"> </div><button class="btn ghost" data-a="ptest">${I("bell",20)}${t("n_test")}</button>`;
KoraX/preview/src/app2.js:80: if(sp=="news")h=`<div class="grp">${seg("sort","filter","sort","",[["foryou",t("foryou")],["new",t("newest")],["top",t("top")]])}${sw("auto","refresh","auto","autod")}${sw("wifiImg","wifi","wifiimg","wifiimgd")}</div>`;
KoraX/preview/src/app1.js:2:const mk=(ar,en,fr,es,c,col,ty)=>E.push({n:[ar,en,fr,es],c,col,ty});
KoraX/preview/src/app1.js:12:N.push(
KoraX/preview/src/app1.js:13:{e:15,h:2,g:"match",t:["أرسنال يستعد لقمة لندن بتشكيل شبه كامل","Arsenal near full strength for London derby","Arsenal quasi au complet pour le derby londonien","El Arsenal, casi completo para el derbi londinense"],b:["عاد معظم المصابين للتدريبات الجماعية قبل المباراة المرتقبة.","Most injured players returned to group training before the big match.","La plupart des blessés ont repris l'entraînement collectif.","La mayoría de lesionados volvió al entrenamiento grupal."]},
KoraX/preview/src/app1.js:15:{e:20,h:6,g:"injury",t:["باريس سان جيرمان: إصابة عضلية لنجم الفريق","PSG: muscle injury for star player","PSG : blessure musculaire pour une star","PSG: lesión muscular para una estrella"],b:["سيغيب اللاعب عن المباراة القادمة بانتظار نتائج الفحوص.","He will miss the next match pending test results.","Il manquera le prochain match en attendant les examens.","Se perderá el próximo partido a la espera de pruebas."]},
KoraX/preview/src/app1.js:20:const sd=(i,u,x,l,d,h)=>C[i].push({id:++CID,u:F[u],x,s:null,l,d,m:0,md:0,h,r:[]});
KoraX/preview/src/app1.js:23:sd(3,2,["لو جدد هيبقى أحسن خبر في الموسم","If he renews it's the best news of the season","S'il prolonge, ce sera la meilleure nouvelle de la saison","Si renueva será la mejor noticia de la temporada"],9,1,4);
KoraX/preview/src/app1.js:24:C[0][0].r.push({id:++CID,u:F[1],x:["فعلاً، متحمس جدًا","Same here, so excited","Pareil, trop motivé","Igual, muy emocionado"],s:null,l:2,d:0,m:0,md:0,h:0,r:[]});
KoraX/preview/src/app1.js:35:like1:["إعجاب","Like","J'aime","Me gusta"],sharet:["مشاركة","Share","Partager","Compartir"],shareapp:["شارك التطبيق مع أصدقائك","Share the app with friends","Partager l'app avec vos amis","Comparte la app con tus amigos"],shareapptxt:["جرّب كورة X – كل أخبار فريقك أول بأول","Try Kora X – all your team's news, first","Essayez Kora X – toute l'actu de votre équipe","Prueba Kora X – todas las noticias de tu equipo"],
KoraX/preview/src/app1.js:42:authd:["سجّل دخولك لتعلّق وتتفاعل وتحفظ مفضلاتك","Sign in to comment, react and save your favorites","Connectez-vous pour commenter et réagir","Inicia sesión para comentar y reaccionar"],brkpush:["عاجل","BREAKING","URGENT","ÚLTIMA HORA"],
KoraX/preview/src/app1.js:44:shareart:["مشاركة الخبر","Share article","Partager l'article","Compartir noticia"],pushtest:["تم إرسال إشعار تجريبي","Test notification sent","Notification test envoyée","Notificación de prueba enviada"],dislike:["لا يعجبني","Dislike","Je n'aime pas","No me gusta"],replyingto:["الرد على","Replying to","Réponse à","Respondiendo a"]});
KoraX/preview/src/app1.js:45:const SRC=window.KORAX_SOURCES||{},DEMO=SRC.demo!==false;/* demo=false: no sample data, real sources only */
KoraX/preview/src/app1.js:65:function netBar(k,msg,btn){const n=$("#net");n.className="on "+k;n.innerHTML=`${I(k=="off"?"wifioff":k=="weak"?"wifi":"check")}<span>${msg}</span>${btn?`<button data-a="retry">${t("retry")}</button>`:""}`}
KoraX/preview/src/app1.js:67:let pt;function showPush(i){if(!S.set.notif){toast(t("n_off"),"bell");return}const n=N[i],ti=nt(n.t),p=ti.split(/\s*[:：]\s*/),lead=p.length>1?p[0]:t("brkpush"),ex=nt(n.b);
KoraX/preview/src/app1.js:68: const x=$("#push");x.innerHTML=`<div class="ph2">${crest(n.e,34)}</div><div style="flex:1;min-width:0"><div class="tp">${I("bolt",14)}${t("brkpush")}</div><div class="ld">${lead.split("").join(" ")}</div><p>${p.length>1?p.slice(1).join(": "):ex}</p></div>`;
KoraX/preview/src/app1.js:70:$("#push").onclick=()=>{$("#push").classList.remove("on");S.tab="home";S.sp=null;$("#sub").classList.remove("open");$("#app").classList.remove("hide");$("#onb").classList.add("hide");$("#auth").classList.add("hide");render();openArt(+$("#push").dataset.i)};
KoraX/preview/src/app1.js:77: tk.forEach(w=>{if(w.length==1)run+=w;else{if(run.length>2)o.push(run);run="";o.push(w)}});if(run.length>2)o.push(run);
KoraX/preview/src/app3.js:27: if(S.replyTo){const f=findC(i,S.replyTo);const p=f.p||f.c;p.r.push(c);S.open[p.id]=true;S.replyTo=null}else C[i].unshift(c);
KoraX/preview/src/app3.js:45: if(k=="filter")b.innerHTML=`<h3>${I("filter")}${t("selnews")}</h3><div class="sb" style="margin:10px 0;height:48px">${I("search",19)}<input id="fq" placeholder="${t("search_ph")}"></div><div class="sec">${t("results")}</div><div class="chips" id="fc">${fchips("")}</div><div style="height:18px"></div><button class="btn" data-a="apply">${t("show")}</button>`;
KoraX/preview/src/app3.js:63:function enterApp(){$("#auth").classList.add("hide");$("#app").classList.remove("hide");render(true);if(DEMO)setTimeout(()=>{if(S.tab=="home"&&!S.sp)showPush(13)},16000)}
KoraX/preview/src/app3.js:81: if(a=="refresh"||a=="retry")doRefresh();
KoraX/preview/src/app3.js:127: if(a=="ptest")showPush(13);
KoraX/preview/src/app3.js:138:(async()=>{try{if(SRC.news){const n=await SRC.news();if(Array.isArray(n)){N.length=0;n.forEach(x=>N.push(x));R=N.map(()=>({like:0,mine:0}));C=N.map(()=>[])}}
KoraX/preview/src/app3.js:139: if(SRC.matches){const m=await SRC.matches();if(Array.isArray(m)){M.length=0;m.forEach(x=>M.push(x))}}}catch(e){}
KoraX/preview/src/data.js:3:news:["الأخبار","News","Actualités","Noticias"],favs:["المفضلة","Favorites","Favoris","Favoritos"],settings:["الإعدادات","Settings","Réglages","Ajustes"],
KoraX/preview/src/data.js:8:cache:["نعرض آخر أخبار محفوظة على جهازك","Showing saved news from your device","Actualités enregistrées sur votre appareil","Mostrando noticias guardadas en tu dispositivo"],
KoraX/preview/src/data.js:9:nonews:["مفيش أخبار بالفلتر ده","No news for this filter","Aucune actualité pour ce filtre","Sin noticias para este filtro"],
KoraX/preview/src/data.js:10:date:["التاريخ","Date","Date","Fecha"],quick:["فترة سريعة","Quick range","Période rapide","Rango rápido"],h24:["آخر ٢٤ ساعة","Last 24 hours","Dernières 24 h","Últimas 24 h"],d3:["٣ أيام","3 days","3 jours","3 días"],w1:["أسبوع","1 week","1 semaine","1 semana"],pickday:["أو اختار يوم محدد","Or pick a day","Ou choisissez un jour","O elige un día"],show:["عرض الأخبار","Show news","Voir les actualités","Ver noticias"],
KoraX/preview/src/data.js:11:selnews:["تحديد الأخبار","Select news","Sélection","Seleccionar"],results:["النتائج","Results","Résultats","Resultados"],allfav:["كل مفضلاتي","All my favorites","Tous mes favoris","Todos mis favoritos"],noresults:["مفيش نتائج","No results","Aucun résultat","Sin resultados"],
KoraX/preview/src/data.js:15:saved:["تم حفظ الخبر","News saved","Actualité enregistrée","Noticia guardada"],unsaved:["تم إلغاء الحفظ","Removed from saved","Retiré des enregistrés","Quitada de guardados"],posted:["تم نشر تعليقك","Comment posted","Commentaire publié","Comentario publicado"],copied:["تم نسخ الرابط","Link copied","Lien copié","Enlace copiado"],updated:["تم تحديث الأخبار","News updated","Actualités mises à jour","Noticias actualizadas"],offl:["لا يوجد اتصال – نعرض المحفوظ","Offline – showing saved","Hors ligne – données enregistrées","Sin conexión – mostrando guardadas"],applied:["تم تطبيق التصفية","Filter applied","Filtre appliqué","Filtro aplicado"],unf:["تم إلغاء المتابعة","Unfollowed","Désabonné","Dejaste de seguir"],nowf:["هتوصلك أخبار {n}","You'll get news about {n}","Vous recevrez les actus de {n}","Recibirás noticias de {n}"],
KoraX/preview/src/data.js:16:noconn:["لا يوجد اتصال بالإنترنت","No internet connection","Pas de connexion internet","Sin conexión a internet"],retry:["إعادة المحاولة","Retry","Réessayer","Reintentar"],weakc:["الاتصال ضعيف… قد يتأخر التحديث","Weak connection… updates may be slow","Connexion faible… mise à jour lente","Conexión débil… puede tardar"],backon:["رجع الاتصال","Back online","De retour en ligne","Conexión restablecida"],good:["ممتاز","Good","Bonne","Buena"],weak:["ضعيف","Weak","Faible","Débil"],off:["منقطع","Offline","Hors ligne","Sin conexión"],
KoraX/preview/src/data.js:17:choose:["اختار مفضلاتك","Choose your favorites","Choisissez vos favoris","Elige tus favoritos"],choosed:["هنركز أخبارك على الأندية والدوريات والمنتخبات اللي تختارها.","We'll focus your news on the teams, leagues and nations you pick.","Nous personnaliserons vos actus selon vos choix.","Personalizaremos tus noticias según tus elecciones."],start:["ابدأ الآن","Get started","Commencer","Empezar"],welcome:["أهلاً بيك في كورة X","Welcome to Kora X","Bienvenue sur Kora X","Bienvenido a Kora X"],tagline:["كل أخبار فريقك… أول بأول","All your team's news, first","Toute l'actu de votre équipe","Todas las noticias de tu equipo"],
KoraX/preview/src/data.js:18:favnews:["أخبار مفضلتي","My favorites news","Actus de mes favoris","Noticias de mis favoritos"],manage:["إدارة المفضلة","Manage favorites","Gérer les favoris","Gestionar favoritos"],nofav:["لسه ما اخترتش حاجة","You haven't picked anything yet","Rien de sélectionné","Aún no elegiste nada"],savedn:["أخبار محفوظة","Saved news","Actualités enregistrées","Noticias guardadas"],savehint:["احفظ الأخبار من داخل الخبر","Save news from inside an article","Enregistrez depuis un article","Guarda noticias desde un artículo"],
KoraX/preview/src/data.js:21:s_lang:["اللغة","Language","Langue","Idioma"],s_langd:["لغة التطبيق ولغة الأخبار","App and news language","Langue de l'app et des actus","Idioma de la app y noticias"],
KoraX/preview/src/data.js:22:s_notif:["الإشعارات","Notifications","Notifications","Notificaciones"],s_notifd:["العاجل وساعات الهدوء","Breaking news and quiet hours","Infos urgentes et heures calmes","Última hora y horas de silencio"],
KoraX/preview/src/data.js:23:s_news:["الأخبار","News","Actualités","Noticias"],s_newsd:["الترتيب والتحديث والصور","Order, refresh and images","Ordre, actualisation, images","Orden, actualización e imágenes"],
KoraX/preview/src/data.js:26:s_store:["التخزين","Storage","Stockage","Almacenamiento"],s_stored:["مسح الأخبار المؤقتة","Clear cached news","Vider le cache","Borrar caché"],
KoraX/preview/src/data.js:28:theme:["السمة","Theme","Thème","Tema"],dark:["داكن","Dark","Sombre","Oscuro"],light:["عادي","Light","Clair","Claro"],system:["حسب الهاتف","System","Système","Sistema"],font:["حجم الخط","Text size","Taille du texte","Tamaño del texto"],fS:["صغير","Small","Petit","Pequeño"],fM:["متوسط","Medium","Moyen","Medio"],fL:["كبير","Large","Grand","Grande"],anim:["الحركات والانتقالات","Animations","Animations","Animaciones"],animd:["إيقافها يوفر البطارية","Turn off to save battery","Désactiver pour économiser","Desactívalas para ahorrar batería"],pvt:["معاينة","Preview","Aperçu","Vista previa"],pvx:["هكذا سيظهر نص الأخبار بالحجم المختار.","This is how news text will look at this size.","Voici l'aspect du texte à cette taille.","Así se verá el texto con este tamaño."],
KoraX/preview/src/data.js:29:applang:["لغة التطبيق","App language","Langue de l'app","Idioma de la app"],newslang:["لغة الأخبار والتعليقات","News & comments language","Langue des actus","Idioma de noticias"],langchg:["تم تغيير اللغة","Language changed","Langue modifiée","Idioma cambiado"],
KoraX/preview/src/data.js:30:n_news:["إشعارات الأخبار","News notifications","Notifications d'actus","Notificaciones de noticias"],n_newsd:["لكل ما تتابعه","For everything you follow","Pour vos favoris","Para lo que sigues"],n_brk:["العاجل فقط","Breaking only","Urgent seulement","Solo última hora"],n_brkd:["بدون الأخبار العادية","No regular news","Sans actus normales","Sin noticias normales"],n_quiet:["ساعات الهدوء","Quiet hours","Heures calmes","Horas de silencio"],n_quietd:["من ١٢ ص إلى ٧ ص","12 AM to 7 AM","De 00h à 7h","De 12 a. m. a 7 a. m."],n_test:["جرّب إشعارًا الآن","Send a test notification","Tester une notification","Probar notificación"],n_msg:["رسميًا: تشكيل ريال مدريد","Official: Real Madrid lineup","Officiel : composition du Real","Oficial: alineación del Real Madrid"],n_off:["الإشعارات متوقفة","Notifications are off","Notifications désactivées","Notificaciones desactivadas"],
KoraX/preview/src/data.js:31:sort:["ترتيب الأخبار","Sort news","Trier","Ordenar"],newest:["الأحدث","Newest","Récent","Reciente"],top:["الأهم","Top","Populaire","Popular"],auto:["تحديث تلقائي","Auto refresh","Actualisation auto","Actualización auto"],autod:["كل ٥ دقائق وأنت داخل التطبيق","Every 5 min while in the app","Toutes les 5 min","Cada 5 min en la app"],wifiimg:["الصور على الواي فاي فقط","Images on Wi-Fi only","Images en Wi-Fi seulement","Imágenes solo con Wi-Fi"],wifiimgd:["لتوفير باقة الإنترنت","Save mobile data","Économisez vos données","Ahorra datos móviles"],
KoraX/preview/src/data.js:34:cachesz:["حجم الأخبار المؤقتة","Cached news size","Taille du cache","Tamaño de caché"],clear:["مسح الأخبار المؤقتة","Clear cached news","Vider le cache","Borrar caché"],cleared:["تم مسح الأخبار المؤقتة","Cache cleared","Cache vidé","Caché borrada"],clearsv:["مسح الأخبار المحفوظة","Clear saved news","Supprimer les enregistrées","Borrar guardadas"],
KoraX/preview/src/data.js:39:p3:["نستخدم الإشعارات فقط للأخبار التي اخترت متابعتها.","Notifications are only used for news you chose to follow.","Les notifications ne concernent que les actus que vous suivez.","Las notificaciones solo son para las noticias que sigues."],
KoraX/preview/src/data.js:42:t3:["الأخبار مصدرها جهات خارجية، ولا نضمن دقتها بالكامل.","News comes from third parties and we can't fully guarantee accuracy.","Les actus viennent de tiers ; leur exactitude n'est pas garantie.","Las noticias provienen de terceros y no garantizamos su exactitud."],
KoraX/preview/src/data.js:58:{e:2,h:5,t:["الأهلي يعلن تشكيله الرسمي لمواجهة الغد","Al Ahly announce starting lineup for tomorrow's match","Al Ahly dévoile sa composition pour le match de demain","Al Ahly anuncia su alineación para el partido de mañana"],b:["كشف الجهاز الفني عن القائمة النهائية مع عودة أحد الركائز بعد التعافي.","The coaching staff revealed the final squad with a key player back from injury.","Le staff a dévoilé le groupe final, avec un cadre de retour de blessure.","El cuerpo técnico reveló la lista final con un pilar de vuelta tras lesión."]},
KoraX/preview/src/data.js:59:{e:4,h:9,t:["ليفربول يحسم موقف تجديد عقد نجمه الأبرز","Liverpool settle star player's contract situation","Liverpool règle le cas de son joueur vedette","El Liverpool resuelve la situación de su estrella"],b:["المفاوضات وصلت لمرحلة متقدمة ومن المتوقع الإعلان خلال أيام.","Talks are at an advanced stage, with an announcement expected within days.","Les discussions sont avancées, annonce attendue sous peu.","Las conversaciones están avanzadas; se espera el anuncio en días."]},
KoraX/preview/src/data.js:70:C[3]=[{u:F[2],x:["لو جدد هيبقى أحسن خبر في الموسم","If he renews it's the best news of the season","S'il prolonge, ce sera la meilleure nouvelle de la saison","Si renueva será la mejor noticia de la temporada"],l:9,m:0,h:4}];
KoraX/AUDIT-REPORT.md:5:Reviewed the exact package used by the GitHub Actions APK workflow: `KoraX/capacitor-app/`, including the HTML app, source adapter, package/build files, and tests. Also inspected the separate legacy Android/PWA tree in the repository, the separately supplied intelligent-engine archive, and the current KORAX API/web-hub interfaces. The repository README and workflow confirm that the APK being built is the uploaded-design package; the older `android/` and `korax-app/` tree is not included in that APK and was not overwritten.
KoraX/AUDIT-REPORT.md:9:1. **Source integration was incomplete.** The app used only the lightweight web hub. The adapter now uses the existing `korax-api` as primary and the web hub as fallback for news/matches.
KoraX/AUDIT-REPORT.md:10:2. **No real source failover state.** Added per-provider retry, exponential cooldown, health reporting, endpoint discovery from hub config, HTTPS validation, and stale-cache fallback.
KoraX/AUDIT-REPORT.md:11:3. **Duplicate handling was too weak.** News deduplication now checks canonical URL and normalized title; match deduplication checks source ID and teams/kickoff.
KoraX/AUDIT-REPORT.md:13:5. **External text could contain markup.** Source text is stripped/normalized before display; images must use HTTPS URLs.
KoraX/AUDIT-REPORT.md:14:6. **No match detail interaction.** Match cards now open details and display available events, statistics, and lineups.
KoraX/AUDIT-REPORT.md:15:7. **Standings/player discovery was missing from the UI.** Added remote entity search/profile views, standings tables, and top-scorer lists where the backend has records.
KoraX/AUDIT-REPORT.md:18:10. **Notification test was misleading.** Removed the simulated test notification and clearly state that background delivery is not configured.
KoraX/AUDIT-REPORT.md:19:11. **Sample news/match fixtures were embedded.** Removed sample news and match arrays from the production app. No sample match/news records are used as fallback.
KoraX/AUDIT-REPORT.md:24:- `npm run check`: **passed** (source syntax, test syntax, and inline app script parsing).
KoraX/AUDIT-REPORT.md:25:- Tests cover real-only mode, normalization, duplicate filtering, safe URLs/text, API schema mapping, retry, fallback, provider cooldown reporting, entity profile/catalogue calls, standings, and top scorers.
KoraX/AUDIT-REPORT.md:31:- League coverage and player/club photo completeness depend on records currently available in the KORAX backend. Missing images fall back to initials.
KoraX/AUDIT-REPORT.md:32:- Background push requires Firebase project credentials and native setup; it is not active.
KoraX/README.md:6:| `preview/` | A browser-openable preview generated from the same Android web app and source adapter. |
KoraX/README.md:13:- Uses the existing KORAX API as the primary data service and the KORAX web hub as a fallback for news and matches.
KoraX/README.md:14:- Includes retry/backoff, per-provider health state, cached stale-data fallback, duplicate-news filtering, duplicate-match filtering, and safe URL/text normalization.
KoraX/README.md:15:- Supports live/upcoming/finished match lists, match details when the source has them, competition standings, top scorers, searchable team/player/competition records, entity profiles, and device-local favorites.
KoraX/README.md:20:- The current server catalogue and source coverage do not guarantee every league, player, historical match, photo, or crest. Missing verified images fall back to initials.
KoraX/README.md:21:- Android background push delivery is not configured; the notification settings are local preferences only.
KoraX/README.md:24:- Automated tests and JavaScript checks pass, but real-device installation, notification behavior, and live-source response quality still require phone testing.
KoraX/native-starter/docs/AUDIO.md:15:Call `LeagueSoundPlayer(context).play("ucl", settings.sound)` when a league icon is tapped.
