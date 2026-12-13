import { Component } from '@angular/core';
import { FaithTraditionViewComponent, TraditionEntry } from '../shared/faith-tradition-view.component';

@Component({
  selector: 'app-buddhism',
  standalone: true,
  imports: [FaithTraditionViewComponent],
  template: `<app-faith-tradition-view [entries]="entries" />`
})
export class BuddhismComponent {
  readonly entries: TraditionEntry[] = [
    {
      reference: 'Brahmaviharas',
      text: 'Metta - May all beings have happiness and the causes of happiness. Karuna - May all beings be free from suffering and the causes of suffering. Mudita - May all beings never be separate from the supreme joy that is beyond all sorrow. Uppekha - May all beings abide in equanimity free from attachment and aversion.',
      imageUrl: 'images/faith/buddhism/Brahmaviharas.jpeg'
    },
    {
      reference: 'Shantideva’s Bodhicaryavatara 10:55',
      text: 'And now as long as space endures, As long as there are beings to be found, May I continue likewise to remain To drive away the sorrows of the world.',
      imageUrl: 'images/faith/buddhism/Bodhicaryavatara.jpeg'
    },
    {
      reference: 'Shantideva’s Bodhicaryavatara 8:129',
      text: 'All the joy the world contains Has come through wishing happiness for others. All the misery the world contains Has come through wanting pleasure for oneself.',
      imageUrl: 'images/faith/buddhism/butterfly.jpeg'
    },
    {
      reference: 'Vajracchedika Prajnaparamita Sutra 32',
      text: 'Subhuti, if someone were to offer an immeasurable quantity of the seven treasures to fill the worlds as infinite as space as an act of generosity, the happiness resulting from that virtuous act would not equal the happiness resulting from a son or daughter of a good family who gives rise to the awakened mind and reads, recites, accepts, and puts into practice this sutra, and explains it to others, even if only a gatha of four lines. In what spirit is this explanation given? Without being caught up in signs, just according to things as they are, without agitation. Why is this? "All composed things are like a dream, a phantom, a drop of dew, a flash of lightning. That is how to meditate on them, that is how to observe them."',
      imageUrl: 'images/faith/buddhism/mara.jpeg'
    },
    {
      reference: 'Prajnaparamitahrdaya',
      text: 'A son of noble family or daughter of noble family who wishes to practise the profound perfection of wisdom should regard things in this way: they should see the five aggregates to be empty of nature. Form is empty; emptiness is form. Emptiness is not other than form; form is not other than emptiness. In the same way, sensation, recognition, conditioning factors, and consciousness are emptiness. Therefore, Śāriputra, all dharmas are emptiness; they are without characteristics; they are unarisen and unceasing; they are not tainted and not untainted; they are not deficient and not complete.',
      imageUrl: 'images/faith/buddhism/Prajnaparamitahrdaya.jpeg'
    },
    {
      reference: 'DN 16:27',
      text: "But the deities who are free of desire endure, mindful and aware, thinking: ‘Conditions are impermanent. How could it possibly be otherwise?’",
      imageUrl: 'images/faith/buddhism/brahma.jpeg'
    },
    {
      reference: 'Sutta Nipāta',
      text: 'Those who are utterly muddled about things, Who may be led into others’ doctrines, Fast asleep, they have not yet awakened: It is time for them to awaken. The Blessed One: Those who aren’t muddled about things, Who cannot be led into others’ doctrines, Those awakened ones, having rightly known, Fare evenly amidst the uneven. /// Let none deceive another, nor look down on anyone anywhere. Though provoked or aggrieved, let them not wish pain on each other. Even as a mother would protect with her life her child, her only child, so too for all creatures unfold a boundless heart. With love for the whole world, unfold a boundless heart: above, below, all round, unconstricted, without enmity or foe. When standing, walking, sitting, or lying down while yet unweary, keep this ever in mind; for this, they say, is a divine meditation in this life.',
      imageUrl: 'images/faith/buddhism/nipata.jpeg'
    },
    {
      reference: 'SN 56.11',
      text: 'Now this, bhikkhus, is the noble truth of suffering: birth is suffering, aging is suffering, illness is suffering, death is suffering; union with what is displeasing is suffering; separation from what is pleasing is suffering; not to get what one wants is suffering; in brief, the five aggregates subject to clinging are suffering.',
      imageUrl: 'images/faith/buddhism/bhikkus.jpeg'
    },
    {
      reference: 'AN 3.65',
      text: 'Please, Kālāmas, don’t go by oral transmission, don’t go by lineage, don’t go by testament, don’t go by canonical authority, don’t rely on logic, don’t rely on inference, don’t go by reasoned train of thought, don’t go by the acceptance of a view after deliberation, don’t go by the appearance of competence, and don’t think ‘The ascetic is our respected teacher.’ But when you know for yourselves: ‘These things are unskillful, blameworthy, criticized by sensible people, and when you undertake them, they lead to harm and suffering’, then you should give them up.',
      imageUrl: 'images/faith/buddhism/kalamas.jpeg'
    },
    {
      reference: 'Dhammapada 1:1',
      text: 'All that we are is the result of what we have thought: it is founded on our thoughts, it is made up of our thoughts. If a man speaks or acts with an evil thought, pain follows him, as the wheel follows the foot of the ox that draws the carriage.',
      imageUrl: 'images/faith/buddhism/virupaksha.jpeg'
    },
    {
      reference: 'Dhammapada 183–185',
      text: 'Not to do evil, to cultivate merit, to purify one\'s mind - this is the Teaching of the Buddhas. The best moral practice is patience and forbearance; "Nibbana is Supreme", said the Buddhas. A bhikkhu does not harm others; one who harms others is not a bhikkhu. Not to revile, not to do any harm, to practise restraint according to the Fundamental Instructions for the bhikkhus, to be moderate in taking food, to dwell in a secluded place, to devote oneself to higher concentration - this is the Teaching of the Buddhas.',
      imageUrl: 'images/faith/buddhism/indra.jpeg'
    }
  ];
}
