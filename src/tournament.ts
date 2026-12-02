export type Player = {
  id: string;
  name: string;
  number: number;
  portraitIndex: number;
};
export type Team = {
  id: string;
  name: string;
  league: string;
  seed: number;
  colors: [string, string];
  players: Player[];
};
export type Stat = {
  playerId: string;
  teamId: string;
  points: number;
  rebounds: number;
  assists: number;
  steals: number;
  blocks: number;
};
export type Game = {
  id: string;
  round: number;
  index: number;
  teams: [string | null, string | null];
  sources: [string | null, string | null];
  scores: [number, number] | null;
  winner: string | null;
  court: number;
  stats: Stat[];
  fouls: [number, number] | null;
};
export const rounds = ["Play-in", "64", "32", "16", "8", "4", "2"];
const nba = [
  "Atlanta Hawks",
  "Boston Celtics",
  "Brooklyn Nets",
  "Charlotte Hornets",
  "Chicago Bulls",
  "Cleveland Cavaliers",
  "Dallas Mavericks",
  "Denver Nuggets",
  "Detroit Pistons",
  "Golden State Warriors",
  "Houston Rockets",
  "Indiana Pacers",
  "LA Clippers",
  "Los Angeles Lakers",
  "Memphis Grizzlies",
  "Miami Heat",
  "Milwaukee Bucks",
  "Minnesota Timberwolves",
  "New Orleans Pelicans",
  "New York Knicks",
  "Oklahoma City Thunder",
  "Orlando Magic",
  "Philadelphia 76ers",
  "Phoenix Suns",
  "Portland Trail Blazers",
  "Sacramento Kings",
  "San Antonio Spurs",
  "Toronto Raptors",
  "Utah Jazz",
  "Washington Wizards",
];
const nfl = [
  "Arizona Cardinals",
  "Atlanta Falcons",
  "Baltimore Ravens",
  "Buffalo Bills",
  "Carolina Panthers",
  "Chicago Bears",
  "Cincinnati Bengals",
  "Cleveland Browns",
  "Dallas Cowboys",
  "Denver Broncos",
  "Detroit Lions",
  "Green Bay Packers",
  "Houston Texans",
  "Indianapolis Colts",
  "Jacksonville Jaguars",
  "Kansas City Chiefs",
  "Las Vegas Raiders",
  "Los Angeles Chargers",
  "Los Angeles Rams",
  "Miami Dolphins",
  "Minnesota Vikings",
  "New England Patriots",
  "New Orleans Saints",
  "New York Giants",
  "New York Jets",
  "Philadelphia Eagles",
  "Pittsburgh Steelers",
  "San Francisco 49ers",
  "Seattle Seahawks",
  "Tampa Bay Buccaneers",
  "Tennessee Titans",
  "Washington Commanders",
];
const mlb = [
  "New York Yankees",
  "Boston Red Sox",
  "Los Angeles Dodgers",
  "Chicago Cubs",
  "Seattle Mariners",
  "New York Mets",
  "San Diego Padres",
  "Atlanta Braves",
];
const palette: [string, string][] = [
  ["#b52c35", "#fff0df"],
  ["#087b58", "#d7f5df"],
  ["#333f58", "#e9edf5"],
  ["#196e85", "#dfcaff"],
  ["#ba283e", "#f8d9de"],
  ["#823a55", "#ffe0aa"],
  ["#1266a8", "#d3eeff"],
  ["#254d7d", "#ffe19c"],
  ["#b83d39", "#dbe6ff"],
  ["#2357af", "#ffe17a"],
  ["#c3333b", "#fce5e5"],
  ["#194578", "#ffdd71"],
  ["#234e95", "#ffd6d8"],
  ["#6f409c", "#ffde73"],
];
const first = [
  "Avery",
  "Jordan",
  "Maya",
  "Noah",
  "Sofia",
  "Ethan",
  "Zoe",
  "Liam",
  "Isla",
  "Lucas",
  "Aria",
  "Leo",
  "Chloe",
  "Owen",
  "Emma",
  "Miles",
  "Layla",
  "Elijah",
  "Riley",
  "Jackson",
  "Nora",
  "Mateo",
  "Harper",
  "Kai",
  "Amelia",
  "Oliver",
  "Quinn",
  "James",
  "Grace",
  "Eli",
  "Naomi",
  "Ezra",
];
const last = [
  "Johnson",
  "Patel",
  "Garcia",
  "Williams",
  "Kim",
  "Brown",
  "Nguyen",
  "Wilson",
  "Davis",
  "Martinez",
  "Lee",
  "Thompson",
  "Robinson",
  "Clark",
  "Lewis",
  "Walker",
  "Hall",
  "Young",
  "Allen",
  "King",
  "Wright",
  "Scott",
  "Green",
  "Baker",
  "Adams",
  "Nelson",
  "Carter",
  "Mitchell",
  "Perez",
  "Roberts",
  "Chen",
  "Rivera",
];
export const teams: Team[] = [...nba, ...nfl, ...mlb].map((name, i) => ({
  id: `team-${i + 1}`,
  name,
  league: i < 30 ? "NBA" : i < 62 ? "NFL" : "MLB",
  seed: i + 1,
  colors: palette[i % palette.length],
  players: Array.from({ length: 4 }, (_, p) => ({
    id: `player-${i + 1}-${p + 1}`,
    name: `${first[(i * 4 + p) % first.length]} ${last[(i * 7 + p * 3) % last.length]}`,
    number: [3, 7, 12, 23][p],
    portraitIndex: (p % 2) * 4 + ((i + Math.floor(p / 2)) % 4),
  })),
}));
export const teamMap = Object.fromEntries(
  teams.map((t) => [t.id, t]),
) as Record<string, Team>;

