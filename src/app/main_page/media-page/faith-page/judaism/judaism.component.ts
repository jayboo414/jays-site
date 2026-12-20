import { Component } from '@angular/core';
import { FaithTraditionViewComponent, TraditionEntry } from '../shared/faith-tradition-view.component';

@Component({
  selector: 'app-judaism',
  standalone: true,
  imports: [FaithTraditionViewComponent],
  template: `<app-faith-tradition-view [entries]="entries" />`
})
export class JudaismComponent {
  // TODO: Add your Judaism verses and corresponding image paths/URLs here
  readonly entries: TraditionEntry[] = [
    {
      reference: 'Genesis 1:1–3',
      text: "In the beginning of God's creation of the heavens and the earth. Now the earth was astonishingly empty, and darkness was on the face of the deep, and the spirit of God was hovering over the face of the water. And God said, \"Let there be light,\" and there was light.",
      imageUrl: 'images/faith/judaism/genesis-creation.webp',
      motif: 'judaism-creation'
    },
    {
      reference: 'Genesis 1:26–27',
      text: 'And God said, "Let us make man in our image, after our likeness, and they shall rule over the fish of the sea and over the fowl of the heaven and over the animals and over all the earth and over all the creeping things that creep upon the earth." And God created man in His image; in the image of God He created him; male and female He created them.',
      imageUrl: 'images/faith/judaism/genesis-creation-man.webp',
      motif: 'judaism-creation-man'
    },
    {
      reference: 'Numbers 23:19',
      text: 'God is not a man that He should lie, nor is He a mortal that He should relent. Would He say and not do, speak and not fulfill?',
      imageUrl: 'images/faith/judaism/numbers-glory-of-god.webp'
    },
    {
      reference: 'Deuteronomy 16:20',
      text: 'Justice, justice shall you pursue, that you may live and possess the land the Lord, your God, is giving you.',
      imageUrl: 'images/faith/judaism/deuteronomy-justice.webp'
    },
    {
      reference: 'Proverbs 19:17',
      text: 'He who is gracious to a poor man lends to the Lord, and He will repay him his reward.',
      imageUrl: 'images/faith/judaism/proverbs-charity.webp'
    },
    {
      reference: 'Leviticus 19:18',
      text: 'You shall neither take revenge from nor bear a grudge against the members of your people; you shall love your neighbor as yourself. I am the Lord.',
      imageUrl: 'images/faith/judaism/leviticus-community.webp'
    },
    {
      reference: 'Exodus 20:1–14',
      text: 'God spoke all these words, to respond: "I am the Lord, your God, Who took you out of the land of Egypt, out of the house of bondage. You shall not have the gods of others in My presence. You shall not make for yourself a graven image or any likeness which is in the heavens above, which is on the earth below, or which is in the water beneath the earth. You shall neither prostrate yourself before them nor worship them, for I, the Lord, your God, am a zealous God, Who visits the iniquity of the fathers upon the sons, upon the third and the fourth generation of those who hate Me, and perform loving kindness to thousands, to those who love Me and to those who keep My commandments. You shall not take the name of the Lord, your God, in vain, for the Lord will not hold blameless anyone who takes His name in vain. Remember the Sabbath day to sanctify it. Six days may you work and perform all your labor, but the seventh day is a Sabbath to the Lord, your God; you shall perform no labor, neither you, your son, your daughter, your manservant, your maidservant, your beast, nor your stranger who is in your cities. For in six days the Lord made the heaven and the earth, the sea and all that is in them, and He rested on the seventh day. Therefore, the Lord blessed the Sabbath day and sanctified it. Honor your father and your mother, in order that your days be lengthened on the land that the Lord, your God, is giving you. You shall not murder. You shall not commit adultery. You shall not steal. You shall not bear false witness against your neighbor. You shall not covet your neighbor\'s house. You shall not covet your neighbor\'s wife, his manservant, his maidservant, his ox, his donkey, or whatever belongs to your neighbor."',
      imageUrl: 'images/faith/judaism/exodus-ten-commandments.webp'
    },
    {
      reference: 'Exodus 34:6–7',
      text: 'And the Lord passed before him and proclaimed: Lord, Lord, benevolent God, Who is compassionate and gracious, slow to anger and abundant in loving kindness and truth, preserving loving kindness for thousands, forgiving iniquity and rebellion and sin; yet He does not completely clear [of sin] He visits the iniquity of parents on children and children\'s children, to the third and fourth generations.',
      imageUrl: 'images/faith/judaism/exodus-grace.webp'
    }
  ];
}
