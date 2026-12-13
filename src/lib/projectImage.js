// Small previews never use an animated picture (an animated GIF/WebP is served
// unoptimized, so each thumbnail would load the whole recording). A project
// can name a `thumb` (a small still made from the recording); otherwise the
// first still image is used, and callers show a lettered tile when none exists.
export function stillImage(project) {
  if (project.thumb) return project.thumb;
  if (project.animated) return null;
  return project.images.find((img) => !/\.gif$/i.test(img.src)) ?? null;
}
