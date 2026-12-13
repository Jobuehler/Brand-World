import { Effect } from 'postprocessing'
import * as THREE from 'three'
import { palette } from './palette'

/**
 * Cinematic colour grade: a luminance-keyed split-tone. Shadows multiply
 * toward the cool complement, highlights toward the warm key, both taken
 * from the world's light direction. Black lift keeps shadows coloured and
 * never crushed. Saturation x1.1.
 */

const fragmentShader = /* glsl */ `
	uniform vec3 uShadowTone;
	uniform vec3 uKeyTone;

	void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
		vec3 c = inputColor.rgb;
		float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));

		float shadowMask = 1.0 - smoothstep(0.0, 0.45, lum);
		float highlightMask = smoothstep(0.55, 1.0, lum);

		c = mix(c, c * uShadowTone * 1.55, shadowMask * 0.5);
		c = mix(c, c * uKeyTone * 1.12, highlightMask * 0.55);

		// Black lift ~0.035, tinted, so shadows are never crushed.
		c = c * 0.965 + uShadowTone * 0.05;

		// Saturation x1.1.
		float lum2 = dot(c, vec3(0.2126, 0.7152, 0.0722));
		c = mix(vec3(lum2), c, 1.1);

		outputColor = vec4(clamp(c, 0.0, 1.0), inputColor.a);
	}
`

export class GradeEffect extends Effect {
  constructor() {
    super('GradeEffect', fragmentShader, {
      uniforms: new Map<string, THREE.Uniform>([
        ['uShadowTone', new THREE.Uniform(new THREE.Color(palette.shadowTint))],
        ['uKeyTone', new THREE.Uniform(new THREE.Color(palette.keyLight))],
      ]),
    })
  }
}
