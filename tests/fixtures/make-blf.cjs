// Synthetic uncompressed Vector BLF-like fixture with LIN message objects.
const fs=require('node:fs'),path=require('node:path');
function msg(t,id,v){const b=Buffer.alloc(56);b.write('LOBJ');b.writeUInt16LE(32,4);b.writeUInt16LE(1,6);b.writeUInt32LE(b.length,8);b.writeUInt32LE(11,12);b.writeUInt32LE(1,16);b.writeBigUInt64LE(BigInt(Math.round(t*100)),24);b.writeUInt16LE(1,32);b[34]=id;b[35]=1;b[36]=v;return b}
function err(t){const b=Buffer.alloc(48);b.write('LOBJ');b.writeUInt16LE(32,4);b.writeUInt16LE(1,6);b.writeUInt32LE(48,8);b.writeUInt32LE(16,12);b.writeUInt32LE(1,16);b.writeBigUInt64LE(BigInt(Math.round(t*100)),24);b.writeUInt16LE(1,32);return b}
const payload=Buffer.concat([...([0,10,40,50,80,120,130,160,170,200,280,360].map((t,i)=>msg(t,0x12,i*4))),...([20,60,100,140,180,240,320].map((t,i)=>msg(t,0x24,i===2||i===3?1:0))),err(90)]);
const header=Buffer.alloc(144);header.write('LOGG');header.writeUInt32LE(144,4);
const container=Buffer.alloc(32);container.write('LOBJ');container.writeUInt16LE(16,4);container.writeUInt16LE(1,6);container.writeUInt32LE(32+payload.length,8);container.writeUInt32LE(10,12);container.writeUInt16LE(0,16);container.writeUInt32LE(payload.length,24);
fs.writeFileSync(path.join(__dirname,'Fictional_LIN.blf'),Buffer.concat([header,container,payload]));
