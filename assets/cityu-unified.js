(() => {
  "use strict";
  const doc=document, root=doc.documentElement, body=doc.body;
  const kind=body.dataset.uCourse;
  if(!kind)return;
  const read=(key)=>{try{return localStorage.getItem(key)}catch{return null}};
  const save=(key,val)=>{try{localStorage.setItem(key,val)}catch{}};
  const media=matchMedia("(prefers-color-scheme: dark)");
  const key="cityu:"+kind+":theme";
  const own=doc.querySelector("#u-theme");
  const known=doc.querySelector("#study-theme,#theme");
  if(own){
    const apply=()=>{
      root.dataset.theme=read(key)||read("cs"+kind+":theme")||(media.matches?"dark":"light");
      own.setAttribute("aria-pressed",root.dataset.theme==="dark");
    };
    apply();media.addEventListener("change",apply);
    own.addEventListener("click",()=>{
      save(key,root.dataset.theme==="dark"?"light":"dark");apply();
    });
  }else if(known){
    const notify=()=>{let th=root.dataset.theme||root.dataset.studyTheme;if(th)save(key,th)};
    known.addEventListener("click",()=>queueMicrotask(notify));
  }
  const toc=doc.getElementById("toc");
  if(toc){
    const first=toc.querySelector("h3"), second=first?.nextElementSibling?.nextElementSibling;
    const lists=[first,second].filter(el=>el?.matches("h3")&&el.nextElementSibling?.matches("ol"));
    if(lists.length===2){
      const row=doc.createElement("div");row.className="u-tabs";
      const buttons=lists.map((el,i)=>{
        const b=doc.createElement("button");b.type="button";b.textContent=i===0?"本章目录":"课程目录";row.append(b);return b;
      });
      first.before(row);
      const select=(n)=>lists.forEach((el,i)=>{
        el.hidden=n!==i;el.nextElementSibling.hidden=n!==i;
        buttons[i].setAttribute("aria-pressed",n===i);
      });
      buttons.forEach((b,i)=>b.addEventListener("click",()=>select(i)));
      select(body.classList.contains("u-lesson")?0:1);
    }
  }
  let base=doc.querySelector(".u-brand")?.href;
  const last="cityu:"+kind+":last";
  if(base&&body.classList.contains("u-lesson")){
    const rel=new URL(location.href);
    const nested=new URL(".",base);
    if(rel.pathname.startsWith(nested.pathname)) {
      let url=rel.pathname.slice(nested.pathname.length);
      if(url&&!url.startsWith("/")&&!url.includes(".."))save(last,url);
    }
    const update=()=>{
      const max=Math.max(1,root.scrollHeight-root.clientHeight);
      root.style.setProperty("--u-progress",Math.min(100,100*root.scrollTop/max)+"%");
    };
    addEventListener("scroll",update,{passive:true});addEventListener("resize",update);update();
  }
  const resume=doc.getElementById("u-continue"), old=read(last);
  if(resume&&old&&/^(?:Lecture|chapters)\/[\w./-]+\.html$/.test(old)&&!old.includes("..")){
    resume.href=old;resume.hidden=false;
  }
  doc.addEventListener("keydown",event=>{
    if(event.key!=="Escape")return;
    const panel=doc.querySelector("dialog[open]");
    if(!panel)return;
    event.preventDefault();
    panel.close();
  },true);
})();

// CityUHK coursework navigation. Keep the handbook usable without the portfolio.
;(() => {
  const header = document.querySelector('.site-header, .sitebar, .book-bar, .u-header');
  if (!header || document.querySelector('.ai-nav')) return;
  const course = '5494';
  const nav = document.createElement('nav');
  nav.className = 'ai-nav';
  nav.setAttribute('aria-label', 'CityUHK 课程切换');
  nav.innerHTML = `
    <a class="ai-overview" href="https://yqia03.github.io/CityUHK-MScAI-Coursework/zh.html"><svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><path d="m2 11 14-7 14 7-14 7z" fill="currentColor"/><path d="m2 16 14 7 14-7M2 21l14 7 14-7"/></svg><span>课程总览</span></a>
    <a href="https://yqia03.github.io/Intelligent_Systems-learning-notes-and-files-CityUHK-cs5486/" aria-label="CS5486 智能系统"><span class="ai-number">5486</span><span class="ai-label">智能系统</span></a>
    <a href="https://yqia03.github.io/Machine_Learning-learning-notes-and-files-CityUHK-cs5489/" aria-label="CS5489 机器学习"><span class="ai-number">5489</span><span class="ai-label">机器学习</span></a>
    <a href="https://yqia03.github.io/Topics-in-Generative-AI-learning-notes-and-files-CityUHK-cs5494/" aria-label="CS5494 生成式 AI" aria-current="true"><span class="ai-number">5494</span><span class="ai-label">生成式 AI</span></a>
    <a href="https://yqia03.github.io/Explainable_AI-learning-notes-and-files-CityUHK-cs5495/" aria-label="CS5495 可解释 AI"><span class="ai-number">5495</span><span class="ai-label">可解释 AI</span></a>
    <a href="https://yqia03.github.io/AI-Oracles-for-Multiagent-Eco-Systems-cs6480-learning-notes/" aria-label="CS6480 多智能体"><span class="ai-number">6480</span><span class="ai-label">多智能体</span></a>
  `;
  header.before(nav);

  const hero = document.querySelector('.site-hero, .u-home .u-hero');
  if (!hero) return;
  document.body.classList.add('ai-cover');
  hero.classList.add('ai-hero');
  const title = hero.querySelector('h1');
  title.textContent = '生成式人工智能';
  hero.querySelector('.u-kicker, .site-eyebrow').textContent = 'CS' + course + '  /  Topics in Generative AI';
  const feature = document.createElement('div');
  feature.className = 'ai-feature';
  feature.innerHTML = `
    <a href="https://yqia03.github.io/qlora-paper-presentation/">
      <span>观看讲解 ↗</span>
      <strong>动画讲解 QLoRA</strong>
      <small>通过动画展示低秩适配器如何配合 4-bit 量化权重进行微调，配有中英文同步字幕。</small>
    </a>
    <a href="https://github.com/yqia03/Topics-in-Generative-AI-learning-notes-and-files-CityUHK-cs5494">课程仓库 ↗</a>
  `;
  hero.append(feature);
})();
