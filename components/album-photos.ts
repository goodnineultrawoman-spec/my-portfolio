import { photographyAlbums } from '@/data/ferris-projects';
import { concertPhotos, exhibitionPhotos, newThingsActivities, theaterPhotos, travelPhotos } from '@/data/interests-media';
import { snackInterests } from '@/data/snack-interests';

// Reserve the original proportions before each lazy image arrives.
const albumSizes: Record<string, number[][]> = {
  PORTRAITS: [[2400,1600],[2400,1600],[1596,2400],[1600,2400],[1600,2400],[2400,1600],[1600,2400],[1600,2400],[1600,2400],[1600,2400],[1365,2048],[1600,2400]],
  LANDSCAPES: [[2400,1600],[2400,1347],[2400,1600],[2400,1600],[1951,1303],[1600,2400],[2400,1600],[1600,2400],[2400,1600],[2400,1600],[1600,2400],[1280,1920]],
};

function photography(id: keyof typeof photographyAlbums) {
  const album = photographyAlbums[id];
  return album.images.map((src, i) => {
    const [width, height] = albumSizes[album.english][i];
    return { src, previewSrc: src.replace('-web/', '-preview/'), width, height, alt: album.chinese + '作品 ' + (i + 1) };
  });
}

export const interestAlbums = ['travel', 'exhibitions', 'concerts', 'theater', 'newThings'] as const;
export const albums = {
  portraits: photography('portraits'),
  landscapes: photography('landscapes'),
  travel: travelPhotos,
  exhibitions: exhibitionPhotos,
  concerts: concertPhotos,
  theater: theaterPhotos,
  newThings: newThingsActivities.flatMap(group => group.photos),
};

export type AlbumId = keyof typeof albums;
export type Photo = (typeof albums)[AlbumId][number];

export function albumName(id: AlbumId) {
  if (id === 'portraits' || id === 'landscapes') return photographyAlbums[id].chinese;
  return snackInterests[interestAlbums.indexOf(id)].chineseTitle;
}
