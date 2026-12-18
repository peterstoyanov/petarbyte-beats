import {
  Color,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  PMREMGenerator,
  RectAreaLight,
  type Scene,
  type WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

import { PALETTE } from '../palette';

/** Large enough that its edges are never in the picture: a seamless backdrop, as in a studio. */
const BACKDROP_SIZE = 400;
/** How far the shadow light's camera reaches round the sequencer: as tight as it fits. */
const SHADOW_REACH = 16;

export type Stage = {
  readonly dispose: () => void;
};

type StageSpec = {
  readonly scene: Scene;
  readonly renderer: WebGLRenderer;
};

/**
 * A product shot's studio: a backdrop in the app's green, a large soft light from the upper left,
 * a light that casts the shadow, a cool rim from behind and a room for reflections. With the
 * sequencer's own playing light, that is four lights.
 */
export const buildStage = ({ scene, renderer }: StageSpec): Stage => {
  RectAreaLightUniformsLib.init();

  const backdropGeometry = new PlaneGeometry(BACKDROP_SIZE, BACKDROP_SIZE);
  const backdropMaterial = new MeshStandardMaterial({ color: PALETTE.backdrop, roughness: 0.95 });
  const backdrop = new Mesh(backdropGeometry, backdropMaterial);
  backdrop.rotation.x = -Math.PI / 2;
  backdrop.receiveShadow = true;
  scene.add(backdrop);
  scene.background = new Color(PALETTE.backdrop);

  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04).texture;
  scene.environment = environment;
  scene.environmentIntensity = 0.32;

  const softbox = new RectAreaLight('#fff6e8', 3.2, 26, 18);
  softbox.position.set(-14, 18, 12);
  softbox.lookAt(0, 0, 0);
  scene.add(softbox);

  const sun = new DirectionalLight('#ffffff', 1.4);
  sun.position.set(-10, 24, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 8;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, {
    left: -SHADOW_REACH,
    right: SHADOW_REACH,
    top: SHADOW_REACH,
    bottom: -SHADOW_REACH,
    near: 1,
    far: 60,
  });
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun);

  const rim = new DirectionalLight(PALETTE.rim, 0.9);
  rim.position.set(16, 8, -18);
  scene.add(rim);

  const dispose = () => {
    backdropGeometry.dispose();
    backdropMaterial.dispose();
    environment.dispose();
    room.dispose();
    pmrem.dispose();
    sun.shadow.dispose();
  };

  return { dispose };
};
