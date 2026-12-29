import { getPhoto } from '../../../../lib/rentalGarage';

/* A listed car's photo, served from the website's own address.
   The app is asked with the website key; the browser never sees it. */

export const dynamic = 'force-dynamic';

const IMAGE_TYPES = /^image\/(jpeg|png|webp|avif|gif)$/;

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!/^\d{1,10}$/.test(params.id) || !Number.isSafeInteger(id)) {
    return new Response('Not found', { status: 404 });
  }
  const photo = await getPhoto(id);
  const type = photo?.headers.get('content-type')?.split(';')[0].trim() ?? '';
  if (!photo || !IMAGE_TYPES.test(type)) {
    return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'public, max-age=60' } });
  }
  return new Response(photo.body, {
    headers: {
      'Content-Type': type,
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
