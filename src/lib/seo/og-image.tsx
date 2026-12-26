import { ImageResponse } from 'next/og';

export const OG_IMAGE_ALT =
    'Andrew Spider-Man - Hand-drawn realistic graphite portrait by Atharva Sherlekar Art';

export const OG_IMAGE_SIZE = {
    width: 1200,
    height: 630,
};

export const OG_IMAGE_CONTENT_TYPE = 'image/png';

export function renderSocialPreviewImage(portraitSrc: string | ArrayBuffer): ImageResponse {
    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#09090b',
                    padding: '54px 64px',
                    position: 'relative',
                    color: '#fafafa',
                    fontFamily: 'serif',
                }}
            >
                {/* Subtle border frame */}
                <div
                    style={{
                        position: 'absolute',
                        top: 20,
                        right: 20,
                        bottom: 20,
                        left: 20,
                        border: '1px solid rgba(231, 187, 85, 0.25)',
                        display: 'flex',
                    }}
                />

                {/* Left text column */}
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        maxWidth: '610px',
                        paddingRight: '40px',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            fontSize: 16,
                            letterSpacing: '0.28em',
                            textTransform: 'uppercase',
                            color: '#e7bb55',
                            marginBottom: 22,
                            fontFamily: 'sans-serif',
                            fontWeight: 700,
                        }}
                    >
                        Custom Commissions Open
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            fontSize: 62,
                            lineHeight: 1.08,
                            color: '#fafafa',
                            fontWeight: 700,
                            letterSpacing: '-0.01em',
                            marginBottom: 14,
                        }}
                    >
                        Atharva Sherlekar
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            fontSize: 28,
                            color: '#e7bb55',
                            letterSpacing: '0.18em',
                            textTransform: 'uppercase',
                            marginBottom: 30,
                            fontFamily: 'sans-serif',
                            fontWeight: 600,
                        }}
                    >
                        Graphite Portrait Artist
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            width: 84,
                            height: 2,
                            backgroundColor: 'rgba(231, 187, 85, 0.65)',
                            marginBottom: 28,
                        }}
                    />

                    <div
                        style={{
                            display: 'flex',
                            fontSize: 24,
                            lineHeight: 1.45,
                            color: '#d4d4d8',
                            fontFamily: 'sans-serif',
                            fontWeight: 400,
                        }}
                    >
                        Hyper-realistic hand-drawn pencil portraits crafted from your photos.
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            marginTop: 28,
                            fontSize: 17,
                            color: '#a1a1aa',
                            letterSpacing: '0.12em',
                            textTransform: 'uppercase',
                            fontFamily: 'sans-serif',
                        }}
                    >
                        A5 | A4 | A3 | A2  •  India &amp; Worldwide Delivery
                    </div>
                </div>

                {/* Right framed portrait */}
                <div
                    style={{
                        display: 'flex',
                        padding: 12,
                        border: '1px solid rgba(231, 187, 85, 0.45)',
                        backgroundColor: '#121215',
                        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
                    }}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={portraitSrc as string}
                        alt={OG_IMAGE_ALT}
                        width={372}
                        height={496}
                        style={{
                            width: 372,
                            height: 496,
                            objectFit: 'cover',
                        }}
                    />
                </div>
            </div>
        ),
        {
            ...OG_IMAGE_SIZE,
        }
    );
}
