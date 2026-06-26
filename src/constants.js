export const NATURES = [
  'Hardy (neutral)',      'Lonely (+Atk/−Def)',  'Brave (+Atk/−Spe)',   'Adamant (+Atk/−SpA)', 'Naughty (+Atk/−SpD)',
  'Bold (+Def/−Atk)',    'Docile (neutral)',     'Relaxed (+Def/−Spe)', 'Impish (+Def/−SpA)',  'Lax (+Def/−SpD)',
  'Timid (+Spe/−Atk)',   'Hasty (+Spe/−Def)',   'Serious (neutral)',   'Jolly (+Spe/−SpA)',   'Naive (+Spe/−SpD)',
  'Modest (+SpA/−Atk)',  'Mild (+SpA/−Def)',    'Quiet (+SpA/−Spe)',   'Bashful (neutral)',   'Rash (+SpA/−SpD)',
  'Calm (+SpD/−Atk)',    'Gentle (+SpD/−Def)',  'Sassy (+SpD/−Spe)',   'Careful (+SpD/−SpA)', 'Quirky (neutral)',
]

export const STATS = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe']

export const STAT_COLORS = ['#1D9E75', '#D85A30', '#BA7517', '#534AB7', '#185FA5', '#639922']

export const EV_SPREADS = {
  'Physical sweeper': [4, 252, 0, 0, 0, 252],
  'Special sweeper':  [4, 0, 0, 252, 0, 252],
  'Physical wall':    [252, 0, 252, 0, 4, 0],
  'Special wall':     [252, 0, 0, 0, 252, 4],
  'Bulky attacker':   [128, 252, 128, 0, 0, 0],
  'Mixed attacker':   [128, 252, 0, 128, 0, 0],
}

export const HG_EV_SPOTS = [
  { stat: 'HP',  badge: 'badge-green',  mon: 'Wooper / Quagsire',      loc: 'Ruins of Alph area, Union Cave B1F (surf). 1–2 HP EVs each.' },
  { stat: 'Atk', badge: 'badge-red',    mon: 'Geodude / Graveler',      loc: 'Rock Tunnel, Mt. Mortar. 1–2 Atk EVs. Machop also gives 1.' },
  { stat: 'Def', badge: 'badge-amber',  mon: 'Geodude / Onix',          loc: 'Rock Tunnel, Violet City Gym. Onix gives 1 Def EV.' },
  { stat: 'SpA', badge: 'badge-purple', mon: 'Gastly / Haunter',        loc: 'Sprout Tower, Burned Tower, Bell Tower. 1–2 SpA EVs each.' },
  { stat: 'SpD', badge: 'badge-blue',   mon: 'Tentacool / Tentacruel',  loc: 'Surfing routes 40/41, south of Olivine. 1–2 SpD EVs each.' },
  { stat: 'Spe', badge: 'badge-amber',  mon: 'Rattata / Poliwag',       loc: 'Routes 29–31. Rattata gives 1 Spe. Poliwag (surf) also 1.' },
]

export const SPEED_ITEMS = [
  { icon: '🦠', title: 'Pokérus', desc: 'Doubles ALL EVs earned in battle. Spreads to party members. Box an infected Pokémon to preserve it permanently — it fades after a few days in your party.' },
  { icon: '💪', title: 'Macho Brace', desc: 'Doubles EVs gained per battle. Halves Speed in battle. Get it from a hiker in Pewter City (Kanto). Stacks with Pokérus for ×4 total.' },
  { icon: '⚡', title: 'Power items', desc: '+4 EVs to a specific stat per battle, on top of normal EVs. Buyable with Battle Points at the Battle Frontier. Stacks with Pokérus for +8 per battle.' },
  { icon: '💊', title: 'Vitamins', desc: 'HP Up, Protein, Iron, Calcium, Zinc, Carbos — each gives +10 EVs instantly, up to 100 per stat. Use them first to skip early grinding.' },
  { icon: '🍓', title: 'EV-reducing berries', desc: 'Pomeg (HP), Kelpsy (Atk), Qualot (Def), Hondew (SpA), Grepa (SpD), Tamato (Spe) — each reduces that stat\'s EVs by 10. Your undo button. Routes 31/42.' },
]

export const RECOMMENDED_SPREADS = [
  { name: 'Physical sweeper', who: 'Typhlosion, Feraligatr, Heracross', vals: '252 Atk / 252 Spe / 4 HP' },
  { name: 'Special sweeper',  who: 'Gengar, Starmie, Alakazam, Espeon', vals: '252 SpA / 252 Spe / 4 HP' },
  { name: 'Physical wall',    who: 'Steelix, Skarmory, Donphan',        vals: '252 HP / 252 Def / 4 SpD' },
  { name: 'Special wall',     who: 'Blissey, Umbreon, Lanturn',         vals: '252 HP / 252 SpD / 4 Def' },
  { name: 'Bulky attacker',   who: 'Tyranitar, Ampharos, Dragonite',    vals: '128 HP / 252 Atk / 128 Spe' },
  { name: 'Mixed attacker',   who: 'Kingdra, Meganium support',         vals: '4 HP / 252 Atk / 252 SpA' },
]

export const TIPS = [
  'Train EVs <b>before</b> hitting Lv.100 — stat increases from EVs only show at level-up.',
  'Use vitamins first (up to 100 EVs per stat) then battle for the remaining 152 to avoid grinding.',
  'Pokérus + Power item = 10 EVs per battle. Only 26 battles to fully max one stat!',
  'The blue bar in the Summary → stat screen fills as you earn EVs. Full bar = 252 in that stat.',
  'After 510 total EVs your Pokémon stops gaining more — plan your spread before you start.',
  'Natures multiply a stat by ×1.1 — pair Adamant (+Atk) with an Atk EV spread for max damage.',
  'IVs can be checked post-game via the judge NPC at the Battle Frontier after getting the National Pokédex.',
]
