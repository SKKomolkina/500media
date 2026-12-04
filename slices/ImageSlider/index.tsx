import type { Content } from "@prismicio/client";
import type { SliceComponentProps } from "@prismicio/react";
import { Gallery, type GalleryImage } from "@/components/article/Gallery";

export type ImageSliderProps = SliceComponentProps<Content.ImageSliderSlice>;

/** Галерея изображений: точки-индикатор, счётчик, просмотр на весь экран. */
export default function ImageSlider({ slice }: ImageSliderProps) {
  const images: GalleryImage[] = slice.items.flatMap(({ image }) =>
    image?.url
      ? [{ url: image.url, alt: image.alt ?? "", width: image.dimensions?.width ?? 1424, height: image.dimensions?.height ?? 680 }]
      : [],
  );
  if (images.length === 0) return null;

  return (
    <section className="art-slider" data-slice-type={slice.slice_type} data-slice-variation={slice.variation}>
      <Gallery images={images} />
    </section>
  );
}
