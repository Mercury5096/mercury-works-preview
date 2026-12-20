import {units,capabilityState,escapeHTML as e,renderInlineMarkdown as md,stripMarkdownInline,localizedCaseURL} from './model.js';

const NODE_META=[
  {id:'U1',angleDeg:-90,color:'#C85A32'},
  {id:'U2',angleDeg:-30,color:'#7A5673'},
  {id:'U3',angleDeg:30,color:'#4A7C82'},
  {id:'U4',angleDeg:90,color:'#2D5A4C'},
  {id:'U5',angleDeg:150,color:'#B57C3E'},
  {id:'U6',angleDeg:210,color:'#3D6B7E'}
];

export const cwCopy={
  zh:{
    kicker:'CONNECTED WORKS',
    headingHtml:'Many ways.<br><em>Connected works.</em>',
    lead:'從六大核心能力與 23 件真實案例雙向探索，觀看不同專業如何在專案中交會並轉化為交付成果。',
    worksKicker:'REPRESENTATIVE WORKS',
    astroKicker:'EDITORIAL CONSTELLATION',
    legendPrimary:'已選能力',
    legendSecondary:'點擊節點可複選',
    legendIdle:'未選取',
    constellationAria:'能力星盤。點一項或多項能力，篩選相關作品。',
    nodeSelected:'已選取；再次點選可取消篩選',
    nodeUnselected:'未選取；點選以篩選相關作品',
    showAll:n=>`重置／顯示全部（${n}）`,
    statusAll:n=>`全部有效案例 · 共 <strong>${n}</strong> 案`,
    statusFilter:(labels,count)=>`已選能力：${labels} · 相關作品 <strong>${count}</strong> 案`,
    statusCase:(id,title,count)=>`聚焦作品：<strong>${e(id)}</strong> ${e(title)}（連結 ${count} 項能力）`,
    openCase:'閱讀案例 →',
    openCaseShort:'閱讀案例 ↗',
    rolePrimary:'主導',
    roleSecondary:'支援',
    dialIdleTop:'THE ART OF ORCHESTRATION',
    dialIdleSub:n=>`6 大能力 · ${n} 件案例`,
    dialFilterTop:'SELECTED SKILLS',
    dialFilterCount:n=>`相關作品 ${n} 件`,
    astroGuide:'點一項能力，看相關作品。可複選。',
    astroGuideSub:'再點已選能力可取消，或按「重置／顯示全部」回到全部作品。',
    empty:'目前沒有符合條件的作品。'
  },
  en:{
    kicker:'CONNECTED WORKS',
    headingHtml:'Many ways.<br><em>Connected works.</em>',
    lead:'Explore six core capabilities and 23 verified cases in both directions—see how disciplines connect into real deliverables.',
    worksKicker:'REPRESENTATIVE WORKS',
    astroKicker:'EDITORIAL CONSTELLATION',
    legendPrimary:'Selected skill',
    legendSecondary:'Multi-select enabled',
    legendIdle:'Idle',
    constellationAria:'Connected Works capability constellation. Select one or more skills to see related projects.',
    nodeSelected:'Selected; activate again to remove this skill',
    nodeUnselected:'Not selected; activate to see related projects',
    showAll:n=>`Reset / Show All (${n})`,
    statusAll:n=>`All Active Cases · <strong>${n}</strong> Works`,
    statusFilter:(labels,count)=>`Selected Skills: ${labels} · <strong>${count}</strong> Related Projects`,
    statusCase:(id,title,count)=>`Focused Work: <strong>${e(id)}</strong> ${e(title)} (${count} Capabilities)`,
    openCase:'Read Case →',
    openCaseShort:'Read Case ↗',
    rolePrimary:'Primary',
    roleSecondary:'Supporting',
    dialIdleTop:'THE ART OF ORCHESTRATION',
    dialIdleSub:n=>`6 Disciplines · ${n} Works`,
    dialFilterTop:'SELECTED SKILLS',
    dialFilterCount:n=>`${n} Related Projects`,
    astroGuide:'Select one or more skills to see related projects.',
    astroGuideSub:'Select a skill again to remove it, or use Reset / Show All.',
    empty:'No matching works found.'
  }
};

