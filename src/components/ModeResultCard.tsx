import { modeName, areaPlural } from '../map/philippines-game';
import type { Ref } from 'react';
import type { Area } from '../data/areas';
import type { Geography } from '../map/geography';
import type { Variant } from '../game/variants';
import { ResultPostcard } from './ResultPostcard';
type Props={variant:Exclude<Variant,'find'>;area:Area;geography:Geography;expanded:boolean;found:readonly string[];total:number;elapsed:number;best?:number|null;score:number;reviewCount:number;hints:number;exporting:boolean;titleRef:Ref<HTMLHeadingElement>;onReplay:()=>void;onReview:()=>void;onExport:()=>void;onExit:()=>void;onNext:()=>void;onView:()=>void};
export function ModeResultCard(p:Props){return <ResultPostcard {...p} score={p.score} variant={`${modeName(p.variant,p.area)}${p.area.subject==='philippines'?` · ${areaPlural(p.area)}`:''}`}/>;}
