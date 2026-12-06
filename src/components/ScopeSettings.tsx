export function ScopeSettings({ expanded, onCoverageChange, easy, onDifficultyChange, showDifficulty }: { expanded: boolean; onCoverageChange: (expanded: boolean) => void; easy: boolean; onDifficultyChange: (easy: boolean) => void; showDifficulty: boolean }) {
  return <fieldset className="scope-settings">
    <legend>Round setup</legend>
    <div className="scope-coverage"><span className="settings-label">Coverage</span><label><input type="checkbox" checked={expanded} onChange={event => onCoverageChange(event.target.checked)} />Include territories & overseas areas</label></div>
    {showDifficulty ? <div className="scope-difficulty"><span className="settings-label">Difficulty</span><div className="difficulty-buttons" role="group" aria-label="Country selection difficulty"><button aria-pressed={easy} onClick={() => onDifficultyChange(true)}>Easy</button><button aria-pressed={!easy} onClick={() => onDifficultyChange(false)}>Hard</button></div><p>{easy ? 'Larger click areas for small countries.' : 'Country shapes only. No selection markers.'}</p></div> : null}
  </fieldset>;
}
