// Linear horizontal motion plus a quadratic vertical arc: exact endpoints, no teleport.
export function jumpPoint(from,to,t,height=95){
  const p=Math.max(0,Math.min(1,t));
  return {x:from.x+(to.x-from.x)*p,y:from.y+(to.y-from.y)*p-4*height*p*(1-p)};
}
export function createGameSession({onJump,onLand,onReset,onPrepare,prepareDuration=700,schedule=setTimeout,cancel=clearTimeout,duration=760}){
  let phase='idle',key=null,combo=0,timer,version=0,paused=false,prepared=!onPrepare;
  function jump(next){
    if(!['play','pause','star'].includes(next))throw Error('Unknown game key');
    if(phase==='jumping'||phase==='preparing'||(phase==='perched'&&next===key))return false;
    if(!prepared){
      phase='preparing';const token=++version;onPrepare(next);
      timer=schedule(()=>{if(token!==version)return;prepared=true;phase='idle';jump(next);},typeof prepareDuration==='function'?prepareDuration():prepareDuration);
      return true;
    }
    const from=key;combo=phase==='perched'?combo+1:1;phase='jumping';
    const token=++version;onJump(next,from,combo);
    timer=schedule(()=>{if(token!==version)return;phase='perched';key=next;paused=next==='pause';onLand(next,combo,paused);},typeof duration==='function'?duration():duration);
    return true;
  }
  function reset(){++version;cancel(timer);phase='idle';key=null;combo=0;paused=false;prepared=!onPrepare;onReset();}
  return {jump,reset,get phase(){return phase;},get key(){return key;},get combo(){return combo;},get paused(){return paused;},get prepared(){return prepared;}};
}
