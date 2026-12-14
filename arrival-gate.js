// Navigation and performance are separate gestures, including instant/reduced-motion travel.
export function createArrivalGate(){
  let destination=null,ready=false,started=false,version=0;
  function begin(target){destination=target;ready=false;started=false;return ++version;}
  function allows(target,intent=null){return ready&&target===destination&&(!intent||(intent.ready&&intent.target===target&&intent.version===version));}
  return {
    begin,allows,
    arrive(target,token=version){if(target!==destination||token!==version)return false;ready=true;return true;},
    capture(target){return {target,version,ready:allows(target)};},
    markStarted(){if(ready)started=true;},
    reset(){destination=null;ready=false;started=false;++version;},
    get ready(){return ready;},get started(){return started;},get version(){return version;}
  };
}
