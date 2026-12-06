// The world of Emberwick Cliff: state, hotspots, dialogue and the puzzle chain.
// No drawing here and no DOM: main.js owns the loop, paint.js owns the canvas.
// Mira must relight the lighthouse before the ships come in: talk to Captain
// Wren, find the brass key under the starfish, take the oil can, unlock the
// door, oil the lamp and strike a match. Every step is one hotspot click.

export const VIEW = { width: 1280, height: 720, groundY: 652 };

export const ITEM_DEFS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy, warm from the tide pool.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Full of lamp oil, sloshing gently.' },
  matches: { id: 'matches', name: 'Matchbox', blurb: 'Dry matches, struck on the side.' },
};

const WREN_FIRST = [
  { who: 'Captain Wren', text: 'Evening, Mira. The lamp has gone dark, and the ships are coming in blind.' },
  { who: 'Mira', text: 'I will relight it, Captain — but the door is locked and the lamp is dry.' },
  { who: 'Captain Wren', text: 'The brass key sleeps under the starfish in the tide pool. Oil sits in the crate by the cliff. Matches wait on my cottage sill — mind the wind.' },
];

const WREN_AFTER_KEY = [
  { who: 'Captain Wren', text: 'Aye, that is the brass key. The lighthouse door will open for it.' },
  { who: 'Mira', text: 'Then the lamp, Captain. One flame and Emberwick is safe.' },
];

const WREN_AFTER_DOOR = [
  { who: 'Captain Wren', text: 'The lamp room stands open! Oil her up and strike a match, lass.' },
];

const WREN_AFTER_LIT = [
  { who: 'Captain Wren', text: 'There she burns! Emberwick’s light is back, thanks to you.' },
];

// Hotspots are laid out over the painted scene in paint.js; walkX is where Mira
// stops when she walks to one. rect is the click area, glow is the painted ring.
export const HOTSPOTS = [
  { id: 'wren', label: 'Talk to Captain Wren', rect: { x: 452, y: 452, w: 108, h: 196 }, walkX: 600, glow: { x: 506, y: 548, r: 74 } },
  { id: 'tidepool', label: 'Search the tide pool', rect: { x: 618, y: 600, w: 190, h: 70 }, walkX: 700, glow: { x: 713, y: 640, r: 62 } },
  { id: 'crate', label: 'Take the oil can', rect: { x: 826, y: 560, w: 112, h: 108 }, walkX: 800, glow: { x: 882, y: 616, r: 58 } },
  { id: 'sill', label: 'Take the matches', rect: { x: 176, y: 512, w: 96, h: 52 }, walkX: 250, glow: { x: 224, y: 538, r: 48 } },
  { id: 'door', label: 'Lighthouse door', rect: { x: 1004, y: 548, w: 78, h: 124 }, walkX: 980, glow: { x: 1043, y: 616, r: 56 } },
  { id: 'lamp', label: 'The great lamp', rect: { x: 996, y: 96, w: 96, h: 92 }, walkX: 980, glow: { x: 1044, y: 142, r: 62 } },
];

