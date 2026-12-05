import { getMatch } from '@/lib/api';
import { matchSize, signed, winnersFirst } from '@/lib/i18n';
import { BORDER, card, drawable, LOSS, MUTED, PANEL, picture, Pill, WIN } from '@/lib/og';
import type { MatchPlayer } from '@/lib/types';

// as many players a side as fit the card
const MAX_NAMES = 4;

/** A match's preview card: the kit and size, its id, length and arena, and each side's players with their Elo change. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const match = await getMatch(id).catch(() => null);

  if (!match) {
    return new Response(null, { status: 404 });
  }

  const count = matchSize(match.teams);
  const size = 'ffa' in count ? `${count.ffa}-player FFA` : `${count.a}v${count.b}`;
  // winners first; an FFA shows the winner against everyone else, or everyone in one box when nobody won (time limit)
  const sides = match.teams.length > 2
    ? [match.teams.filter(team => team.won), match.teams.filter(team => !team.won)]
      .map(group => ({ won: group[0]?.won ?? null, players: group.flatMap(team => team.players) }))
      .filter(side => side.players.length)
    : winnersFirst(match.teams);
  const shown = sides.slice(0, 2).map(side => ({ ...side, shown: side.players.slice(0, MAX_NAMES) }));
  const heads = new Map(await Promise.all(shown.flatMap(side => side.shown).map(async p => [p.uuid, await picture(`https://api.mcheads.org/head/${p.uuid}/40`)] as const)));
  // the card's font draws Latin only: a kit or arena named in another script would come out as boxes
  const kit = match.hct ? 'HCT' : drawable(match.kit.name) ? match.kit.name : 'Match';
  const result = (won: boolean | null) => (won === null ? ['Draw', MUTED] : won ? ['Victory', WIN] : ['Defeat', LOSS]);

  const player = (p: MatchPlayer) => {
    const change = p.elo && p.elo[1] - p.elo[0];
    const head = heads.get(p.uuid);
    return (
      <div key={p.uuid} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {head ? <img src={head} width={40} height={40} style={{ borderRadius: 8 }} alt="" /> : <div style={{ width: 40, height: 40 }} />}
        <span style={{ fontSize: 32 }}>{p.name}</span>
        {change !== null && (
          <span style={{ marginLeft: 'auto', fontSize: 30, color: change >= 0 ? WIN : LOSS }}>{signed(change)}</span>
        )}
      </div>
    );
  };

  return card('match',
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: 22 }}>
      <div style={{ fontSize: 68, letterSpacing: -2, lineHeight: 1 }}>{`${kit} ${size}`}</div>
      <div style={{ display: 'flex', gap: 14 }}>
        <Pill>{`#${match.id.toUpperCase()}`}</Pill>
        <Pill>{`${Math.floor(match.duration / 60)}m ${match.duration % 60}s`}</Pill>
        {match.arena && drawable(match.arena) && <Pill>{match.arena}</Pill>}
      </div>
      <div style={{ display: 'flex', gap: 24, marginTop: 6 }}>
        {shown.map((side, index) => {
          const [label, color] = result(side.won);
          return (
            <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, border: `1px solid ${BORDER}`, borderTop: `4px solid ${color}`, borderRadius: 20, background: PANEL, padding: '20px 28px 24px' }}>
              <span style={{ fontSize: 24, color, letterSpacing: 1.5 }}>{label.toUpperCase()}</span>
              {side.shown.map(player)}
              {side.players.length > MAX_NAMES && <span style={{ fontSize: 26, color: MUTED }}>{`+${side.players.length - MAX_NAMES} more`}</span>}
            </div>
          );
        })}
      </div>
    </div>,
    [...heads.values()].every(head => head !== null),
  );
}
