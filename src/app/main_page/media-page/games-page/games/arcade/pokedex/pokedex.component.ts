import { Component, OnDestroy, OnInit } from '@angular/core';

export interface PokedexRegion {
  id: string;
  name: string;
  startId: number;
  endId: number;
}

export interface PokemonSummary {
  id: number;
  name: string;
  spriteUrl: string;
}

export interface PokemonDetail {
  id: number;
  name: string;
  types: string[];
  heightMeters: string;
  weightKg: string;
  abilities: string[];
  stats: Array<{ name: string; value: number }>;
  frontSprite: string;
  shinySprite: string;
  cryUrl: string | null;
  genus: string;
  flavorText: string;
}

export const POKEDEX_REGIONS: PokedexRegion[] = [
  { id: 'kanto', name: 'Kanto', startId: 1, endId: 151 },
  { id: 'johto', name: 'Johto', startId: 152, endId: 251 },
  { id: 'hoenn', name: 'Hoenn', startId: 252, endId: 386 },
  { id: 'sinnoh', name: 'Sinnoh', startId: 387, endId: 493 },
  { id: 'unova', name: 'Unova', startId: 494, endId: 649 },
  { id: 'kalos', name: 'Kalos', startId: 650, endId: 721 },
  { id: 'alola', name: 'Alola', startId: 722, endId: 809 },
  { id: 'galar', name: 'Galar', startId: 810, endId: 905 },
  { id: 'paldea', name: 'Paldea', startId: 906, endId: 1025 }
];

const TYPE_COLORS: Record<string, string> = {
  normal: '#a8a77a',
  fire: '#ee8130',
  water: '#6390f0',
  electric: '#f7d02c',
  grass: '#7ac74c',
  ice: '#96d9d6',
  fighting: '#c22e28',
  poison: '#a33ea1',
  ground: '#e2bf65',
  flying: '#a98ff3',
  psychic: '#f95587',
  bug: '#a6b91a',
  rock: '#b6a136',
  ghost: '#735797',
  dragon: '#6f35fc',
  dark: '#705746',
  steel: '#b7b7ce',
  fairy: '#d685ad'
};

@Component({
  selector: 'app-pokedex',
  standalone: true,
  imports: [],
  templateUrl: './pokedex.component.html',
  styleUrl: './pokedex.component.scss'
})
export class PokedexComponent implements OnInit, OnDestroy {
  readonly regions = POKEDEX_REGIONS;

  selectedRegion: PokedexRegion = POKEDEX_REGIONS[0];
  regionPokemon: PokemonSummary[] = [];
  searchQuery = '';

  selectedPokemon: PokemonDetail | null = null;
  selectedId = 1;
  showShiny = false;

  listLoading = false;
  detailLoading = false;
  errorMessage = '';

  musicPlaying = false;

  private regionCache = new Map<string, PokemonSummary[]>();
  private detailCache = new Map<number, PokemonDetail>();
  private detailVersion = 0;

  private audioCtx: AudioContext | null = null;
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private musicStep = 0;
  private cryAudio: HTMLAudioElement | null = null;

  ngOnInit(): void {
    void this.selectRegion(this.selectedRegion);
  }

  ngOnDestroy(): void {
    this.stopMusic();
    if (this.cryAudio) {
      this.cryAudio.pause();
      this.cryAudio = null;
    }
    if (this.audioCtx) {
      void this.audioCtx.close();
      this.audioCtx = null;
    }
  }

