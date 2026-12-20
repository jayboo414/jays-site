import { Component } from '@angular/core';
import { FaithTraditionViewComponent, TraditionEntry } from '../shared/faith-tradition-view.component';

@Component({
  selector: 'app-christianity',
  standalone: true,
  imports: [FaithTraditionViewComponent],
  template: `<app-faith-tradition-view [entries]="entries" />`
})
export class ChristianityComponent {
  // TODO: Add your Christianity verses and corresponding image paths/URLs here
  readonly entries: TraditionEntry[] = [
    {
      reference: 'Joshua 1:9',
      text: 'Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.',
      imageUrl: 'images/faith/christianity/joshua-mary.webp',
      motif: 'christianity-fortress'
    },
    {
      reference: 'Psalm 23:1',
      text: 'The Lord is my shepherd, I lack nothing.',
      imageUrl: 'images/faith/christianity/psalm231.webp',
      motif: 'christianity-pasture'
    },
    {
      reference: '1 Corinthians 13:4–7',
      text: 'Love is patient, love is kind. It does not envy, it does not boast, it is not proud. It does not dishonor others, it is not self-seeking, it is not easily angered, it keeps no record of wrongs. Love does not delight in evil but rejoices with the truth. It always protects, always trusts, always hopes, always perseveres.',
      imageUrl: 'images/faith/christianity/1Corinthians1347.webp'
    },
    {
      reference: '2 Corinthians 9:6–8',
      text: 'Remember this: Whoever sows sparingly will also reap sparingly, and whoever sows generously will also reap generously. Each of you should give what you have decided in your heart to give, not reluctantly or under compulsion, for God loves a cheerful giver. And God is able to bless you abundantly, so that in all things at all times, having all that you need, you will abound in every good work.',
      imageUrl: 'images/faith/christianity/2cor968.webp'
    },
    {
      reference: '1 John 4:11–12',
      text: 'Dear friends, since God so loved us, we also ought to love one another. No one has ever seen God; but if we love one another, God lives in us and his love is made complete in us.',
      imageUrl: 'images/faith/christianity/1john411.webp'
    },
    {
      reference: 'Proverbs 4:23',
      text: 'Above all else, guard your heart, for everything you do flows from it.',
      imageUrl: 'images/faith/christianity/prov423.webp'
    },
    {
      reference: 'Luke 23:34',
      text: 'Jesus said, “Father, forgive them, for they do not know what they are doing.”',
      imageUrl: 'images/faith/christianity/luke2334.webp'
    },
    {
      reference: 'Mark 12:17',
      text: 'Then Jesus said to them, “Give back to Caesar what is Caesar’s and to God what is God’s.”',
      imageUrl: 'images/faith/christianity/mark1217.webp'
    },
    {
      reference: 'John 13:34–35',
      text: '“A new command I give you: Love one another. As I have loved you, so you must love one another. By this everyone will know that you are my disciples, if you love one another.”',
      imageUrl: 'images/faith/christianity/john1334.webp'
    },
    {
      reference: 'Matthew 5:44–45',
      text: 'But I tell you, love your enemies and pray for those who persecute you, that you may be children of your Father in heaven. He causes his sun to rise on the evil and the good, and sends rain on the righteous and the unrighteous.',
      imageUrl: 'images/faith/christianity/matt544.webp'
    },
    {
      reference: 'Matthew 7:12',
      text: 'So in everything, do to others what you would have them do to you, for this sums up the Law and the Prophets.',
      imageUrl: 'images/faith/christianity/matt712.webp'
    },
    {
      reference: 'Matthew 22:37–40',
      text: 'Jesus replied: “‘Love the Lord your God with all your heart and with all your soul and with all your mind.’ This is the first and greatest commandment. And the second is like it: ‘Love your neighbor as yourself.’ All the Law and the Prophets hang on these two commandments.”',
      imageUrl: 'images/faith/christianity/matt2237.webp'
    },
    {
      reference: 'Mark 15:33–34',
      text: 'At noon, darkness came over the whole land until three in the afternoon. And at three in the afternoon Jesus cried out in a loud voice, “Eloi, Eloi, lema sabachthani?” (which means “My God, my God, why have you forsaken me?”).',
      imageUrl: 'images/faith/christianity/mark-crucifixion.webp'
    },
    {
      reference: 'Hebrews 11:1–3',
      text: 'Now faith is confidence in what we hope for and assurance about what we do not see. This is what the ancients were commended for. By faith we understand that the universe was formed at God’s command, so that what is seen was not made out of what was visible.',
      imageUrl: 'images/faith/christianity/hebrews-universe.webp'
    }
  ];
}
