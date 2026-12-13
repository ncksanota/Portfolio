import {esc,nav,footer,arrow} from './ui.mjs';

const base = '../assets/board-tour/';
const frames = ['selected','sheet',1,8];
function capture(frame, fallback = false) {
  let content;
  if (frame==='selected') {
    content = `<div class="walk-window"><div class="walk-list">
      <img width="3308" height="2068" alt="All items with Wall Sconce selected, reference LGT-001." src="${base}screen-selected.webp">
    </div></div>
    <img class="walk-row-detail" width="926" height="142" alt="Selected row, Wall Sconce LGT-001." src="${base}list-row.webp">
    <p class="walk-required">Conference Room A <span aria-hidden="true">·</span> <strong>8 required</strong></p>`;
  } else if (frame==='sheet') {
    content = `<video class="tag-film" width="1280" height="800" muted loop playsinline preload="none"
      poster="${base}tag-to-spec.jpg" src="${base}tag-to-spec.mp4"
      aria-describedby="linked-product" aria-label="Prototype recording. The LGT-001 tag menu opens Wall Sconce details with the same reference on the right." ${fallback ? 'controls' : 'id="tag-film"'}></video>
      <div class="tag-controls">${fallback ? '' : `
        <button type="button" data-toggle aria-controls="tag-film">Play</button>
        <button type="button" data-replay aria-controls="tag-film">Replay</button>`}
        <a href="${base}tag-to-spec.mp4" target="_blank" rel="noopener">Full video ↗</a>
      </div>`;
  } else {
    content = `<div class="walk-window walk-board">
      <img width="2720" height="1700" alt="Spec board for Conference Room A. The panel says Every item is on the plan, with ${frame} of 8 locations tagged LGT-001." src="${base}screen-${frame}.webp">
    </div>
    <img width="1050" height="850" class="walk-plan" alt="Conference Room A with ${frame} of 8 positions tagged LGT-001." src="${base}plan-${frame}.webp">
    <img width="616" height="160" class="walk-item" alt="Wall Sconce, Lighting, ${frame} / 8" src="${base}item-${frame}.webp">`;
  }
  return `<div class="walk-frame" data-frame="${frame}">${content}</div>`;
}
function specWalk(story) {
 return `<section class="walk" id="spec-board" aria-label="Spec board walkthrough using prototype captures">
   <a href="#walk-end" class="walk-skip">Skip walkthrough</a>
   <figure class="walk-stick">
     <div class="walk-panel">${frames.map(frame=>capture(frame)).join('')}</div>
     <figcaption><span>Prototype · <span data-detail>All items</span></span>
       <span><a data-plan hidden href="${base}screen-1.webp" target="_blank" rel="noopener">Plan ↗</a>
       <a data-full href="${base}screen-selected.webp" target="_blank" rel="noopener">Full screen ↗</a></span>
     </figcaption>
   </figure>
   <div class="walk-copy">
    ${story.map((step,i)=>`<article class="walk-step" id="light-${i+1}">
     ${step.reveal?'<span id="chapter-placement-feedback"></span><span id="placement-feedback"></span>':''}<div>
     <p class="eyebrow"><span>0${i+1}</span> ${esc(step.label)}</p>
     <h2>${esc(step.heading)}</h2>
     <p${i===1?' id="linked-product"':''}>${esc(step.text)}</p>
     <noscript><div class="walk-static">${capture(frames[i],true)}</div></noscript>
     ${step.reveal?`<div class="walk-conclusion">
       <p>${esc(step.reveal)}</p>
       <p>${esc(step.result)}</p>
     </div>
     <noscript><div class="walk-static">${capture(8)}</div></noscript>
     <p class="walk-test">${esc(step.validation)}</p>
     <a class="walk-film" href="../assets/specurate-board.mp4" target="_blank" rel="noopener">Watch all eight placements ↗</a>`:''}
    </div></article>`).join('')}
   </div>
  </section><span id="walk-end" tabindex="-1"></span>`;
}

