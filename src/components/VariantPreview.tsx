import type { Variant } from '../game/variants';
import type { Geography } from '../map/geography';
import { world } from '../data/areas';
import { AtlasMap } from './AtlasMap';
import { GlobePreview } from './GlobePreview';
import { useAtlasView } from './ViewButton';
import { CountrySilhouette } from './QuizFeedback';
import notebook from '../../docs/style-guide/sprites/notebook.svg';
import pin from '../assets/controls/pushpin.png';

export function VariantPreview({ variant, geography }: { variant: Variant; geography: Geography | null }) {
  const view = useAtlasView();
  const france = geography?.features.find(feature => feature.properties.id === 'FRA');
  return <span className={`variant-preview preview-${variant}`} aria-hidden="true">
    {variant === 'all' ? <><img className="preview-notebook" src={notebook} width="48" height="48" alt="" /><span>Brazil<br />Japan<br />…</span></> : variant === 'outline' && france ? <CountrySilhouette feature={france} /> : geography ? <>
      {view === 'globe' ? <GlobePreview geography={geography} area={world} expanded={false} colorful={false} decorative highlightedId={variant === 'highlight' ? 'FRA' : undefined} /> : <AtlasMap area={world} colorful={variant === 'find'} highlightedId={variant === 'highlight' ? 'FRA' : undefined} geography={geography} expanded={false} decorative />}
      {variant === 'find' ? <><small>Find France</small><img className="preview-pin" src={pin} width="24" height="24" alt="" /></> : null}
    </> : <img src={variant === 'find' ? pin : notebook} width="48" height="48" alt="" />}
  </span>;
}
