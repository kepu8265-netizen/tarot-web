import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const cardsRoot = path.join(projectRoot, 'public', 'cards');

const majorCards = [
  '00_the_fool',
  '01_the_magician',
  '02_the_high_priestess',
  '03_the_empress',
  '04_the_emperor',
  '05_the_hierophant',
  '06_the_lovers',
  '07_the_chariot',
  '08_strength',
  '09_the_hermit',
  '10_wheel_of_fortune',
  '11_justice',
  '12_the_hanged_man',
  '13_death',
  '14_temperance',
  '15_the_devil',
  '16_the_tower',
  '17_the_star',
  '18_the_moon',
  '19_the_sun',
  '20_judgement',
  '21_the_world'
];

const minorRanks = ['ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'page', 'knight', 'queen', 'king'];
const minorSuits = [
  { suit: 'wands', startId: 22 },
  { suit: 'cups', startId: 36 },
  { suit: 'swords', startId: 50 },
  { suit: 'pentacles', startId: 64 }
];

const renamePlan = [
  ...majorCards.map((fileName, id) => ({
    source: `${String(id).padStart(2, '0')}.jpg`,
    target: path.join('major', `${fileName}.jpg`)
  })),
  ...minorSuits.flatMap(({ suit, startId }) =>
    minorRanks.map((rank, index) => ({
      source: `${String(startId + index).padStart(2, '0')}.jpg`,
      target: path.join(suit, `${suit}_${rank}.jpg`)
    }))
  )
];

for (const directory of ['major', 'wands', 'cups', 'swords', 'pentacles']) {
  fs.mkdirSync(path.join(cardsRoot, directory), { recursive: true });
}

let moved = 0;
let warnings = 0;

for (const item of renamePlan) {
  const sourcePath = path.join(cardsRoot, item.source);
  const targetPath = path.join(cardsRoot, item.target);

  if (!fs.existsSync(sourcePath)) {
    console.warn(`[warning] Source file missing: public/cards/${item.source}`);
    warnings += 1;
    continue;
  }

  if (fs.existsSync(targetPath)) {
    console.warn(`[warning] Target already exists, skipped: public/cards/${item.target.replaceAll(path.sep, '/')}`);
    warnings += 1;
    continue;
  }

  fs.renameSync(sourcePath, targetPath);
  console.log(`[moved] public/cards/${item.source} -> public/cards/${item.target.replaceAll(path.sep, '/')}`);
  moved += 1;
}

console.log(`Tarot asset rename complete. moved=${moved}, warnings=${warnings}`);