export function filterAndOrderCases(cases,selectedUnits){
  if(!selectedUnits||selectedUnits.size===0){
    return [...cases].sort((a,b)=>a.id.localeCompare(b.id));
  }
  const matched=cases.filter(c=>(c.units||[]).some(u=>selectedUnits.has(u)));
  const score=c=>{
    let primaryHits=0,totalHits=0;
    for(const u of selectedUnits){
      const st=capabilityState(c,u);
      if(st==='primary'){primaryHits++;totalHits++;}
      else if(st==='secondary')totalHits++;
    }
    return {primaryHits,totalHits};
  };
  return matched.sort((a,b)=>{
    const sa=score(a),sb=score(b);
    return sb.primaryHits-sa.primaryHits||sb.totalHits-sa.totalHits||a.id.localeCompare(b.id);
  });
}

export function computeNodeHighlights(_cases,state){
  // SS-11: Astrolabe lights up ONLY when skills are selected.
  const map={U1:null,U2:null,U3:null,U4:null,U5:null,U6:null};
  if(state.selectedUnits.size>0){
    for(const id of state.selectedUnits)map[id]='selected';
  }
  return map;
}

export function renderAstrolabeInterior(cases,state,base){
  const lang=state.locale==='en'?'en':'zh',t=cwCopy[lang];
  const cx=350,cy=255,orbitR=174;
  const highlights=computeNodeHighlights(cases,state);
  const hasAnyLit=Object.values(highlights).some(Boolean);

  const coords=NODE_META.map(meta=>{
    const u=units.find(x=>x.id===meta.id);
    const rad=(meta.angleDeg*Math.PI)/180;
    return {
      ...meta,
      label:lang==='en'?u.en:u.zh,
      note:lang==='en'?u.noteEn:u.note,
      rad,
      x:cx+orbitR*Math.cos(rad),
      y:cy+orbitR*Math.sin(rad)
    };
  });

  const litNodes=coords.filter(n=>highlights[n.id]!==null);

  const beziers=coords.map(node=>{
    const st=highlights[node.id];
    const isLit=st!==null;
    const isStrong=st==='primary'||st==='selected';
    const ctrlRad=node.rad+0.32;
    const ctrlR=orbitR*0.56;
    const c1x=cx+ctrlR*Math.cos(ctrlRad);
    const c1y=cy+ctrlR*Math.sin(ctrlRad);
    const stroke=isLit?(isStrong?'#C85A32':'#4A7C82'):'#D5CFC5';
    const width=isStrong?'2.2':(isLit?'1.5':'0.85');
    const opacity=isLit?(isStrong?'0.94':'0.74'):(hasAnyLit?'0.25':'0.48');
    const dash=isLit?'none':'2 5';
    return `<path class="cw-bezier" d="M ${cx} ${cy} Q ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${node.x.toFixed(1)} ${node.y.toFixed(1)}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" stroke-dasharray="${dash}"/>`;
  }).join('');

  const arcs=[];
  if(litNodes.length>=2){
    for(let i=0;i<litNodes.length;i++){
      for(let j=i+1;j<litNodes.length;j++){
        const a=litNodes[i],b=litNodes[j];
        const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
        const acx=mx+(cx-mx)*0.22,acy=my+(cy-my)*0.22;
        arcs.push(`<path class="cw-bridge-arc" d="M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${acx.toFixed(1)} ${acy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}" stroke-width="1.35" opacity="0.82" stroke-dasharray="4 3"/>`);
      }
    }
  }

  const pillW=lang==='en'?168:148;
  const nodesSvg=coords.map(node=>{
    const st=highlights[node.id];
    const isLit=st!==null;
    const isStrong=st==='primary'||st==='selected';
    const isSelectedFilter=state.selectedUnits.has(node.id);
    const dimmed=hasAnyLit&&!isLit;
    const strokeColor=isStrong?'#C85A32':(isLit?'#4A7C82':'#C4BDB1');
    const outerFill=isStrong?'rgba(200,90,50,0.12)':(isLit?'rgba(74,124,130,0.11)':'rgba(246,244,239,0.9)');
    const labelOffsetY=node.angleDeg===-90?-45:(node.angleDeg===90?46:44);
    const pillFill=isStrong?'#C85A32':(isLit?'#2F5C62':'rgba(246,244,239,0.95)');
    const pillStroke=isStrong?'#C85A32':(isLit?'#2F5C62':'#DCD6CA');
    const pillText=isLit?'#F6F4EF':'#4E4A42';
    return `<g class="cw-node" data-cw-node="${node.id}" data-state="${st||'idle'}" role="button" tabindex="0" aria-pressed="${isSelectedFilter}" aria-label="${e(node.id)} ${e(node.label)}. ${e(node.note)} ${e(isSelectedFilter?t.nodeSelected:t.nodeUnselected)}" style="opacity:${dimmed?'0.38':'1'}"${isStrong?' filter="url(#cwNodeGlow)"':''}>
      <title>${e(node.label)}: ${e(node.note)}</title>
      <circle class="cw-node-hit" cx="${node.x.toFixed(1)}" cy="${node.y.toFixed(1)}" r="44"/>
      <circle class="cw-node-outer" cx="${node.x.toFixed(1)}" cy="${node.y.toFixed(1)}" r="${isStrong?34:31}" fill="${outerFill}" stroke="${strokeColor}" stroke-width="${isStrong?1.8:1.1}"/>
      <circle class="cw-node-inner" cx="${node.x.toFixed(1)}" cy="${node.y.toFixed(1)}" r="${isStrong?27:25}" fill="#F6F4EF" stroke="${isLit?strokeColor:'#E2DDD5'}" stroke-width="${isLit?1.35:0.9}"/>
      <text x="${node.x.toFixed(1)}" y="${(node.y+1).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="Georgia,serif" font-size="${isStrong?15:14}" font-weight="700" fill="${isStrong?'#C85A32':(isLit?'#2F5C62':'#1A1A1A')}">${node.id}</text>
      <rect class="cw-node-pill" x="${(node.x-pillW/2).toFixed(1)}" y="${(node.y+labelOffsetY-11.5).toFixed(1)}" width="${pillW}" height="23" rx="11.5" fill="${pillFill}" stroke="${pillStroke}" stroke-width="0.9"/>
      <text x="${node.x.toFixed(1)}" y="${(node.y+labelOffsetY+0.5).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="11.8" font-weight="${isLit?'600':'500'}" fill="${pillText}">${e(node.label)}</text>
    </g>`;
  }).join('');

  const selUnits=[...(state.selectedUnits||[])];
  const cardHref=id=>localizedCaseURL(id,'showcase',base,{locale:lang,selectedUnits:selUnits,from:id,enPath:lang==='en'});
  let dialHtml='';
  const focusedProj=state.activeCaseId?cases.find(x=>x.id===state.activeCaseId):null;
  if(focusedProj){
    dialHtml=`<span class="cw-dial-eyebrow">${e(focusedProj.id)}</span><div class="cw-dial-title">${e(focusedProj.title)}</div><a class="cw-dial-action" data-open-case="${e(focusedProj.id)}" href="${e(cardHref(focusedProj.id))}">${e(t.openCaseShort)}</a>`;
  }else if(state.selectedUnits.size>0){
    const visible=filterAndOrderCases(cases,state.selectedUnits);
    const codes=[...state.selectedUnits].join(' + ');
    dialHtml=`<span class="cw-dial-eyebrow">${e(t.dialFilterTop)}</span><div class="cw-dial-title">${e(codes)}</div><span class="cw-dial-sub">${e(t.dialFilterCount(visible.length))}</span>`;
  }else{
    const proj=state.hoveredCaseId?cases.find(x=>x.id===state.hoveredCaseId):null;
    if(proj){
      dialHtml=`<span class="cw-dial-eyebrow">${e(proj.id)}</span><div class="cw-dial-title">${e(proj.title)}</div><a class="cw-dial-action" data-open-case="${e(proj.id)}" href="${e(cardHref(proj.id))}">${e(t.openCaseShort)}</a>`;
    }else{
      dialHtml=`<span class="cw-dial-eyebrow">${e(t.dialIdleTop)}</span><div class="cw-dial-brand">MERCURY<br>WORKS</div><span class="cw-dial-rule"></span><span class="cw-dial-sub">${e(t.dialIdleSub(cases.length))}</span>`;
    }
  }

  return {beziers,arcs:arcs.join(''),nodesSvg,dialHtml};
}

