// Mouse and keyboard for the cliff: hover tracking, click mapping from the
// scaled canvas back to the game's 1280x720 space, Tab to cycle the glowing
// places, Enter to use one, 1-3 to pick from the pack, Esc to close a talk.

import { VIEW } from './world.js';

export function createInput(canvas, world, handlers) {
  let hover = null; // hotspot id, 'pack:<itemId>', or null
  let focusIndex = -1;

  function toGame(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * VIEW.width,
      y: ((clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  function packSlotAt(x, y) {
    if (y < 682 || y > 714) return null;
    const items = world.state.inventory;
    for (let i = 0; i < items.length; i += 1) {
      const sx = 90 + i * 130;
      if (x >= sx && x <= sx + 120) return items[i];
    }
    return null;
  }

  function pickAt(x, y) {
    const pack = packSlotAt(x, y);
    if (pack) return { kind: 'pack', id: pack };
    const hotspot = world.hotspotAt(x, y);
    if (hotspot) return { kind: 'hotspot', id: hotspot.id };
    return null;
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toGame(event.clientX, event.clientY);
    const found = pickAt(p.x, p.y);
    hover = found ? found.id : null;
    canvas.style.cursor = found ? 'pointer' : 'default';
    handlers.onHover(hover);
  });

  canvas.addEventListener('mouseleave', () => {
    hover = null;
    handlers.onHover(null);
  });

  canvas.addEventListener('click', (event) => {
    const p = toGame(event.clientX, event.clientY);
    const found = pickAt(p.x, p.y);
    handlers.onClick(found, p);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const hotspots = world.hotspots;
      focusIndex = event.shiftKey
        ? (focusIndex - 1 + hotspots.length) % hotspots.length
        : (focusIndex + 1) % hotspots.length;
      handlers.onFocus(hotspots[focusIndex].id);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handlers.onConfirm(focusIndex >= 0 ? world.hotspots[focusIndex].id : null);
      return;
    }
    if (event.key === 'Escape') {
      handlers.onEscape();
      return;
    }
    if (event.key >= '1' && event.key <= '3') {
      const item = world.state.inventory[Number(event.key) - 1];
      if (item) handlers.onSelectPack(item);
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      handlers.onRestart();
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      handlers.onMute();
    }
  });

  return {
    get hover() {
      return hover;
    },
    clearFocus() {
      focusIndex = -1;
      handlers.onFocus(null);
    },
  };
}
