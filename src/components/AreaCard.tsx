import { AtlasMap } from './AtlasMap';
import type { Area } from '../data/areas';
import type { Geography } from '../map/geography';
import { formatTime } from '../game/session';

export function AreaCard({ area, onSelect, wide = false, count, best, resume, geography, expanded, bestLabel = 'Perfect' }: { bestLabel?: string; area: Area; onSelect: (area: Area) => void; wide?: boolean; count?: number; best?: number | null; resume?: boolean; geography?: Geography | null; expanded: boolean }) {
  return <button className={`area-card${wide ? ' area-card-wide' : ''}`} onClick={() => onSelect(area)} aria-label={`${resume ? 'Continue' : 'Play'} ${area.name}${count === undefined ? '' : `, ${count} places`}`}>
    <span className="card-map"><AtlasMap area={area} colorful decorative geography={geography} expanded={expanded} />{best != null || resume ? <span className={`card-state${best != null && bestLabel === 'Perfect' ? ' perfect-badge' : ''}`}>{best != null ? `${bestLabel} ${formatTime(best)}` : 'Continue'}</span> : null}</span>
    <span className="card-label">{area.name}<span>{count ?? '…'}</span></span>
  </button>;
}
