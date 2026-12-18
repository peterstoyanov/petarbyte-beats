import {
  AdditiveBlending,
  Color,
  DynamicDrawUsage,
  Euler,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
  Quaternion,
  Vector3,
  type WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

import { formatDrumSteps } from '@/domain/song/drumSteps';
import type { DrumStep } from '@/domain/song/types';

import {
  BODY_HEIGHT,
  KEY_HEIGHT,
  KEY_SIZE,
  type KeyPlacement,
  type SequencerLayout,
} from '../layout';
import { PALETTE } from '../palette';
import { characterLight, underCapLight } from '../stepLights';
import { pressAt, stepAt } from '../timeline';
import { keyLightTexture } from './keyLight';
import { printedText } from './printedText';

/** How far a key goes down when struck. */
const KEY_TRAVEL = 0.12;
/** How much of a key's top its character takes. */
const CHARACTER_SIZE = 0.66;
/** How much of a key's top its light reaches; it fades out before the rounded edge. */
const KEY_LIGHT_SIZE = 1;
/** The height of a lane's printed name. */
const NAME_HEIGHT = 0.46;
/** Above the surface a print sits on, so the two never fight for the same pixels. */
const PRINT_LIFT = 0.004;
/** How high above the keys the playing light hangs, so it lights a column and a little round it. */
const PLAYING_LIGHT_HEIGHT = 1.1;
/** In candela: bright enough to warm the keys round the step playing, not the whole body. */
const PLAYING_LIGHT_INTENSITY = 22;

/** A character for each kind of step, as the code writes it: . a rest, x a hit, X a loud one. */
const STEP_VALUES: readonly DrumStep[] = [0, 1, 2];

/** The keys of one kind of step, and their characters, which are lit together. */
type CharacterSet = {
  readonly keys: readonly KeyPlacement[];
  readonly mesh: InstancedMesh<PlaneGeometry, MeshBasicMaterial>;
};

export type Sequencer = {
  readonly object: Group;
  /** Moves the keys, and lights them and their characters, as they are at a time. */
  readonly update: (seconds: number) => void;
  readonly dispose: () => void;
};

type SequencerSpec = {
  readonly layout: SequencerLayout;
  readonly font: string;
  readonly renderer: WebGLRenderer;
};

/**
 * A step sequencer as a thing on a desk: a body with rounded edges, a key for every step of every
 * drum, and on each key its character in the code. Keys and characters are lit as the beat plays
 * over them, as translucent keys are lit from below, and an orange light hangs over the step
 * playing and moves with it.
 */
export const buildSequencer = ({ layout, font, renderer }: SequencerSpec): Sequencer => {
  const object = new Group();

  const bodyGeometry = new RoundedBoxGeometry(layout.width, BODY_HEIGHT, layout.depth, 8, 0.32);
  const bodyMaterial = new MeshStandardMaterial({
    color: PALETTE.body,
    metalness: 0.6,
    roughness: 0.34,
  });
  const body = new Mesh(bodyGeometry, bodyMaterial);
  body.position.y = BODY_HEIGHT / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  object.add(body);

  const keyGeometry = new RoundedBoxGeometry(KEY_SIZE, KEY_HEIGHT, KEY_SIZE, 5, 0.12);
  const keyMaterial = new MeshStandardMaterial({ color: PALETTE.key, roughness: 0.52 });
  const keys = new InstancedMesh(keyGeometry, keyMaterial, layout.keys.length);
  keys.instanceMatrix.setUsage(DynamicDrawUsage);
  keys.castShadow = true;
  keys.receiveShadow = true;
  object.add(keys);

  // Added onto the cap, so a key with no light adds nothing; drawn before the characters.
  const keyLightGeometry = new PlaneGeometry(KEY_LIGHT_SIZE, KEY_LIGHT_SIZE);
  const keyLights = new InstancedMesh(
    keyLightGeometry,
    new MeshBasicMaterial({
      map: keyLightTexture(renderer),
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
    layout.keys.length,
  );
  keyLights.instanceMatrix.setUsage(DynamicDrawUsage);
  keyLights.renderOrder = 1;
  object.add(keyLights);

  const characterGeometry = new PlaneGeometry(CHARACTER_SIZE, CHARACTER_SIZE);
  const characterSets = STEP_VALUES.map((value): CharacterSet => {
    const ofValue = layout.keys.filter((key) => key.value === value);
    const material = new MeshBasicMaterial({
      map: printedText({ text: formatDrumSteps([value]), font, renderer }),
      transparent: true,
      depthWrite: false,
    });
    const mesh = new InstancedMesh(characterGeometry, material, ofValue.length);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.renderOrder = 2;
    object.add(mesh);
    return { keys: ofValue, mesh };
  });

  const names = layout.laneNames.map(({ name, z }) => {
    const columns = Math.ceil(name.length * 0.6);
    const material = new MeshStandardMaterial({
      map: printedText({ text: name, font, columns, renderer }),
      color: PALETTE.print,
      transparent: true,
      roughness: 0.6,
    });
    const label = new Mesh(new PlaneGeometry(NAME_HEIGHT * columns, NAME_HEIGHT), material);
    label.rotation.x = -Math.PI / 2;
    label.position.set(layout.namesX + (NAME_HEIGHT * columns) / 2, BODY_HEIGHT + PRINT_LIFT, z);
    object.add(label);
    return label;
  });

  const playingLight = new PointLight(PALETTE.playing, PLAYING_LIGHT_INTENSITY, 0, 2);
  object.add(playingLight);
  const columnX = new Map(layout.keys.map((key) => [key.step, key.x]));
  // Halfway between the front lane and the back one, so the light falls on the whole column.
  const laneZs = layout.keys.map((key) => key.z);
  const lightCenterZ = (Math.max(...laneZs) + Math.min(...laneZs)) / 2;

  const matrix = new Matrix4();
  const position = new Vector3();
  const unitScale = new Vector3(1, 1, 1);
  const upright = new Quaternion();
  const faceUp = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0));
  const color = new Color();
  const keyTop = BODY_HEIGHT + KEY_HEIGHT;

  const update = (seconds: number) => {
    const playing = stepAt(seconds);
    playingLight.position.set(
      columnX.get(playing) ?? 0,
      keyTop + PLAYING_LIGHT_HEIGHT,
      lightCenterZ,
    );

    layout.keys.forEach((key, index) => {
      const down = downOf(key, seconds);
      position.set(key.x, keyTop - KEY_HEIGHT / 2 - down, key.z);
      keys.setMatrixAt(index, matrix.compose(position, upright, unitScale));
      position.set(key.x, keyTop + PRINT_LIFT / 2 - down, key.z);
      keyLights.setMatrixAt(index, matrix.compose(position, faceUp, unitScale));
      keyLights.setColorAt(index, underCapLight(key, seconds, playing, color));
    });
    keys.instanceMatrix.needsUpdate = true;
    keyLights.instanceMatrix.needsUpdate = true;
    if (keyLights.instanceColor !== null) keyLights.instanceColor.needsUpdate = true;

    for (const { keys: ofValue, mesh } of characterSets) {
      ofValue.forEach((key, index) => {
        position.set(key.x, keyTop + PRINT_LIFT - downOf(key, seconds), key.z);
        mesh.setMatrixAt(index, matrix.compose(position, faceUp, unitScale));
        mesh.setColorAt(index, characterLight(key, seconds, playing, color));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor !== null) mesh.instanceColor.needsUpdate = true;
    }
  };

  const dispose = () => {
    bodyGeometry.dispose();
    bodyMaterial.dispose();
    keyGeometry.dispose();
    keyMaterial.dispose();
    keys.dispose();
    keyLightGeometry.dispose();
    keyLights.material.map?.dispose();
    keyLights.material.dispose();
    keyLights.dispose();
    characterGeometry.dispose();
    for (const { mesh } of characterSets) {
      mesh.material.map?.dispose();
      mesh.material.dispose();
      mesh.dispose();
    }
    for (const label of names) {
      label.geometry.dispose();
      label.material.map?.dispose();
      label.material.dispose();
    }
  };

  return { object, update, dispose };
};

/** How far a key is down at a time: a rest is never played, so it never moves. */
const downOf = (key: KeyPlacement, seconds: number): number =>
  key.value === 0 ? 0 : pressAt(seconds, key.step) * KEY_TRAVEL;
