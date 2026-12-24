/** Orders two ISO instants. They may come with different offsets, so their text does not tell which one is first. */
export const compareInstants = (a: string, b: string): number => Date.parse(a) - Date.parse(b);
