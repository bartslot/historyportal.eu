import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { inPlace, canonicalBone } from '../arissa.js';

describe('Arissa clips', () => {
  it('gives every Mixamo prefix her bone names', () => {
    expect(canonicalBone('mixamorig1:LeftArm')).toBe('mixamorig:LeftArm');
    expect(canonicalBone('mixamorig:Hips')).toBe('mixamorig:Hips');
  });
  it('takes the walk out of the hips but keeps the bob, and measures the stride speed', () => {
    const times = [0, 0.5, 1];
    const hips = new THREE.VectorKeyframeTrack('mixamorig1:Hips.position', times, [0, 100, 0, 3, 104, 65, 0, 100, 130]);
    const clip = inPlace(new THREE.AnimationClip('walk', 1, [hips]), 0.01);
    const v = clip.tracks[0].values;
    expect(clip.tracks[0].name).toBe('mixamorig:Hips.position');
    expect([v[6], v[8]]).toEqual([0, 0]);          // ends where it started on the ground
    expect(v[4]).toBe(104);                          // the bob stays
    expect(clip.userData.strideSpeed).toBeCloseTo(1.3, 5);
  });
});
