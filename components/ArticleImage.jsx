import Image from "next/image";

export default function ArticleImage({
  src,
  alt,
  className = "article-image",
  priority = false,
  style,
}) {
  if (!src) return null;

  return (
    <Image
      src={src}
      alt={alt || "THE INDEX article image"}
      width={1200}
      height={750}
      sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
      quality={85}
      priority={priority}
      className={className}
      style={{ objectFit: "cover", ...style }}
    />
  );
}
