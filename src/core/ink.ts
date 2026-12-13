import { Effect, EffectAttribute } from 'postprocessing'
import * as THREE from 'three'
import { inkLine } from './palette'

/**
 * Ink line pass. Lines come from the second difference of linearised depth,
 * not a Sobel or colour-edge filter. Positive curvature (silhouettes and
 * convex ridges) inks strongly; negative curvature (inside corners) inks at
 * ~40% weight, mimicking the lighter contact lines an animator draws.
 * Lines fade to zero between 35 m and 90 m so distance stays painterly.
 */

const fragmentShader = /* glsl */ `
	uniform vec3 uInk;
	uniform float uSens;

	float linearDepthAt(const in vec2 coord) {
		return -getViewZ(readDepth(coord));
	}

	void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
		// Sky pixels carry no geometry: skip them.
		if (depth >= 0.99995) {
			outputColor = inputColor;
			return;
		}
		float dc = -getViewZ(depth);
		vec2 o = texelSize * 1.35;
		float dL = linearDepthAt(uv - vec2(o.x, 0.0));
		float dR = linearDepthAt(uv + vec2(o.x, 0.0));
		float dU = linearDepthAt(uv + vec2(0.0, o.y));
		float dD = linearDepthAt(uv - vec2(0.0, o.y));

		// Second difference of linear depth.
		float sx = (dR + dL) - 2.0 * dc;
		float sy = (dU + dD) - 2.0 * dc;
		float curv = sx + sy;

		// Normalise by distance so line weight stays stable with depth.
		float scale = max(dc, 1.0);
		float convex = max(curv, 0.0) / scale;
		float concave = max(-curv, 0.0) / scale;

		float edge = smoothstep(uSens * 0.32, uSens, convex)
			+ 0.4 * smoothstep(uSens * 0.32, uSens, concave);
		edge = clamp(edge, 0.0, 1.0);

		// Painterly distance: fade all lines out between 35 and 90 metres.
		edge *= 1.0 - smoothstep(35.0, 90.0, dc);

		// Mix ~22% of the underlying pixel into the ink so lines sit inside
		// the image instead of pasted on top of it.
		vec3 ink = mix(uInk, inputColor.rgb, 0.22);
		outputColor = vec4(mix(inputColor.rgb, ink, edge), inputColor.a);
	}
`

export class InkEffect extends Effect {
  constructor() {
    super('InkEffect', fragmentShader, {
      attributes: EffectAttribute.DEPTH,
      uniforms: new Map<string, THREE.Uniform>([
        ['uInk', new THREE.Uniform(new THREE.Color(inkLine))],
        ['uSens', new THREE.Uniform(0.0042)],
      ]),
    })
  }
}
