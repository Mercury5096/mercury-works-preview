import {units,capabilityState,escapeHTML as e,caseURL} from './model.js';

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
    legendPrimary:'主導核心',
    legendSecondary:'關聯支援',
    legendIdle:'點擊節點篩選',
    constellationAria:'能力星盤。可選取一個或多個能力節點，以 OR 聯集方式篩選相關作品。',
    nodeSelected:'已選取；再次啟用可取消篩選',
    nodeUnselected:'未選取；啟用以加入 OR 篩選',
    showAll:n=>`重置／顯示全部（${n}）`,
    statusAll:n=>`全部有效案例 · 共 <strong>${n}</strong> 案`,
    statusFilter:(labels,count)=>`能力篩選（OR）：${labels} · 符合 <strong>${count}</strong> 案`,
    statusCase:(id,title,count)=>`聚焦作品：<strong>${e(id)}</strong> ${e(title)}（連結 ${count} 項能力）`,
    openCase:'閱讀案例 →',
    openCaseShort:'閱讀案例 ↗',
    rolePrimary:'主導',
    roleSecondary:'支援',
    dialIdleTop:'THE ART OF ORCHESTRATION',
    dialIdleSub:n=>`6 大能力 · ${n} 件案例`,
    dialFilterTop:'CAPABILITY UNION',
    dialFilterCount:n=>`符合 ${n} 件跨界案例`,
    astroGuide:'操作引導：可選取一個或多個能力節點；符合任一能力的作品都會顯示（OR 聯集）。再次點選已選節點可取消該篩選；點選作品卡可點亮對應能力，按「重置／顯示全部」清除篩選。',
    empty:'目前沒有符合條件的作品。'
  },
  en:{
    kicker:'CONNECTED WORKS',
    headingHtml:'Many ways.<br><em>Connected works.</em>',
    lead:'Explore six core capabilities and 23 verified cases in both directions—see how disciplines connect into real deliverables.',
    worksKicker:'REPRESENTATIVE WORKS',
    astroKicker:'EDITORIAL CONSTELLATION',
    legendPrimary:'Primary',
    legendSecondary:'Supporting',
    legendIdle:'Select nodes to filter',
    constellationAria:'Connected Works capability constellation. Select one or more capability nodes to filter matching work using OR logic.',
    nodeSelected:'Selected; activate again to remove this filter',
    nodeUnselected:'Not selected; activate to add this capability to the OR filter',
    showAll:n=>`Reset / Show All (${n})`,
    statusAll:n=>`All Active Cases · <strong>${n}</strong> Works`,
    statusFilter:(labels,count)=>`Union Filter (OR): ${labels} · <strong>${count}</strong> Matching`,
    statusCase:(id,title,count)=>`Focused Work: <strong>${e(id)}</strong> ${e(title)} (${count} Capabilities)`,
    openCase:'Read Case →',
    openCaseShort:'Read Case ↗',
    rolePrimary:'Primary',
    roleSecondary:'Supporting',
    dialIdleTop:'THE ART OF ORCHESTRATION',
    dialIdleSub:n=>`6 Disciplines · ${n} Works`,
    dialFilterTop:'CAPABILITY UNION',
    dialFilterCount:n=>`${n} Matching Works`,
    astroGuide:'How to explore: Select one or more capability nodes to show works matching any selected capability (OR logic). Select a chosen node again to remove it. Choose a work card to highlight its capabilities, or use Reset / Show All to clear filters.',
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

export function computeNodeHighlights(cases,state){
  // Mutual exclusivity + hover only previews when nothing is locked
  const map={U1:null,U2:null,U3:null,U4:null,U5:null,U6:null};
  if(state.selectedUnits.size>0){
    for(const id of state.selectedUnits)map[id]='selected';
    return map;
  }
  const targetId=state.activeCaseId||state.hoveredCaseId;
  if(targetId){
    const c=cases.find(x=>x.id===targetId);
    if(c){
      for(const u of (c.units||[])){
        const st=capabilityState(c,u);
        if(st==='primary')map[u]='primary';
        else if(st==='secondary')map[u]='secondary';
      }
    }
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

  let dialHtml='';
  if(state.selectedUnits.size>0){
    const visible=filterAndOrderCases(cases,state.selectedUnits);
    const codes=[...state.selectedUnits].join(' + ');
    dialHtml=`<span class="cw-dial-eyebrow">${e(t.dialFilterTop)}</span><div class="cw-dial-title">${e(codes)}</div><span class="cw-dial-sub">${e(t.dialFilterCount(visible.length))}</span>`;
  }else{
    const targetId=state.activeCaseId||state.hoveredCaseId;
    const proj=targetId?cases.find(x=>x.id===targetId):null;
    if(proj){
      dialHtml=`<span class="cw-dial-eyebrow">${e(proj.id)}</span><div class="cw-dial-title">${e(proj.title)}</div><a class="cw-dial-action" data-open-case="${e(proj.id)}" href="${e(caseURL(proj.id,'showcase',base))}">${e(t.openCaseShort)}</a>`;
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
    const summaryText=c.summary||c.status||'';
    const chips=(c.units||[]).map(uid=>{
      const u=units.find(x=>x.id===uid);
      const st=capabilityState(c,uid);
      const label=lang==='en'?u.en:u.zh;
      const cls=st==='primary'?'cw-chip cw-chip-primary':'cw-chip cw-chip-secondary';
      const roleTag=st==='primary'?t.rolePrimary:t.roleSecondary;
      return `<span class="${cls}">${e(uid)} · ${e(label)}（${e(roleTag)}）</span>`;
    }).join('');
    return `<article class="cw-card" id="pf-case-${e(c.id)}" data-cw-card="${e(c.id)}" data-active="${isActive}" tabindex="0" role="button" aria-pressed="${isActive}" aria-label="${e(c.id)} ${e(c.title)}">
      <div class="cw-card-head">
        <div class="cw-card-thumb">${c.cover?`<img src="${e(c.cover)}" width="112" height="84" loading="lazy" decoding="async" alt="">`:'<span>—</span>'}</div>
        <div class="cw-card-main">
          <div class="cw-card-id-row"><span class="cw-card-id">${e(c.id)}</span><span class="cw-card-tier">${e(c.tier)}</span></div>
          ${c.subtitle?`<p class="cw-card-subtitle">${e(c.subtitle)}</p>`:''}
          <h3 class="cw-card-title">${e(c.title)}</h3>
        </div>
        <a class="cw-open-btn" data-open-case="${e(c.id)}" href="${e(caseURL(c.id,'showcase',base))}">${e(t.openCase)}</a>
      </div>
      <div class="cw-card-body">
        ${summaryText?`<p class="cw-card-summary">${e(summaryText)}</p>`:''}
        <div class="cw-card-chips">${chips}</div>
      </div>
    </article>`;
  }).join('');
}
