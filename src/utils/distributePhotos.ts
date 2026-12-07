import { TourPackage } from '../types';
import { PHOTO_LIBRARY } from '../data/photoLibrary';
import { detectRegionsFromTour } from './destinationDetector';

const URL_BASE = './images/photos/';
const GALLERY_SIZE = 5;

/** Empty or one of the drawn placeholders (./images/*.svg); real uploads never match. */
export const isPlaceholderImage = (url?: string) => !url?.trim() || /(^|\/)images\/.*\.svg$/.test(url);

/** A photo this function assigned earlier; may be reshuffled when the library grows. */
const isLibraryImage = (url: string) => url.includes('images/photos/');

/** Library pools a tour can draw from, in the order its places should appear. */
function poolsFor(tour: TourPackage): string[] {
  let ids = detectRegionsFromTour(tour).map((r) => r.id);
  // Many programmes only start in Istanbul or Izmir: don't lead with them.
  const visited = ids.filter((id) => id !== 'istanbul' && id !== 'izmir');
  if (visited.length) ids = visited;
  if (/assos/i.test(tour.title)) ids.push('assos');
  if (ids.includes('konya')) ids.push('sema');
  return [...new Set(ids)].filter((id) => PHOTO_LIBRARY[id]?.length);
}

/**
 * Gives tours photos of the places they visit: fills placeholders and refreshes
 * earlier automatic picks. Photos uploaded or linked by hand are never replaced. Less used photos come first, so
 * neighbouring tours don't share the same cover.
 */
export function distributePhotos(tours: TourPackage[]): { tours: TourPackage[]; changed: number; withoutPhoto: string[] } {
  const coverUse = new Map<string, number>();
  const galleryUse = new Map<string, number>();
  const count = (map: Map<string, number>, url: string) => map.get(url) || 0;
  const add = (map: Map<string, number>, url: string) => map.set(url, count(map, url) + 1);
  tours.filter((t) => !isLibraryImage(t.heroImage)).forEach((t) => add(coverUse, t.heroImage));

  let changed = 0;
  const withoutPhoto: string[] = [];

  const result = tours.map((tour, index) => {
    const needsCover = isPlaceholderImage(tour.heroImage) || isLibraryImage(tour.heroImage);
    const current = (tour.galleryImages || []).filter((url) => !isPlaceholderImage(url));
    // The gallery counts as hand-made once it holds anything besides the cover and library photos.
    const handGallery = current.some((url) => !isLibraryImage(url) && url !== tour.heroImage);
    if (!needsCover && handGallery) return tour;

    const pools = poolsFor(tour);
    if (!pools.length) {
      if (isPlaceholderImage(tour.heroImage)) withoutPhoto.push(tour.title);
      return tour;
    }

    let heroImage = tour.heroImage;
    if (needsCover) {
      // Start at a different place for each tour, then take the least used landscape photo.
      const order = pools.map((_, i) => pools[(i + index) % pools.length]);
      const options = order.flatMap((id, place) =>
        PHOTO_LIBRARY[id].filter((p) => !p.portrait).map((p) => ({ url: URL_BASE + p.file, place })),
      );
      options.sort((a, b) => count(coverUse, a.url) - count(coverUse, b.url) || a.place - b.place);
      if (options.length) {
        heroImage = options[0].url;
        add(coverUse, heroImage);
      }
    }

    let galleryImages = current;
    if (!handGallery) {
      const queues = pools.map((id) =>
        PHOTO_LIBRARY[id]
          .map((p) => URL_BASE + p.file)
          .filter((url) => url !== heroImage)
          .sort((a, b) => count(galleryUse, a) - count(galleryUse, b)),
      );
      galleryImages = [];
      while (galleryImages.length < GALLERY_SIZE && queues.some((q) => q.length)) {
        for (const queue of queues) {
          const url = queue.shift();
          if (url && galleryImages.length < GALLERY_SIZE && !galleryImages.includes(url)) {
            galleryImages.push(url);
            add(galleryUse, url);
          }
        }
      }
      // The detail view lists the gallery as thumbnails, so keep the cover among them.
      if (!isPlaceholderImage(heroImage)) galleryImages = [heroImage, ...galleryImages];
    }

    if (heroImage === tour.heroImage && galleryImages.join('|') === (tour.galleryImages || []).join('|')) return tour;
    changed++;
    return { ...tour, heroImage, galleryImages };
  });

  return { tours: result, changed, withoutPhoto };
}
