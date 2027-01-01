/** What is shared; a path comes without the site's address and without parameters. */
export type SharedPage = { kind: 'place'; placeId: string } | { kind: 'collection'; path: string };
