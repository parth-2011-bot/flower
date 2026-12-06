// Botanical Color Math, 12 Species Catalog & Cultivar Palettes

import { clamp, mix3 } from './math.js';

export function hexToRgb01(hex) {
  const clean = (hex || '#d92458').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [0.85, 0.14, 0.34];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function rgb01ToHex(rgb) {
  const c = (x) =>
    Math.round(clamp(x, 0, 1) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${c(rgb[0])}${c(rgb[1])}${c(rgb[2])}`.toUpperCase();
}

export function scaleRgb(rgb, factor) {
  return [clamp(rgb[0] * factor), clamp(rgb[1] * factor), clamp(rgb[2] * factor)];
}

export function deriveFloralPalette(primaryHex, accentHex) {
  const main = hexToRgb01(primaryHex);
  const rim = hexToRgb01(accentHex);
  const heart = mix3(main, [0.06, 0.01, 0.03], 0.48);
  const mid = mix3(main, rim, 0.22);
  const deep = mix3(main, [0.02, 0.005, 0.015], 0.68);
  const back = mix3(main, [0.82, 0.85, 0.72], 0.36);
  const throat = mix3(main, [0.88, 0.84, 0.24], 0.55);
  return { main, rim, heart, mid, deep, back, throat };
}

export const SPECIES_CATALOG = [
  {
    id: 'lily',
    name: 'Stargazer Lily',
    latin: 'Lilium orientalis',
    subtitle: 'Oriental Trumpet · 6 Tepals & Anthers',
    role: 'focal',
    defaultPrimary: '#d92458',
    defaultAccent: '#ffe3ec',
    cultivars: [
      { name: 'Pink & White', primary: '#d92458', accent: '#ffe3ec' },
      { name: 'Warm White', primary: '#ebe7dc', accent: '#ffffff' },
      { name: 'Apricot Orange', primary: '#e85d26', accent: '#ffd89e' },
      { name: 'Deep Plum', primary: '#7a194d', accent: '#f2bed6' }
    ]
  },
  {
    id: 'rose',
    name: 'Garden Rose',
    latin: 'Rosa × centifolia',
    subtitle: 'Cupped Spiral · Dense Petals',
    role: 'focal',
    defaultPrimary: '#c91233',
    defaultAccent: '#ff96a8',
    cultivars: [
      { name: 'Crimson Red', primary: '#c91233', accent: '#ff96a8' },
      { name: 'Blush Pink', primary: '#e69ea8', accent: '#fff0f2' },
      { name: 'Warm Apricot', primary: '#e06c45', accent: '#ffd0b3' },
      { name: 'Dark Red', primary: '#5e061a', accent: '#c93a58' }
    ]
  },
  {
    id: 'peony',
    name: 'Peony',
    latin: 'Paeonia lactiflora',
    subtitle: 'Layered Petals · Ruffled Rim',
    role: 'focal',
    defaultPrimary: '#e87fa2',
    defaultAccent: '#fff0f5',
    cultivars: [
      { name: 'Soft Pink', primary: '#e87fa2', accent: '#fff0f5' },
      { name: 'Coral Red', primary: '#ea5f54', accent: '#ffe2c7' },
      { name: 'Soft Cream', primary: '#efe6d5', accent: '#ffffff' },
      { name: 'Burgundy', primary: '#821436', accent: '#ea8da8' }
    ]
  },
  {
    id: 'orchid',
    name: 'Moth Orchid',
    latin: 'Phalaenopsis amabilis',
    subtitle: 'Arching Stem · Winged Petals',
    role: 'focal',
    defaultPrimary: '#f6f2f6',
    defaultAccent: '#c42466',
    cultivars: [
      { name: 'White & Rose', primary: '#f6f2f6', accent: '#c42466' },
      { name: 'Magenta', primary: '#c92e7b', accent: '#ffd6e9' },
      { name: 'Golden Amber', primary: '#f0b83c', accent: '#8f2618' },
      { name: 'Soft Violet', primary: '#9580d6', accent: '#f3ecff' }
    ]
  },
  {
    id: 'tulip',
    name: 'Parrot Tulip',
    latin: 'Tulipa gesneriana',
    subtitle: 'Cupped Goblet · Fringed Tepals',
    role: 'focal',
    defaultPrimary: '#d92938',
    defaultAccent: '#ffd166',
    cultivars: [
      { name: 'Red & Gold', primary: '#d92938', accent: '#ffd166' },
      { name: 'Dark Plum', primary: '#451238', accent: '#9e477c' },
      { name: 'Peach Apricot', primary: '#eb7d5b', accent: '#fff0db' },
      { name: 'Pale Pink', primary: '#ede4e8', accent: '#e07a9c' }
    ]
  },
  {
    id: 'dahlia',
    name: 'Pompon Dahlia',
    latin: 'Dahlia pinnata',
    subtitle: 'Rolled Florets · 88 Petals',
    role: 'focal',
    defaultPrimary: '#b8255f',
    defaultAccent: '#ffc2d9',
    cultivars: [
      { name: 'Berry Pink', primary: '#b8255f', accent: '#ffc2d9' },
      { name: 'Warm Cream', primary: '#dec2b1', accent: '#fff6f0' },
      { name: 'Bright Orange', primary: '#e36414', accent: '#ffd166' },
      { name: 'Deep Violet', primary: '#63267a', accent: '#d9a7eb' }
    ]
  },
  {
    id: 'spider',
    name: 'Spider Lily',
    latin: 'Lycoris radiata',
    subtitle: 'Umbel Cluster · Long Stamens',
    role: 'accent',
    defaultPrimary: '#de142b',
    defaultAccent: '#ff707a',
    cultivars: [
      { name: 'Scarlet Red', primary: '#de142b', accent: '#ff707a' },
      { name: 'Golden Yellow', primary: '#f09c18', accent: '#ffe794' },
      { name: 'Pure White', primary: '#e6e4e8', accent: '#ffffff' },
      { name: 'Deep Magenta', primary: '#a8226b', accent: '#ff96c9' }
    ]
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    latin: 'Helianthus annuus',
    subtitle: 'Seed Disc · Ray Petals',
    role: 'focal',
    defaultPrimary: '#f5b814',
    defaultAccent: '#ffe875',
    cultivars: [
      { name: 'Bright Gold', primary: '#f5b814', accent: '#ffe875' },
      { name: 'Rust Red', primary: '#961e1c', accent: '#e36434' },
      { name: 'Pale Yellow', primary: '#f2e0a7', accent: '#fff8de' },
      { name: 'Copper Bronze', primary: '#cf5717', accent: '#f7b24d' }
    ]
  },
  {
    id: 'hydrangea',
    name: 'Hydrangea',
    latin: 'Hydrangea macrophylla',
    subtitle: 'Domed Cluster · 4-Sepal Florets',
    role: 'focal',
    defaultPrimary: '#5299f5',
    defaultAccent: '#dbeeff',
    cultivars: [
      { name: 'Sky Blue', primary: '#5299f5', accent: '#dbeeff' },
      { name: 'Soft Pink', primary: '#eb6c9c', accent: '#ffe3ee' },
      { name: 'Sage Green', primary: '#8cb382', accent: '#e4f0d8' },
      { name: 'Pale Lilac', primary: '#8e73e3', accent: '#eae3ff' }
    ]
  },
  {
    id: 'lavender',
    name: 'Lavender',
    latin: 'Lavandula angustifolia',
    subtitle: 'Tall Whorled Flower Spikes',
    role: 'accent',
    defaultPrimary: '#7d52d6',
    defaultAccent: '#dfd1ff',
    cultivars: [
      { name: 'Deep Violet', primary: '#7d52d6', accent: '#dfd1ff' },
      { name: 'Blue Violet', primary: '#5664d9', accent: '#cad4ff' },
      { name: 'Rose Pink', primary: '#cf6ea3', accent: '#ffdbf0' },
      { name: 'Silver White', primary: '#dcdbe6', accent: '#ffffff' }
    ]
  },
  {
    id: 'sakura',
    name: 'Cherry Blossom',
    latin: 'Prunus serrulata',
    subtitle: 'Notched Petals · Branch Spray',
    role: 'accent',
    defaultPrimary: '#f7c6d4',
    defaultAccent: '#ffffff',
    cultivars: [
      { name: 'Pale Pink', primary: '#f7c6d4', accent: '#ffffff' },
      { name: 'Deep Rose', primary: '#e86895', accent: '#ffd6e6' },
      { name: 'Pale Green', primary: '#dce3b3', accent: '#fff7e0' },
      { name: 'Crimson Pink', primary: '#c73664', accent: '#ffc2d6' }
    ]
  },
  {
    id: 'babysbreath',
    name: "Baby's Breath",
    latin: 'Gypsophila paniculata',
    subtitle: 'Branching Spray · Small Florets',
    role: 'filler',
    defaultPrimary: '#f5f2ee',
    defaultAccent: '#ffffff',
    cultivars: [
      { name: 'White', primary: '#f5f2ee', accent: '#ffffff' },
      { name: 'Pale Blush', primary: '#f2ccd6', accent: '#fff2f5' },
      { name: 'Pale Blue', primary: '#bfd9f7', accent: '#f2f7ff' },
      { name: 'Warm Cream', primary: '#f0dec4', accent: '#fff8eb' }
    ]
  },
  {
    id: 'calla',
    name: 'Calla Lily',
    latin: 'Zantedeschia aethiopica',
    subtitle: 'Spiral Trumpet Spathe · Golden Spadix',
    role: 'focal',
    defaultPrimary: '#f3efe6',
    defaultAccent: '#f5c438',
    cultivars: [
      { name: 'Ivory White', primary: '#f3efe6', accent: '#f5c438' },
      { name: 'Deep Plum', primary: '#5e143d', accent: '#e39ec5' },
      { name: 'Mango Orange', primary: '#e86f2c', accent: '#ffd573' },
      { name: 'Blush Rose', primary: '#df859e', accent: '#fff0f4' }
    ]
  },
  {
    id: 'lotus',
    name: 'Lotus',
    latin: 'Nelumbo nucifera',
    subtitle: 'Layered Cupped Petals · Seed Pod',
    role: 'focal',
    defaultPrimary: '#f29eb8',
    defaultAccent: '#fff3f7',
    cultivars: [
      { name: 'Rose Pink', primary: '#f29eb8', accent: '#fff3f7' },
      { name: 'Pure White', primary: '#f5f3ed', accent: '#ffffff' },
      { name: 'Soft Coral', primary: '#eb7a6e', accent: '#ffe5d9' },
      { name: 'Pale Lavender', primary: '#b59ee6', accent: '#f4f0ff' }
    ]
  },
  {
    id: 'bluebell',
    name: 'Bluebell',
    latin: 'Hyacinthoides non-scripta',
    subtitle: 'Arching Stem · Bell Florets',
    role: 'accent',
    defaultPrimary: '#4f72e8',
    defaultAccent: '#dce5ff',
    cultivars: [
      { name: 'Cobalt Blue', primary: '#4f72e8', accent: '#dce5ff' },
      { name: 'Periwinkle', primary: '#7d8bf2', accent: '#eef0ff' },
      { name: 'Soft Pink', primary: '#e089b0', accent: '#ffe6f1' },
      { name: 'White Bell', primary: '#eef2f7', accent: '#ffffff' }
    ]
  },
  {
    id: 'iris',
    name: 'Iris',
    latin: 'Iris germanica',
    subtitle: 'Standard Dome · Bearded Falls',
    role: 'focal',
    defaultPrimary: '#6344c4',
    defaultAccent: '#f2c144',
    cultivars: [
      { name: 'Violet & Gold', primary: '#6344c4', accent: '#f2c144' },
      { name: 'Sky Blue', primary: '#6da2eb', accent: '#fff0a8' },
      { name: 'Burgundy', primary: '#781b3e', accent: '#f0b85b' },
      { name: 'Cream & Peach', primary: '#efe6d8', accent: '#eb8d65' }
    ]
  }
];

export const RIBBON_PALETTES = [
  { name: 'Burgundy', hex: '#9e1b3b' },
  { name: 'Warm Gold', hex: '#d4af7a' },
  { name: 'Dusty Rose', hex: '#cf828d' },
  { name: 'Sage Green', hex: '#637a66' },
  { name: 'Ivory', hex: '#e8e0d2' },
  { name: 'Charcoal', hex: '#262930' }
];

export const WRAPPER_PALETTES = [
  { name: 'Kraft Brown', hex: '#b8946c' },
  { name: 'Warm Cream', hex: '#e3dacb' },
  { name: 'Dusty Sage', hex: '#768779' },
  { name: 'Muted Pink', hex: '#cfa3aa' },
  { name: 'Dark Slate', hex: '#31353d' }
];

export const NOTE_PALETTES = [
  { name: 'Yellow Note', hex: '#f8e68d', ink: '#2c251c' },
  { name: 'Cream Note', hex: '#f5eee0', ink: '#292421' },
  { name: 'Pink Note', hex: '#f7cad6', ink: '#331c24' },
  { name: 'Green Note', hex: '#d3e4cc', ink: '#1d2b20' }
];

export const BG_SOLIDS = [
  { name: 'Pure Black', hex: '#000000' },
  { name: 'Deep Navy', hex: '#0b1220' },
  { name: 'Dark Forest', hex: '#0b1812' },
  { name: 'Warm Charcoal', hex: '#1b1918' },
  { name: 'Deep Plum', hex: '#1e101c' },
  { name: 'Warm Cream', hex: '#ede4d5' },
  { name: 'Pale Sage', hex: '#dfe8de' }
];

export const BG_GRADIENTS = [
  { name: 'Night Blue', a: '#04060c', b: '#16223b' },
  { name: 'Dusk Plum', a: '#120912', b: '#331c28' },
  { name: 'Forest Moss', a: '#06110c', b: '#183326' },
  { name: 'Warm Linen', a: '#f5efe4', b: '#dfd2c0' },
  { name: 'Soft Blush', a: '#f4e0e6', b: '#dae4f0' }
];

export function hexLuminance(hex) {
  const [r, g, b] = hexToRgb01(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getSpeciesMeta(id) {
  return SPECIES_CATALOG.find((s) => s.id === id) || SPECIES_CATALOG[0];
}
