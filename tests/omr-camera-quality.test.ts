import assert from 'node:assert/strict';
import test from 'node:test';
import { assessCameraFrame } from '../modules/exam/components/omr-camera-quality.ts';
function frame(value: (x: number,y: number)=>number) {
  const data = new Uint8ClampedArray(64*64*4);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=(y*64+x)*4,v=value(x,y);data.set([v,v,v,255],i);}
  return data;
}
test('dark/flat captures request lighting and focus guidance',()=>{
 const r=assessCameraFrame(frame(()=>15),64,64);
 assert.equal(r.issues.length,2); assert.equal(r.sharpness,0);
});
test('white paper is not classified as glare just because it is white',()=>{
 const r=assessCameraFrame(frame(()=>255),64,64);
 assert.equal(r.brightFraction,1); assert.ok(!r.issues.some(x=>/glare/i.test(x)));
});
test('clear high-contrast detail has stronger focus score than a flat image',()=>{
 const r=assessCameraFrame(frame((x,y)=>((x+y)%2)*255),64,64);
 assert.ok(r.sharpness>assessCameraFrame(frame(()=>150),64,64).sharpness);
 assert.ok(!r.issues.some(x=>/unclear/.test(x)));
});
test('malformed camera buffers are rejected',()=>assert.throws(()=>assessCameraFrame(new Uint8ClampedArray(4),64,64)));