  get filteredPokemon(): PokemonSummary[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) return this.regionPokemon;
    return this.regionPokemon.filter(
      (p) => p.name.toLowerCase().includes(q) || String(p.id).includes(q)
    );
  }

  onSearchInput(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
  }

  getTypeColor(type: string): string {
    return TYPE_COLORS[type] ?? '#64748b';
  }

  formatDexNumber(id: number): string {
    return `#${String(id).padStart(4, '0')}`;
  }

  formatName(raw: string): string {
    return raw
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

  async selectRegion(region: PokedexRegion): Promise<void> {
    this.selectedRegion = region;
    this.searchQuery = '';
    this.errorMessage = '';

    const cached = this.regionCache.get(region.id);
    if (cached) {
      this.regionPokemon = cached;
      if (cached.length > 0) {
        void this.selectPokemon(cached[0].id);
      }
      return;
    }

    this.listLoading = true;
    try {
      const offset = region.startId - 1;
      const limit = region.endId - region.startId + 1;
      const res = await fetch(
        `https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${limit}`
      );
      if (!res.ok) throw new Error(`PokéAPI error (${res.status}).`);
      const data = (await res.json()) as {
        results?: Array<{ name: string; url: string }>;
      };

      const list: PokemonSummary[] = (data.results ?? []).map((item, idx) => {
        const match = item.url.match(/\/pokemon\/(\d+)\//);
        const id = match ? Number(match[1]) : region.startId + idx;
        return {
          id,
          name: this.formatName(item.name),
          spriteUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`
        };
      });

      this.regionCache.set(region.id, list);
      this.regionPokemon = list;
      if (list.length > 0) {
        void this.selectPokemon(list[0].id);
      }
    } catch (err) {
      this.errorMessage =
        err instanceof Error ? err.message : 'Unable to load region Pokédex.';
    } finally {
      this.listLoading = false;
    }
  }

  async selectPokemon(id: number): Promise<void> {
    const version = ++this.detailVersion;
    this.selectedId = id;
    this.showShiny = false;

    const cached = this.detailCache.get(id);
    if (cached) {
      this.selectedPokemon = cached;
      return;
    }

    this.detailLoading = true;
    try {
      const [pokeRes, speciesRes] = await Promise.all([
        fetch(`https://pokeapi.co/api/v2/pokemon/${id}`),
        fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`)
      ]);
      if (version !== this.detailVersion) return;
      if (!pokeRes.ok) throw new Error(`PokéAPI error (${pokeRes.status}).`);

      const poke = (await pokeRes.json()) as {
        id: number;
        name: string;
        height: number;
        weight: number;
        types: Array<{ type: { name: string } }>;
        abilities: Array<{ ability: { name: string } }>;
        stats: Array<{ base_stat: number; stat: { name: string } }>;
        sprites: { front_default?: string | null; front_shiny?: string | null };
        cries?: { latest?: string | null; legacy?: string | null };
      };

      let genus = '';
      let flavorText = 'No Pokédex entry available.';
      if (speciesRes.ok) {
        const species = (await speciesRes.json()) as {
          genera?: Array<{ genus: string; language: { name: string } }>;
          flavor_text_entries?: Array<{ flavor_text: string; language: { name: string } }>;
        };
        genus = species.genera?.find((g) => g.language.name === 'en')?.genus ?? '';
        const rawFlavor =
          species.flavor_text_entries?.find((f) => f.language.name === 'en')?.flavor_text ?? '';
        if (rawFlavor) {
          flavorText = rawFlavor.replace(/[\n\f\r]+/g, ' ');
        }
      }
      if (version !== this.detailVersion) return;

      const statLabels: Record<string, string> = {
        hp: 'HP',
        attack: 'ATK',
        defense: 'DEF',
        'special-attack': 'SPA',
        'special-defense': 'SPD',
        speed: 'SPE'
      };

      const detail: PokemonDetail = {
        id: poke.id,
        name: this.formatName(poke.name),
        types: poke.types.map((t) => t.type.name),
        heightMeters: (poke.height / 10).toFixed(1),
        weightKg: (poke.weight / 10).toFixed(1),
        abilities: poke.abilities.map((a) => this.formatName(a.ability.name)),
        stats: poke.stats.map((s) => ({
          name: statLabels[s.stat.name] ?? s.stat.name.toUpperCase(),
          value: s.base_stat
        })),
        frontSprite:
          poke.sprites.front_default ||
          `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${poke.id}.png`,
        shinySprite:
          poke.sprites.front_shiny ||
          `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${poke.id}.png`,
        cryUrl: poke.cries?.latest || poke.cries?.legacy || null,
        genus,
        flavorText
      };

      this.detailCache.set(id, detail);
      this.selectedPokemon = detail;
    } catch {
      // Keep current state if transient error
    } finally {
      if (version === this.detailVersion) {
        this.detailLoading = false;
      }
    }
  }

  stepPokemon(delta: 1 | -1): void {
    const list = this.filteredPokemon;
    if (list.length === 0) return;
    const idx = list.findIndex((p) => p.id === this.selectedId);
    const nextIdx =
      idx === -1 ? 0 : (idx + delta + list.length) % list.length;
    void this.selectPokemon(list[nextIdx].id);
  }

  playCry(): void {
    const url = this.selectedPokemon?.cryUrl;
    if (!url) return;
    if (this.cryAudio) {
      this.cryAudio.pause();
    }
    this.cryAudio = new Audio(url);
    this.cryAudio.volume = 0.45;
    void this.cryAudio.play().catch(() => undefined);
  }

  toggleMusic(): void {
    if (this.musicPlaying) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
  }

  private startMusic(): void {
    if (this.musicPlaying) return;
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new Ctx();
    }
    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume();
    }

    this.musicPlaying = true;
    this.musicStep = 0;

    // Classic 8-bit Game Boy style upbeat route chiptune loop (square lead + triangle bass)
    const leadNotes = [
      523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
      698.46, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 659.25,
      783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 523.25, 0
    ];
    const bassNotes = [
      130.81, 196.0, 130.81, 196.0, 146.83, 220.0, 146.83, 196.0,
      130.81, 196.0, 164.81, 196.0, 146.83, 196.0, 130.81, 196.0,
      174.61, 220.0, 174.61, 220.0, 130.81, 196.0, 146.83, 196.0,
      196.0, 246.94, 146.83, 196.0, 130.81, 196.0, 130.81, 0
    ];

    const playTick = () => {
      if (!this.audioCtx || !this.musicPlaying) return;
      const now = this.audioCtx.currentTime;
      const idx = this.musicStep % leadNotes.length;
      const lead = leadNotes[idx];
      const bass = bassNotes[idx];

      if (lead > 0) {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(lead, now);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.17);
      }

      if (bass > 0) {
        const bOsc = this.audioCtx.createOscillator();
        const bGain = this.audioCtx.createGain();
        bOsc.type = 'triangle';
        bOsc.frequency.setValueAtTime(bass, now);
        bGain.gain.setValueAtTime(0.07, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        bOsc.connect(bGain);
        bGain.connect(this.audioCtx.destination);
        bOsc.start(now);
        bOsc.stop(now + 0.19);
      }

      this.musicStep++;
    };

    playTick();
    this.musicTimer = setInterval(playTick, 190);
  }

  private stopMusic(): void {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
