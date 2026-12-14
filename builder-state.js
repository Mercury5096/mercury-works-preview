import {builderForms,formOrder} from './builder-config.js';
export function createBuilderSession({emit=()=>{},reduced=()=>false,schedule=setTimeout,cancel=clearTimeout}={}){
  let phase='idle',target=null,epoch=0;
  const completedForms=new Set(),timers=new Set();
  function later(fn,ms){const version=epoch;const id=schedule(()=>{timers.delete(id);if(version===epoch)fn();},reduced()?0:ms);timers.add(id);}
  function setPhase(value){phase=value;emit('phase',value);}
  function clear(){++epoch;timers.forEach(cancel);timers.clear();}
  function begin(form){
    target=form;setPhase('outlining');emit('outline',form);
    later(()=>{setPhase('carrying');emit('pickup',0);
      later(()=>{emit('carry',0);later(()=>install(0),560);},620);
    },240);
  }
  function install(index){
    setPhase('assembling');emit('install',index);
    later(()=>{emit('land',index);
      if(index+1<builderForms[target].pieces.length)later(()=>install(index+1),140);
      else {
        completedForms.add(target);setPhase('celebrating');emit('complete',{form:target,count:completedForms.size,all:completedForms.size===3});
        later(()=>{setPhase('complete');emit('settled');},840);
      }
    },440);
  }
  function dismantle(next=null){
    const previous=target;setPhase('returning');emit('disassemble',previous);
    const pieces=builderForms[previous].pieces;
    [...pieces].reverse().forEach((_,i)=>later(()=>emit('return',pieces.length-1-i),i*28));
    later(()=>{target=null;emit('cleared');if(next)begin(next);else setPhase('idle');},940);
  }
  return {
    get phase(){return phase;},get target(){return target;},get completedForms(){return new Set(completedForms);},
    start(form){
      if(form!==undefined&&!Object.hasOwn(builderForms,form))return false;
      if(!['idle','complete'].includes(phase))return false;
      form??=formOrder.find(f=>!completedForms.has(f))||formOrder[(formOrder.indexOf(target)+1)%3];
      if(phase==='complete')dismantle(form);else begin(form);return true;
    },
    dismantle(){if(phase!=='complete')return false;dismantle();return true;},
    launch(){
      if(phase!=='complete'||target!=='rocket')return false;
      setPhase('launching');emit('launch');later(()=>{target=null;emit('launched');setPhase('idle');},1600);return true;
    },
    reset({clearCompleted=false}={}){clear();target=null;if(clearCompleted)completedForms.clear();phase='idle';emit('reset');emit('phase',phase);}
  };
}
