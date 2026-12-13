import { Component } from '@angular/core';
import { FaithTraditionViewComponent, TraditionEntry } from '../shared/faith-tradition-view.component';

@Component({
  selector: 'app-islam',
  standalone: true,
  imports: [FaithTraditionViewComponent],
  template: `<app-faith-tradition-view [entries]="entries" />`
})
export class IslamComponent {
  readonly entries: TraditionEntry[] = [
    {
      reference: 'Surah Al-Baqarah (2:286)',
      text: 'Allah does not require of any soul more than what it can afford. All good will be for its own benefit, and all evil will be to its own loss. ˹The believers pray,˺ “Our Lord! Do not punish us if we forget or make a mistake. Our Lord! Do not place a burden on us like the one you placed on those before us. Our Lord! Do not burden us with what we cannot bear. Pardon us, forgive us, and have mercy on us. You are our ˹only˺ Guardian. So grant us victory over the disbelieving people.”',
      imageUrl: 'images/faith/islam/surah.jpeg'
    },
    {
      reference: 'Surah Ash-Sharh (94:5–6)',
      text: 'Have We not uplifted your heart for you ˹O Prophet˺, relieved you of the burden which weighed so heavily on your back, and elevated your renown for you? So, surely with hardship comes ease.',
      imageUrl: 'images/faith/islam/ash.jpeg'
    },
    {
      reference: 'Surah Az-Zumar (39:53)',
      text: 'Say, ˹O Prophet, that Allah says,˺ “O My servants who have exceeded the limits against their souls! Do not lose hope in Allah’s mercy, for Allah certainly forgives all sins. He is indeed the All-Forgiving, Most Merciful.”',
      imageUrl: 'images/faith/islam/zumar.jpeg'
    },
    {
      reference: 'Surah Al-Fatihah (1:1–6)',
      text: 'In the Name of Allah—the Most Compassionate, Most Merciful. All praise is for Allah—Lord of all worlds, the Most Compassionate, Most Merciful, Master of the Day of Judgment. You ˹alone˺ we worship and You ˹alone˺ we ask for help. Guide us along the Straight Path,',
      imageUrl: 'images/faith/islam/fatihah.jpeg'
    },
    {
      reference: 'Surah Al-Hujurat (49:13)',
      text: 'O humanity! Indeed, We created you from a male and a female, and made you into peoples and tribes so that you may ˹get to˺ know one another. Surely the most noble of you in the sight of Allah is the most righteous among you. Allah is truly All-Knowing, All-Aware.',
      imageUrl: 'images/faith/islam/hujurat.jpeg'
    }
  ];
}
