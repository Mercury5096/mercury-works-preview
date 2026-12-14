export function createProducerSession({onPet,onIdle,onCelebrate,onReset,onSummon,summonDuration=700,schedule=setTimeout,cancel=clearTimeout}){
  let phase='idle',active=null,timer,version=0,gathered=!onSummon;const touched=new Set();
  function clear(){++version;cancel(timer);}
  function later(delay,fn){const token=version;timer=schedule(()=>{if(token===version)fn();},delay);}
  function celebrate(){
    if(phase==='summoning')return false;
    if(!gathered)return summon(null);
    if(phase==='celebrating')return false;
    clear();phase='celebrating';active=null;onCelebrate();
    later(2200,()=>{touched.clear();phase='idle';onIdle();});return true;
  }
  function pet(index){
    if(!Number.isInteger(index)||index<0||index>2)throw Error('Invalid sprite');
    if(phase==='celebrating'||phase==='summoning'||(phase==='petting'&&active===index))return false;
    if(!gathered)return summon(index);
    clear();phase='petting';active=index;touched.add(index);onPet(index,touched.size);
    later(1200,()=>{if(touched.size===3)celebrate();else{phase='idle';active=null;onIdle();}});return true;
  }
  function summon(index){
    clear();phase='summoning';onSummon();
    later(typeof summonDuration==='function'?summonDuration():summonDuration,()=>{gathered=true;phase='idle';index===null?celebrate():pet(index);});return true;
  }
  function reset(){clear();touched.clear();phase='idle';active=null;gathered=!onSummon;onReset();}
  return {pet,celebrate,reset,get phase(){return phase;},get count(){return touched.size;},get summoned(){return gathered;}};
}
