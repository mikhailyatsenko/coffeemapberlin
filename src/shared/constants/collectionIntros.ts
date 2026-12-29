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
  'mitte/work': [
    'In Mitte, you can insist on Wi-Fi and still have a choice: most of these cafes are marked for it, a larger share than on our other laptop-friendly lists. So let the hours decide. ',
    { placeId: '68861721af72dc0dcf7c015a', name: 'Pure Origins Estate Coffee' },
    ' on Georgenstraße opens early, serves lunch and has Wi-Fi. When work runs late, ',
    { placeId: '6b2d32a39bdf7b6e301643b5', name: 'Grandaire - Coffee House Alexanderplatz' },
    " on Voltairestraße is open until late evening every day, and it's marked as quiet and for Wi-Fi. Oranienburger Straße covers the early and the late hours too, though not in the same cafe.",
  ],
  'mitte/breakfast-brunch': [
    'In Mitte, breakfast can be part of the sightseeing. This list takes in both Unter den Linden and Alexanderplatz, so begin with what you want to see. ',
    { placeId: '6b2d32a39bdf7b6e30164077', name: 'Adlon To Go Coffee Shop' },
    ' on Unter den Linden has a terrace overlooking the Brandenburg Gate, with coffee, pastries and sandwiches. At Alexanderplatz, ',
    { placeId: '68861721af72dc0dcf7c024b', name: 'Doughnut Time' },
    " opens at the same morning hour every day and stays open until late evening, for those who start slowly. If you'd rather leave the landmarks for later, Rosenthaler Straße and Brunnenstraße each have several breakfast addresses.",
  ],
  'mitte/dog-friendly': [
    'The first walk of the day can end with a coffee in Mitte. On weekdays, most of the dog-friendly cafes here open early, a larger share than on our other dog-friendly lists. Kastanienallee suits early risers: ',
    { placeId: '68861721af72dc0dcf7c011e', name: 'Espressomania Coffee Roastery' },
    ' opens before most cafes on this list, with Wi-Fi and seats outside, and a near neighbor follows soon after. On Invalidenstraße, the cafes on this list allow dogs inside as well as outside. ',
    { placeId: '68861721af72dc0dcf7c0132', name: 'CODOS Berlin' },
    ' is among them; it serves lunch, so a later walk works too.',
  ],
  'mitte/outdoor-seating': [
    "Free on a Monday? Go to Mitte. Almost every outdoor cafe here is open that day, while in other parts of Berlin it's a more common day off. Around Münzstraße and Weinmeisterstraße, you can choose between a courtyard and a terrace. ",
    { placeId: '68861721af72dc0dcf7c0192', name: 'Father Carpenter - Coffee & Kitchen' },
    ' has its tables in the courtyard and serves brunch dishes. ',
    { placeId: '68861721af72dc0dcf7c013c', name: 'KAFFEEMITTE' },
    ', a short walk away, has the terrace, along with cakes and panini, and closes later. For more outdoor seats, walk along Kastanienallee or Sophienstraße.',
  ],
  'charlottenburg/work': [
    'Charlottenburg works for a laptop session that begins after lunch. On weekdays, a larger share of these cafes stays open into the evening than in Prenzlauer Berg or Neukölln. ',
    { placeId: '68861721af72dc0dcf7c029c', name: 'The Visit Coffee, Roastery & Eatery Kudamm' },
    ' on Knesebeckstraße has Wi-Fi and evening hours, longest on Fridays and Saturdays. A short walk away, ',
    { placeId: '68861721af72dc0dcf7c0279', name: 'Berliner Kaffeerösterei Uhlandstraße' },
    " has Wi-Fi too and is marked for great dessert; on Sundays its hours are a little shorter. Uhlandstraße, where it stands, and Kantstraße have the most laptop-friendly cafes in this part of the city, so there's another address if you need it.",
  ],
  'charlottenburg/breakfast-brunch': [
    'Breakfast in Charlottenburg has a main street. Kantstraße has more of these cafes than any other street on our breakfast lists, and their hours differ enough to choose by the day. ',
    { placeId: '68861721af72dc0dcf7c0239', name: 'Einstein Kaffee - Charlottenburg - Kantstraße - Berlin - Numa' },
    ' opens early every morning, weekends included, and has Wi-Fi. ',
    { placeId: '68861721af72dc0dcf7c02ae', name: 'House of Greens | Café & Restaurant' },
    ' suits a breakfast you plan ahead: it takes reservations and has vegan options, but rests on Mondays and Tuesdays. On a Sunday, check before you go, as not everything on the street is open. Wilmersdorfer Straße is the next street to try.',
  ],
  'charlottenburg/dog-friendly': [
    'Bringing the children as well as the dog? Nearly all the dog-friendly cafes in Charlottenburg are also marked as kid-friendly, and nowhere else on our lists do the marks go together so often. Begin near Klausenerplatz. ',
    { placeId: '6b2d32a39bdf7b6e30164266', name: 'Humboldt Kaffeemanufaktur' },
    " on Seelingstraße allows dogs inside and has high chairs and a kids' menu. On the square itself, ",
    { placeId: '68861721af72dc0dcf7c02b4', name: 'Reem’s Gallery & Café' },
    ' has high chairs too and is marked for dogs inside and outside, but it closes on Mondays. Nehringstraße, a short walk from either, has more cafes where a dog is allowed.',
  ],
  'charlottenburg/outdoor-seating': [
    'Breakfast in the open air is easy to arrange in Charlottenburg: nearly every cafe with outdoor seating here serves it, which none of our other outdoor lists can match. For an early start on a weekday, ',
    { placeId: '68861721af72dc0dcf7c0152', name: 'coffee drink your monkey' },
    ' on Savignyplatz has outdoor tables and light breakfasts. Late risers can walk over to Grolmanstraße, where ',
    { placeId: '68861721af72dc0dcf7c02b6', name: 'Kaffeehaus Mila' },
    ' has an all-day menu and a leafy patio. On Uhlandstraße and Wilmersdorfer Straße, all the outdoor cafes we list serve breakfast, so either street gives you a choice.',
  ],
  'friedrichshain/work': [
    'Finish the task, then order dessert. Among our laptop-friendly lists, Friedrichshain has the largest share of cafes marked for great dessert. ',
    { placeId: '68861721af72dc0dcf7c021d', name: 'Café Tasso - Das andere Antiquariat' },
    ' on Frankfurter Allee is also marked as quiet and has a selection of used books, for when you need a break from the screen; it closes on Sundays. ',
    { placeId: '68861721af72dc0dcf7c0226', name: 'KLEiNES SONNTAG' },
    ' on Sonntagstraße is marked as quiet too and has Wi-Fi, but takes Mondays and Tuesdays off. Between them, every day of the week is covered. Libauer Straße, with more than one laptop-friendly cafe, is another street to look at.',
  ],
  'friedrichshain/breakfast-brunch': [
    "A breakfast cafe with Wi-Fi isn't always marked as a place to work, and Friedrichshain shows it. Most of its breakfast cafes are marked for Wi-Fi, the largest share on our breakfast lists, but the share marked as laptop-friendly is the smallest. On Gabriel-Max-Straße, every cafe on this list has Wi-Fi. ",
    { placeId: '68861721af72dc0dcf7c0186', name: 'Silo Coffee' },
    ' has breakfast and lunch specials, and no laptop mark so far. ',
    { placeId: '68861721af72dc0dcf7c012c', name: 'Neumanns Café' },
    ' has the mark, takes reservations and serves modern versions of German classics. Frankfurter Allee has several breakfast cafes as well.',
  ],
  'friedrichshain/dog-friendly': [
    'With a leash in your hand, table service is a help: you can stay with the dog while you order. In Friedrichshain, most of the dog-friendly cafes are marked as having it, far ahead of any other part of Berlin on our lists. ',
    { placeId: '6b2d32a39bdf7b6e301643e2', name: 'Café Mampa' },
    ' on Voigtstraße is an example, with lunch on the menu and evening hours. ',
    { placeId: '68861721af72dc0dcf7c0217', name: 'Herman Schulz Café-Bar' },
    ', not far away on Finowstraße, has retro furniture and a tiled oven and stays open until midnight, but takes only cash. Both allow dogs inside and outside. Gabriel-Max-Straße has more cafes with table service.',
  ],
  'friedrichshain/outdoor-seating': [
    'Save Friedrichshain for a weekend afternoon outside. Nearly all of these cafes are open until late afternoon, on Saturday and Sunday alike; elsewhere on our outdoor lists, more of them are closed on one of the days or shut earlier. Libauer Straße goes a step further: its outdoor cafes close later at the weekend than on weekdays. ',
    { placeId: '6b2d32a39bdf7b6e301640f4', name: 'Cafe Jiro' },
    ' serves brunch and lunch there and has Wi-Fi, while ',
    { placeId: '68861721af72dc0dcf7c021e', name: 'Café µ' },
    " has specialty coffee, pastries and desserts. Krossener Straße, Grünberger Straße and Sonntagstraße also have outdoor seats, if you'd like to walk on.",
  ],
  'neukoelln/work': [
    "You don't have to pack up the laptop for lunch in Neukölln. Most of the laptop-friendly cafes here serve it, ahead of every other work list of ours. ",
    { placeId: '68861721af72dc0dcf7c013d', name: 'Two Planets' },
    ' on Hermannstraße has salad bowls and avocado toast, as well as Wi-Fi and an early start on weekdays. ',
    { placeId: '6b2d32a39bdf7b6e301641d5', name: 'Café Katulki' },
    " on Friedelstraße has pierogis on the menu; it's marked as quiet and for Wi-Fi, and opens mid-morning. No other street on our work lists has as many laptop-friendly cafes as Friedelstraße. Look at the hours, though: not every door there opens in the morning.",
  ],
  'neukoelln/breakfast-brunch': [
    'Vegans can choose breakfast in Neukölln by location instead of by menu. A large majority of these cafes have vegan options, and no other breakfast list of ours comes close. On Friedelstraße and Pannierstraße all of them do. ',
    { placeId: '6b2d32a39bdf7b6e30164310', name: 'Tischendorf' },
    ' on Friedelstraße offers plenty of vegan choices alongside its cakes, and it takes reservations. ',
    { placeId: '68861721af72dc0dcf7c019b', name: 'Café Brick Time' },
    " on Lenaustraße adds salads, sandwiches and a patio, and has a kids' menu. Neither is an early bird: count on a mid-morning breakfast.",
  ],
  'neukoelln/dog-friendly': [
    'Give the dog a long walk before you look for coffee in Neukölln. On weekdays, a larger share of the dog-friendly cafes than in the other areas we cover is still closed by mid-morning. ',
    { placeId: '6b2d32a39bdf7b6e301641da', name: 'Nova Coffee - Roastery' },
    ' on Nogatstraße is marked as quiet and keeps the same hours all week, from late morning to early evening. If the walk was short, ',
    { placeId: '6b2d32a39bdf7b6e3016418f', name: 'Coffee Lab Neukölln' },
    ' on Okerstraße opens early on weekdays and allows dogs inside and outside. Friedelstraße has the most dog-friendly cafes in the area.',
  ],
  'neukoelln/outdoor-seating': [
    "Look for the organic mark when you sit outside in Neukölln. It's more common at outdoor cafes here than anywhere else on our lists, and on Hermannstraße every one of them has it. ",
    { placeId: '68861721af72dc0dcf7c016f', name: 'Isla' },
    ' has a leafy terrace there, with brunch, toasted sandwiches and vegan options, but it closes in the afternoon. For the evening, ',
    { placeId: '68861721af72dc0dcf7c014f', name: 'Sorrel' },
    " on Pannierstraße is a bistro with organic dishes and seasonal, locally sourced food; from Thursday to Sunday, it's open until late.",
  ],
  'schoeneberg/work': [
    "Schöneberg is a part of town to consider when you aren't working alone. Of all our laptop-friendly lists, this has the largest share of cafes marked as popular with groups. ",
    { placeId: '6b2d32a39bdf7b6e30164068', name: 'New Yorck Coffee' },
    ' on Bautzener Straße has that mark and is marked as quiet, too; it takes reservations and has Wi-Fi. ',
    { placeId: '68861721af72dc0dcf7c0181', name: 'Bartist' },
    ' on Kurfürstenstraße also takes reservations and has Wi-Fi; it serves lunch and opens early on weekdays. If a Friday meeting runs over, try Leberstraße, where the laptop-friendly cafes stay open into the evening that day.',
  ],
  'schoeneberg/breakfast-brunch': [
    'If you need a wheelchair-accessible entrance, look to Schöneberg for breakfast. Most of these cafes are marked as having one, a larger share than on our other breakfast lists, and on Kurfürstenstraße all of them are. Marks for an accessible restroom are much rarer. ',
    { placeId: '68861721af72dc0dcf7c01f0', name: 'Exclusive Coffee SXB' },
    ' on Hildegard-Knef-Platz has both marks and stays open until evening every day. ',
    { placeId: '68861721af72dc0dcf7c02a0', name: 'Sole Deli' },
    " on Zietenstraße has both as well; it closes in the afternoon, but serves brunch and has a kids' menu. Where a mark is missing, ask the cafe before you set out.",
  ],
  'schoeneberg/dog-friendly': [
    "Reserve a table, and say that you're bringing a dog. The mark for taking reservations appears at a larger share of dog-friendly cafes in Schöneberg than on our other dog lists; where it's missing, just ask. On Motzstraße all the cafes on this list have it, including ",
    { placeId: '68861721af72dc0dcf7c028c', name: 'Café Kalwil Berlin' },
    ', which is open every day and marked for great dessert. ',
    { placeId: '6b2d32a39bdf7b6e30164036', name: 'Café ISKA' },
    " on Kalckreuthstraße takes reservations as well and serves brunch, with vegan options; it's closed on Mondays. Dogs are allowed inside at both. The dog-friendly cafes on Belziger Straße let them in, too.",
  ],
  'schoeneberg/outdoor-seating': [
    'Few outdoor cafes are marked as quiet, but in Schöneberg the share is larger than in any other part of Berlin on our lists. The mark is about the cafe, not the traffic beside it, so look at the street as well. ',
    { placeId: '6b2d32a39bdf7b6e3016420c', name: 'Café de Enrico' },
    ' on Fritz-Reuter-Straße is marked as quiet, roasts its beans on site and opens early on weekdays. ',
    { placeId: '68861721af72dc0dcf7c02a3', name: 'Café Komine' },
    ' on Welserstraße has the mark too, with a terrace and ornate cakes, but opens only on Saturday and Sunday afternoons. Goltzstraße and Motzstraße have more seats outside.',
  ],
};
