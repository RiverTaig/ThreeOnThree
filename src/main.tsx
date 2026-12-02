import React, { useEffect, useRef, useState } from "react";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800.css";
import { createRoot } from "react-dom/client";
import {
  Activity,
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Expand,
  Grid2X2,
  Heart,
  Info,
  LayoutList,
  MapPin,
  Network,
  Search,
  ShieldCheck,
  Trophy,
  Users,
  X,
  Camera,
  SlidersHorizontal,
} from "lucide-react";
import {
  games,
  teams,
  teamMap,
  gameMap,
  rounds,
  playerTotals,
  type Game,
  type Team,
} from "./tournament";
import "./styles.css";

type Page = "tournament" | "games" | "teams";
type Selection =
  | { type: "game"; id: string }
  | { type: "team"; id: string }
  | { type: "info" }
  | null;
const roundName = (r: number) =>
  r === 0 ? "Play-in" : r === 6 ? "Championship" : `Round of ${rounds[r]}`;
function initials(t: Team) {
  return t.name
    .split(" ")
    .slice(-2)
    .map((w) => w[0])
    .join("");
}
function Badge({ team, small = false }: { team: Team; small?: boolean }) {
  return (
    <span
      className={`badge ${small ? "small" : ""}`}
      style={{ background: team.colors[0], color: team.colors[1] }}
    >
      {initials(team)}
    </span>
  );
}
function BracketWires({
  round,
  region,
  zoom,
}: {
  round: number;
  region: number;
  zoom: number;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [paths, setPaths] = useState<string[]>([]);
  useEffect(() => {
    const root = ref.current?.parentElement;
    if (!root) return;
    const draw = () => {
      const bounds = root.getBoundingClientRect();
      const nodes = [...root.querySelectorAll<HTMLElement>("[data-game-id]")];
      const next: string[] = [];
      nodes.forEach((target) => {
        const g = gameMap[target.dataset.gameId!];
        g.sources.forEach((id) => {
          const source = nodes.find((n) => n.dataset.gameId === id);
          if (!source) return;
          const a = source.getBoundingClientRect(),
            b = target.getBoundingClientRect();
          const x1 = (a.right - bounds.left) / zoom,
            y1 = (a.top + a.height / 2 - bounds.top) / zoom;
          const x2 = (b.left - bounds.left) / zoom,
            y2 = (b.top + b.height / 2 - bounds.top) / zoom;
          const middle = (x1 + x2) / 2;
          next.push(`M ${x1} ${y1} H ${middle} V ${y2} H ${x2}`);
        });
      });
      setPaths(next);
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(root);
    return () => observer.disconnect();
  }, [round, region, zoom]);
  return (
    <svg ref={ref} className="bracket-wires" aria-hidden="true">
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
function App() {
  const [page, setPage] = useState<Page>("tournament");
  const [view, setView] = useState<"rounds" | "list" | "grid" | "bracket">(
    "rounds",
  );
  const [round, setRound] = useState(2);
  const [region, setRegion] = useState(0);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(8);
  const [selected, setSelected] = useState<Selection>(null);
  const [priorGame, setPriorGame] = useState<string | null>(null);
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const value = JSON.parse(
        localStorage.getItem("threeonthree-favorites") || "[]",
      );
      return Array.isArray(value)
        ? value.filter((x: unknown) => typeof x === "string")
        : [];
    } catch {
      return [];
    }
  });
  const [zoom, setZoom] = useState(1);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    try {
      localStorage.setItem("threeonthree-favorites", JSON.stringify(favorites));
    } catch {}
  }, [favorites]);
  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal();
    if (selected && dialog.current) dialog.current.scrollTop = 0;
    if (!selected && dialog.current?.open) dialog.current.close();
  }, [selected]);
  useEffect(() => {
    setLimit(8);
  }, [round, status, search, favoriteOnly, page]);
  const toggleFavorite = (id: string) =>
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  const navigate = (p: Page) => {
    setPage(p);
    if (p === "games") setView("list");
    setSearch("");
    setStatus("all");
    setFavoriteOnly(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openGame = (id: string) => {
    setPriorGame(null);
    setSelected({ type: "game", id });
  };
  const openTeam = (id: string, from?: string) => {
    setPriorGame(from ?? null);
    setSelected({ type: "team", id });
  };
  const matches = (g: Game) => {
    const names = g.teams
      .map((id) => (id ? teamMap[id].name : ""))
      .join(" ")
      .toLowerCase();
    return (
      names.includes(search.toLowerCase()) &&
      (status === "all" || (status === "final" ? !!g.scores : !g.scores)) &&
      (!favoriteOnly || g.teams.some((id) => id && favorites.includes(id)))
    );
  };
  const currentGames = games.filter(
    (g) => (page === "games" || g.round === round) && matches(g),
  );
  const visibleTeams = teams.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) &&
      (!favoriteOnly || favorites.includes(t.id)),
  );
  const finalCount = games.filter((g) => g.scores).length;
  function TeamRow({
    id,
    score,
    winner,
    source,
  }: {
    id: string | null;
    score?: number;
    winner?: boolean;
    source: string | null;
  }) {
    const team = id ? teamMap[id] : null;
    return (
      <div className={`team-row ${winner ? "winner" : ""}`}>
        {team ? (
          <>
            <Badge team={team} small />
            <span className="seed">{team.seed}</span>
            <span className="team-label">{team.name}</span>
          </>
        ) : (
          <>
            <span className="unknown-badge">?</span>
            <span className="team-label pending">
              {source
                ? `Winner of ${roundName(gameMap[source].round)} · Game ${gameMap[source].index + 1}`
                : "To be decided"}
            </span>
          </>
        )}
        <span className="score">
          {score ?? "–"}
          {winner && <Check size={13} />}
        </span>
      </div>
    );
  }
  function GameCard({
    game,
    compact = false,
  }: {
    game: Game;
    compact?: boolean;
  }) {
    return (
      <button
        className={`game-card ${compact ? "compact" : ""}`}
        onClick={() => openGame(game.id)}
        aria-label={`${game.teams.map((id) => (id ? teamMap[id].name : "To be decided")).join(" versus ")}, ${game.scores ? "final " + game.scores.join(" to ") : "upcoming"}`}
      >
        <div className="game-meta">
          <span>
            {roundName(game.round)} <span className="dot-separator">·</span> G
            {game.index + 1}
          </span>
          <span className={`status ${game.scores ? "final" : "upcoming"}`}>
            {game.scores ? "Final" : "Upcoming"}
          </span>
        </div>
        {game.teams.map((id, s) => (
          <TeamRow
            key={s}
            id={id}
            score={game.scores?.[s]}
            winner={!!id && id === game.winner}
            source={game.sources[s]}
          />
        ))}
        <div className="game-footer">
          <span>
            <MapPin size={12} /> Court {game.court}
          </span>
          <span>
            {game.scores
              ? "View game"
              : game.teams.every(Boolean)
                ? "Matchup ready"
                : "Awaiting results"}{" "}
            <ChevronRight size={13} />
          </span>
        </div>
      </button>
    );
  }
  const selectedGame = selected?.type === "game" ? gameMap[selected.id] : null;
  const selectedTeam = selected?.type === "team" ? teamMap[selected.id] : null;
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <button
            className="brand"
            onClick={() => navigate("tournament")}
            aria-label="Three on Three home"
          >
            <img src={`${import.meta.env.BASE_URL}ball.svg`} alt="" />
            <span>
              THREE<span className="brand-on"> ON </span>THREE
              <small>SMALL TEAMS. BIG MOMENTS.</small>
            </span>
          </button>
          <nav className="desktop-nav" aria-label="Main navigation">
            {(["tournament", "games", "teams"] as Page[]).map((p) => (
              <button
                key={p}
                className={page === p ? "active" : ""}
                onClick={() => navigate(p)}
              >
                {p === "tournament"
                  ? "The tournament"
                  : p === "games"
                    ? "Games & scores"
                    : "Teams"}
              </button>
            ))}
          </nav>
          <button
            className="staff-button"
            aria-label="Staff access"
            onClick={() => setSelected({ type: "info" })}
          >
            <ShieldCheck size={17} />
            <span>Staff access</span>
          </button>
        </div>
      </header>
      <main>
        <div className="season-line">
          <span>
            <span className="orange-line" /> THE COMMUNITY COURT
          </span>
          <span>
            <CalendarDays size={14} /> Youth 3×3 tournament
          </span>
        </div>
        {page === "tournament" ? (
          <>
            <section className="hero">
              <div className="hero-copy">
                <span className="eyebrow">ONE COURT. ALL HEART.</span>
                <h1>
                  Small teams.
                  <br />
                  Big <em>dreams.</em>
                </h1>
                <p>
                  70 teams. One championship.
                  <br />
                  Follow every bucket, upset, and big moment.
                </p>
                <button
                  className="hero-button"
                  onClick={() =>
                    document
                      .getElementById("tournament")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" })
                  }
                >
                  <Network size={17} /> Explore the tournament
                </button>
              </div>
              <span className="hero-caption">ILLUSTRATIVE ARTWORK</span>
              <div className="hero-mark">
                3<span>×</span>3
              </div>
            </section>
            <section className="stats-strip" aria-label="Tournament summary">
              <div>
                <Users />
                <strong>70</strong>
                <span>Teams in the mix</span>
              </div>
              <div>
                <Activity />
                <strong>280</strong>
                <span>Young ballers</span>
              </div>
              <div>
                <Check />
                <strong>{finalCount}</strong>
                <span>Games in the books</span>
              </div>
              <div>
                <Trophy />
                <strong>1</strong>
                <span>Championship dream</span>
              </div>
            </section>
          </>
        ) : (
          <div className="page-title">
            <span className="eyebrow">THREE ON THREE</span>
            <h1>
              {page === "games"
                ? "Every game. Every bucket."
                : "Find your team."}
            </h1>
            <p>
              {page === "games"
                ? "Scores, matchups, and the moments that move the bracket."
                : "Meet the players bringing their game to the court."}
            </p>
          </div>
        )}
        <div className="content-layout" id="tournament">
          <section className="primary-content">
            <div className="section-heading">
              <div>
                <span className="eyebrow orange">
                  {page === "teams" ? "THE LINEUP" : "THE ROAD TO THE TITLE"}
                </span>
                <h2>
                  {page === "teams"
                    ? "Our teams"
                    : page === "games"
                      ? "Games & scores"
                      : "The tournament"}
                </h2>
              </div>
              <span className="demo-pill">
                <span /> Sample tournament
              </span>
            </div>
            <div className="tools">
              <label className="search-box">
                <Search size={18} />
                <input
                  aria-label={
                    page === "teams" ? "Search teams" : "Find a team in games"
                  }
                  placeholder="Find your team…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    aria-label="Clear search"
                    onClick={() => setSearch("")}
                  >
                    <X size={16} />
                  </button>
                )}
              </label>
              {page !== "teams" && (
                <div className="view-switch" aria-label="Tournament view">
                  {(
                    [
                      { id: "rounds", icon: LayoutList, label: "Rounds" },
                      { id: "list", icon: LayoutList, label: "List" },
                      { id: "grid", icon: Grid2X2, label: "Grid" },
                      ...(page === "tournament"
                        ? [{ id: "bracket", icon: Network, label: "Bracket" }]
                        : []),
                    ] as const
                  )
                    .filter((v) => page !== "games" || v.id !== "rounds")
                    .map((v) => (
                      <button
                        key={v.id}
                        aria-label={`${v.label} view`}
                        aria-pressed={
                          (page === "games" && view === "rounds"
                            ? "list"
                            : view) === v.id
                        }
                        onClick={() => setView(v.id as typeof view)}
                      >
                        <v.icon size={16} />
                        <span>{v.label}</span>
                      </button>
                    ))}
                </div>
              )}
            </div>
            {page === "tournament" && (
              <div
                className="round-tabs"
                role="tablist"
                aria-label="Tournament round"
              >
                {rounds.map((r, i) => (
                  <button
                    key={r}
                    role="tab"
                    aria-selected={round === i}
                    onClick={() => setRound(i)}
                  >
                    <span>
                      {i === 0
                        ? "Play-in"
                        : i === 6
                          ? "The final"
                          : `Round of ${r}`}
                    </span>
                    <small>
                      {games.filter((g) => g.round === i && g.scores).length}/
                      {games.filter((g) => g.round === i).length} final
                    </small>
                  </button>
                ))}
              </div>
            )}
            <div className="filter-line">
              <span>
                {page === "teams"
                  ? `${visibleTeams.length} teams`
                  : view === "bracket" && page === "tournament"
                    ? "Connected matchups"
                    : `${currentGames.length} games`}
              </span>
              <div>
                <button
                  className={`favorite-filter ${favoriteOnly ? "selected" : ""}`}
                  aria-pressed={favoriteOnly}
                  onClick={() => setFavoriteOnly(!favoriteOnly)}
                >
                  <Heart
                    size={14}
                    fill={favoriteOnly ? "currentColor" : "none"}
                  />{" "}
                  My teams
                </button>
                {page !== "teams" && view !== "bracket" && (
                  <label className="status-filter">
                    <SlidersHorizontal size={14} />
                    <select
                      aria-label="Filter game status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                    >
                      <option value="all">All games</option>
                      <option value="final">Final</option>
                      <option value="upcoming">Upcoming</option>
                    </select>
                  </label>
                )}
              </div>
            </div>
            {page === "teams" ? (
              <div className="teams-grid">
                {visibleTeams.slice(0, limit).map((t) => (
                  <div className="team-tile" key={t.id}>
                    <button
                      className="team-tile-main"
                      onClick={() => openTeam(t.id)}
                    >
                      <Badge team={t} />
                      <span>
                        <small>
                          SEED {t.seed} · {t.league} NAME
                        </small>
                        <strong>{t.name}</strong>
                        <span>
                          {t.players.length} players <ChevronRight size={13} />
                        </span>
                      </span>
                    </button>
                    <button
                      className={`heart-button ${favorites.includes(t.id) ? "saved" : ""}`}
                      aria-label={`${favorites.includes(t.id) ? "Unfollow" : "Follow"} ${t.name}`}
                      aria-pressed={favorites.includes(t.id)}
                      onClick={() => toggleFavorite(t.id)}
                    >
                      <Heart
                        size={18}
                        fill={
                          favorites.includes(t.id) ? "currentColor" : "none"
                        }
                      />
                    </button>
                  </div>
                ))}
              </div>
            ) : view === "bracket" && page === "tournament" ? (
              <>
                <div className="bracket-controls">
                  <label>
                    Region{" "}
                    <select
                      aria-label="Bracket region"
                      value={region}
                      onChange={(e) => setRegion(Number(e.target.value))}
                    >
                      {["North", "South", "East", "West"].map((n, i) => (
                        <option key={n} value={i}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <Expand size={15} />
                    <input
                      type="range"
                      aria-label="Bracket zoom"
                      min="0.7"
                      max="1.2"
                      step="0.1"
                      value={zoom}
                      onChange={(e) => setZoom(Number(e.target.value))}
                    />
                    <span>{Math.round(zoom * 100)}%</span>
                  </label>
                </div>
                <p className="bracket-hint">
                  Swipe sideways to follow the path. Search and My teams
                  highlight matching games.
                </p>
                <div className="bracket-scroll">
                  <div className="bracket" style={{ zoom }}>
                    <BracketWires round={round} region={region} zoom={zoom} />
                    {Array.from({ length: 7 - round }, (_, i) => i + round).map(
                      (r) => {
                        const regionFor = (g: Game) => {
                          if (r === 0) {
                            const next = games.find(
                              (n) => n.round === 1 && n.sources.includes(g.id),
                            );
                            return next ? Math.floor(next.index / 8) : 0;
                          }
                          return r < 5
                            ? Math.floor(g.index / (8 / 2 ** (r - 1)))
                            : region;
                        };
                        const group = games.filter(
                          (g) => g.round === r && regionFor(g) === region,
                        );
                        return (
                          <section className="bracket-column" key={r}>
                            <h3>{roundName(r)}</h3>
                            <div className="bracket-matches">
                              {group.map((g) => (
                                <div
                                  className={`bracket-node ${matches(g) ? "" : "dimmed"}`}
                                  data-game-id={g.id}
                                  key={g.id}
                                >
                                  <GameCard game={g} compact />
                                </div>
                              ))}
                              {!group.length && (
                                <p className="bracket-empty">
                                  No play-ins in this region.
                                  <br />
                                  Teams receive byes.
                                </p>
                              )}
                            </div>
                          </section>
                        );
                      },
                    )}
                    <div className="champion-column">
                      <Trophy size={32} />
                      <strong>One champion.</strong>
                      <span>Who will take it home?</span>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div
                className={`games-layout ${view === "grid" ? "grid-view" : view === "list" || page === "games" ? "list-view" : "round-view"}`}
              >
                {currentGames.slice(0, limit).map((g) => (
                  <GameCard key={g.id} game={g} />
                ))}
              </div>
            )}
            {!(view === "bracket" && page === "tournament") &&
              (page === "teams" ? visibleTeams.length : currentGames.length) ===
                0 && (
                <div className="empty">
                  <Search size={28} />
                  <h3>No matches here yet</h3>
                  <p>
                    {favoriteOnly
                      ? "Follow a team using the heart on its team page."
                      : "Try another team name or game filter."}
                  </p>
                  <button
                    onClick={() => {
                      setSearch("");
                      setStatus("all");
                      setFavoriteOnly(false);
                    }}
                  >
                    Clear filters
                  </button>
                </div>
              )}
            {!(view === "bracket" && page === "tournament") &&
              (page === "teams" ? visibleTeams.length : currentGames.length) >
                limit && (
                <button
                  className="load-more"
                  onClick={() => setLimit((n) => n + 16)}
                >
                  Show more {page === "teams" ? "teams" : "games"}{" "}
                  <ChevronRight size={16} />
                </button>
              )}
            {page === "tournament" && (
              <div className="round-navigation">
                <button
                  disabled={round === 0}
                  onClick={() => setRound((r) => r - 1)}
                >
                  <ChevronLeft size={16} /> Previous round
                </button>
                <span>{roundName(round)}</span>
                <button
                  disabled={round === 6}
                  onClick={() => setRound((r) => r + 1)}
                >
                  Next round <ChevronRight size={16} />
                </button>
              </div>
            )}
          </section>
          <aside className="sidebar">
            <section className="courtside">
              <span className="eyebrow orange">COURTSIDE</span>
              <h3>The next chapter.</h3>
              <p>
                The field is getting smaller.
                <br />
                The dreams are getting bigger.
              </p>
              <div className="feature-round">
                <Trophy size={28} />
                <span>
                  <strong>Round of 32</strong>
                  <small>8 of 16 games complete</small>
                </span>
              </div>
              <div className="progress-track">
                <span />
              </div>
              <button
                onClick={() => {
                  navigate("tournament");
                  setRound(2);
                  setView("rounds");
                }}
              >
                Follow the round <ChevronRight size={16} />
              </button>
            </section>
            <section className="how-it-works">
              <span className="eyebrow">THE TOURNAMENT PATH</span>
              <h3>70 teams to one.</h3>
              <p>
                Six play-in games. A field of 64. Win and keep the dream alive.
              </p>
              <div className="path-chips">
                {["Play-in", "64", "32", "16", "8", "4", "2"].map((r, i) => (
                  <React.Fragment key={r}>
                    <button
                      aria-label={`View ${i === 0 ? "play-in" : `round of ${r}`}`}
                      className={round === i ? "current" : ""}
                      onClick={() => {
                        navigate("tournament");
                        setRound(i);
                      }}
                    >
                      {r}
                    </button>
                    {i < 6 && <ChevronRight size={10} />}
                  </React.Fragment>
                ))}
              </div>
              <p className="bye-note">
                <Info size={16} /> 58 teams receive a bye into the round of 64.
              </p>
            </section>
            <section className="community-note">
              <Heart size={21} />
              <div>
                <strong>More than a scoreboard.</strong>
                <p>Teamwork, new friends, and a whole lot of basketball.</p>
              </div>
            </section>
          </aside>
        </div>
        <footer>
          <span className="footer-brand">THREE ON THREE</span>
          <p>Small teams. Big moments.</p>
          <span>
            Prototype · Fictional players & results · Team names used for
            demonstration
          </span>
        </footer>
      </main>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {(
          [
            { id: "tournament", icon: Network, label: "Tournament" },
            { id: "games", icon: Activity, label: "Games" },
            { id: "teams", icon: Users, label: "Teams" },
          ] as const
        ).map((p) => (
          <button
            key={p.id}
            className={page === p.id ? "active" : ""}
            onClick={() => navigate(p.id)}
          >
            <p.icon size={21} />
            <span>{p.label}</span>
          </button>
        ))}
      </nav>
      <dialog
        ref={dialog}
        className="detail-dialog"
        onClose={() => {
          setSelected(null);
          setPriorGame(null);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            const b = e.currentTarget.getBoundingClientRect();
            if (
              e.clientX < b.left ||
              e.clientX > b.right ||
              e.clientY < b.top ||
              e.clientY > b.bottom
            )
              setSelected(null);
          }
        }}
        aria-label={
          selectedGame
            ? "Game details"
            : selectedTeam
              ? "Team details"
              : "Staff access information"
        }
      >
        <div className="dialog-toolbar">
          {selectedTeam && priorGame ? (
            <button
              onClick={() => {
                setSelected({ type: "game", id: priorGame });
                setPriorGame(null);
              }}
            >
              <ArrowLeft size={17} /> Back to game
            </button>
          ) : (
            <span>
              {selectedGame
                ? "GAME CENTER"
                : selectedTeam
                  ? "TEAM PROFILE"
                  : "STAFF ACCESS"}
            </span>
          )}
          <button
            autoFocus
            className="close-button"
            aria-label="Close details"
            onClick={() => setSelected(null)}
          >
            <X size={21} />
          </button>
        </div>
        {selectedGame && (
          <div className="dialog-body">
            <div className="game-detail-top">
              <span className="eyebrow orange">
                {roundName(selectedGame.round)} · GAME {selectedGame.index + 1}
              </span>
              <span className="demo-pill">Sample result</span>
            </div>
            <div className="scoreboard">
              {selectedGame.teams.map((id, i) => (
                <React.Fragment key={i}>
                  {i === 1 && (
                    <div className="versus">
                      {selectedGame.scores ? "FINAL" : "VS"}
                    </div>
                  )}
                  <div className="scoreboard-team">
                    {id ? (
                      <button onClick={() => openTeam(id, selectedGame.id)}>
                        <Badge team={teamMap[id]} />
                        <strong>{teamMap[id].name}</strong>
                        <small>Seed {teamMap[id].seed}</small>
                      </button>
                    ) : (
                      <div className="tbd-team">
                        <span>?</span>
                        <strong>To be decided</strong>
                        <small>Awaiting previous game</small>
                      </div>
                    )}
                    <b>{selectedGame.scores?.[i] ?? "–"}</b>
                  </div>
                </React.Fragment>
              ))}
            </div>
            <div className="game-info">
              <span>
                <MapPin size={15} /> Court {selectedGame.court}
              </span>
              <span>
                <Clock3 size={15} />
                {selectedGame.scores ? "Game complete" : "Time to be scheduled"}
              </span>
            </div>
            {selectedGame.winner && (
              <div className="advance-banner">
                <Trophy size={18} />
                <span>
                  <strong>{teamMap[selectedGame.winner].name}</strong>{" "}
                  {selectedGame.round === 6
                    ? "are the champions!"
                    : `advance to ${roundName(selectedGame.round + 1).toLowerCase()}.`}
                </span>
              </div>
            )}
            <h3 className="detail-section-title">The box score</h3>
            {selectedGame.scores ? (
              selectedGame.teams.map((id, s) => (
                <section className="box-score" key={id}>
                  <button
                    className="box-team"
                    onClick={() => openTeam(id!, selectedGame.id)}
                  >
                    <Badge team={teamMap[id!]} small />
                    {teamMap[id!].name}
                    <ChevronRight size={16} />
                  </button>
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Player</th>
                          {["PTS", "REB", "AST", "STL", "BLK"].map((n) => (
                            <th key={n}>
                              <abbr
                                title={
                                  {
                                    PTS: "Points",
                                    REB: "Rebounds",
                                    AST: "Assists",
                                    STL: "Steals",
                                    BLK: "Blocks",
                                  }[n]
                                }
                              >
                                {n}
                              </abbr>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {selectedGame.stats
                          .filter((stat) => stat.teamId === id)
                          .map((stat) => {
                            const player = teamMap[id!].players.find(
                              (p) => p.id === stat.playerId,
                            )!;
                            return (
                              <tr key={player.id}>
                                <td>
                                  <span className="jersey">
                                    {player.number}
                                  </span>
                                  {player.name}
                                </td>
                                {[
                                  stat.points,
                                  stat.rebounds,
                                  stat.assists,
                                  stat.steals,
                                  stat.blocks,
                                ].map((v, i) => (
                                  <td key={i}>{v}</td>
                                ))}
                              </tr>
                            );
                          })}
                      </tbody>
                      <tfoot>
                        <tr>
                          <th>Total</th>
                          {(
                            [
                              "points",
                              "rebounds",
                              "assists",
                              "steals",
                              "blocks",
                            ] as const
                          ).map((k) => (
                            <th key={k}>
                              {selectedGame.stats
                                .filter((stat) => stat.teamId === id)
                                .reduce((sum, stat) => sum + stat[k], 0)}
                            </th>
                          ))}
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  <p className="foul-note">
                    Team fouls: {selectedGame.fouls?.[s]}
                  </p>
                </section>
              ))
            ) : (
              <div className="detail-empty">
                <Clock3 size={23} />
                <p>Statistics will appear after this game is played.</p>
              </div>
            )}
            <h3 className="detail-section-title">
              From the court <Camera size={18} />
            </h3>
            <figure className="game-photo">
              <img
                src={`${import.meta.env.BASE_URL}images/courtside.webp`}
                alt="Illustrative artwork of children playing basketball on an outdoor court"
              />
              <figcaption>
                Sample basketball artwork · Illustrative, not a photo from this
                game
              </figcaption>
            </figure>
          </div>
        )}
        {selectedTeam && (
          <div className="dialog-body">
            <div className="team-profile">
              <Badge team={selectedTeam} />
              <span>
                <span className="eyebrow orange">
                  SEED {selectedTeam.seed} · {selectedTeam.league} NAME
                </span>
                <h2>{selectedTeam.name}</h2>
                <p>Four players. One team.</p>
              </span>
              <button
                className={`heart-button ${favorites.includes(selectedTeam.id) ? "saved" : ""}`}
                aria-label={`${favorites.includes(selectedTeam.id) ? "Unfollow" : "Follow"} ${selectedTeam.name}`}
                aria-pressed={favorites.includes(selectedTeam.id)}
                onClick={() => toggleFavorite(selectedTeam.id)}
              >
                <Heart
                  fill={
                    favorites.includes(selectedTeam.id)
                      ? "currentColor"
                      : "none"
                  }
                  size={23}
                />
              </button>
            </div>
            <div className="team-summary">
              {[
                [
                  "Wins",
                  games.filter((g) => g.winner === selectedTeam.id).length,
                ],
                [
                  "Games played",
                  games.filter(
                    (g) => g.scores && g.teams.includes(selectedTeam.id),
                  ).length,
                ],
                [
                  "Points scored",
                  games
                    .flatMap((g) => g.stats)
                    .filter((s) => s.teamId === selectedTeam.id)
                    .reduce((n, s) => n + s.points, 0),
                ],
              ].map(([label, value]) => (
                <div key={label}>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            <h3 className="detail-section-title">Meet the roster</h3>
            <p className="muted">Tap a player for their tournament totals.</p>
            <div className="roster">
              {selectedTeam.players.map((p) => {
                const s = playerTotals(p.id);
                return (
                  <details key={p.id}>
                    <summary>
                      <span className="player-avatar">
                        <span
                          className="player-picture"
                          role="img"
                          aria-label={`Illustrative portrait of ${p.name}`}
                          style={{
                            backgroundImage: `url(${import.meta.env.BASE_URL}images/player-portraits.webp)`,
                            backgroundPosition: `${((p.portraitIndex % 4) * 100) / 3}% ${p.portraitIndex < 4 ? 10 : 90}%`,
                          }}
                        />
                        <span
                          className="player-number"
                          aria-label={`Jersey ${p.number}`}
                          style={{
                            background: selectedTeam.colors[0],
                            color: selectedTeam.colors[1],
                          }}
                        >
                          {p.number}
                        </span>
                      </span>
                      <span>
                        <strong>{p.name}</strong>
                        <small>
                          {s.games} {s.games === 1 ? "game" : "games"} ·{" "}
                          {s.games ? (s.points / s.games).toFixed(1) : "0.0"}{" "}
                          points per game
                        </small>
                      </span>
                      <ChevronRight size={18} />
                    </summary>
                    <div className="player-stats">
                      {[
                        ["Points", s.points],
                        ["Rebounds", s.rebounds],
                        ["Assists", s.assists],
                        ["Steals", s.steals],
                        ["Blocks", s.blocks],
                      ].map(([label, v]) => (
                        <div key={label}>
                          <strong>{v}</strong>
                          <small>{label}</small>
                        </div>
                      ))}
                    </div>
                  </details>
                );
              })}
            </div>
            <h3 className="detail-section-title">Tournament games</h3>
            <div className="team-games">
              {games
                .filter((g) => g.teams.includes(selectedTeam.id))
                .map((g) => (
                  <GameCard key={g.id} game={g} />
                ))}
            </div>
            <p className="muted sample-note">
              Fictional players and statistics. AI-generated sample portraits
              are reused across teams.
            </p>
          </div>
        )}
        {selected?.type === "info" && (
          <div className="dialog-body staff-info">
            <ShieldCheck size={40} />
            <h2>For the people behind the game.</h2>
            <p>
              This first prototype is ready for public-view review. Staff
              sign-in, team management, score entry, and photographer controls
              are planned for the next stages.
            </p>
            <div>
              <Check size={18} />
              <span>Supabase connection configured</span>
            </div>
            <div>
              <Users size={18} />
              <span>
                Administrator, statistician, and photographer roles planned
              </span>
            </div>
            <p className="muted">
              The current tournament uses local sample data. No records have
              been written to Supabase.
            </p>
            <button className="hero-button" onClick={() => setSelected(null)}>
              Back to the tournament
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
