/**
 * Theatre.js-Projektzustand für die Hero-Kamerafahrt.
 *
 * Statt eines unlesbaren Studio-Exports wird der State aus einer kleinen
 * Keyframe-Tabelle erzeugt. Zum Feintuning: Seite mit `?studio` im Dev-Modus
 * öffnen, im Theatre-Studio animieren, Projekt exportieren und die Werte hier
 * übernehmen (oder den Export-JSON direkt als `state` verwenden).
 */

export const SEQUENCE_LENGTH = 10;

type Vec3 = [number, number, number];
interface Shot {
  t: number;
  pos: Vec3;
  target: Vec3;
  fov: number;
}

/** Drehbuch: Dünenübergang → über den Kamm → Seebrücke → zwischen den Strandkörben. */
export const shots: Shot[] = [
  { t: 0, pos: [0, 3.3, 47], target: [0, 3.1, 0], fov: 36 },
  { t: 3, pos: [1.5, 6.4, 36], target: [-1, 1.2, 0], fov: 40 },
  { t: 6.2, pos: [-5, 4.4, 24], target: [-18, 1.8, -14], fov: 42 },
  { t: 10, pos: [1, 3.2, 25], target: [-4, 0.6, -40], fov: 36 },
];

const props = {
  'position.x': (s: Shot) => s.pos[0],
  'position.y': (s: Shot) => s.pos[1],
  'position.z': (s: Shot) => s.pos[2],
  'target.x': (s: Shot) => s.target[0],
  'target.y': (s: Shot) => s.target[1],
  'target.z': (s: Shot) => s.target[2],
  fov: (s: Shot) => s.fov,
} as const;

export function buildCameraState(): object {
  const trackData: Record<string, unknown> = {};
  const trackIdByPropPath: Record<string, string> = {};

  for (const [path, read] of Object.entries(props)) {
    const id = `t_${path.replace('.', '_')}`;
    trackIdByPropPath[JSON.stringify(path.split('.'))] = id;
    trackData[id] = {
      type: 'BasicKeyframedTrack',
      __debugName: `Camera:${path}`,
      keyframes: shots.map((s, i) => ({
        id: `${id}_${i}`,
        position: s.t,
        connectedRight: true,
        // weiche Ease-in-out-Bezierkurven zwischen den Einstellungen
        handles: [0.5, 1, 0.5, 0],
        type: 'bezier',
        value: read(s),
      })),
    };
  }

  return {
    sheetsById: {
      Hero: {
        staticOverrides: { byObject: {} },
        sequence: {
          subUnitsPerUnit: 30,
          length: SEQUENCE_LENGTH,
          type: 'PositionalSequence',
          tracksByObject: { Camera: { trackData, trackIdByPropPath } },
        },
      },
    },
    definitionVersion: '0.4.0',
    revisionHistory: [],
  };
}