export function specStudy(p, editorial, next, {blocks,desktopMockup}) {
  const shortcuts = [['spec-board','Spec board'],['chapter-prototype-to-implementation','Design system'],['chapter-submittals','Collaboration'],['chapter-brand','Website']];
  const chapter = (section,i) => `<section class="chapter" id="chapter-${section.id}">
    <div class="chapter-heading"><p class="eyebrow">${String(i+2).padStart(2,'0')} / ${esc(section.chapterLabel)}</p>
      <h2>${esc(section.title)}</h2>
    </div>
    <div id="${section.id}" class="section-body prose">${section.blocks.map(block=>block.type==="focusSpecimen"?focusSpecimen():block.type==="quoteSummary"?quoteSummary(block.offers):blocks([block])).join("")}</div>
  </section>`;
  return `${nav('../')}<main class="spec-study" id="main">
    <div class="case-hero wrap">
      <a class="case-back detail" href="../#portfolio">← Selected work</a>
      <div class="case-headline">
        <div><p class="eyebrow">${esc(p.eyebrow)}</p><h1>${esc(p.title)}<span>${esc(p.headline)}</span></h1></div>
        <div class="spec-intro"><p>${esc(p.intro)}</p><p>${esc(p.overview)}</p></div>
      </div>
      <nav class="spec-links" aria-label="Highlights">${shortcuts.map(([id,label])=>`<a href="#${id}">${label} <span aria-hidden="true">↓</span></a>`).join('')}</nav>
      <div class="case-hero-stage case-hero-stage--wide case-hero-stage--desktop" style="--stage:${editorial.color||'#e4e5dc'};view-transition-name:project-specurate">
        ${desktopMockup(`<img src="../assets/${p.hero[0]}" alt="${esc(p.heroLabels[0])}" fetchpriority="high" decoding="async">`)}
        <span class="eyebrow">SpeCurate · Interactive prototype</span>
      </div>
      <a class="hero-full" href="../assets/${esc(p.hero[0])}" target="_blank" rel="noopener">Full Specifications screen ↗</a>
      <div class="spec-method" id="research">
        <div><p class="eyebrow">What I heard</p><p>${esc(p.research)}</p>
          ${blocks([p.importExample])}</div>
        <div><p class="eyebrow">From prototype to implementation</p><p>${esc(p.role[0])}</p></div>
      </div>
      ${specWalk(p.walk)}
    </div>
    <div class="case-layout wrap">
      <aside class="chapter-nav">
        <span class="eyebrow">In this study</span>
        <nav aria-label="Case study chapters"><a href="#spec-board" data-chapter-link><span>01</span>Spec board</a>
          ${p.sections.map((s,i)=>`<a href="#chapter-${s.id}" data-chapter-link><span>0${i+2}</span>${esc(s.chapterLabel)}</a>`).join('')}</nav>
        <a href="#contact" class="chapter-contact detail">Let’s talk ${arrow}</a>
      </aside>
      <div class="case-content">${p.sections.map(chapter).join('')}
        <a class="next-project" href="../${next.slug}/"><span class="eyebrow">Next project</span><strong>${esc(next.title)} ${arrow}</strong></a>
      </div>
    </div>
    <script defer src="../spec-examples.js"></script>
  </main>${footer('../')}`;
}

// Both examples show the same keyboard state in the UI kit.
function focusSpecimen() {
  const themes = [['light','Light','#0064BD'],['dark','Dark','#5AA9F0']];
  return `<figure class="focus-specimen">
    <div class="focus-themes">
      ${themes.map(([theme,label,value])=>`<div class="focus-theme focus-${theme}">
        <div class="focus-meta"><strong>${label} theme</strong><code style="--sample:${value}">${value}</code></div>
        <img width="990" height="258" loading="lazy" src="../assets/kit-focus/${theme}-switch.png" alt="${label} theme. Checkbox, radio and switch selected. Only the switch has a blue keyboard focus ring.">
      </div>`).join('')}
    </div>
    <figcaption><span>UI kit captures · Focus color</span><code>--sh-color-focus</code></figcaption>
  </figure>`;
}

// Transcribe the three offers on narrow screens. Keep the source table intact below.
function quoteSummary(offers) {
  return `<table class="rug-quotes">
    <caption>Area rug · Needed in 6 weeks</caption>
    <thead><tr><th scope="col">Vendor</th><th scope="col">Price</th><th scope="col">Lead time</th></tr></thead>
    <tbody>${offers.map(([vendor,price,time])=>`<tr><th scope="row">${esc(vendor)}</th><td>${esc(price)}</td><td>${esc(time)}</td></tr>`).join('')}</tbody>
  </table>`;
}
