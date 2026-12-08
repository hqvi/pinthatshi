import type { Variant } from '../game/variants';
import type { Geography } from '../map/geography';
import { CountrySilhouette } from './QuizFeedback';
import passport from '../assets/controls/passport-native.png';
import pin from '../assets/controls/pinthatshi-pin-master.png';
import locator from '../assets/controls/farflung-pin.png';
export function VariantPreview({variant,geography}:{variant:Variant;geography:Geography|null}) {
 const sample=geography?.features.find(f=>f.properties.id===(variant==='find'?'IND':variant==='highlight'?'AUS':'BRA'));
 return <span className={`variant-preview simple-preview preview-${variant}`} aria-hidden="true">{variant==='all'?<img className="preview-passport" src={passport} width="36" height="48" alt=""/>:sample?<><CountrySilhouette feature={sample} marker={variant==='find'?pin:variant==='highlight'?locator:undefined}/></>:null}</span>;
}
