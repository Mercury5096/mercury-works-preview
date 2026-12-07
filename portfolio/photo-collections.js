import {escapeHTML as e} from './model.js';

const ui={
  zh:{
    title:'美食插畫原稿',
    description:'Mercury 繪製的 41 張馬來西亞美食插畫，依序展開陳列；點擊任一圖卡可放大檢視細節。',
    count:n=>`共 ${n} 張美食插畫`
  },
  en:{
    title:'Food Illustrations',
    description:'A curated wall of 41 original food illustrations across Malaysia. Click any card to inspect full details.',
    count:n=>`${n} Food Illustrations`
  }
};

function wallCards(assets,prefix){
  return assets.map(a=>`<figure class="pc-wall-card" data-ps-card>
    <button type="button" class="pc-wall-btn" data-evidence-lightbox="${e(a.id)}" data-evidence-group="${e(prefix)}" aria-label="${e(a.alt)}">
      <img src="${e(a.thumb)}" width="${a.width}" height="${a.height}" loading="lazy" decoding="async" alt="${e(a.alt)}">
    </button>
    <figcaption class="pc-wall-caption">${e(a.caption||a.alt)}</figcaption>
  </figure>`).join('');
}

export function renderPhotoCollections(g,prefix,locale){
  const en=locale==='en',t=ui[en?'en':'zh'];
  const l=en
    ?{title:g.locales?.en?.title||t.title,description:g.locales?.en?.description||t.description}
    :{title:g.locales?.zh?.title||t.title,description:t.description};
  return `<section class="ae-gallery pc-wall-gallery" data-photo-collections="${e(prefix)}" aria-labelledby="${prefix}-title">
    <header class="ae-heading pc-wall-head">
      <div>
        <h3 id="${prefix}-title">${e(l.title)}</h3>
        <p>${e(l.description)}</p>
      </div>
      <span class="pc-wall-count">${e(t.count(g.assets.length))}</span>
    </header>
    <div class="pc-wall-grid" id="${prefix}-grid">${wallCards(g.assets,prefix)}</div>
  </section>`;
}

export function bindPhotoCollections(){
  return ()=>{};
}
