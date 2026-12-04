// The map's frame and projection: Mercator (docs/DECISIONS.md), centred and turned so that the geometry, which runs
// from about 56°S to 78°N, fills the frame edge to edge. The map's paths are worked out from these once, when the
// geometry is built (scripts/map_paths.mjs), not in the reader's browser; WorldMap draws them with the same frame.
export const WIDTH = 960;
export const HEIGHT = 520;
export const PROJECTION = { scale: 150, center: [-10.6, 22] as [number, number], rotate: [-10.6, 0, 0] as [number, number, number] };

/** One country's shape as the map draws it: Natural Earth's numeric code and name, the SVG path in the frame's
 * units, and the larger of its width and height in those units. */
export interface MapShape {
  id?: string;
  name: string;
  d: string;
  size: number;
}
