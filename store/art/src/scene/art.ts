import {
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  Timer,
  WebGLRenderer,
} from 'three';

import { layOut } from '../layout';
import { BEAT, HERO_TIME, LOOP_SECONDS } from '../timeline';
import { buildPost } from './post';
import { buildSequencer } from './sequencer';
import { buildStage } from './stage';

/** Where the camera stands and looks, and its lens. */
export type CameraShot = {
  /** The vertical angle of view, in degrees: small for a long lens. */
  readonly fov: number;
  readonly position: readonly [number, number, number];
  readonly target: readonly [number, number, number];
  /** Shifts the picture sideways as a shift lens does, in millimetres of a 35 mm frame. */
  readonly filmOffset: number;
};

/**
 * A long lens from the front right and above, as a product is shot: little distortion, and the
 * sequencer turned so its last steps come towards the camera and its lanes lead back towards the
 * words. Framed for the feature graphic, so the whole sequencer sits in the right half, clear of
 * the edges and the words.
 */
export const STILL_SHOT: CameraShot = {
  fov: 21,
  position: [15.6, 17.8, 35.4],
  target: [5, 0, 0],
  filmOffset: -8.6,
};
const SEQUENCER_TURN = -0.78;
const EXPOSURE = 1.05;

export type StoreArt = {
  /** The moment the still is taken. */
  readonly heroTime: number;
  /** How long the animation takes to come round to where it started. */
  readonly loopSeconds: number;
  /**
   * Draws the scene as it is at a time, from the still's shot or the one given: the same time and
   * shot always give the same picture.
   */
  readonly renderAt: (seconds: number, shot?: CameraShot) => void;
  /** Draws the stage alone, lit as it is with the sequencer on it: a backdrop for other things. */
  readonly renderStage: (shot: CameraShot) => void;
  /** Plays the scene in real time, looping, until stopped. */
  readonly play: () => void;
  readonly dispose: () => void;
};

type ArtSpec = {
  readonly canvas: HTMLCanvasElement;
  readonly width: number;
  readonly height: number;
  /** The font the characters are printed in; it must be loaded first. */
  readonly font: string;
  /** Kept drawn after each frame, so the picture can be read back. */
  readonly isCapture: boolean;
};

/** The store art: a step sequencer playing the beat the app opens on, shot as a product. */
export const createArt = async ({
  canvas,
  width,
  height,
  font,
  isCapture,
}: ArtSpec): Promise<StoreArt> => {
  const renderer = new WebGLRenderer({
    canvas,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: isCapture,
  });
  // A capture keeps the browser's full pixel ratio: it is drawn large and halved afterwards.
  renderer.setPixelRatio(
    isCapture ? window.devicePixelRatio : Math.min(window.devicePixelRatio, 2),
  );
  renderer.setSize(width, height, false);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = EXPOSURE;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(STILL_SHOT.fov, width / height, 1, 200);
  const aim = (shot: CameraShot) => {
    camera.fov = shot.fov;
    camera.position.set(...shot.position);
    camera.lookAt(...shot.target);
    camera.filmOffset = shot.filmOffset;
    camera.updateProjectionMatrix();
  };
  aim(STILL_SHOT);

  const layout = layOut(BEAT);
  const stage = buildStage({ scene, renderer });
  const sequencer = buildSequencer({ layout, font, renderer });
  sequencer.object.rotation.y = SEQUENCER_TURN;
  scene.add(sequencer.object);

  const post = buildPost({ renderer, scene, camera, width, height });
  await renderer.compileAsync(scene, camera);

  const renderAt = (seconds: number, shot: CameraShot = STILL_SHOT) => {
    aim(shot);
    sequencer.update(seconds);
    post.render();
  };

  const renderStage = (shot: CameraShot) => {
    aim(shot);
    sequencer.object.visible = false;
    post.render();
    sequencer.object.visible = true;
  };

  const timer = new Timer();
  const play = () => {
    timer.reset();
    renderer.setAnimationLoop(() => {
      timer.update();
      renderAt(timer.getElapsed());
    });
  };

  const dispose = () => {
    renderer.setAnimationLoop(null);
    timer.dispose();
    post.dispose();
    sequencer.dispose();
    stage.dispose();
    renderer.dispose();
  };

  return {
    heroTime: HERO_TIME,
    loopSeconds: LOOP_SECONDS,
    renderAt,
    renderStage,
    play,
    dispose,
  };
};
