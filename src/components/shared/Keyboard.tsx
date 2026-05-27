import { Icon } from './Brand';
import { playKey } from '../../utils/sounds';

const KB_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

export default function Keyboard({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit?: () => void;
}) {
  const press = (k: string) => { playKey(); onChange((value + k).slice(0, 40)); };
  const bksp = () => { playKey(); onChange(value.slice(0, -1)); };
  const space = () => { playKey(); onChange((value + ' ').slice(0, 40)); };

  return (
    <div className="keyboard">
      {KB_ROWS.map((row, i) => (
        <div key={i} className={'kb-row kb-row-' + i}>
          {i === 2 && (
            <button className="kb-key kb-wide" onClick={bksp}>
              <Icon name="bksp" size={26} />
            </button>
          )}
          {row.map((k) => (
            <button key={k} className="kb-key" onClick={() => press(k)}>{k}</button>
          ))}
          {i === 2 && (
            <button className="kb-key kb-wide kb-enter" onClick={onSubmit}>Enter</button>
          )}
        </div>
      ))}
      <div className="kb-row kb-row-3">
        <button className="kb-key kb-space" onClick={space}>space</button>
      </div>
    </div>
  );
}
