import type { Place } from '../map/geography';
import { territoryOwner } from '../map/territory-owner';
export function PlaceName({place}:{place?:Place|null}) { const owner=territoryOwner(place);return <>{place?.name}{owner?<small className="territory-owner" title={place?.parent}>{owner}</small>:null}</>; }
