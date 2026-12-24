// Drawing the photo again leaves behind everything that is not the picture: place, date and device (ADR-0055).

import { fitted, MAX_SENT_BYTES, type ReducePhoto } from '../../domain/photo.ts';

const TYPE = 'image/jpeg';
/** The first one that fits is used. */
const QUALITIES = [0.85, 0.7, 0.5];

const encoded = (canvas: HTMLCanvasElement, quality: number) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, TYPE, quality));

export const reducePhoto: ReducePhoto = async (file) => {
  const picture = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const canvas = document.createElement('canvas');
  try {
    Object.assign(canvas, fitted(picture.width, picture.height));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('No canvas to draw the photo.');
    // A JPEG has no transparency: what was clear in a PNG would come out black.
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  } finally {
    picture.close();
  }
  for (const quality of QUALITIES) {
    const photo = await encoded(canvas, quality);
    if (photo?.type === TYPE && photo.size <= MAX_SENT_BYTES) return photo;
  }
  throw new Error('The photo could not be reduced.');
};
