// The word list behind BACKWORDS: every pair is a semordnilap — a word that becomes a
// different real word when read backwards. `from` is the word the player sees, `to` is the
// answer they type, `clue` is a short gloss of the answer, shown when they get it right.
// Tier A is 3–4 letters, tier B is 5, tier C is 6–8. PALINDROMES are the bonus rounds:
// a word that reads the same backwards, so the answer is the word itself.
export const PAIRS_A = [
  { from: 'STOP', to: 'POTS', clue: 'what soup simmers in' },
  { from: 'LIVE', to: 'EVIL', clue: 'the villain’s way' },
  { from: 'LOOP', to: 'POOL', clue: 'where swimmers gather' },
  { from: 'MOOD', to: 'DOOM', clue: 'a grim fate' },
  { from: 'WOLF', to: 'FLOW', clue: 'what a river does' },
  { from: 'KNIT', to: 'TINK', clue: 'to make a small metallic sound' },
  { from: 'SNAP', to: 'PANS', clue: 'what a cook fries in' },
  { from: 'EDIT', to: 'TIDE', clue: 'the sea coming in' },
  { from: 'GUNS', to: 'SNUG', clue: 'warm and cosy' },
  { from: 'WARD', to: 'DRAW', clue: 'to sketch a picture' },
  { from: 'MEET', to: 'TEEM', clue: 'to swarm with life' },
  { from: 'SPOT', to: 'TOPS', clue: 'spinning toys' },
  { from: 'STAR', to: 'RATS', clue: 'sneaky rodents' },
  { from: 'DRAW', to: 'WARD', clue: 'a hospital room' },
  { from: 'TOOL', to: 'LOOT', clue: 'a burglar’s prize' },
  { from: 'REED', to: 'DEER', clue: 'an antlered animal' },
  { from: 'DEER', to: 'REED', clue: 'a tall water plant' },
  { from: 'TIDE', to: 'EDIT', clue: 'to revise a text' },
  { from: 'PANS', to: 'SNAP', clue: 'a sudden crack' },
  { from: 'GUM', to: 'MUG', clue: 'a cup for coffee' },
  { from: 'LAP', to: 'PAL', clue: 'a close friend' },
  { from: 'MAD', to: 'DAM', clue: 'what holds a river back' },
  { from: 'NET', to: 'TEN', clue: 'two hands’ worth' },
  { from: 'NAP', to: 'PAN', clue: 'a shallow cooking dish' },
  { from: 'PIN', to: 'NIP', clue: 'a small sharp bite' },
  { from: 'RAW', to: 'WAR', clue: 'a battle between nations' },
  { from: 'GOD', to: 'DOG', clue: 'man’s best friend' },
  { from: 'BAT', to: 'TAB', clue: 'a bill at the bar' },
  { from: 'BOG', to: 'GOB', clue: 'a mouthful, in slang' },
  { from: 'BUT', to: 'TUB', clue: 'where you take a bath' },
  { from: 'COD', to: 'DOC', clue: 'a doctor, for short' },
  { from: 'GEL', to: 'LEG', clue: 'what you stand on' },
  { from: 'MAR', to: 'RAM', clue: 'a male sheep' },
  { from: 'ARE', to: 'ERA', clue: 'a long stretch of history' },
  { from: 'DIAL', to: 'LAID', clue: 'placed down gently' },
];

export const PAIRS_B = [
  { from: 'STRAP', to: 'PARTS', clue: 'the pieces of a whole' },
  { from: 'SLEEP', to: 'PEELS', clue: 'what a banana skin does' },
  { from: 'REVEL', to: 'LEVER', clue: 'a handle you pull' },
  { from: 'DEVIL', to: 'LIVED', clue: 'past tense of live' },
  { from: 'DECAF', to: 'FACED', clue: 'met head-on' },
  { from: 'LOOPS', to: 'SPOOL', clue: 'thread wound round' },
  { from: 'STINK', to: 'KNITS', clue: 'what a knitter makes' },
  { from: 'REGAL', to: 'LAGER', clue: 'a cold pale beer' },
  { from: 'PARTS', to: 'STRAP', clue: 'a band that holds things' },
  { from: 'PEELS', to: 'SLEEP', clue: 'what you do in bed' },
  { from: 'LEVER', to: 'REVEL', clue: 'to celebrate loudly' },
  { from: 'LIVED', to: 'DEVIL', clue: 'the tempter himself' },
  { from: 'FACED', to: 'DECAF', clue: 'coffee without the kick' },
  { from: 'SPOOL', to: 'LOOPS', clue: 'rings of rope or ribbon' },
  { from: 'KNITS', to: 'STINK', clue: 'a terrible smell' },
  { from: 'LAGER', to: 'REGAL', clue: 'fit for a king' },
];

export const PAIRS_C = [
  { from: 'REWARD', to: 'DRAWER', clue: 'where socks live' },
  { from: 'DIAPER', to: 'REPAID', clue: 'paid back in full' },
  { from: 'RELAID', to: 'DIALER', clue: 'one who dials a phone' },
  { from: 'RECAPS', to: 'SPACER', clue: 'a thing that keeps gaps' },
  { from: 'DESSERT', to: 'TRESSED', clue: 'hair in braids' },
  { from: 'DELIVER', to: 'REVILED', clue: 'hated by everyone' },
  { from: 'DESSERTS', to: 'STRESSED', clue: 'under too much pressure' },
  { from: 'DRAWER', to: 'REWARD', clue: 'a prize for doing well' },
  { from: 'REPAID', to: 'DIAPER', clue: 'what a baby wears' },
  { from: 'DIALER', to: 'RELAID', clue: 'laid down again' },
  { from: 'SPACER', to: 'RECAPS', clue: 'sums things up again' },
  { from: 'TRESSED', to: 'DESSERT', clue: 'the sweet after dinner' },
  { from: 'REVILED', to: 'DELIVER', clue: 'to bring something to you' },
  { from: 'STRESSED', to: 'DESSERTS', clue: 'sweet treats after dinner' },
];

// Bonus rounds: palindromes read the same backwards, so the answer is the word itself.
export const PALINDROMES = [
  { from: 'LEVEL', to: 'LEVEL', clue: 'flat, even, the same both ways' },
  { from: 'MADAM', to: 'MADAM', clue: 'a polite word for a lady' },
  { from: 'CIVIC', to: 'CIVIC', clue: 'to do with a city' },
  { from: 'RADAR', to: 'RADAR', clue: 'what spots planes in the sky' },
  { from: 'KAYAK', to: 'KAYAK', clue: 'a small narrow boat' },
  { from: 'REFER', to: 'REFER', clue: 'to point to something' },
  { from: 'ROTOR', to: 'ROTOR', clue: 'the spinning part of a motor' },
  { from: 'RACECAR', to: 'RACECAR', clue: 'a very fast car' },
  { from: 'TENET', to: 'TENET', clue: 'a belief held as true' },
  { from: 'DEIFIED', to: 'DEIFIED', clue: 'worshipped as a god' },
];

// Rank titles for the end screen, by final score.
export const RANKS = [
  { min: 1400, title: 'Mirror Master' },
  { min: 1100, title: 'Backwords Bard' },
  { min: 800, title: 'Reverse Reader' },
  { min: 500, title: 'Mirror Gazer' },
  { min: 0, title: 'Letter Looker' },
];

/** The rank title for a final score. */
export function rankFor(score) {
  for (const rank of RANKS) {
    if (score >= rank.min) return rank.title;
  }
  return RANKS[RANKS.length - 1].title;
}
