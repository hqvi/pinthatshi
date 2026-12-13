import { lazy, Suspense } from 'react';
import { world, type Area } from '../data/areas';
import { areaNoun, areaPlural, modeName } from '../map/philippines-game';
import { variants, type Variant } from '../game/variants';
import { AtlasMap } from './AtlasMap';
import { SoundButton } from './SoundButton';
import { VariantPreview } from './VariantPreview';
import type { Geography } from '../map/geography';
const InteractiveAtlas = lazy(() => import('./InteractiveAtlas').then(module => ({ default: module.InteractiveAtlas })));
const ignoreSelection = () => {};
export function CountryVariants({ onBack, onChoose, geography, area = world, countryName, onChangeCountry }: { geography: Geography | null; onBack: () => void; onChoose: (variant: Variant) => void; area?:Area;countryName?:string;onChangeCountry?:()=>void }) {
  const noun=areaNoun(area), plural=areaPlural(area);
  const description=(text:string)=>text.replaceAll('countries',plural).replaceAll('country',noun);
  return <section className="area-layout variant-layout" aria-labelledby="games-title">
    <div className="map-stage"><Suspense fallback={<AtlasMap area={area} />}><InteractiveAtlas background area={area} expanded={false} selection={null} easySelection={false} onSelect={ignoreSelection} /></Suspense></div>
    <aside className="area-panel paper">
      <div className="panel-nav"><button className="back-button" onClick={onBack}>{area.subject?'‹ Levels':'‹ Home'}</button>{onChangeCountry?<button className="text-action" onClick={onChangeCountry}>Change country</button>:null}<SoundButton /></div>
      <div className="area-scroll"><div className="panel-intro">{countryName?<p className="scope-variant">{countryName}</p>:null}<h1 id="games-title" tabIndex={-1}>Learn {plural[0].toUpperCase()+plural.slice(1)}</h1><p>Four ways to get to know your world.</p></div>
        <div className="variant-choices">{variants.map((variant, index) => <button className="variant-choice" data-cursor-variant={variant.id} key={variant.id} onClick={() => onChoose(variant.id)}>
          <span className="variant-number">0{index + 1}</span><span><strong>{modeName(variant.id,area)}</strong><small>{description(variant.description)}</small></span><VariantPreview variant={variant.id} geography={geography} />
        </button>)}</div>
      </div>
    </aside>
  </section>;
}
