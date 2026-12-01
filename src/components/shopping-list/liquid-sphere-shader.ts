import { Skia, type SkRuntimeEffect } from '@shopify/react-native-skia';

// SkSL for a sphere that fills with liquid.
// Coordinates: `pos` is in pixels, y grows down. `y` below is 0 at the bottom and 1 at the top.
const LIQUID_SPHERE_SKSL = `
uniform float2 u_resolution;
uniform float u_time;
uniform float u_bubbleTime;
uniform float u_level;
uniform float u_tilt;
uniform float u_agitation;
uniform float4 u_liquid;
uniform float4 u_empty;

float hash(float n) {
  return fract(sin(n) * 43758.5453);
}

half4 main(float2 pos) {
  float2 uv = pos / u_resolution;
  float2 c = uv - 0.5;
  float r = length(c);

  // Clip to the circle, with a soft edge one or two pixels wide.
  float aa = 1.5 / u_resolution.x;
  float inside = 1.0 - smoothstep(0.5 - aa, 0.5, r);
  if (inside <= 0.0) {
    return half4(0.0);
  }

  float y = 1.0 - uv.y;
  float t = u_time;

  // Small waves when the level is low, so a thin layer always shows.
  // Near 100%, push the surface above the top so the sphere is full.
  // Shaking the phone makes the waves taller.
  float amp = 0.025 * clamp(u_level * 5.0, 0.1, 1.0) * (1.0 + 2.5 * u_agitation);
  float lvl = u_level + 0.06 * smoothstep(0.97, 1.0, u_level);

  // Tilt the surface so it stays level with the ground while the phone moves.
  // A full sphere has no room to slosh, so the tilt fades out near 100%.
  // A thin layer would turn into a big wedge, so the tilt also fades out near 0%.
  float slope = tan(clamp(u_tilt, -0.9, 0.9))
    * smoothstep(0.0, 0.25, u_level)
    * (1.0 - smoothstep(0.95, 1.0, u_level));
  float tiltOffset = slope * (uv.x - 0.5);

  float front = lvl + tiltOffset
    + amp * sin(uv.x * 7.5 + t * 1.1)
    + amp * 0.5 * sin(uv.x * 14.5 - t * 0.7);
  float back = lvl + 0.012 + tiltOffset * 0.92
    + amp * 1.1 * sin(uv.x * 5.6 - t * 0.8 + 1.7);

  float4 col = u_empty;

  // Second, lighter wave behind the front wave.
  if (y < back) {
    col = float4(mix(u_liquid.rgb, float3(1.0), 0.4), 1.0);
  }

  if (y < front) {
    col = u_liquid;

    // Soft glow near the surface.
    float depth = front - y;
    col.rgb += float3(0.28) * exp(-depth * 35.0);

    // A few small bubbles that rise from the bottom to the surface.
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float speed = 0.07 + 0.06 * hash(fi * 3.7 + 1.0);
      float bx = 0.25 + 0.5 * hash(fi * 7.13 + 2.0) + 0.012 * sin(u_bubbleTime * 2.0 + fi);
      float by = fract(hash(fi * 1.9 + 3.0) + u_bubbleTime * speed) * front;
      float br = 0.012 + 0.012 * hash(fi * 5.3 + 4.0);
      float d = length(float2(uv.x, y) - float2(bx, by));
      float bubble = 1.0 - smoothstep(br * 0.55, br, d);
      col.rgb = mix(col.rgb, float3(1.0), bubble * 0.45);
    }
  }

  // Sphere shading: darker near the rim, and a small highlight at the top left.
  col.rgb *= 1.0 - 0.22 * smoothstep(0.28, 0.5, r);
  float highlight = 1.0 - smoothstep(0.0, 0.13, length(c - float2(-0.16, -0.2)));
  col.rgb += float3(0.18 * highlight);

  return half4(col * inside);
}
`;

let compiled: SkRuntimeEffect | null | undefined;

// Compiles the shader on first use, not when the module loads: on web, Skia exists only after
// CanvasKit loads, and the server render has no Skia at all.
// See docs/decisions/2026-12-01-skia-web-canvaskit.md
export function getLiquidSphereEffect(): SkRuntimeEffect | null {
  if (compiled !== undefined) return compiled;
  compiled = Skia.RuntimeEffect.Make(LIQUID_SPHERE_SKSL);
  if (!compiled) {
    // Skia prints the compiler message with console.log. Log a clear error next to it.
    console.error('LiquidSphere: the SkSL shader did not compile. Showing a plain circle instead.');
  }
  return compiled;
}
