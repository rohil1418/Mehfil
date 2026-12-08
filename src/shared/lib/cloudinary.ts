export function cloudinaryLoader({ src, width }: { src: string; width: number }) {
  return src.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width}/`);
}

export function cloudinaryOgImage(src: string) {
  return src.replace("/upload/", "/upload/c_fill,w_1200,h_630,f_jpg,q_auto/");
}