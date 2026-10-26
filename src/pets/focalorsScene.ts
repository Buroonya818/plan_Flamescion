import { createPmxScene } from './pmxScene'
import { loadFocalors } from './focalorsModel'
import { ACTION_SECONDS, petPose } from './motion'
import { FOCALORS_LIGHTS } from './lighting'

export const createFocalorsScene = createPmxScene({ id: 'focalors', load: loadFocalors, pose: petPose, durations: ACTION_SECONDS, lights: FOCALORS_LIGHTS })
