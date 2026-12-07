import {bindGemDock} from './gem-dock.js';
import {bindCaseStickers} from './case-stickers.js';

export function bindCaseExperiments(root,c){
  if(!c.review||!c.primaryUnits)return {dispose(){},onLens(){},refresh(){}};
  const dock=bindGemDock(root.querySelector('[data-gem-signature]')),stickers=bindCaseStickers(root,c);
  dock.enable(true);
  return {
    refresh(){dock.enable(true);},
    onLens(){},
    dispose(){stickers.dispose();dock.dispose();}
  };
}
