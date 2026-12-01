export function publicAssetPath(path: `/${string}`, basePath = process.env.NEXT_PUBLIC_BASE_PATH || '') {
  return `${basePath}${path}`;
}
