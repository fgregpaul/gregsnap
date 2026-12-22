  const mk = (game, title, sk, desc, tags, likes, comments, shares, kind) => {
    const handle = rname(); game.title = title;
    return { game, sk, title, handle, desc, tags, music: 'original sound - ' + handle, likes, comments, shares, cm: [], kind };
  };
  const NEW_SLIDES = [
    mk(makeGalaxy64(SKINS.sky), 'Galaxy Hunt 64', SKINS.sky, 'Explore the plaza, the sky islands and a field of tiny planets you can run all the way around. Triple jumps, wall kicks, ground pounds. Find all 12 galaxies.', '#3d #platformer #minigames', 9.4e9, 3.3e9, 1.2e9, 'g64'),
    mk(makePong(SKINS.blueprint, { mp: true }), 'Rally', SKINS.blueprint, 'Pong, but it speeds up every time you return the ball. Tap PLAY A FRIEND for 1v1 online.', '#pong #retro #1v1 #fyp', 3.1e9, 520e6, 98e6, 'pong'),
    mk(makeMerge(SKINS.luxury), 'Merge', SKINS.luxury, 'Swipe to merge the tiles. How high can you get?', '#2048 #puzzle #brain', 5.6e9, 1.4e9, 330e6, 'merge'),
    mk(makeHop(SKINS.sticker), 'Hop', SKINS.sticker, 'Bounce as high as you can. Breakable planks, springs, trampolines, propeller hats, jetpacks, monsters to stomp or shoot, and black holes. Drag to move, tap to shoot.', '#doodlejump #climb #viral', 4.4e9, 960e6, 210e6, 'hop'),
    mk(makeSlice(SKINS.cutboard, ['PEACH', 'KIWI', 'LIME', 'PLUM'], ['BOMB', 'SPIKE']), 'Slice', SKINS.cutboard, 'Real fruit, real juice, sharp blade. Classic is three lives and no drops. Rush is 60 seconds of freezes, frenzies and one giant melon at the end.', '#fruitninja #slice #satisfying', 6.2e9, 1.7e9, 480e6, 'slice'),
    mk(makeCross(SKINS.laneworld), 'Lanes', SKINS.laneworld, 'Hop across roads, rivers and railways in a tiny block world. Tap to go, swipe to sidestep, grab coins to unlock eight critters. Do not stand still.', '#crossyroad #traffic #minigames', 7.7e9, 2.2e9, 560e6, 'cross'),
    mk(makeSnake(SKINS.picnic, ['APPLE', 'PEAR', 'PLUM', 'CHERRY']), 'Snack Attack', SKINS.picnic, 'One hungry snake, one picnic blanket. Slide around, eat all the fruit, grab the golden snacks and power-ups, dodge the baskets.', '#snake #retro #minigames', 7.3e9, 1.9e9, 640e6, 'snake'),
    mk(makeBreak(SKINS.neon, ['$'], ['x2']), 'Brick Breaker', SKINS.neon, 'Twenty neon levels, seven power-ups and a boss every fifth stage that shoots back. Drag to move, tap to launch.', '#brickbreaker #neon #fyp', 2.2e9, 410e6, 77e6, 'break'),
    mk(makeSimon(SKINS.slime, ['SUN', 'MOON', 'STAR', 'CLOUD']), 'Echo', SKINS.slime, 'Watch the pattern, then repeat it. It speeds up.', '#memory #simon #gaming', 1.6e9, 220e6, 31e6, 'simon'),
    mk(makeHL(SKINS.swiss), 'Stat Check', SKINS.swiss, 'Higher or lower? Guess which number is bigger.', '#higherlower #trivia #fyp', 4.9e9, 1.1e9, 150e6, 'hl'),
    mk(makeBeat(SKINS.seventies), 'Beat Drop', SKINS.seventies, 'Tap the lane when the block lands. Gets fast.', '#rhythm #beat #minigames', 8.1e9, 2.6e9, 710e6, 'beat'),
    mk(makeSling(SKINS.piggy, 'PIG'), 'Pig Launch', SKINS.piggy, 'The wolves took the straw, stick and brick houses. Fling five kinds of pig at them until they give them back. 15 levels, real physics.', '#slingshot #physics #pigs', 3.7e9, 880e6, 205e6, 'sling')
  ];

