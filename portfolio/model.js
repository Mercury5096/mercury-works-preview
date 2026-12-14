// Shared, pure contracts: no internal Registry or private source is imported here.
export const units = [
  ['U1','Publishing & Content','出版與內容策劃','讓內容找到合適的形式。','Shape content into the right format for its audience and purpose.'],
  ['U2','Story & Original IP','原創敘事與世界觀','從角色與故事，展開一個世界。','Build original stories, characters and worlds with coherent rules.'],
  ['U3','Cross-media Production','跨媒介視覺與製作','讓作品在不同媒介裡說話。','Translate ideas into visual work and experiences across media.'],
  ['U4','Creative Operations','創意營運與專案統籌','把想法、分工與交付接起來。','Connect ideas, people, schedules and delivery into a workable process.'],
  ['U5','AI Workflow & Research','AI 工作流與研究','探索方法，也負責驗證。','Explore AI-assisted methods, design workflows and validate the results.'],
  ['U6','Digital Product Practice','數位產品與互動實作','讓構想成為可操作的體驗。','Turn concepts into usable digital products and interactive experiences.']
].map(([id,en,zh,note,noteEn])=>({id,en,zh,note,noteEn}));
export const moduleNames = {'01':'接觸印樣燈箱','02':'無酸卡紙襯底','03':'多軌影音與互動放映框','04':'彈性數位產品框','05':'編輯數據與文件卡'};
export const escapeHTML = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function stripMarkdownInline(value){
  return String(value??'')
    .replace(/\*\*([^\s*](?:[^*\n]*[^\s*])?)\*\*/g,'$1')
    .replace(/(^|[^*])\*([^\s*](?:[^*\n]*[^\s*])?)\*(?!\*)/g,'$1$2');
}
export function renderInlineMarkdown(value){
  return escapeHTML(value)
    .replace(/\*\*([^\s*](?:[^*\n]*[^\s*])?)\*\*/g,'<strong>$1</strong>')
    .replace(/(^|[^*])\*([^\s*](?:[^*\n]*[^\s*])?)\*(?!\*)/g,'$1<em>$2</em>');
}
export function baseURL(value='/'){ return '/'+value.split('/').filter(Boolean).join('/')+(value.split('/').filter(Boolean).length?'/':''); }
export function caseURL(id,lens='showcase',base='/'){return `${baseURL(base)}works/${encodeURIComponent(id)}/${lens==='behind'?'?lens=behind':''}`;}
export function parseUnitList(raw=''){
  const out=[];
  for(const part of String(raw||'').split(/[,\s+]+/).filter(Boolean)){
    const n=Number(part.replace(/^U/i,''));
    if(Number.isInteger(n)&&n>=1&&n<=6){
      const id=`U${n}`;
      if(!out.includes(id))out.push(id);
    }
  }
  return out;
}
export function parseRoute(input,base='/'){
  const url=new URL(input,'http://localhost'); const prefix=baseURL(base);
  const path=url.pathname.startsWith(prefix)?url.pathname.slice(prefix.length):url.pathname;
  const enPath=/^en(?:\/|$)/.test(path);
  const match=path.match(/^(?:en\/)?works\/([^/]+)\/?$/);
  let id=match?decodeURIComponent(match[1]):url.searchParams.get('case');
  if(id==='MW-019')id='MW-016';
  const parsedUnits=parseUnitList(url.searchParams.get('units')||url.searchParams.get('unit')||'');
  const fromRaw=url.searchParams.get('from')||'';
  const from=/^MW-\d{3}$/.test(fromRaw)?(fromRaw==='MW-019'?'MW-016':fromRaw):null;
  return {id:id||null,lens:url.searchParams.get('lens')==='behind'?'behind':'showcase',unit:parsedUnits[0]||null,units:parsedUnits,from,enPath};
}
export function worksReturnURL(base='/',{locale='zh',selectedUnits=[],enPath=false}={}){
  const prefix=baseURL(base);
  const useEnPath=locale==='en'&&enPath;
  const params=new URLSearchParams();
  const list=[...selectedUnits].filter(Boolean);
  if(list.length===1)params.set('unit',list[0].slice(1).padStart(2,'0'));
  else if(list.length>1)params.set('units',list.join(','));
  if(locale==='en'&&!useEnPath)params.set('lang','en');
  const q=params.toString();
  return `${prefix}${useEnPath?'en/':''}${q?'?'+q:''}#works`;
}
export function localizedCaseURL(id,lens='showcase',base='/',{locale='zh',selectedUnits=[],from=null,enPath=false}={}){
  const prefix=baseURL(base);
  const useEnPath=locale==='en'&&enPath;
  const params=new URLSearchParams();
  if(lens==='behind')params.set('lens','behind');
  const list=[...selectedUnits].filter(Boolean);
  if(list.length===1)params.set('unit',list[0].slice(1).padStart(2,'0'));
  else if(list.length>1)params.set('units',list.join(','));
  if(from&&/^MW-\d{3}$/.test(from))params.set('from',from);
  if(locale==='en'&&!useEnPath)params.set('lang','en');
  const q=params.toString();
  return `${prefix}${useEnPath?'en/':''}works/${encodeURIComponent(id)}/${q?'?'+q:''}`;
}
// Legacy cases keep their existing mapping until individually reviewed.
export function capabilityState(c,id){return (c.primaryUnits||c.units.slice(0,1)).includes(id)?'primary':(c.secondaryUnits||c.units.slice(1)).includes(id)?'secondary':'inactive';}
export function unitCounts(cases){return units.map(u=>({...u,primary:cases.filter(c=>capabilityState(c,u.id)==='primary').length,secondary:cases.filter(c=>capabilityState(c,u.id)==='secondary').length,count:cases.filter(c=>capabilityState(c,u.id)!=='inactive').length}));}
export function orderCases(cases,unit){const rank=c=>!unit?0:capabilityState(c,unit)==='primary'?0:capabilityState(c,unit)==='secondary'?1:2;return [...cases].filter(c=>!unit||capabilityState(c,unit)!=='inactive').sort((a,b)=>rank(a)-rank(b)||a.id.localeCompare(b.id));}