export function renderWorksCards(visibleCases,state,base){
  const lang=state.locale==='en'?'en':'zh',t=cwCopy[lang];
  if(!visibleCases.length)return `<p class="pf-empty">${e(t.empty)}</p>`;
  return visibleCases.map(c=>{
    const isActive=state.activeCaseId===c.id;
    const outcomeLine=c.deliverable||c.status||c.summary||'';
    const allUnits=c.units||[];
    const primaryIds=allUnits.filter(uid=>capabilityState(c,uid)==='primary');
    const secondaryIds=allUnits.filter(uid=>capabilityState(c,uid)==='secondary');
    const shownPrimary=primaryIds.length?primaryIds:allUnits.slice(0,1);
    const matchedSecondary=secondaryIds.filter(uid=>state.selectedUnits?.has(uid));
    const hiddenSecondary=secondaryIds.filter(uid=>!matchedSecondary.includes(uid));
    const chipHtml=[
      ...shownPrimary.map(uid=>{
        const u=units.find(x=>x.id===uid);
        const label=u?(lang==='en'?u.en:u.zh):uid;
        return `<span class="cw-chip cw-chip-primary">${e(uid)} · ${e(label)}</span>`;
      }),
      ...matchedSecondary.map(uid=>{
        const u=units.find(x=>x.id===uid);
        const label=u?(lang==='en'?u.en:u.zh):uid;
        return `<span class="cw-chip cw-chip-secondary">${e(uid)} · ${e(label)}</span>`;
      })
    ];
    if(hiddenSecondary.length>0){
      const hiddenLabels=hiddenSecondary.map(uid=>{
        const u=units.find(x=>x.id===uid);
        return `${uid} ${u?(lang==='en'?u.en:u.zh):''}`.trim();
      }).join(', ');
      const moreAria=lang==='en'
        ?`${hiddenSecondary.length} supporting capabilities: ${hiddenLabels}`
        :`另有 ${hiddenSecondary.length} 項關聯支援能力：${hiddenLabels}`;
      chipHtml.push(`<span class="cw-chip cw-chip-more" title="${e(moreAria)}" aria-label="${e(moreAria)}">+${hiddenSecondary.length}</span>`);
    }
    return `<article class="cw-card" id="pf-case-${e(c.id)}" data-cw-card="${e(c.id)}" data-active="${isActive}">
      <div class="cw-card-head" tabindex="0" role="button" aria-pressed="${isActive}" aria-label="${e(c.id)} ${e(stripMarkdownInline(c.title))}">
        <div class="cw-card-thumb">${c.cover?`<img src="${e(c.cover)}" width="112" height="84" loading="lazy" decoding="async" alt="">`:'<span>—</span>'}</div>
        <div class="cw-card-main">
          <div class="cw-card-id-row"><span class="cw-card-id">${e(c.id)}</span>${c.subtitle?`<span class="cw-card-subtitle">${md(c.subtitle)}</span>`:''}</div>
          <h3 class="cw-card-title">${md(c.title)}</h3>
        </div>
      </div>
      <div class="cw-card-body">
        ${outcomeLine?`<p class="cw-card-summary">${md(outcomeLine)}</p>`:''}
        <div class="cw-card-chips">${chipHtml.join('')}</div>
      </div>
      <a class="cw-open-btn" data-open-case="${e(c.id)}" href="${e(localizedCaseURL(c.id,'showcase',base,{locale:lang,selectedUnits:[...(state.selectedUnits||[])],from:c.id,enPath:lang==='en'}))}">${e(t.openCase)}</a>
    </article>`;
  }).join('');
}
