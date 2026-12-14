// Deterministic geometry only: no image generation, cropping, or network calls.
export const evidenceNatures=['finished-work','work-record','process','concept'];
export function orderEvidence(items,mode='adaptive'){
  if(mode==='sequential')return [...items];
  const extreme=items.filter(a=>a.width/a.height>=3.2||a.width/a.height<=.42);
  const pool=items.map((item,index)=>({item,index})).filter(({item})=>!extreme.includes(item)).sort((a,b)=>b.item.width/b.item.height-a.item.width/a.item.height||a.index-b.index),ordered=[];
  while(pool.length){ordered.push(pool.shift().item);if(pool.length)ordered.push(pool.pop().item);}
  return [...ordered,...extreme];
}
export function layoutEvidence(items,width,{gap=12,targetHeight=200,maxHeight=280,captionHeight=44,maxScale=1,isolateExtremes=true,maxRowItems=6}={}){
  if(!(width>0)||!items.length)return {height:0,cells:[],rows:[]};
  const cells=[],rows=[];let y=0;
  const ratio=a=>a.width/a.height;
  function row(list,{last=false,isolated=false}={}){
    const sum=list.reduce((n,a)=>n+ratio(a),0),fit=(width-gap*(list.length-1))/sum;
    const height=Math.max(1,Math.min(fit,maxHeight,...list.map(a=>a.height*maxScale),last?targetHeight:Infinity));
    const caption=list.some(a=>a.caption)?captionHeight:0,frameHeight=isolated?Math.min(maxHeight,Math.max(90,height)):height;
    let x=0;
    for(const item of list){const w=height*ratio(item);cells.push({id:item.id,x,y,width:isolated?width:w,imageHeight:frameHeight,contentWidth:w,contentHeight:height,height:frameHeight+(item.caption?captionHeight:0),isolated});x+=w+gap;}
    rows.push({y,height:frameHeight+caption,isolated,ids:list.map(a=>a.id)});y+=frameHeight+caption+gap;
  }
  function segment(list){
    for(let start=0;start<list.length;){
      let count=1,score=Infinity,sum=0;
      for(let n=1;n<=Math.min(maxRowItems,list.length-start);n++){
        sum+=ratio(list[start+n-1]);const h=(width-gap*(n-1))/sum;if(h<=0)break;
        const value=Math.abs(Math.log(h/targetHeight));if(value<score){score=value;count=n;}
        if(h<targetHeight*.65)break;
      }
      row(list.slice(start,start+count),{last:start+count===list.length});start+=count;
    }
  }
  let buffer=[];
  for(const item of items){
    if(isolateExtremes&&(ratio(item)>=3.2||ratio(item)<=.42)){segment(buffer);buffer=[];row([item],{isolated:true});}else buffer.push(item);
  }
  segment(buffer);return {height:Math.max(0,y-gap),cells,rows};
}
