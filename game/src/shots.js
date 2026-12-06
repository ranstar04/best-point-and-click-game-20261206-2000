// The screenshot scenes behind ?shot=start|talk|play|end. Each one plays the
// real game forward from a fresh world, calling the same activateHotspot the
// player's clicks call, so every frame is what a real playthrough looks like
// and the same scene always stages the same frame.

export function stageShot(name, world) {
  world.reset();
  const state = world.state;

  function walkTo(id) {
    const hotspot = world.hotspots.find((h) => h.id === id);
    state.mira.x = hotspot.walkX;
    state.mira.targetX = hotspot.walkX;
  }

  function doAct(id) {
    walkTo(id);
    return world.activateHotspot(id);
  }

  function advanceAll() {
    while (state.dialogue) world.advanceDialogue();
  }

  function talkToWren() {
    doAct('wren');
    advanceAll();
  }

  if (name === 'talk') {
    doAct('sill');
    doAct('wren');
    return { screen: 'play', hover: 'wren' };
  }

  if (name === 'play') {
    talkToWren();
    doAct('tidepool');
    doAct('crate');
    doAct('sill');
    world.selectItem('key');
    doAct('door');
    world.selectItem('oil');
    doAct('lamp');
    return { screen: 'play', hover: 'lamp' };
  }

  if (name === 'end') {
    talkToWren();
    doAct('tidepool');
    doAct('crate');
    doAct('sill');
    world.selectItem('key');
    doAct('door');
    world.selectItem('oil');
    doAct('lamp');
    advanceAll();
    world.selectItem('matches');
    doAct('lamp');
    advanceAll();
    return { screen: 'end', hover: null };
  }

  // start (the cover): Mira has talked to Wren, found the key and the oil,
  // and stands at the lighthouse door with the brass key selected.
  talkToWren();
  doAct('tidepool');
  doAct('crate');
  world.selectItem('key');
  walkTo('door');
  return { screen: 'play', hover: 'door' };
}
