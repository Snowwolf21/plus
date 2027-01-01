import { getImageProps } from "next/image";

const panels = {
  "sign-in": {
    src: "/images/press-roller.webp",
    alt: "A navy ink roller laying a stripe onto white paper.",
  },
  "sign-up": {
    src: "/images/press-stack.webp",
    alt: "A stack of printed sheets beside a paper cutter.",
  },
} as const;

export function AuthArtwork({ kind }: { kind: keyof typeof panels }) {
  const panel = panels[kind];
  const { props: imageProps } = getImageProps({
    alt: panel.alt,
    src: panel.src,
    width: 1024,
    height: 1536,
    sizes: "600px",
    loading: "eager",
    fetchPriority: "high",
  });

  return (
    <figure className="relative m-0 hidden aspect-4/5 w-1/2 max-w-150 shrink-0 overflow-hidden rounded-xl lg:block">
      {/* The photo loads eagerly on desktop; narrower screens get the inline blank and request nothing. */}
      <picture>
        <source media="(min-width: 1024px)" sizes={imageProps.sizes} srcSet={imageProps.srcSet} />
        <img
          {...imageProps}
          alt={panel.alt}
          className="absolute inset-0 size-full object-cover"
          src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
          srcSet={undefined}
        />
      </picture>
    </figure>
  );
}
