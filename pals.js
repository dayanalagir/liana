/* Друзья: сколько ещё сыты, что говорят. Фразы лежат в world.js */
const Pals = {
  keys:window.PALKEYS, RU:window.PALSUP,
  st(k){ S.pals ||= {}; return S.pals[k] ||= { v:50, t:Date.now() }; },
  level(k){ const p = this.st(k); return Math.max(0, Math.min(100, p.v - Math.max(0, Date.now()-p.t)/864e5*10)); },
  mood(k){ if (k!=="sofa"&&!this.keys.includes(k)) return 3; if (k==="sofa") return this.away()>3 && !Shop.resting() ? 1 : 3; const v = this.level(k); return v>=60 ? 3 : v>=25 ? 2 : v>0 ? 1 : 0; },
  away(){ const d = Object.keys(S.days).filter(x=>S.days[x].act?.length).sort().at(-1); return d ? Math.round((new Date(dayKey())-new Date(d))/864e5) : 0; },
  word(k){ return PALS[k].w[this.mood(k)]; }, name(k){ return Care.ofDay(PALS[k].names); },
  line(k){ const m = this.mood(k), p = PALS[k]; return Care.any(m===3 ? p.ok : m===2 ? p.low||p.ok : p.sad); },
  worst(){ return [...this.keys].sort((a,b)=>this.level(a)-this.level(b))[0]; },
  gain(){ for (const k of this.keys) { const n=PALS[k].need; S.sup[n]=(S.sup[n]||0)+1; } save(); },
  small(){ const t = today(); if (nextLesson() || t.sup) return ""; t.sup = 1; const k = this.worst(), n = PALS[k].need; S.sup[n]=(S.sup[n]||0)+1; save(); return `И ${this.RU[n][1]}: ${this.name(k)} ждёт`; },
  feed(k){ const n = PALS[k].need, p = this.st(k); if ((S.sup[n]||0)<1) return { no:1, t:`${PALS[k].stock}: пока пусто. Пройдите урок, и появится новая порция.` }; if (this.level(k)>90) return { no:1, t:"Спасибо, мне пока хватает! Оставим на потом." };
    S.sup[n]--; p.v = Math.min(100, this.level(k)+50); p.t = Math.max(Date.now(),p.t); save(); return { t:Care.any(PALS[k].give) }; },
  pic(k, good){ return `<svg viewBox="${ART.box[k]}" aria-hidden="true">${ART[k](good?3:this.mood(k))}</svg>`; },
  meter(k){ const v = Math.round(this.level(k)); return `<div class="meter" role="img" aria-label="Запас ${v}%"><b class="m${this.mood(k)}" style="width:${Math.max(4,v)}%"></b></div>`; },
  strip(){ const can = this.keys.some(k=>S.sup[PALS[k].need]>0 && this.level(k)<=90); return `<button class="card pals" data-tab="cab"><b>${can?"Друзьям есть чем помочь":"Друзья ждут нового урока"}</b><span class="palrow">${this.keys.map(k=>`<span><i class="pic">${this.pic(k)}</i>${this.meter(k)}<span class="small">${esc(PALS[k].short)}</span></span>`).join("")}</span></button>`; },
  cards(){ return `<div class="palcards">${this.keys.map(k=>`<div class="palcard"><i class="pic">${this.pic(k)}</i><div><b>${esc(this.name(k))}</b><br><span class="small soft">${esc(this.word(k))}</span>${this.meter(k)}</div>${S.sup[PALS[k].need]?`<button class="btn main" data-act="feed" data-k="${k}">${PALS[k].act}<span class="cnt">${S.sup[PALS[k].need]}</span></button>`:`<button class="btn" data-act="sit">${nextLesson()?"Нужен урок":"К повторению"}</button>`}</div>`).join("")}</div>`; },
  talk(k, text){ const p = PALS[k]; return `<i class="pic">${this.pic(k)}</i><div><b>${esc(this.name(k))}</b>${p.who?` <span class="small soft">${esc(p.who)}</span>`:""}<p>${esc(text)}</p><div class="row">${sayBtn(p.en[0])}<span lang="en">${esc(p.en[0])}<br><span class="small soft" lang="ru">${esc(p.en[1])}</span></span></div>${k==="sofa"?`<button class="btn main" data-act="sit">${esc(p.sit)}</button>`:""}</div>`; }
};
const face=(x,y,m,c="#3B2430",g=9)=>`<circle cx="${x-g}" cy="${y}" r="2.600" fill="${c}"/><circle cx="${x+g}" cy="${y}" r="2.600" fill="${c}"/><path d="${m>=2?`M${x-6} ${y+9}q6 6 12 0`:`M${x-6} ${y+13}q6-6 12 0`}" stroke="${c}" stroke-width="2.200" fill="none" stroke-linecap="round"/>${m<2?tears(x-g,x+g,y+5):""}`;
const tears=(a,b,y)=>[a,b].map((x,i)=>`<path class="tear" style="animation-delay:${i*.35}s" d="M${x} ${y}q-4 7 0 9q4-2 0-9z" fill="#58A6D6"/>`).join("");
const hotOf=lite=>(id,x,y,s=1)=>{ const art=`<g transform="scale(${s})">${ART[id](lite===1?3:Pals.mood(id))}</g>`; return lite===1?`<g transform="translate(${x} ${y})">${art}</g>`:`<g class="hot" data-act="pal" data-k="${id}" role="button" tabindex="0" aria-label="${esc(PALS[id].names[0])}" transform="translate(${x} ${y})">${art}</g>`; };
document.addEventListener("keydown", e => { if ((e.key==="Enter"||e.key===" ") && e.target.matches?.(".hot")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click",{bubbles:true})); } });
