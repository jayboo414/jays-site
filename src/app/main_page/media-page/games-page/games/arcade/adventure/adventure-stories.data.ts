export interface AdventureOption {
  label: string;
  nextId: string;
}

export interface AdventureNode {
  id: string;
  text: string;
  imageUrl?: string;
  sceneTheme: {
    skyTop: string;
    skyBottom: string;
    accent: string;
    motif: 'kitchen' | 'maze' | 'forest' | 'victory' | 'danger';
    caption: string;
  };
  options: AdventureOption[];
  isEnding?: boolean;
}

export interface AdventureStory {
  id: string;
  title: string;
  startNodeId: string;
  nodes: Record<string, AdventureNode>;
}

export const ADVENTURE_STORIES: Record<string, AdventureStory> = {
  kitchen: {
    id: 'kitchen',
    title: 'Kitchen',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        text: 'You step into a warm wood cabin kitchen. A gas stove hums beside the hearth while gentle smoke curls up the stone chimney.',
        imageUrl: 'images/adventure/kitchen/start.webp',
        sceneTheme: { skyTop: '#2b1d14', skyBottom: '#5c3a21', accent: '#f59e0b', motif: 'kitchen', caption: 'Wood Cabin Kitchen' },
        options: [
          { label: 'Grab the potato chips', nextId: 'chips_grab' },
          { label: 'Open the refrigerator', nextId: 'fridge' },
          { label: 'Pour a glass of water', nextId: 'water_pour' }
        ]
      },
      chips_grab: {
        id: 'chips_grab',
        text: 'You grab the crinkly bag of golden potato chips resting on the timber counter.',
        imageUrl: 'images/adventure/kitchen/chips.webp',
        sceneTheme: { skyTop: '#2b1d14', skyBottom: '#5c3a21', accent: '#f59e0b', motif: 'kitchen', caption: 'Potato Chips' },
        options: [
          { label: 'Eat the potato chips', nextId: 'chips_eat' }
        ]
      },
      chips_eat: {
        id: 'chips_eat',
        text: 'Crunch! Salty, crispy perfection while the cabin chimney crackles softly in the background.',
        imageUrl: 'images/adventure/kitchen/chips.webp',
        sceneTheme: { skyTop: '#4c1d95', skyBottom: '#7e22ce', accent: '#facc15', motif: 'victory', caption: 'Crispy Snack Complete!' },
        options: [],
        isEnding: true
      },
      fridge: {
        id: 'fridge',
        text: 'You swing open the refrigerator door. Cool light illuminates a carton of eggs, a pack of bacon, and a fresh red apple.',
        imageUrl: 'images/adventure/kitchen/fridge.webp',
        sceneTheme: { skyTop: '#1e293b', skyBottom: '#475569', accent: '#38bdf8', motif: 'kitchen', caption: 'Inside the Refrigerator' },
        options: [
          { label: 'Take out the eggs', nextId: 'eggs_take' },
          { label: 'Take out the bacon', nextId: 'bacon_take' },
          { label: 'Take out an apple', nextId: 'apple_take' }
        ]
      },
      eggs_take: {
        id: 'eggs_take',
        text: 'You set the fresh eggs beside the gas stove. How would you like to cook them?',
        imageUrl: 'images/adventure/kitchen/eggs.webp',
        sceneTheme: { skyTop: '#7c2d12', skyBottom: '#c2410c', accent: '#fde047', motif: 'kitchen', caption: 'Fresh Eggs' },
        options: [
          { label: 'Fry the eggs', nextId: 'eggs_fried' },
          { label: 'Boil the eggs', nextId: 'eggs_boiled' }
        ]
      },
      eggs_fried: {
        id: 'eggs_fried',
        text: 'Butter sizzles in the skillet as the eggs turn crisp around the edges with bright golden yolks.',
        imageUrl: 'images/adventure/kitchen/eggs.webp',
        sceneTheme: { skyTop: '#7c2d12', skyBottom: '#c2410c', accent: '#fde047', motif: 'kitchen', caption: 'Fried Eggs Ready' },
        options: [
          { label: 'Eat the eggs', nextId: 'eat_eggs' },
          { label: 'Do the bacon too', nextId: 'bacon_after_eggs' }
        ]
      },
      eggs_boiled: {
        id: 'eggs_boiled',
        text: 'Water bubbles gently in the pot on the gas burner until the eggs are perfectly boiled.',
        imageUrl: 'images/adventure/kitchen/eggs.webp',
        sceneTheme: { skyTop: '#7c2d12', skyBottom: '#c2410c', accent: '#fde047', motif: 'kitchen', caption: 'Boiled Eggs Ready' },
        options: [
          { label: 'Eat the eggs', nextId: 'eat_eggs' },
          { label: 'Do the bacon too', nextId: 'bacon_after_eggs' }
        ]
      },
      eat_eggs: {
        id: 'eat_eggs',
        text: 'Warm, rich, and comforting—a simple cabin egg breakfast by the sunlit window.',
        imageUrl: 'images/adventure/kitchen/feast.webp',
        sceneTheme: { skyTop: '#065f46', skyBottom: '#047857', accent: '#34d399', motif: 'victory', caption: 'Egg Breakfast Complete!' },
        options: [],
        isEnding: true
      },
      bacon_after_eggs: {
        id: 'bacon_after_eggs',
        text: 'With the eggs ready, you grab the bacon from the fridge. How do you want to cook it?',
        imageUrl: 'images/adventure/kitchen/bacon.webp',
        sceneTheme: { skyTop: '#7c2d12', skyBottom: '#c2410c', accent: '#f97316', motif: 'kitchen', caption: 'Cooking the Bacon' },
        options: [
          { label: 'Fry the bacon', nextId: 'bacon_fried_combo' },
          { label: 'Microwave the bacon', nextId: 'bacon_microwaved_combo' }
        ]
      },
      bacon_fried_combo: {
        id: 'bacon_fried_combo',
        text: 'The bacon crackles in the cast-iron skillet, filling the wood cabin with smoky aroma.',
        imageUrl: 'images/adventure/kitchen/bacon.webp',
        sceneTheme: { skyTop: '#7c2d12', skyBottom: '#c2410c', accent: '#f97316', motif: 'kitchen', caption: 'Fried Bacon Ready' },
        options: [
          { label: 'Eat your eggs and bacon', nextId: 'eat_feast' }
        ]
      },
      bacon_microwaved_combo: {
        id: 'bacon_microwaved_combo',
        text: 'Ding! The bacon is crisp and ready in under two minutes to pair with your eggs.',
        imageUrl: 'images/adventure/kitchen/bacon.webp',
        sceneTheme: { skyTop: '#312e81', skyBottom: '#1e1b4b', accent: '#38bdf8', motif: 'kitchen', caption: 'Quick Bacon Ready' },
        options: [
          { label: 'Eat your eggs and bacon', nextId: 'eat_feast' }
        ]
      },
      bacon_take: {
        id: 'bacon_take',
        text: 'You pull the pack of smoky cabin bacon onto the counter. How will you prepare it?',
        imageUrl: 'images/adventure/kitchen/bacon.webp',
        sceneTheme: { skyTop: '#7c2d12', skyBottom: '#c2410c', accent: '#f97316', motif: 'kitchen', caption: 'Smoky Bacon' },
        options: [
          { label: 'Fry the bacon', nextId: 'bacon_fried' },
          { label: 'Microwave the bacon', nextId: 'bacon_microwaved' }
        ]
      },
      bacon_fried: {
        id: 'bacon_fried',
        text: 'Thick strips of bacon sizzle in the hot skillet until crisp and golden brown.',
        imageUrl: 'images/adventure/kitchen/bacon.webp',
        sceneTheme: { skyTop: '#7c2d12', skyBottom: '#c2410c', accent: '#f97316', motif: 'kitchen', caption: 'Fried Bacon Ready' },
        options: [
          { label: 'Eat the bacon', nextId: 'eat_bacon' },
          { label: 'Do the eggs too', nextId: 'eggs_after_bacon' }
        ]
      },
      bacon_microwaved: {
        id: 'bacon_microwaved',
        text: 'The microwave hums and chimes—crispy bacon ready in a flash!',
        imageUrl: 'images/adventure/kitchen/bacon.webp',
        sceneTheme: { skyTop: '#312e81', skyBottom: '#1e1b4b', accent: '#38bdf8', motif: 'kitchen', caption: 'Microwaved Bacon Ready' },
        options: [
          { label: 'Eat the bacon', nextId: 'eat_bacon' },
          { label: 'Do the eggs too', nextId: 'eggs_after_bacon' }
        ]
      },
      eat_bacon: {
        id: 'eat_bacon',
        text: 'Savory, smoky, and crisp—you polish off every last strip!',
        imageUrl: 'images/adventure/kitchen/feast.webp',
        sceneTheme: { skyTop: '#065f46', skyBottom: '#047857', accent: '#34d399', motif: 'victory', caption: 'Bacon Feast Complete!' },
        options: [],
        isEnding: true
      },
      eggs_after_bacon: {
        id: 'eggs_after_bacon',
        text: 'Now you grab the eggs to round out the meal. How do you want to cook them?',
        imageUrl: 'images/adventure/kitchen/eggs.webp',
        sceneTheme: { skyTop: '#7c2d12', skyBottom: '#c2410c', accent: '#fde047', motif: 'kitchen', caption: 'Cooking the Eggs' },
        options: [
          { label: 'Fry the eggs', nextId: 'eggs_fried_combo' },
          { label: 'Boil the eggs', nextId: 'eggs_boiled_combo' }
        ]
      },
      eggs_fried_combo: {
        id: 'eggs_fried_combo',
        text: 'The eggs fry right alongside the warm bacon pan—golden and delicious.',
        imageUrl: 'images/adventure/kitchen/eggs.webp',
        sceneTheme: { skyTop: '#7c2d12', skyBottom: '#c2410c', accent: '#fde047', motif: 'kitchen', caption: 'Fried Eggs Ready' },
        options: [
          { label: 'Eat your bacon and eggs', nextId: 'eat_feast' }
        ]
      },
      eggs_boiled_combo: {
        id: 'eggs_boiled_combo',
        text: 'The eggs finish boiling just as the bacon cools on the plate.',
        imageUrl: 'images/adventure/kitchen/eggs.webp',
        sceneTheme: { skyTop: '#7c2d12', skyBottom: '#c2410c', accent: '#fde047', motif: 'kitchen', caption: 'Boiled Eggs Ready' },
        options: [
          { label: 'Eat your bacon and eggs', nextId: 'eat_feast' }
        ]
      },
      eat_feast: {
        id: 'eat_feast',
        text: 'A full cabin breakfast—eggs, crispy bacon, and warm morning sunlight streaming across the wooden table!',
        imageUrl: 'images/adventure/kitchen/feast.webp',
        sceneTheme: { skyTop: '#4c1d95', skyBottom: '#7e22ce', accent: '#facc15', motif: 'victory', caption: 'Full Cabin Breakfast!' },
        options: [],
        isEnding: true
      },
      apple_take: {
        id: 'apple_take',
        text: 'You pick out a crisp, glossy red apple from the fridge drawer.',
        imageUrl: 'images/adventure/kitchen/apple.webp',
        sceneTheme: { skyTop: '#14532d', skyBottom: '#166534', accent: '#ef4444', motif: 'kitchen', caption: 'Fresh Red Apple' },
        options: [
          { label: 'Eat the apple', nextId: 'apple_eat' },
          { label: 'Slice the apple, then eat it', nextId: 'apple_sliced' }
        ]
      },
      apple_eat: {
        id: 'apple_eat',
        text: 'You take a big crisp bite—sweet, juicy, and refreshing!',
        imageUrl: 'images/adventure/kitchen/apple.webp',
        sceneTheme: { skyTop: '#065f46', skyBottom: '#047857', accent: '#34d399', motif: 'victory', caption: 'Crisp Apple Snack!' },
        options: [],
        isEnding: true
      },
      apple_sliced: {
        id: 'apple_sliced',
        text: 'You neatly slice the apple on the wooden cutting board and enjoy every crisp wedge by the window.',
        imageUrl: 'images/adventure/kitchen/apple.webp',
        sceneTheme: { skyTop: '#065f46', skyBottom: '#047857', accent: '#34d399', motif: 'victory', caption: 'Sliced Apple Perfection!' },
        options: [],
        isEnding: true
      },
      water_pour: {
        id: 'water_pour',
        text: 'You turn the brass faucet and fill a crystal-clear glass with cold mountain water.',
        imageUrl: 'images/adventure/kitchen/water.webp',
        sceneTheme: { skyTop: '#0f172a', skyBottom: '#0369a1', accent: '#38bdf8', motif: 'kitchen', caption: 'Glass of Cold Water' },
        options: [
          { label: 'Drink the water', nextId: 'water_drink' }
        ]
      },
      water_drink: {
        id: 'water_drink',
        text: 'Pure, ice-cold cabin spring water—instantly refreshing!',
        imageUrl: 'images/adventure/kitchen/water.webp',
        sceneTheme: { skyTop: '#065f46', skyBottom: '#047857', accent: '#38bdf8', motif: 'victory', caption: 'Refreshed & Hydrated!' },
        options: [],
        isEnding: true
      }
    }
  },
  maze: {
    id: 'maze',
    title: 'Maze',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        text: "It's closed off behind you again. It's so dark you can hardly see the vines along the wall.",
        imageUrl: 'images/adventure/maze/01_start.webp',
        sceneTheme: { skyTop: '#09090b', skyBottom: '#18181b', accent: '#dc2626', motif: 'maze', caption: 'Sealed Corridor' },
        options: [
          { label: 'Turn left', nextId: 'left_cold' },
          { label: 'Turn right', nextId: 'skeleton' }
        ]
      },
      left_cold: {
        id: 'left_cold',
        text: 'The ringing starts again, and a different drum this time. The air keeps getting colder.',
        imageUrl: 'images/adventure/maze/02_left_cold.webp',
        sceneTheme: { skyTop: '#09090b', skyBottom: '#1e293b', accent: '#93c5fd', motif: 'maze', caption: 'Colder Air' },
        options: [
          { label: 'Turn left', nextId: 'snake' },
          { label: 'Turn right', nextId: 'pit' }
        ]
      },
      snake: {
        id: 'snake',
        text: 'A silver snake slithering along the vines, blood red eyes staring right at you.',
        imageUrl: 'images/adventure/maze/03_snake.webp',
        sceneTheme: { skyTop: '#09090b', skyBottom: '#18181b', accent: '#dc2626', motif: 'maze', caption: 'Silver Snake' },
        options: [
          { label: 'Grab the snake', nextId: 'snake_grabbed' },
          { label: 'Turn right: Climb the vines', nextId: 'vines_engulfed' }
        ]
      },
      snake_grabbed: {
        id: 'snake_grabbed',
        text: 'You grab the silver snake—its cold scales coil tightly around your wrist while its red eyes burn.',
        imageUrl: 'images/adventure/maze/04_snake_grabbed.webp',
        sceneTheme: { skyTop: '#09090b', skyBottom: '#18181b', accent: '#dc2626', motif: 'maze', caption: 'Snake in Hand' },
        options: [
          { label: 'Slam it', nextId: 'snake_slam' },
          { label: "Cover its eyes", nextId: 'snake_key_door' }
        ]
      },
      snake_slam: {
        id: 'snake_slam',
        text: 'The snake bounces off the ground and suddenly vanishes back into the dark vines.',
        sceneTheme: { skyTop: '#09090b', skyBottom: '#18181b', accent: '#dc2626', motif: 'danger', caption: 'Slammed!' },
        options: [
          { label: 'Restart', nextId: 'start' }
        ]
      },
      snake_key_door: {
        id: 'snake_key_door',
        text: 'In a puff of smoke the snake turns into a long red key. The vines clear up and a door is revealed.',
        sceneTheme: { skyTop: '#09090b', skyBottom: '#27272a', accent: '#dc2626', motif: 'maze', caption: 'The Long Red Key' },
        options: [
          { label: 'Exit the maze', nextId: 'maze_exit_door' }
        ]
      },
      maze_exit_door: {
        id: 'maze_exit_door',
        text: 'You unlock the door with the long red key and step out into open light—you escaped the maze!',
        imageUrl: 'images/adventure/maze/07_exit_door.webp',
        sceneTheme: { skyTop: '#18181b', skyBottom: '#27272a', accent: '#facc15', motif: 'victory', caption: 'Escaped the Maze!' },
        options: [],
        isEnding: true
      },
      vines_engulfed: {
        id: 'vines_engulfed',
        text: "The vines start twisting, before you can even blink you're engulfed. You turn around and...",
        sceneTheme: { skyTop: '#09090b', skyBottom: '#14532d', accent: '#dc2626', motif: 'danger', caption: 'Engulfed by Vines' },
        options: [
          { label: 'Restart', nextId: 'start' }
        ]
      },
      pit: {
        id: 'pit',
        text: 'A pit, no bottom in sight.',
        sceneTheme: { skyTop: '#000000', skyBottom: '#18181b', accent: '#a1a1aa', motif: 'danger', caption: 'Bottomless Pit' },
        options: [
          { label: 'Turn left: Jump', nextId: 'pit_jump' },
          { label: 'Turn right: Climb the vines', nextId: 'vines_engulfed' }
        ]
      },
      pit_jump: {
        id: 'pit_jump',
        text: 'Falling forever. The walls gently push you away when you get near. Eventually you start to get hungry.',
        sceneTheme: { skyTop: '#000000', skyBottom: '#18181b', accent: '#e4e4e7', motif: 'danger', caption: 'Falling Forever' },
        options: [],
        isEnding: true
      },
      skeleton: {
        id: 'skeleton',
        text: "A skeleton, but there's some soul in it.",
        sceneTheme: { skyTop: '#09090b', skyBottom: '#18181b', accent: '#c084fc', motif: 'maze', caption: 'Soulful Skeleton' },
        options: [
          { label: "Grab its skull", nextId: 'skeleton_skull' },
          { label: "Grab its rib", nextId: 'skeleton_rib' }
        ]
      },
      skeleton_skull: {
        id: 'skeleton_skull',
        text: 'It shrieks and shrieks, but eventually bones drop lifeless to the ground.',
        sceneTheme: { skyTop: '#09090b', skyBottom: '#18181b', accent: '#94a3b8', motif: 'maze', caption: 'Lifeless Bones' },
        options: [
          { label: 'Turn left', nextId: 'flame_tile' },
          { label: 'Turn right', nextId: 'waterfall' }
        ]
      },
      flame_tile: {
        id: 'flame_tile',
        text: "A click as the tile beneath your foot sinks down an inch. A tornado of flames. It doesn't feel good. Then...",
        sceneTheme: { skyTop: '#09090b', skyBottom: '#7f1d1d', accent: '#f97316', motif: 'danger', caption: 'Tornado of Flames' },
        options: [
          { label: 'Restart', nextId: 'start' }
        ]
      },
      waterfall: {
        id: 'waterfall',
        text: "The waterfall is roaring. How come you couldn't hear this a second ago? The water parts around a wide hole, and pale light illuminates the water below.",
        sceneTheme: { skyTop: '#09090b', skyBottom: '#1e293b', accent: '#e2e8f0', motif: 'maze', caption: 'Roaring Waterfall' },
        options: [
          { label: 'Crawl in the hole', nextId: 'crawl_hole' },
          { label: 'Jump in the waterfall', nextId: 'beach_escape' }
        ]
      },
      crawl_hole: {
        id: 'crawl_hole',
        text: "You get your shoulders in, and notice you can't move backwards.",
        sceneTheme: { skyTop: '#000000', skyBottom: '#18181b', accent: '#94a3b8', motif: 'danger', caption: 'Stuck in the Hole' },
        options: [
          { label: 'Restart', nextId: 'start' }
        ]
      },
      beach_escape: {
        id: 'beach_escape',
        text: "You can't breathe, roaring everywhere. A shore, sand beneath your feet. The sun bounces off the tiny waves. Palm trees on a beach nearby.",
        sceneTheme: { skyTop: '#18181b', skyBottom: '#27272a', accent: '#fde047', motif: 'victory', caption: 'Palm Tree Shore!' },
        options: [],
        isEnding: true
      },
      skeleton_rib: {
        id: 'skeleton_rib',
        text: "You wrestle with the skeleton. When you try to pull your hand back it's stuck to the bone. Your attacks do nothing to the skeleton. It's not long before your other hand is stuck too. Next...",
        sceneTheme: { skyTop: '#09090b', skyBottom: '#18181b', accent: '#dc2626', motif: 'danger', caption: 'Stuck to the Bone' },
        options: [
          { label: 'Restart', nextId: 'start' }
        ]
      }
    }
  },
  forest: {
    id: 'forest',
    title: 'Forest',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        text: 'The trees behind you have grown shut—bark seamlessly fused where the trail used to be. Above, pale mist hangs motionless between black pines.',
        imageUrl: 'images/adventure/forest/start.webp',
        sceneTheme: { skyTop: '#09090b', skyBottom: '#18181b', accent: '#dc2626', motif: 'forest', caption: 'Sealed Pines' },
        options: [
          { label: 'Follow the red ribbon tied to a branch', nextId: 'ribbon_trail' },
          { label: 'Step toward the hollow cedar', nextId: 'hollow_cedar' },
          { label: 'Walk toward the dripping water', nextId: 'black_pond' }
        ]
      },
      ribbon_trail: {
        id: 'ribbon_trail',
        text: 'Every fifty paces, another crimson ribbon hangs from a dead branch. Then you notice the knots are still warm.',
        imageUrl: 'images/adventure/forest/ribbon_trail.webp',
        sceneTheme: { skyTop: '#09090b', skyBottom: '#18181b', accent: '#dc2626', motif: 'forest', caption: 'Crimson Ribbons' },
        options: [
          { label: 'Untie the next ribbon', nextId: 'ribbon_untie' },
          { label: 'Keep following the ribbons deeper', nextId: 'lantern_clearing' }
        ]
      },
      ribbon_untie: {
        id: 'ribbon_untie',
        text: 'The moment the knot slips free, every ribbon snaps off its branch and whips upward into the canopy. The mist drops to your knees.',
        imageUrl: 'images/adventure/forest/ribbon_untie.webp',
        sceneTheme: { skyTop: '#09090b', skyBottom: '#1e293b', accent: '#f87171', motif: 'forest', caption: 'Snapped Ribbons' },
        options: [
          { label: 'Run toward the distant blue light', nextId: 'lantern_clearing' },
          { label: 'Drop flat in the pine needles', nextId: 'pine_sleep' }
        ]
      },
      pine_sleep: {
        id: 'pine_sleep',
        text: 'The mist settles over your shoulders like heavy wool. When you finally sit up, the same fused pine wall stands right in front of you.',
        imageUrl: 'images/adventure/forest/pine_sleep.webp',
        sceneTheme: { skyTop: '#000000', skyBottom: '#18181b', accent: '#94a3b8', motif: 'danger', caption: 'Lost in the Mist' },
        options: [
          { label: 'Restart', nextId: 'start' }
        ]
      },
      lantern_clearing: {
        id: 'lantern_clearing',
        text: 'A circle of white birch trees. In the center sits a wrought-iron lantern burning with a silent blue flame, and a rusted hatch beneath its base.',
        imageUrl: 'images/adventure/forest/lantern_clearing.webp',
        sceneTheme: { skyTop: '#09090b', skyBottom: '#1e293b', accent: '#38bdf8', motif: 'forest', caption: 'Birch Clearing' },
        options: [
          { label: 'Open the iron hatch', nextId: 'root_cellar' },
          { label: 'Blow out the blue flame', nextId: 'blue_ash' }
        ]
      },
      blue_ash: {
        id: 'blue_ash',
        text: 'The flame vanishes in a freeze of sparks. Every birch tree around you goes pitch black, and the clearing folds shut.',
        imageUrl: 'images/adventure/forest/blue_ash.webp',
        sceneTheme: { skyTop: '#000000', skyBottom: '#18181b', accent: '#38bdf8', motif: 'danger', caption: 'Extinguished' },
        options: [
          { label: 'Restart', nextId: 'start' }
        ]
      },
      root_cellar: {
        id: 'root_cellar',
        text: 'Stone steps wind down under tangled roots into a warm cellar smelling of cedar smoke and rain. A spiral stair at the far end rises toward daylight.',
        imageUrl: 'images/adventure/forest/root_cellar.webp',
        sceneTheme: { skyTop: '#18181b', skyBottom: '#27272a', accent: '#facc15', motif: 'forest', caption: 'Root Cellar' },
        options: [
          { label: 'Climb up to the daylight', nextId: 'porch_escape' }
        ]
      },
      porch_escape: {
        id: 'porch_escape',
        text: 'You emerge onto a quiet timber porch overlooking an open valley. Morning sun warms your face—you made it out of the forest!',
        imageUrl: 'images/adventure/forest/porch_escape.webp',
        sceneTheme: { skyTop: '#18181b', skyBottom: '#27272a', accent: '#facc15', motif: 'victory', caption: 'Valley Sunrise!' },
        options: [],
        isEnding: true
      },
      hollow_cedar: {
        id: 'hollow_cedar',
        text: 'The cedar trunk is wide enough to walk inside. Hundreds of tiny brass bells hang from the bark, completely silent despite the wind.',
        imageUrl: 'images/adventure/forest/hollow_cedar.webp',
        sceneTheme: { skyTop: '#09090b', skyBottom: '#18181b', accent: '#fbbf24', motif: 'forest', caption: 'Hollow Cedar' },
        options: [
          { label: 'Ring one of the brass bells', nextId: 'bell_echo' },
          { label: 'Climb the notches inside the trunk', nextId: 'canopy_bridge' }
        ]
      },
      bell_echo: {
        id: 'bell_echo',
        text: 'One clear note rings out—then every bell in the tree answers in unison. The floor drops away and swallows you into dark moss.',
        sceneTheme: { skyTop: '#000000', skyBottom: '#18181b', accent: '#fbbf24', motif: 'danger', caption: 'Ringing Hollow' },
        options: [
          { label: 'Restart', nextId: 'start' }
        ]
      },
      canopy_bridge: {
        id: 'canopy_bridge',
        text: 'High above the fog, a rope bridge sways between the tallest pines. Across the gap, a fire-watch tower glows amber against the sky.',
        imageUrl: 'images/adventure/forest/canopy_bridge.webp',
        sceneTheme: { skyTop: '#09090b', skyBottom: '#1e293b', accent: '#f59e0b', motif: 'forest', caption: 'Canopy Bridge' },
        options: [
          { label: 'Cross the rope bridge', nextId: 'watchtower' },
          { label: 'Lean over to look into the mist', nextId: 'mist_vertigo' }
        ]
      },
      mist_vertigo: {
        id: 'mist_vertigo',
        text: 'The mist below parts like water, pulling your balance with it. A rope snaps—and you wake back on the forest floor.',
        imageUrl: 'images/adventure/forest/mist_vertigo.webp',
        sceneTheme: { skyTop: '#000000', skyBottom: '#18181b', accent: '#f87171', motif: 'danger', caption: 'Fallen from the Canopy' },
        options: [
          { label: 'Restart', nextId: 'start' }
        ]
      },
      watchtower: {
        id: 'watchtower',
        text: 'You step onto the fire-watch deck. Beyond the treeline, highway lights glitter in the clear air—and a steel stair leads straight down to the road!',
        imageUrl: 'images/adventure/forest/watchtower.webp',
        sceneTheme: { skyTop: '#18181b', skyBottom: '#27272a', accent: '#f59e0b', motif: 'victory', caption: 'Fire-Watch Tower!' },
        options: [],
        isEnding: true
      },
      black_pond: {
        id: 'black_pond',
        text: 'A mirror-black pond ringed with white stones. Halfway across, an empty wooden rowboat floats with a flickering lantern at its bow.',
        imageUrl: 'images/adventure/forest/black_pond.webp',
        sceneTheme: { skyTop: '#09090b', skyBottom: '#0f172a', accent: '#e2e8f0', motif: 'forest', caption: 'Black Pond' },
        options: [
          { label: 'Wade in toward the rowboat', nextId: 'rowboat_wade' },
          { label: 'Walk around the white-stone shore', nextId: 'stone_circle' }
        ]
      },
      rowboat_wade: {
        id: 'rowboat_wade',
        text: 'The water grips your boots like cold oil. Halfway out, the lantern winks out and something cold wraps around your ankle.',
        sceneTheme: { skyTop: '#000000', skyBottom: '#0f172a', accent: '#dc2626', motif: 'danger', caption: 'Pulled Under' },
        options: [
          { label: 'Restart', nextId: 'start' }
        ]
      },
      stone_circle: {
        id: 'stone_circle',
        text: 'On the far shore, seven white stones stand like a gate. Beyond them, the pines thin—you smell salt air and hear waves breaking below.',
        imageUrl: 'images/adventure/forest/stone_circle.webp',
        sceneTheme: { skyTop: '#09090b', skyBottom: '#1e293b', accent: '#f8fafc', motif: 'forest', caption: 'White Stone Gate' },
        options: [
          { label: 'Step between the white stones', nextId: 'cliff_escape' },
          { label: 'Pick up one of the white stones', nextId: 'stone_curse' }
        ]
      },
      stone_curse: {
        id: 'stone_curse',
        text: 'The stone turns ice-cold in your palm. The sound of waves vanishes, and the black pines close back around you.',
        sceneTheme: { skyTop: '#000000', skyBottom: '#18181b', accent: '#94a3b8', motif: 'danger', caption: 'Stone Curse' },
        options: [
          { label: 'Restart', nextId: 'start' }
        ]
      },
      cliff_escape: {
        id: 'cliff_escape',
        text: 'You step through the white stones onto a windswept coastal bluff. Starlight shimmers over open ocean—you escaped the forest!',
        sceneTheme: { skyTop: '#18181b', skyBottom: '#27272a', accent: '#38bdf8', motif: 'victory', caption: 'Coastal Bluff!' },
        options: [],
        isEnding: true
      }
    }
  }
};