export function seededOrder(size: number): number[] {
  let result = [1, 2];
  while (result.length < size) {
    const total = result.length * 2 + 1;
    result = result.flatMap((n) => [n, total - n]);
  }
  return result;
}

function complete(game: Game) {
  if (!game.teams[0] || !game.teams[1])
    throw new Error("Cannot complete a game without two teams");
  const a = 18 + ((game.index * 7 + game.round * 3) % 15);
  let b = 16 + ((game.index * 3 + game.round * 5) % 15);
  if (a === b) b += 2;
  game.scores = [a, b];
  game.winner = game.teams[a > b ? 0 : 1];
  game.fouls = [3 + (game.index % 5), 2 + ((game.index * 3) % 6)];
  game.stats = game.teams.flatMap((id, side) => {
    const score = game.scores![side];
    const pts = [
      Math.floor(score * 0.4),
      Math.floor(score * 0.3),
      Math.floor(score * 0.2),
    ];
    pts.push(score - pts.reduce((s, n) => s + n, 0));
    return teamMap[id!].players.map((p, j) => ({
      playerId: p.id,
      teamId: id!,
      points: pts[j],
      rebounds: 1 + ((game.index + j * 2) % 7),
      assists: (game.index + j) % 5,
      steals: (game.index + j) % 3,
      blocks: j === 2 ? 1 : 0,
    }));
  });
}

export function makeTournament(): Game[] {
  const games: Game[] = [];
  const make = (
    round: number,
    index: number,
    participants: Game["teams"],
    sources: Game["sources"] = [null, null],
  ): Game => ({
    id: `r${round}-g${index}`,
    round,
    index,
    teams: participants,
    sources,
    scores: null,
    winner: null,
    court: (index % 4) + 1,
    stats: [],
    fouls: null,
  });
  for (let i = 0; i < 6; i++) {
    const g = make(0, i, [teams[58 + i].id, teams[69 - i].id]);
    complete(g);
    games.push(g);
  }
  const order = seededOrder(64);
  for (let r = 1; r <= 6; r++) {
    const count = 64 / 2 ** r;
    for (let i = 0; i < count; i++) {
      let ids: Game["teams"];
      let sources: Game["sources"];
      if (r === 1) {
        const seeds = order.slice(i * 2, i * 2 + 2);
        sources = seeds.map((seed) =>
          seed > 58 ? `r0-g${seed - 59}` : null,
        ) as Game["sources"];
        ids = seeds.map((seed, s) =>
          seed <= 58
            ? teams[seed - 1].id
            : games.find((g) => g.id === sources[s])!.winner,
        ) as Game["teams"];
      } else {
        sources = [`r${r - 1}-g${i * 2}`, `r${r - 1}-g${i * 2 + 1}`];
        ids = sources.map(
          (id) => games.find((g) => g.id === id)?.winner ?? null,
        ) as Game["teams"];
      }
      const g = make(r, i, ids, sources);
      if (r === 1 || (r === 2 && i < 8)) complete(g);
      games.push(g);
    }
  }
  return games;
}
export const games = makeTournament();
export const gameMap = Object.fromEntries(
  games.map((g) => [g.id, g]),
) as Record<string, Game>;
export function playerTotals(playerId: string) {
  return games
    .flatMap((g) => g.stats)
    .filter((s) => s.playerId === playerId)
    .reduce(
      (a, s) => ({
        games: a.games + 1,
        points: a.points + s.points,
        rebounds: a.rebounds + s.rebounds,
        assists: a.assists + s.assists,
        steals: a.steals + s.steals,
        blocks: a.blocks + s.blocks,
      }),
      { games: 0, points: 0, rebounds: 0, assists: 0, steals: 0, blocks: 0 },
    );
}
