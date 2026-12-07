import Image, { type ImageProps } from "next/image";

/**
 * next/image wrapper. SVG placeholders are served as-is (the optimizer rejects SVG),
 * everything else goes through the image optimizer.
 */
export function SmartImage(props: ImageProps) {
  const src = typeof props.src === "string" ? props.src : "";
  const unoptimized = props.unoptimized ?? src.endsWith(".svg");
  // eslint-disable-next-line jsx-a11y/alt-text -- alt is passed through props
  return <Image {...props} unoptimized={unoptimized} />;
}
