import { createPmxScene } from './pmxScene'
import { loadKiana } from './kianaModel'
import { kianaPose, KIANA_SECONDS } from './kianaMotion'
import { KIANA_LIGHTS } from './lighting'

export const createKianaScene = createPmxScene({ id: 'qkiana', load: loadKiana, pose: kianaPose, durations: KIANA_SECONDS, lights: KIANA_LIGHTS, height: 1.9, cameraY: .95, cameraTop: 1.45, cameraBottom: -1.35 })
