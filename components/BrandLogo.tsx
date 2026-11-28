import Image from "next/image";

export function BrandLogo({
  className,
  alt = "",
  size = 48,
}: {
  className?: string;
  alt?: string;
  size?: number;
}) {
  return (
    <Image
      src="/zapo_logo.png"
      alt={alt}
      width={size}
      height={size}
      className={className}
    />
  );
}
