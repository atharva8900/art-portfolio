import {
    renderSocialPreviewImage,
    OG_IMAGE_ALT,
    OG_IMAGE_CONTENT_TYPE,
    OG_IMAGE_SIZE,
} from '@/lib/seo/og-image';

export const runtime = 'edge';
export const alt = OG_IMAGE_ALT;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default async function Image() {
    const portraitData = await fetch(
        new URL('../../public/images/spiderman_andrew_final.jpg', import.meta.url)
    ).then((res) => res.arrayBuffer());

    return renderSocialPreviewImage(portraitData);
}
