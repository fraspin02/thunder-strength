import Image from "next/image";
import Placeholder from "@/components/ui/Placeholder";

/** Immagine prodotto (fill) oppure segnaposto se la foto non c'è ancora. */
export default function ProductImage({ src, alt, sizes, className = "", priority = false }: { src?: string; alt: string; sizes: string; className?: string; priority?: boolean }) {
  if (!src) return <Placeholder label={alt} />;
  return <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className={className} />;
}
