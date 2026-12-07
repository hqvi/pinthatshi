import type { Variant } from '../game/variants';
import type { Geography } from '../map/geography';
import type { Area } from '../data/areas';
import { AtlasMap } from './AtlasMap';
import { CountrySilhouette } from './QuizFeedback';
import notebook from '../../docs/style-guide/sprites/notebook.svg';
import pin from '../assets/controls/pinthatshi-pin.png';
import locator from '../assets/controls/farflung-pin.png';
const sample:Area={id:'western-europe',name:'Western Europe',level:'region',bounds:[-8,40,15,56]};

export function VariantPreview({ variant, geography }: { variant: Variant; geography: Geography | null }) {
  const france = geography?.features.find(feature => feature.properties.id === 'FRA');
  return <span className={`variant-preview preview-${variant}`} aria-hidden="true">
    {variant === 'all' ? <><img className="preview-notebook" src={notebook} width="48" height="48" alt="" /><span>Brazil<br />Japan<br />…</span></> : variant === 'outline' && france ? <CountrySilhouette feature={france} /> : geography ? <>
      <AtlasMap area={sample} colorful={variant === 'find'} highlightedId={variant === 'highlight' ? 'FRA' : undefined} geography={geography} expanded={false} decorative />
      <small>{variant === 'find' ? 'Find France' : 'Name this country'}</small><img className="preview-pin" src={variant === 'find' ? pin : locator} width="24" height="24" alt="" />
    </> : <img src={variant === 'find' ? pin : notebook} width="48" height="48" alt="" />}
  </span>;
}
