import { Component } from '@angular/core';
import { FaithTraditionViewComponent, TraditionEntry } from '../shared/faith-tradition-view.component';

@Component({
  selector: 'app-hinduism',
  standalone: true,
  imports: [FaithTraditionViewComponent],
  template: `<app-faith-tradition-view [entries]="entries" />`
})
export class HinduismComponent {
  readonly entries: TraditionEntry[] = [
    {
      reference: 'Bhagavad Gita 18.66',
      text: 'Abandoning all duties, take refuge in me alone. I shall liberate you from all sins. Do not grieve.',
      imageUrl: 'images/faith/hinduism/duties.jpeg'
    },
    {
      reference: 'Rigveda 10.129',
      text: 'Then even nothingness was not, nor existence, There was no air then, nor the heavens beyond it. What covered it? Where was it? In whose keeping Was there then cosmic water, in depths unfathomed?',
      imageUrl: 'images/faith/hinduism/agni.jpeg'
    },
    {
      reference: 'Brihadaranyaka Upanishad 1.3.28',
      text: 'Lead me from the unreal to the real, from darkness to light, from death to immortality.',
      imageUrl: 'images/faith/hinduism/real.jpeg'
    },
    {
      reference: 'Rigveda 1.164.46',
      text: 'Truth is one; the wise call it by many names. /// They have styled (him, the Sun), Indra, Mitra, Varuna, Agni, and he is the celestial, well-winged Garutmat, for learned priests call one by many names as they speak of Agni, Yama, Mātariśvan. /// That which exists is One: sages call it by various names /// They call Him Indra, Mitra, Varuṇa, Agni; and He is the divine Bird, the strong-winged Garutmān. Reality is One; the illumined speak of it in many ways—they name it Agni, Yama, Mātariśvan. /// To what is One, sages give many a title',
      imageUrl: 'images/faith/hinduism/shiva.jpeg'
    },
    {
      reference: 'Chandogya Upanishad 6.8.7',
      text: '‘That which is the subtlest of all is the Self of all this. It is the Truth. It is the Self. That thou art, O Śvetaketu.’ [Śvetaketu then said,] ‘Sir, please explain this to me again.’ ‘Yes, Somya, I will explain again,’ replied his father.',
      imageUrl: 'images/faith/hinduism/Chandogya.jpeg'
    },
    {
      reference: 'Bhagavad Gita 2.20 & 2.22',
      text: 'The soul is neither born, nor does it ever die; nor having once existed, does it ever cease to be. The soul is without birth, eternal, immortal, and ageless. It is not destroyed when the body is destroyed.',
      imageUrl: 'images/faith/hinduism/soul.jpeg'
    },
    {
      reference: 'Bhagavad Gita 2.47',
      text: 'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions. Never consider yourself to be the cause of the results of your activities, nor be attached to inaction.',
      imageUrl: 'images/faith/hinduism/fruit.jpeg'
    },
    {
      reference: 'Bhagavad Gita 5.18',
      text: 'The truly learned, with the eyes of divine knowledge, see with equal vision a Brahmin, a cow, an elephant, a dog, and a dog-eater.',
      imageUrl: 'images/faith/hinduism/hanuman.jpeg'
    },
    {
      reference: 'Bhagavad Gita 11.7',
      text: 'Behold now, Arjun, the entire universe, with everything moving and non-moving, assembled together in My universal form. Whatever else you wish to see, observe it all within this universal form.',
      imageUrl: 'images/faith/hinduism/brahman.jpeg'
    }
  ];
}
