export function cloudinaryLoader({ src, width }: { src: string; width: number }) {
  return src.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width}/`);
}