// Repack the supplied GLB for the studio material. Position, normal and index values are unchanged.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const [, , input, output] = process.argv;
assert(input && output && input !== output, 'Usage: node scripts/pack-sculpture.mjs SOURCE.glb OUTPUT.glb');
const source = readFileSync(input);
assert.equal(source.readUInt32LE(0), 0x46546c67);
const jsonSize = source.readUInt32LE(12);
const doc = JSON.parse(source.subarray(20, 20 + jsonSize).toString());
const binary = source.subarray(28 + jsonSize);
assert.equal(doc.meshes.length, 1);
assert.equal(doc.meshes[0].primitives.length, 1);
const mesh = doc.meshes[0].primitives[0];
const ids = [mesh.attributes.POSITION, mesh.attributes.NORMAL, mesh.indices];
const chunks = [], views = [], accessors = [];
let offset = 0;
for (const [i,id] of ids.entries()) {
  const accessor = {...doc.accessors[id]};
  const view = doc.bufferViews[accessor.bufferView];
  assert.equal(view.buffer, 0);
  assert(!view.byteStride && !accessor.sparse && !accessor.byteOffset);
  let bytes = binary.subarray(view.byteOffset, view.byteOffset + view.byteLength);
  if (i === 2) {
    assert.equal(accessor.componentType, 5125);
    const indices = Buffer.alloc(accessor.count * 2);
    for (let j=0;j<accessor.count;j++) {
      const index = bytes.readUInt32LE(j*4);
      assert(index <= 65535 && index < accessors[0].count);
      indices.writeUInt16LE(index,j*2);
    }
    bytes = indices;
    accessor.componentType = 5123;
  }
  const padded = Buffer.alloc(Math.ceil(bytes.length / 4)*4);
  bytes.copy(padded);
  views.push({buffer:0,byteOffset:offset,byteLength:bytes.length,target:view.target});
  accessor.bufferView = i;
  accessors.push(accessor);
  chunks.push(padded);
  offset += padded.length;
}
const packed = {...doc, accessors, bufferViews:views, buffers:[{byteLength:offset}],
  meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1},indices:2,mode:4}]}]};
for (const key of ['images','textures','samplers','materials']) delete packed[key];
const json = Buffer.from(JSON.stringify(packed));
const jsonPad = Buffer.alloc(Math.ceil(json.length / 4)*4,0x20);
json.copy(jsonPad);
const header = Buffer.alloc(20);
header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);
header.writeUInt32LE(28+jsonPad.length+offset,8);header.writeUInt32LE(jsonPad.length,12);
header.writeUInt32LE(0x4e4f534a,16);
const binHeader = Buffer.alloc(8);binHeader.writeUInt32LE(offset,0);binHeader.writeUInt32LE(0x004e4942,4);
const result = Buffer.concat([header,jsonPad,binHeader,...chunks]);
writeFileSync(output,result);
console.log(`${source.length} → ${result.length} bytes; ${accessors[0].count} vertices; ${accessors[2].count/3} triangles`);
