import type { Variant } from '../game/variants';
import type { Geography } from '../map/geography';
import { CountrySilhouette } from './QuizFeedback';
import passport from '../assets/controls/passport.svg';
import pin from '../assets/controls/pinthatshi-pin.png';
import locator from '../assets/controls/farflung-pin.png';
export function VariantPreview({variant,geography}:{variant:Variant;geography:Geography|null}) {
 const france=geography?.features.find(f=>f.properties.id==='FRA');
 return <span className={`variant-preview simple-preview preview-${variant}`} aria-hidden="true">{variant==='all'?<img className="preview-passport" src={passport} width="36" height="48" alt=""/>:france?<><CountrySilhouette feature={france}/>{variant!=='outline'?<img className="preview-pin" src={variant==='find'?pin:locator} width="24" height="24" alt=""/>:null}</>:null}</span>;
}