export function createWorld() {
  const state = {
    talked: false,
    hasKey: false,
    hasOil: false,
    hasMatches: false,
    doorOpen: false,
    oilPoured: false,
    lit: false,
    ended: false,
    clicks: 0,
    startedAt: 0,
    elapsed: 0,
    mira: { x: 210, targetX: 210, walking: false, facing: 1 },
    inventory: [],
    selected: null,
    dialogue: null, // { lines, index } while a conversation is open
    toast: '',
  };

  function say(lines) {
    state.dialogue = { lines: lines.slice(), index: 0 };
    return state.dialogue.lines[0];
  }

  function line(text, who = 'Mira') {
    return say([{ who, text }]);
  }

  function advanceDialogue() {
    if (!state.dialogue) return false;
    state.dialogue.index += 1;
    if (state.dialogue.index >= state.dialogue.lines.length) state.dialogue = null;
    return true;
  }

  function give(itemId) {
    if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  }

  function take(itemId) {
    state.inventory = state.inventory.filter((id) => id !== itemId);
    if (state.selected === itemId) state.selected = null;
  }

  function selectItem(itemId) {
    state.selected = state.inventory.includes(itemId) ? itemId : state.selected;
  }

  // The one place a hotspot does its thing, whether the player walked there,
  // pressed Enter on it, or a screenshot staged it. Returns a sound cue.
  function activateHotspot(id) {
    state.clicks += 1;
    const mira = state.mira;
    const hotspot = HOTSPOTS.find((h) => h.id === id);
    if (hotspot) mira.targetX = hotspot.walkX;
    switch (id) {
      case 'wren': {
        state.talked = true;
        if (state.lit) return { sound: 'talk', lines: say(WREN_AFTER_LIT) };
        if (state.doorOpen) return { sound: 'talk', lines: say(WREN_AFTER_DOOR) };
        if (state.hasKey) return { sound: 'talk', lines: say(WREN_AFTER_KEY) };
        return { sound: 'talk', lines: say(WREN_FIRST) };
      }
      case 'tidepool': {
        if (state.hasKey) return { sound: 'blip', lines: line('Just starfish and salt water now. The key is safe in my pocket.') };
        state.hasKey = true;
        give('key');
        return { sound: 'pickup', lines: line('Under the starfish — the brass key! Cold, heavy, and exactly the right shape.') };
      }
      case 'crate': {
        if (state.hasOil) return { sound: 'blip', lines: line('An empty crate now. The gulls have claimed the straw.') };
        state.hasOil = true;
        give('oil');
        return { sound: 'pickup', lines: line('The oil can, full and heavy. The lamp will drink well tonight.') };
      }
      case 'sill': {
        if (state.hasMatches) return { sound: 'blip', lines: line('The sill is bare. The matchbox is already in my pocket.') };
        state.hasMatches = true;
        give('matches');
        return { sound: 'pickup', lines: line('Dry matches, struck on the side of the box. One spark is all the lamp needs.') };
      }
      case 'door': {
        if (state.doorOpen) return { sound: 'blip', lines: line('The door stands open, warm lamplight waiting inside.') };
        if (!state.hasKey) return { sound: 'locked', lines: line('Locked tight. The brass key would turn this — the Captain said it sleeps under the starfish.') };
        if (state.selected !== 'key') return { sound: 'locked', lines: line('The lock wants the brass key. I should select the key in my pack first, then try the door.') };
        state.doorOpen = true;
        return { sound: 'creak', lines: line('The key turns! The lighthouse door swings open on its old hinges.') };
      }
      case 'lamp': {
        if (!state.doorOpen) return { sound: 'blip', lines: line('Too dark to reach the lamp — the door is shut and the stairs are black.') };
        if (!state.oilPoured) {
          if (!state.hasOil) return { sound: 'blip', lines: line('The lamp is dry as bone. It needs oil — the crate by the cliff held a can.') };
          if (state.selected !== 'oil') return { sound: 'blip', lines: line('The lamp needs oil first. I should select the oil can, then pour it in.') };
          state.oilPoured = true;
          take('oil');
          return { sound: 'pour', lines: line('The lamp drinks the oil, glug by glug. Now it only wants a flame.') };
        }
        if (!state.hasMatches) return { sound: 'blip', lines: line('The lamp is oiled, but I have no flame. Matches wait on the cottage sill.') };
        if (state.selected !== 'matches') return { sound: 'blip', lines: line('One spark will do it. I should select the matches, then touch them to the wick.') };
        state.lit = true;
        state.ended = true;
        return { sound: 'success', lines: say([{ who: 'Mira', text: 'The wick catches — and the great lamp wakes. Emberwick’s light is back!' }]) };
      }
      default:
        return { sound: 'blip', lines: null };
    }
  }

  function hotspotAt(x, y) {
    return HOTSPOTS.find((h) => x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) ?? null;
  }

  function update(dt) {
    state.elapsed += dt;
    const mira = state.mira;
    const dx = mira.targetX - mira.x;
    if (Math.abs(dx) > 2) {
      mira.walking = true;
      mira.facing = dx > 0 ? 1 : -1;
      mira.x += Math.sign(dx) * Math.min(Math.abs(dx), 260 * dt);
    } else {
      mira.walking = false;
      mira.x = mira.targetX;
    }
  }

  function reset() {
    const fresh = createWorld();
    Object.keys(state).forEach((k) => { state[k] = fresh.state[k]; });
  }

  return {
    state,
    hotspots: HOTSPOTS,
    say,
    line,
    advanceDialogue,
    give,
    take,
    selectItem,
    activateHotspot,
    hotspotAt,
    update,
    reset,
  };
}
