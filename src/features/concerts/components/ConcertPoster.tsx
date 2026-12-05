"use client";
import Image from "next/image";
import { cloudinaryLoader } from "@/shared/lib/cloudinary";
import { cn } from "@/shared/lib/utils";

interface Props {
  image?: string | null;
  colors: [string, string];
  sizes: string;
  priority?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function ConcertPoster({ image, colors, sizes, priority, className, children }: Props) {
  return (
    <div
      className={cn("relative isolate overflow-hidden", className)}
      style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})` }}
    >
      {image && (
        <>
          <Image
            loader={cloudinaryLoader}
            src={image}
            alt=""
            fill
            sizes={sizes}
            priority={priority}
            className="-z-10 object-cover"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        </>
      )}
      {children}
    </div>
  );
}