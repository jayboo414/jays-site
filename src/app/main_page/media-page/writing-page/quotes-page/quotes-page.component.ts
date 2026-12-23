import { Component } from '@angular/core';
import { ContentRowComponent } from '../../../../misc/content-row/content-row.component';
import { UserDataService } from '../../../../services/user-data.service';
import { TranslatePipe } from '@ngx-translate/core';

export interface QuoteItem {
  title: string;
  author: string;
  date: string;
  quote: string;
}

export const QUOTES: QuoteItem[] = [
  {
    title: 'The unexamined life',
    author: 'Socrates',
    date: '399 BCE',
    quote: 'The unexamined life is not worth living'
  },
  {
    title: 'Becoming worthy',
    author: 'Richard K Nelson',
    date: 'c. 1980',
    quote: 'There are ways of becoming worthy of the lessons taught to you, most of all by passing them along'
  },
  {
    title: 'Footprints in the sand',
    author: 'Arthur Schopenhauer',
    date: '1851',
    quote: 'From all this it may be concluded that thoughts put down on paper are nothing more than footprints in the sand: one sees the road the man has taken, but in order to know what he saw on the way, one requires his eyes'
  },
  {
    title: 'Was that life?',
    author: 'Friedrich Nietzsche',
    date: '1883',
    quote: 'Was that life? Well then! Once more'
  },
  {
    title: 'Enter the future',
    author: 'Paul Valéry',
    date: 'c. 1930',
    quote: 'We enter the future backward'
  },
  {
    title: 'Greatest glory',
    author: 'Oliver Goldsmith',
    date: '1762',
    quote: 'Our greatest glory is, not in never falling, but in rising every time we fall'
  },
  {
    title: 'Think',
    author: 'René Descartes',
    date: '1637',
    quote: 'I think, therefore I am.'
  },
  {
    title: 'Riding a bicycle',
    author: 'Albert Einstein',
    date: '1930',
    quote: 'Life is like riding a bicycle. To keep your balance, you must keep moving'
  },
  {
    title: 'Honesty',
    author: 'Mark Twain',
    date: '1894',
    quote: 'If you tell the truth, you don\'t have to remember anything.'
  },
  {
    title: 'Three words',
    author: 'Robert Frost',
    date: '1954',
    quote: 'In three words I can sum up everything I\'ve learned about life: it goes on'
  },
  {
    title: 'To be',
    author: 'William Shakespeare',
    date: '1603',
    quote: 'To be or not to be, that is the question'
  },
  {
    title: 'Fear',
    author: 'Franklin D. Roosevelt',
    date: '1933',
    quote: 'The only thing we have to fear is fear itself'
  },
  {
    title: 'Dream',
    author: 'Martin Luther King Jr',
    date: '1963',
    quote: 'I have a dream that one day this nation will rise up and live out the true meaning of its creed: "We hold these truths to be self-evident, that all men are created equal"'
  },
  {
    title: 'Struggle',
    author: 'Frederick Douglass',
    date: '1857',
    quote: 'If there is no struggle, there is no progress'
  },
  {
    title: 'Injustice',
    author: 'Martin Luther King Jr',
    date: '1963',
    quote: 'Injustice anywhere is a threat to justice everywhere'
  },
  {
    title: 'Change',
    author: 'Angela Davis',
    date: '1979',
    quote: 'I am no longer accepting the things I cannot change. I am changing the things I cannot accept'
  },
  {
    title: 'Agony',
    author: 'Maya Angelou',
    date: '1969',
    quote: 'There is no greater agony than bearing an untold story inside you'
  },
  {
    title: 'Change',
    author: 'James Baldwin',
    date: '1962',
    quote: 'Not everything that is faced can be changed, but nothing can be changed until it is faced'
  },
  {
    title: 'Stories',
    author: 'Joan Didion',
    date: '1979',
    quote: 'We tell ourselves stories in order to live'
  },
  {
    title: 'Diplomacy',
    author: 'Theodore Roosevelt',
    date: '1900',
    quote: 'Speak softly and carry a big stick; you will go far'
  },
  {
    title: 'Duty',
    author: 'John F. Kennedy',
    date: '1961',
    quote: 'Ask not what your country can do for you — ask what you can do for your country'
  },
  {
    title: 'Power',
    author: 'Abraham Lincoln',
    date: '1856',
    quote: 'The ballot is stronger than the bullet'
  },
  {
    title: 'Ideas',
    author: 'Medgar Evers',
    date: 'c. 1960',
    quote: 'You can kill a man, but you can\'t kill an idea'
  },
  {
    title: 'Giants',
    author: 'Isaac Newton',
    date: '1676',
    quote: 'If I have seen further it is by standing on the shoulders of Giants'
  },
  {
    title: 'Success',
    author: 'Stephen Hawking',
    date: '2016',
    quote: 'However difficult life may seem, there is always something you can do and succeed at'
  },
  {
    title: 'Difference',
    author: 'Jane Goodall',
    date: '1999',
    quote: 'What you do makes a difference, and you have to decide what kind of difference you want to make'
  },
  {
    title: 'Distance',
    author: 'Alan Turing',
    date: '1950',
    quote: 'We can only see a short distance ahead, but we can see plenty there that needs to be done'
  },
  {
    title: 'This way',
    author: 'Grace Hopper',
    date: '1976',
    quote: 'The most dangerous phrase in the language is, "We\'ve always done it this way"'
  },
  {
    title: 'Talk',
    author: 'Linus Torvalds',
    date: '2000',
    quote: 'Talk is cheap. Show me the code'
  },
  {
    title: 'Speak',
    author: 'Shuruppak',
    date: 'c. 2500 BCE',
    quote: 'You should not speak improperly; later it will lay a trap for you'
  },
  {
    title: 'River',
    author: 'Heraclitus',
    date: 'c. 500 BCE',
    quote: 'No man ever steps in the same river twice, for it\'s not the same river and he\'s not the same man'
  },
  {
    title: 'Leverage',
    author: 'Archimedes',
    date: 'c. 240 BCE',
    quote: 'Give me a place to stand, and I will move the Earth'
  },
  {
    title: 'Dogs',
    author: 'N/A',
    date: 'c. 1850 BCE',
    quote: 'In a city without dogs, the fox is overseer'
  },
  {
    title: 'Journey',
    author: 'Laozi',
    date: 'c. 400 BCE',
    quote: 'A journey of a thousand miles begins beneath one\'s feet'
  },
  {
    title: 'Good',
    author: 'Ashoka',
    date: 'c. 250 BCE',
    quote: 'To do good is difficult. One who does good first does something hard to do... Truly, it is easy to do evil'
  },
  {
    title: 'Sleep',
    author: 'Homer',
    date: 'c. 700 BCE',
    quote: 'There is a time for many words, and there is also a time for sleep'
  },
  {
    title: 'Virtue',
    author: 'Aristotle',
    date: 'c. 340 BCE',
    quote: 'These virtues are formed in man by his doing the actions ... one swallow does not make a summer.'
  },
  {
    title: 'Postpone',
    author: 'Seneca the Younger',
    date: 'c. 65',
    quote: 'While we are postponing, life speeds by'
  },
  {
    title: 'Mind',
    author: 'Marcus Aurelius',
    date: 'c. 175',
    quote: 'You have power over your mind—not outside events. Realize this, and you will find strength'
  },
  {
    title: 'Be',
    author: 'Epictetus',
    date: 'c. 108',
    quote: 'First say to yourself what you would be; and then do what you have to do'
  },
  {
    title: 'Be',
    author: 'Marcus Aurelius',
    date: 'c. 175',
    quote: 'Waste no more time arguing about what a good man should be. Be one'
  },
  {
    title: 'Vote',
    author: 'Barack Obama`',
    date: '2016',
    quote: 'Don\'t boo. Vote'
  },
  {
    title: 'Impossible',
    author: 'Nelson Mandela',
    date: '2001',
    quote: 'It always seems impossible until it\'s done'
  },
  {
    title: 'Step',
    author: 'Neil Armstrong',
    date: '1969',
    quote: 'That\'s one small step for man, one giant leap for mankind'
  },
  {
    title: 'Dream',
    author: 'Martin Luther King Jr',
    date: '1963',
    quote: 'I have a dream that my four little children will one day live in a nation where they will not be judged by the color of their skin but by the content of their character'
  },
  {
    title: 'Souls',
    author: 'Emily Bronte',
    date: '1847',
    quote: 'Whatever our souls are made of, his and mine are the same'
  },
  {
    title: 'Poet',
    author: 'Plato',
    date: 'c. 380 BCE',
    quote: 'At the touch of love everyone becomes a poet'
  },
  {
    title: 'Courage',
    author: 'Laozi',
    date: 'c. 500 BCE',
    quote: 'Being deeply loved by someone gives you strength, while loving someone deeply gives you courage'
  },
  {
    title: 'Soul',
    author: 'Aristotle',
    date: 'c. 340 BCE',
    quote: 'Love is composed of a single soul inhabiting two bodies'
  },
  {
    title: 'Soul',
    author: 'Jane Austen',
    date: '1817',
    quote: 'You pierce my soul. I am half agony, half hope. Tell me not that I am too late, that such precious feelings are gone for ever'
  },
  {
    title: 'Rage',
    author: 'Dylan Thomas',
    date: '1951',
    quote: 'Do not go gentle into that good night, / Old age should burn and rave at close of day; / Rage, rage against the dying of the light'
  },
  {
    title: 'Faith',
    author: 'Søren Kierkegaard',
    date: '1843',
    quote: 'Faith begins precisely where thinking leaves off'
  },
  {
    title: 'Start',
    author: 'Rumi',
    date: 'c. 1250',
    quote: 'As you start to walk on the way, the way appears'
  },
  {
    title: 'Risk',
    author: 'C.S. Lewis',
    date: '1961',
    quote: 'Only a real risk tests the reality of a belief'
  },
  {
    title: 'Grief',
    author: 'Joan Didion',
    date: '2005',
    quote: 'Grief turns out to be a place none of us know until we reach it'
  },
  {
    title: 'Winter',
    author: 'Albert Camus',
    date: '1954',
    quote: 'In the depth of winter, I finally learned that within me there lay an invincible summer'
  },
  {
    title: 'Power',
    author: 'Mary Wollstonecraft',
    date: '1792',
    quote: 'I do not wish them to have power over men; but over themselves'
  },
  {
    title: 'Knowledge',
    author: 'Sun Tzu',
    date: 'c. 500 BCE',
    quote: 'If you know the enemy and know yourself, you need not fear the result of a hundred battles'
  },
  {
    title: 'Perception',
    author: 'Niccolò Machiavelli',
    date: '1513',
    quote: 'Everyone sees what you appear to be, few experience what you really are'
  },
  {
    title: 'Ecstasy',
    author: 'Emily Dickinson',
    date: '1870',
    quote: 'Find ecstasy in life; the mere sense of living is joy enough'
  },
  {
    title: 'Peace',
    author: 'Albert Einstein',
    date: '1931',
    quote: 'Peace cannot be kept by force; it can only be achieved by understanding'
  },
  {
    title: 'Peace',
    author: 'Eleanor Roosevelt',
    date: '1951',
    quote: 'It isn\'t enough to talk about peace. One must believe in it. And it isn\'t enough to believe in it. One must work at it'
  },
  {
    title: 'Humanity',
    author: 'Mahatma Gandhi',
    date: '1938',
    quote: 'You must not lose faith in humanity. Humanity is an ocean; if a few drops of the ocean are dirty, the ocean does not become dirty'
  },
  {
    title: 'Happiness',
    author: 'Napoleon Bonaparte',
    date: 'c. 1796',
    quote: 'My happiness is to be near you'
  },
  {
    title: 'Honesty',
    author: 'George Washington',
    date: '1796',
    quote: 'I hold the maxim no less applicable to public than to private affairs, that honesty is the best policy'
  },
  {
    title: 'Truth',
    author: 'Thomas Jefferson',
    date: '1776',
    quote: 'We hold these truths to be self-evident, that all men are created equal, that they are endowed by their Creator with certain unalienable Rights, that among these are Life, Liberty and the pursuit of Happiness'
  },
  {
    title: 'Time',
    author: 'Charles Darwin',
    date: 'c. 1876',
    quote: 'A man who dares to waste one hour of time has not discovered the value of life'
  },
  {
    title: 'Equity',
    author: 'Karl Marx',
    date: '1875',
    quote: 'From each according to his abilities, to each according to his needs'
  },
  {
    title: 'Belief',
    author: 'Gaius Julius Caesar',
    date: 'c. 50 BCE',
    quote: 'Men willingly believe what they wish'
  },
  {
    title: 'Conquer',
    author: 'Gaius Julius Caesar',
    date: 'c 47 BCE',
    quote: 'I came, I saw, I conquered'
  },
  {
    title: 'Fate',
    author: 'Ludwig van Beethoven',
    date: '1801',
    quote: 'I shall seize fate by the throat; it shall certainly never wholly overcome me'
  },
  {
    title: 'Julia',
    author: 'Ulysses S. Grant',
    date: '1846',
    quote: 'In the thickest of it I thought of Julia'
  },
  {
    title: 'Learning',
    author: 'Leonardo da Vinci',
    date: 'c. 1500',
    quote: 'Learning never exhausts the mind'
  },
  {
    title: 'Wisdom',
    author: 'Leonardo da Vinci',
    date: 'c. 1150',
    quote: 'Wisdom is the daughter of experience'
  },
  {
    title: 'Times',
    author: 'Charles Dickens',
    date: '1859',
    quote: 'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness'
  },
  {
    title: 'Secrets',
    author: 'Benjamin Franklin',
    date: '1735',
    quote: 'Three may keep a secret, if two of them are dead'
  },
  {
    title: 'Ego',
    author: 'Sigmund Freud',
    date: '1917',
    quote: 'The ego is not master in its own house'
  },
  {
    title: 'Discovery',
    author: 'Marie Curie',
    date: '1894',
    quote: 'One never notices what has been done; one can only see what remains to be done'
  },
];

@Component({
  selector: 'app-quotes-page',
  standalone: true,
  imports: [ContentRowComponent, TranslatePipe],
  templateUrl: './quotes-page.component.html',
  styleUrl: './quotes-page.component.scss'
})
export class QuotesPageComponent {
  sortKey: 'title' | 'author' | 'date' | 'read' = 'title';
  sortAsc: boolean = true;

  constructor(private userData: UserDataService) { }

  get sortedItems(): QuoteItem[] {
    return [...QUOTES].sort((a, b) => {
      let cmp = 0;
      if (this.sortKey === 'read') {
        const aRead = this.userData.isWritingRead('/writing/quotes/' + this.getQuoteIndex(a)) ? 1 : 0;
        const bRead = this.userData.isWritingRead('/writing/quotes/' + this.getQuoteIndex(b)) ? 1 : 0;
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
      this.sortAsc = key !== 'date';
    }
  }

  getQuoteIndex(item: QuoteItem): number {
    return QUOTES.indexOf(item);
  }

  private parseYear(date: string): number {
    const num = parseInt(date.replace(/\D/g, ''), 10) || 0;
    return date.toUpperCase().includes('BCE') ? -num : num;
  }
}
