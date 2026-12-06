export function ScopeSettings({ expanded, onCoverageChange }: { expanded: boolean; onCoverageChange: (expanded: boolean) => void }) {
  return <fieldset className="scope-settings"><legend>Difficulty</legend><div className="difficulty-buttons" role="group" aria-label="Round difficulty"><button aria-pressed={!expanded} onClick={() => onCoverageChange(false)}>Easy</button><button aria-pressed={expanded} onClick={() => onCoverageChange(true)}>Hard</button></div><p>{expanded ? 'Countries and territories.' : 'Countries only.'}</p></fieldset>;
}
