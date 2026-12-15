import { Component } from '@angular/core';
import { ContentRowComponent } from '../../../../misc/content-row/content-row.component';
import { UserDataService } from '../../../../services/user-data.service';

export const POEMS = [
  {
    title: 'Find Me Again',
    author: 'Jay van Adrichem Boogaert',
    date: '2026',
    lines: [
      "I keep seeing you on subway cars,",
      "in alley ways, and blurry bars",
      "in stacks of hay and shooting stars",
      "",
      "I keep seeing you through tinted glass,",
      "in shady masks, through sidewalk cracks",
      "I keep seeing you across the street",
      "there’s too much traffic we can’t meet",
      "",
      "I keep seeing you along the way,",
      "in memories and yesterday,",
      "in mysteries and broadway plays",
      "",
      "I keep seeing you in burning logs",
      "in fireworks and cannon shots",
      "I keep hearing you in roaring crowds",
      "in foreign shouts and looping sounds",
      "",
      "I keep hearing you in drums and traps",
      "in hums and claps",
      "and brass and beats in melodies",
      "",
      "I keep feeling you inside the leather",
      "in drops of rain and floating feathers",
      "I keep feeling you in all the threads,",
      "right down my spine behind my head",
      "",
      "I keep tasting you in dripping ice",
      "in candy canes and specks of spice",
      "I keep tasting you in chocolate bars",
      "in sour sweets and jelly jars",
      "",
      "I keep smelling you in frozen treats",
      "in lavender and laundered sheets",
      "I keep smelling you in bakeries",
      "in flower bulbs and blooming trees",
      "",
      "I only hear you on the phone",
      "Is that your voice's natural tone?",
      "I only see you on my screen,",
      "never right in front of me",
      "",
      "I keep seeing you when it’s pitch black",
      "in nods and skips, in gaps and blinks",
      "When I wake up I’m all alone",
      "Me, myself, and my phone",
      "I don’t know where else to look",
      "Find me again"
    ] as string[]
  },
  {
    title: 'Boots',
    author: 'Rudyard Kipling',
    date: '1903',
    lines: [
      "We're foot—slog—slog—slog—sloggin' over Africa",
      "Foot—foot—foot—foot—sloggin' over Africa --",
      "(Boots—boots—boots—boots—movin' up and down again!)",
      "There's no discharge in the war!",
      "Seven—six—eleven—five—nine-an'-twenty mile to-day",
      "Four—eleven—seventeen—thirty-two the day before --",
      "(Boots—boots—boots—boots—movin' up and down again!)",
      "There's no discharge in the war!",
      "Don't—don't—don't—don't—look at what's in front of you.",
      "(Boots—boots—boots—boots—movin' up an' down again);",
      "Men—men—men—men—men go mad with watchin' em,",
      "An' there's no discharge in the war!",
      "Count—count—count—count—the bullets in the bandoliers.",
      "If—your—eyes—drop—they will get atop o' you!",
      "(Boots—boots—boots—boots—movin' up and down again) --",
      "There's no discharge in the war!",
      "We—can—stick—out—'unger, thirst, an' weariness,",
      "But—not—not—not—not the chronic sight of 'em,",
      "Boot—boots—boots—boots—movin' up an' down again,",
      "An' there's no discharge in the war!",
      "'Taint—so—bad—by—day because o' company,",
      "But night—brings—long—strings—o' forty thousand million",
      "Boots—boots—boots—boots—movin' up an' down again.",
      "There's no discharge in the war!",
      "I—'ave—marched—six—weeks in 'Ell an' certify",
      "It—is—not—fire—devils, dark, or anything,",
      "But boots—boots—boots—boots—movin' up an' down again,",
      "An' there's no discharge in the war!",
      "Try—try—try—try—to think o' something different",
      "Oh—my—God—keep—me from goin' lunatic!",
      "(Boots—boots—boots—boots—movin' up an' down again!)",
      "There's no discharge in the war!"
    ] as string[]
  },
  {
    title: 'What lips my lips have kissed, and where, and why',
    author: 'Edna St. Vincent Millay',
    date: '1920',
    lines: [
      'What lips my lips have kissed, and where, and why,',
      'I have forgotten, and what arms have lain',
      'Under my head till morning; but the rain',
      'Is full of ghosts tonight, that tap and sigh',
      'Upon the glass and listen for reply,',
      'And in my heart there stirs a quiet pain',
      'For unremembered lads that not again',
      'Will turn to me at midnight with a cry.',
      '',
      'Thus in the winter stands the lonely tree,',
      'Nor knows what birds have vanished one by one,',
      'Yet knows its boughs more silent than before:',
      'I cannot say what loves have come and gone,',
      'I only know that summer sang in me',
      'A little while, that in me sings no more.'
    ] as string[]
  },
  {
    title: 'Magdalene: The Addict',
    author: 'Marie Howe',
    date: '2017',
    lines: [
      'I liked Hell,',
      'I liked to go there alone',
      'relieved to lie in the wreckage, ruined, physically undone.',
      'The worst had happened. What else could hurt me then?',
      'I thought it was the worst, thought nothing worse could come.',
      'Then nothing did, and no one'
    ] as string[]
  },
  {
    title: 'The Road Not Taken',
    author: 'Robert Frost',
    date: '1915',
    lines: [
      'Two roads diverged in a yellow wood,',
      'And sorry I could not travel both',
      'And be one traveler, long I stood',
      'And looked down one as far as I could',
      'To where it bent in the undergrowth;',
      '',
      'Then took the other, as just as fair,',
      'And having perhaps the better claim,',
      'Because it was grassy and wanted wear;',
      'Though as for that the passing there',
      'Had worn them really about the same,',
      '',
      'And both that morning equally lay',
      'In leaves no step had trodden black.',
      'Oh, I kept the first for another day!',
      'Yet knowing how way leads on to way,',
      'I doubted if I should ever come back.',
      '',
      'I shall be telling this with a sigh',
      'Somewhere ages and ages hence:',
      'Two roads diverged in a wood, and I—',
      'I took the one less traveled by,',
      'And that has made all the difference.'
    ] as string[]
  },
  {
    title: 'No Man Is An Island',
    author: 'John Donne',
    date: '1624',
    lines: [
      'No man is an island,',
      'Entire of itself;',
      'Every man is a piece of the continent,',
      'A part of the main.',
      'If a clod be washed away by the sea,',
      'Europe is the less,',
      'As well as if a promontory were:',
      "As well as if a manor of thy friend's",
      'Or of thine own were.',
      "Any man's death diminishes me,",
      'Because I am involved in mankind.',
      'And therefore never send to know for whom the bell tolls;',
      'It tolls for thee.'
    ] as string[]
  },
  {
    title: 'Sonnet 18',
    author: 'William Shakespeare',
    date: '1609',
    lines: [
      "Shall I compare thee to a summer’s day?",
      "Thou art more lovely and more temperate:",
      "Rough winds do shake the darling buds of May,",
      "And summer’s lease hath all too short a date;",
      "Sometime too hot the eye of heaven shines,",
      "And often is his gold complexion dimm'd;",
      "And every fair from fair sometime declines,",
      "By chance or nature’s changing course untrimm'd;",
      "But thy eternal summer shall not fade,",
      "Nor lose possession of that fair thou ow’st;",
      "Nor shall death brag thou wander’st in his shade,",
      "When in eternal lines to time thou grow’st:",
      "So long as men can breathe or eyes can see,",
      "So long lives this, and this gives life to thee."
    ] as string[]
  },
  {
    title: 'The Odyssey: Book 1: lines 1–10',
    author: 'Homer',
    date: '~700 BCE',
    lines: [
      'Sing in me, Muse, and through me tell the story',
      'of that man skilled in all ways of contending,',
      'the wanderer, harried for years on end,',
      'after he plundered the stronghold',
      'on the proud height of Troy.',
      'He saw the townlands',
      'and learned the minds of many distant men,',
      'and weathered many bitter nights and days',
      'in his deep heart at sea, while he fought only',
      'to save his life, to bring his comrades home.'
    ] as string[]
  },
  {
    title: '31',
    author: 'Sappho',
    date: '~600 BCE',
    lines: [
      'He seems to me equal to gods that man',
      'whoever he is who opposite you',
      'sits and listens close',
      'to your sweet speaking',
      '',
      'and lovely laughing—oh it',
      'puts the heart in my chest on wings',
      'for when I look at you, even a moment, no speaking',
      'is left in me',
      '',
      'no: tongue breaks and thin',
      'fire is racing under skin',
      'and in eyes no sight and drumming',
      'fills ears',
      '',
      'and cold sweat holds me and shaking',
      'grips me all, greener than grass',
      'I am and dead—or almost',
      'I seem to me.',
      '',
      'But all is to be dared, because even a person of poverty'
    ] as string[]
  },
  {
    title: 'The Guest House',
    author: 'Jalaluddin Rumi',
    date: '~1230',
    lines: [
      'This being human is a guest house.',
      'Every morning a new arrival.',
      '',
      'A joy, a depression, a meanness,',
      'some momentary awareness comes',
      'as an unexpected visitor.',
      '',
      'Welcome and entertain them all!',
      'Even if they’re a crowd of sorrows,',
      'who violently sweep your house',
      'empty of its furniture,',
      'still, treat each guest honorably.',
      'He may be clearing you out',
      'for some new delight.',
      '',
      'The dark thought, the shame, the malice,',
      'meet them at the door laughing,',
      'and invite them in.',
      '',
      'Be grateful for whoever comes,',
      'because each has been sent',
      'as a guide from beyond.'
    ] as string[]
  },
  {
    title: 'Harlem /// A Dream Deferred',
    author: 'Langston Hughes',
    date: '1951',
    lines: [
      'What happens to a dream deferred?',
      '',
      'Does it dry up',
      'like a raisin in the sun?',
      'Or fester like a sore—',
      'And then run?',
      'Does it stink like rotten meat?',
      'Or crust and sugar over—',
      'like a syrupy sweet?',
      '',
      'Maybe it just sags',
      'like a heavy load.',
      '',
      'Or does it explode?'
    ] as string[]
  },
  {
    title: 'I Know Why The Caged Bird Sings',
    author: 'Maya Angelou',
    date: '1969',
    lines: [
      'The free bird leaps',
      'on the back of the wind',
      'and floats downstream',
      'till the current ends',
      'and dips his wings',
      'in the orange sun rays',
      'and dares to claim the sky.',
      '',
      'But a bird that stalks',
      'down his narrow cage',
      'can seldom see through',
      'his bars of rage',
      'his wings are clipped and',
      'his feet are tied',
      'so he opens his throat to sing.',
      '',
      'The caged bird sings',
      'with fearful trill',
      'of the things unknown',
      'but longed for still',
      'and his tune is heard',
      'on the distant hill',
      'for the caged bird',
      'sings of freedom',
      '',
      'The free bird thinks of another breeze',
      'and the trade winds soft through the sighing trees',
      'and the fat worms waiting on a dawn-bright lawn',
      'and he names the sky his own.',
      '',
      'But a caged bird stands on the grave of dreams',
      'his shadow shouts on a nightmare scream',
      'his wings are clipped and his feet are tied',
      'so he opens his throat to sing',
      '',
      'The caged bird sings',
      'with a fearful trill',
      'of things unknown',
      'but longed for still',
      'and his tune is heard',
      'on the distant hill',
      'for the caged bird',
      'sings of freedom.'
    ] as string[]
  },
  {
    title: 'Because I could not stop for Death',
    author: 'Emily Dickinson',
    date: '~1860',
    lines: [
      'Because I could not stop for Death—',
      'He kindly stopped for me—',
      'The Carriage held but just Ourselves—',
      'And Immortality.',
      '',
      'We slowly drove—He knew no haste',
      'And I had put away',
      'My labor and my leisure too,',
      'For His Civility—',
      '',
      'We passed the School, where Children strove',
      'At Recess—in the Ring—',
      'We passed the Fields of Gazing Grain—',
      'We passed the Setting Sun—',
      '',
      'Or rather—He passed us—',
      'The Dews drew quivering and chill—',
      'For only Gossamer, my Gown—',
      'My Tippet—only Tulle—',
      '',
      'We paused before a House that seemed',
      'A Swelling of the Ground—',
      'The Roof was scarcely visible—',
      'The Cornice—in the Ground—',
      '',
      'Since then—’tis Centuries—and yet',
      'Feels shorter than the Day',
      'I first surmised the Horses’ Heads',
      'Were toward Eternity—'
    ] as string[]
  },
  {
    title: 'I Burn For You',
    author: 'Kamryn Tanner',
    date: '2024',
    lines: [
      "I was burning while you came blaming me for the smell of ashes,",
      "blind to see you were holding the box of matches,",
      "I was burning when you first laid your hands on me, tears filling my eyes,",
      "as yours are unrecognizable,",
      "I am struggling to break apart from you.",
      "My heart is aching,",
      "i hear you breaking all my things,",
      "the person I fell in love with is fading",
      "i’m too scared to lose you.",
      "I join you, I am nothing."
    ] as string[]
  },
];

