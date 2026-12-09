import Image, { type ImageProps } from "next/image";
import { images, type ImageName } from "@/content/images.generated";
import type { SiteImage } from "@/content/types";
type ImgProps = Omit<ImageProps, "src" | "width" | "height" | "alt"> & {
  /** A key of the static WebP manifest, or an uploaded image from the media library */
  src: ImageName | SiteImage;
  alt?: string;
  /** Fill the parent (parent must be positioned) */
  fill?: boolean;
};

export function resolveImage(src: ImageName | SiteImage): SiteImage {
  return typeof src === "string" ? images[src] : src;
}

/** next/image with known dimensions (static manifest or Media row). */
export function Img({ src, fill, alt, quality = 90, ...rest }: ImgProps) {
  const img = resolveImage(src);
  const altText = alt ?? img.alt ?? "";
  // quality must be one of next.config images.qualities
  if (fill) return <Image src={img.src} alt={altText} fill quality={quality} {...rest} />;
  return <Image src={img.src} width={img.width} height={img.height} alt={altText} quality={quality} {...rest} />;
}
