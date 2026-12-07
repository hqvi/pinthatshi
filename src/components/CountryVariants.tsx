import { lazy, Suspense } from 'react';
import { world } from '../data/areas';
import { variants, type Variant } from '../game/variants';
import { AtlasMap } from './AtlasMap';
import { SoundButton } from './SoundButton';
import { ViewButton } from './ViewButton';
import { VariantPreview } from './VariantPreview';
import type { Geography } from '../map/geography';
const InteractiveAtlas = lazy(() => import('./InteractiveAtlas').then(module => ({ default: module.InteractiveAtlas })));
const ignoreSelection = () => {};
export function CountryVariants({ onBack, onChoose, geography }: { geography: Geography | null; onBack: () => void; onChoose: (variant: Variant) => void }) {
  return <section className="area-layout variant-layout" aria-labelledby="games-title">
    <div className="map-stage"><Suspense fallback={<AtlasMap area={world} />}><InteractiveAtlas background area={world} expanded={false} selection={null} easySelection={false} onSelect={ignoreSelection} /></Suspense></div>
    <aside className="area-panel paper">
      <div className="panel-nav"><button className="back-button" onClick={onBack}>‹ Home</button><ViewButton /><SoundButton /></div>
      <div className="area-scroll"><div className="panel-intro"><h1 id="games-title" tabIndex={-1}>Learn Countries</h1><p>Four ways to get to know your world.</p></div>
        <div className="variant-choices">{variants.map((variant, index) => <button className="variant-choice" data-cursor-variant={variant.id} key={variant.id} onClick={() => onChoose(variant.id)}>
          <span className="variant-number">0{index + 1}</span><span><strong>{variant.name}</strong><small>{variant.description}</small></span><VariantPreview variant={variant.id} geography={geography} />
        </button>)}</div>
      </div>
    </aside>
  </section>;
}
