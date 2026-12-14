export function createWorldSession({emit,schedule=setTimeout,cancel=clearTimeout,reduced=()=>false}){
  let phase='idle',selected=null,version=0;const viewed=new Set(),timers=new Set();
  function state(next){phase=next;emit('phase',next);}
  function later(ms,fn){const token=version;const id=schedule(()=>{timers.delete(id);if(token===version)fn();},reduced()?0:ms);timers.add(id);}
  function clear(){++version;timers.forEach(cancel);timers.clear();}
  function awaken(){
    state('opening');emit('open');later(500,()=>{
      state('revealing');
      for(let i=0;i<3;i++)later(i*220,()=>emit('reveal',i));
      later(1140,()=>{state('exploring');emit('explore');});
    });
  }
  function start(){
    if(!['idle','embraced'].includes(phase))return false;
    const replay=phase==='embraced';clear();viewed.clear();selected=null;emit('clear');
    if(replay){state('replaying');emit('replay');later(650,awaken);}else awaken();
    return true;
  }
  function select(index){
    if(phase!=='exploring')return false;
    if(!Number.isInteger(index)||index<0||index>2)throw Error('Invalid story element');
    selected=index;viewed.add(index);emit('select',{index,count:viewed.size,complete:viewed.size===3});return true;
  }
  function finish(){
    if(phase!=='exploring')return false;
    selected=null;emit('card-close');state('returning');
    for(let i=0;i<3;i++)later(i*180,()=>emit('return',i));
    later(980,()=>{state('closing');emit('close-book');later(500,()=>{
      state('embracing');emit('embrace');later(500,()=>emit('embrace-pose'));later(760,()=>{state('embraced');emit('complete');});
    });});return true;
  }
  function closeCard(){
    if(phase!=='exploring'||selected===null)return false;
    const last=selected;selected=null;emit('card-close',last);
    if(viewed.size===3)finish();return true;
  }
  function reset(){clear();viewed.clear();selected=null;state('idle');emit('reset');}
  return {start,select,closeCard,finish,reset,get phase(){return phase;},get selected(){return selected;},get viewedElements(){return new Set(viewed);},get complete(){return viewed.size===3;}};
}
