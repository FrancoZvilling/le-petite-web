import { ANNOUNCEMENT_MESSAGES } from '../../data/mockCatalog';
import { StarIcon } from '../common/Doodles';

export function AnnouncementBar({ messages = ANNOUNCEMENT_MESSAGES }) {
  // Repetimos el bloque 8 veces (dos mitades idénticas) para un loop infinito sin saltos en translateX(-50%)
  const repeated = Array.from({ length: 8 }).flatMap((_, groupIdx) =>
    messages.map((msg, idx) => ({
      key: `${groupIdx}-${idx}`,
      text: msg,
    }))
  );

  return (
    <div className="announce" aria-label="Beneficios">
      <div className="announce-track">
        {repeated.map((item) => (
          <span key={item.key}>
            {item.text} <StarIcon />
          </span>
        ))}
      </div>
    </div>
  );
}
