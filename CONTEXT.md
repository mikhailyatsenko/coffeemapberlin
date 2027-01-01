# Berlin Coffee Map

A map of Berlin's specialty coffee places where people can find, rate and review them.

## Language

**Place**:
A venue listed on the map. Coffee shops are the typical kind, but not the only one.
_Avoid_: Coffee shop, cafe, spot, location

**Neighborhood**:
The area a Place is in: one of Berlin's twelve Bezirke, plus Dahlwitz-Hoppegarten (a Brandenburg town just outside Berlin with Places on the map), thirteen in total, e.g. Friedrichshain-Kreuzberg.
_Avoid_: District, area, Kiez, Ortsteil, Bezirk (not all thirteen are one)

**Ortsteil**:
The officially bounded part of Berlin a Place stands in, e.g. Kreuzberg. Worked out from the Place's coordinates. Smaller than a Neighborhood: Friedrichshain-Kreuzberg holds two. Mitte is the name of both an Ortsteil and a Neighborhood, so say which one is meant.
_Avoid_: Kiez, locality, Neighborhood (the larger area), district

**Amenity**:
A factual feature of a Place imported from Google, such as dine-in or wheelchair access. Data, not opinion.
_Avoid_: Tag, additional info

**Feature**:
One choice offered in Filters, e.g. Kid-friendly. Stands for one or more Amenities: a Place has the Feature when it has any of them. Chosen by us, unlike Amenities, and many Amenities belong to no Feature.
_Avoid_: Tag, Amenity (for the choice itself), Characteristic (that is people's opinion)

**Favorite**:
A Place a person has saved to come back to. Guests and Users have Favorites alike. Saving a Favorite is not a Visit.
_Avoid_: Bookmark, saved place, like

**Visit**:
A Place a person has been to, known from their own Review of it. Not marked separately; Guests and Users have Visits alike.
_Avoid_: Check-in, been there, visited place

**Place photo**:
An image of a Place itself, shown at the top of its page. Not tied to any Review; comes from the admin or from an approved Place suggestion.
_Avoid_: Main image, gallery image, Photo (that is a Review's)

**Place suggestion**:
A proposal from a User or Guest to add a Place that is not yet on the map, with its name, address and optionally Place photos. Not shown on the map until the admin publishes it; the admin completes the Place's details before publishing.
_Avoid_: Submission, request, new place

**Inaccuracy report**:
A message from anyone that a Place's details are wrong, such as its opening hours or address.
_Avoid_: Complaint, feedback, correction

### People

**User**:
A person with an account, signed in by email or Google.
_Avoid_: Account, member

**Guest**:
A person without an account who has rated, reviewed or saved something. Identified only by their Guest identity.
_Avoid_: Anonymous, visitor

**Guest identity**:
The proof held in one browser that a Guest's Reviews and Favorites belong to them. Losing it leaves the Reviews public but no longer editable by that Guest.
_Avoid_: Guest session, guest token

**Claim**:
Moving a Guest's Reviews and Favorites to the User account they sign in to. A Guest Review for a Place the User already reviewed is not moved and stays anonymous.
_Avoid_: Merge, migrate, transfer

### Reviews

**Review**:
One opinion about one Place: a Rating, Review text, Characteristics and Photos, any of which may be missing. Left by a User or Guest (at most one per Place), or imported as a Google review.
_Avoid_: Feedback, comment, interaction

**Google review**:
A Review imported from Google. No User or Guest stands behind it, and it cannot be edited here.
_Avoid_: External review, imported review

**Rating**:
The numeric score inside a Review.
_Avoid_: Review (for the score alone), stars, vote

**Average rating**:
The mean of all Ratings for a Place, Google reviews included.
_Avoid_: Score, overall rating

**Review text**:
The written part of a Review.
_Avoid_: Text review, comment

**Photo**:
An image attached to a Review. Users and Guests add their own; Google reviews bring theirs from Google. Not a Place photo.
_Avoid_: Image, picture, review image

**Characteristic**:
One of a fixed set of qualities (e.g. free Wi-Fi, pet friendly) that a person marks for a Place in their Review. The community's opinion, counted per Place.
_Avoid_: Feature, tag, attribute

### Finding Places

**Filters**:
Narrowing the Places shown by being open now, Neighborhood, minimum Average rating, Features and Area. A Place must have every Feature chosen; one whose opening hours aren't known doesn't count as open.
_Avoid_: Tags filter, facets

**Area**:
The part of the map a person chose with "Search this area": what they saw of it then. A Filter that leaves only the Places inside. Any rectangle, unlike a Neighborhood, which has a name and fixed bounds; choosing one never moves the map.
_Avoid_: Neighborhood, region, viewport, bounds

**Search**:
Narrowing the Places shown by matching the words of a text with their name, address and Neighborhood. Separate from Filters and applied on top of them.
_Avoid_: Filter (for matching a text), lookup

**Near me**:
Putting the Places shown in order of their straight-line distance from the person, nearest first, with that distance on each card. An order, not a Filter: it removes no Place.
_Avoid_: Nearby filter, Sort by distance, My location

**Quiz**:
A few questions about what a person is looking for, answered with a handful of Places matching their Neighborhood and Amenities.
_Avoid_: Test, survey, finder, match-maker

**Shortlist**:
Up to five Places in one Neighborhood that share a set of Amenities, e.g. Dog friendly in Mitte. Built from Amenities, not opinion.
_Avoid_: Best-of list, ranking, Collection (that is the full list with its own page), pick

**Collection**:
Every Place in one Ortsteil that suits one theme and has an Average rating of at least 4.0, on a page of its own, e.g. Dog friendly in Kreuzberg. Built from Features, not opinion.
_Avoid_: Shortlist (the block of up to five on a Neighborhood's page), guide, landing page, Article

### Journal

**Journal**:
The site's section of editorial writing about coffee in Berlin.
_Avoid_: Blog, magazine, news

**Article**:
One piece of writing in the Journal.
_Avoid_: Post, blog post
