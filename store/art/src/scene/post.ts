import {
  HalfFloatType,
  Vector2,
  WebGLRenderTarget,
  type Camera,
  type Scene,
  type WebGLRenderer,
} from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { VignetteShader } from 'three/addons/shaders/VignetteShader.js';

/** Four samples a pixel: the composer's buffers are not multisampled unless asked. */
const MSAA_SAMPLES = 4;
/** Only light brighter than white blooms: lit characters and struck keys, not the backdrop. */
const BLOOM = { strength: 0.55, radius: 0.5, threshold: 1 } as const;
/**
 * The light falling off towards the edges, as a lens and a studio light both make it. Darkness 1
 * only scales the light down, so the green keeps its hue; the offset sets how far in it reaches.
 */
const VIGNETTE = { offset: 0.85, darkness: 1 } as const;

export type Post = {
  readonly render: () => void;
  readonly dispose: () => void;
};

type PostSpec = {
  readonly renderer: WebGLRenderer;
  readonly scene: Scene;
  readonly camera: Camera;
  readonly width: number;
  readonly height: number;
};

/**
 * The passes after the scene is drawn, in the order light needs them: the scene into a
 * multisampled half-float buffer, the bloom and the vignette while the light is still linear, then
 * the output, which tone maps and encodes to sRGB once, last.
 */
export const buildPost = ({ renderer, scene, camera, width, height }: PostSpec): Post => {
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: MSAA_SAMPLES });
  const composer = new EffectComposer(renderer, target);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(width, height);

  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(
    new UnrealBloomPass(new Vector2(width, height), BLOOM.strength, BLOOM.radius, BLOOM.threshold),
  );
  // The pass copies the shader's uniforms, so they are set on the shader it is given.
  composer.addPass(
    new ShaderPass({
      ...VignetteShader,
      uniforms: {
        ...VignetteShader.uniforms,
        offset: { value: VIGNETTE.offset },
        darkness: { value: VIGNETTE.darkness },
      },
    }),
  );
  composer.addPass(new OutputPass());

  return {
    render: () => composer.render(),
    dispose: () => {
      for (const pass of composer.passes) pass.dispose();
      composer.dispose();
    },
  };
};
