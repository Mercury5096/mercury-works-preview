// A single cancellable sequence owns the three clouds throughout a catch.
export function createIdeaSequence({onLook,onJump,onCatch,onHold,onReset,choose=()=>Math.floor(Math.random()*3),schedule=setTimeout,cancel=clearTimeout}){
  let phase='idle',selected=null,generation=0,timers=[];
  const later=(delay,next,callback)=>{
    const version=generation;
    timers.push(schedule(()=>{if(version!==generation)return;phase=next;callback(selected);},delay));
  };
  function reset(){
    ++generation;timers.forEach(cancel);timers=[];phase='idle';selected=null;onReset();
  }
  function start(requested){
    if(phase!=='idle')return false;
    selected=requested===undefined?choose():requested;
    if(!Number.isInteger(selected)||selected<0||selected>2)throw Error('Invalid cloud index');
    phase='looking';onLook(selected);
    later(650,'jumping',onJump);
    later(980,'caught',onCatch);
    later(1370,'holding',onHold);
    // Exactly two seconds from landing/holding to restoration.
    later(3370,'idle',reset);
    return true;
  }
  return {start,reset,get phase(){return phase;},get selected(){return selected;}};
}
