// Kept out of ./index.ts, so that only the Collection page and the HTML function load the texts.
import type { CollectionAddress } from './collections.js';

/** A Place named in an intro: the text links to its page. */
export interface IntroPlace {
  placeId: string;
  name: string;
}

/** The text in pieces, in reading order, with the spaces around a Place's name in the pieces next to it. */
export type CollectionIntro = ReadonlyArray<string | IntroPlace>;

/**
 * 60–100 words for each published Collection, without the word "best" and without numbers, which go stale. A Place's
 * name may hold either, an address its numbers.
 */
export const COLLECTION_INTROS: Partial<
  Record<`${CollectionAddress['ortsteil']}/${CollectionAddress['theme']}`, CollectionIntro>
> = {
  'kreuzberg/work': [
    "Wi-Fi is the detail to check before you take a laptop to Kreuzberg. Only a minority of the laptop-friendly cafes here are marked as having it, a smaller share than in Mitte or Schöneberg. The rest may have it too: a missing mark only means we don't know. ",
    { placeId: '6b2d32a39bdf7b6e30164081', name: 'uppers coworking' },
    ' on Yorckstraße is marked for Wi-Fi and as quiet, but closes on Sundays. ',
    { placeId: '6b2d32a39bdf7b6e301643a6', name: 'Café Cutie Pie' },
    ' on Lausitzer Straße has the same pair of marks, serves lunch and opens every day. Reichenberger Straße, not far from it, has more laptop-friendly addresses.',
  ],
  'kreuzberg/breakfast-brunch': [
    'Saturday breakfast starts late in Kreuzberg. Most of these cafes open later than in midweek, and by mid-morning a smaller share of them is open than on our breakfast lists for other parts of Berlin. ',
    { placeId: '6b2d32a39bdf7b6e301640b3', name: 'EL SOTO' },
    ' on Urbanstraße is an exception: it opens at the same early hour every day and serves brunch and lunch as well. ',
    { placeId: '68861721af72dc0dcf7c0233', name: 'La Maison Berlin' },
    ' on Paul-Lincke-Ufer is also up early at the weekend, with quiche, sandwiches, pastries and a terrace. On Wiener Straße and Wrangelstraße, the breakfast cafes open every day of the week.',
  ],
  'kreuzberg/dog-friendly': [
    "Dog-friendly in Kreuzberg doesn't always come with a table outside: outdoor seating is marked at a smaller share of these cafes than on our dog-friendly lists for other parts of Berlin. So it helps to know where a dog can come in. On Falckensteinstraße, near neighbors ",
    { placeId: '68861721af72dc0dcf7c0257', name: 'C+ Bakery' },
    ' and ',
    { placeId: '6b2d32a39bdf7b6e301640e5', name: 'The Boat Kaffee' },
    ' are both marked as allowing dogs inside. The bakery is noted for its desserts and closes on Tuesdays; the Boat opens in the afternoon, from Wednesday to Sunday, and has seats outside too. Graefestraße and Schlesische Straße are also worth a look.',
  ],
  'kreuzberg/outdoor-seating': [
    'In Kreuzberg, a seat outside often comes with the option of a drink. Most of these cafes are marked as serving alcohol, a larger share than on our outdoor lists for other parts of Berlin. ',
    { placeId: '6b2d32a39bdf7b6e301640c2', name: 'monu - coffee, wine & snacks' },
    " on Monumentenstraße has wine in its name and stays open into the evening from Wednesday to Sunday. By day, there's ",
    { placeId: '6b2d32a39bdf7b6e301640f9', name: 'Pavillon am Ufer' },
    ' on Paul-Lincke-Ufer, a tiny cafe and bar with a terrace, homemade dishes and waffles. For several outdoor cafes on the same street, try Bergmannstraße.',
  ],
  'prenzlauer-berg/work': [
    'Plan a laptop day in Prenzlauer Berg for the morning and afternoon. Few of the laptop-friendly cafes here stay open into the evening, a smaller share than on our work lists for other parts of Berlin. Greifswalder Straße, with several of them, is a street to start on. When you need a later finish, ',
    { placeId: '6b2d32a39bdf7b6e30164158', name: 'Café Eckstern' },
    ' on Sodtkestraße is marked as quiet, serves lunch and stays open until early evening every day. ',
    { placeId: '68861721af72dc0dcf7c0168', name: 'Coffee Star Origins & Blends' },
    " on Wörther Straße closes at the same time and has free Wi-Fi, but bring cash: it's marked as cash-only.",
  ],
  'prenzlauer-berg/breakfast-brunch': [
    'Sunday is a safe day for breakfast in Prenzlauer Berg: almost every cafe on this list is open. The days off come earlier in the week, on a Monday, Tuesday or Wednesday. ',
    { placeId: '68861721af72dc0dcf7c026d', name: 'Kaffee KÄTHE Breakfast und Brunch' },
    ', for example, closes on Wednesdays, so plan another day for its communal tables, terrace and vegan options. It stands on Kollwitzstraße, which has several breakfast cafes, as does Schönhauser Allee. ',
    { placeId: '6b2d32a39bdf7b6e301643c4', name: 'The Oneness Café Berlin - Vegan & Vegetarian Breakfast' },
    " on Naugarder Straße takes no day off, and its name tells you what's on the menu.",
  ],
  'prenzlauer-berg/dog-friendly': [
    'With a dog in Prenzlauer Berg, start on Dunckerstraße, which has several cafes that allow dogs. ',
    { placeId: '68861721af72dc0dcf7c017c', name: 'Schim:Pause' },
    ' is marked for dogs both inside and outside, and for great dessert. Further north on the same street, ',
    { placeId: '68861721af72dc0dcf7c0109', name: 'Kajumi' },
    " is a roastery with pastries and a terrace, open from early morning on weekdays. A place outside is the rule here: nearly all the dog-friendly cafes in Prenzlauer Berg have outdoor seating. If you'd rather sit indoors, look at Marienburger Straße, where the cafes on this list are marked as allowing dogs inside.",
  ],
  'prenzlauer-berg/outdoor-seating': [
    'Prenzlauer Berg has the longest of our outdoor seating lists, so it helps to choose a street before you choose a cafe. Schönhauser Allee has the most addresses; Kollwitzstraße, Raumerstraße and Oderberger Straße have several each. On Schönhauser Allee, ',
    { placeId: '68861721af72dc0dcf7c022b', name: 'NOTHAFT CAFE' },
    ' has tables outside and a mostly vegan menu, and on Fridays and Saturdays it stays open into the evening. ',
    { placeId: '68861721af72dc0dcf7c011b', name: 'Town Mouse Coffee' },
    " on Marienburger Straße has sidewalk seats and savory snacks; it's also marked as laptop-friendly, with free Wi-Fi, and allows dogs.",
  ],
};