@Component({
  selector: 'app-poems-page',
  standalone: true,
  imports: [ContentRowComponent],
  templateUrl: './poems-page.component.html',
  styleUrl: './poems-page.component.scss'
})
export class PoemsPageComponent {
  sortKey: 'title' | 'author' | 'date' | 'read' = 'title';
  sortAsc: boolean = true;

  constructor(private userData: UserDataService) { }

  get sortedItems() {
    return [...POEMS].sort((a, b) => {
      let cmp = 0;
      if (this.sortKey === 'read') {
        const aRead = this.userData.isWritingRead('/writing/poems/' + this.getPoemIndex(a)) ? 1 : 0;
        const bRead = this.userData.isWritingRead('/writing/poems/' + this.getPoemIndex(b)) ? 1 : 0;
        cmp = aRead - bRead;
        if (cmp === 0) {
          return this.parseYear(b.date) - this.parseYear(a.date);
        }
      } else if (this.sortKey === 'date') {
        cmp = this.parseYear(a.date) - this.parseYear(b.date);
      } else {
        cmp = a[this.sortKey].localeCompare(b[this.sortKey]);
      }
      return this.sortAsc ? cmp : -cmp;
    });
  }

  sortBy(key: 'title' | 'author' | 'date' | 'read'): void {
    if (this.sortKey === key) {
      this.sortAsc = !this.sortAsc;
    } else {
      this.sortKey = key;
      this.sortAsc = key !== 'date'; // Title & Author: A-Z; Date: most recent first
    }
  }

  getPoemIndex(item: (typeof POEMS)[number]): number {
    return POEMS.indexOf(item);
  }

  private parseYear(date: string): number {
    const num = parseInt(date.replace(/\D/g, ''), 10);
    return date.toUpperCase().includes('BCE') ? -num : num;
  }
}
