// Head metadata follows the selected locale; body copy remains canonical.
function meta(key,value,property=false){let node=document.head.querySelector(`meta[${property?'property':'name'}="${key}"]`);if(!node){node=document.createElement('meta');node.setAttribute(property?'property':'name',key);document.head.append(node);}node.content=value||'';}
function canonical(url){const node=document.head.querySelector('link[rel="canonical"]');if(node)node.href=url;meta('og:url',url,true);}
export function syncHomeSEO(locale){
  if(!document.getElementById('works'))return;
  const original=document.head.querySelector('link[rel="alternate"][hreflang="'+(locale==='en'?'en':'zh-Hant')+'"]')?.href;
  if(original)canonical(original);
}
export function syncCaseSEO(c){
  const seo=c.seo||{},lang=c.locale==='en'?'en':'zh-Hant';
  meta('description',seo.description||c.summary);meta('og:description',seo.description||c.summary,true);meta('og:title',(seo.title||c.title)+' · Mercury Works',true);
  if(seo.keywords)meta('keywords',seo.keywords.join(', '));
  const url=document.head.querySelector('link[rel="alternate"][hreflang="'+lang+'"]')?.href;if(url)canonical(url);
}
