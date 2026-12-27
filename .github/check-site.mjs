// Run unchanged in local staging and on the Pages runner. Only listed files are copied.
import { strict as assert } from 'node:assert';
import { readFileSync, mkdirSync, writeFileSync, lstatSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname, posix } from 'node:path';

const [source,manifest,output] = process.argv.slice(2);
const { files, build } = JSON.parse(readFileSync(manifest,'utf8'));
const game=build.startsWith('ZEAL-3D-V4 ');
const entries = Object.entries(files);
if(game)for(const [path] of entries)assert.ok(!path.startsWith('vendor/')&&(!path.endsWith('.html')||path==='index.html'),path);
const allowed = /^(?:\.nojekyll|THIRD-PARTY-NOTICES\.txt|(?:index|ar-test|camera-test|cinematic|connectivity|mobile-test|studio|lite)\.html|mobile-probe\.glb|(?:startup|review-ui)\.css|(?:lite-stills|startup-watch)\.js|assets\/[\w-]+-[\w-]{8}\.(?:js|css|woff2|png)|lite-stills\/(?:truck|bus)\.png|vehicles\/(?:interaction\/|cockpits\/|interiors\/)?zeal-[\w-]+\.glb|vendor\/quar\/(?:LICENSE|quar_engine\.js|quar_engine_bg\.wasm))$/;
assert.ok(!lstatSync(source).isSymbolicLink());
const runtime = new Map();
for (const [file,digest] of entries) {
  assert.match(file,allowed);
  const path=resolve(source,file);
  assert.equal(realpathSync(path),resolve(realpathSync(source),file));
  assert.ok(lstatSync(path).isFile());
  const bytes=readFileSync(path);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),digest,file);
  if(file.endsWith('.glb')){
    assert.equal(bytes.toString('ascii',0,4),'glTF');
    assert.equal(bytes.readUInt32LE(4),2);
    assert.equal(bytes.readUInt32LE(8),bytes.length);
  }
  if(file.endsWith('.wasm'))assert.ok(WebAssembly.validate(bytes));
  if(file.endsWith('.woff2'))assert.equal(bytes.toString('ascii',0,4),'wOF2');
  runtime.set(file,bytes);
}
for(const file of ['index.html',...(game?[]:['camera-test.html','ar-test.html','cinematic.html','studio.html','lite.html',
  'mobile-test.html','vendor/quar/LICENSE','vendor/quar/quar_engine_bg.wasm','vendor/quar/quar_engine.js']),'THIRD-PARTY-NOTICES.txt',
  'vehicles/interaction/zeal-truck-doors-m24.glb','vehicles/interaction/zeal-bus-doors-m24.glb',
  'vehicles/cockpits/zeal-truck-cockpit-m24.glb','vehicles/cockpits/zeal-bus-cockpit-m24.glb',
  'vehicles/interiors/zeal-trailer-cargo-m24.glb','vehicles/interiors/zeal-bus-salon-m24.glb']){
  assert.ok(runtime.has(file),file);
}
assert.ok(build && runtime.get('index.html').toString().includes('name="zeal-build" content="'+build+'"'));
for(const key of ['assets/zf-white-', 'assets/ZFPrometo_W_Lt-', 'assets/ZFPrometo_W_Md-', ...(game?[]:['assets/native-', 'assets/tracking-']), 'assets/session-']){
  assert.ok(entries.some(([file])=>file.startsWith(key)),key);
}
for(const [file,bytes] of runtime){
  if(!/\.(html|js|css)$/.test(file))continue;
  const text=bytes.toString('utf8');
  assert.doesNotMatch(text,/sourceMappingURL=|-----BEGIN [A-Z ]*PRIVATE KEY-----|github_pat_|ghp_[A-Za-z0-9]{30,}|[A-Z]:[\\/]Users[\\/]/i);
  if(game&&file.endsWith('.js'))assert.doesNotMatch(text,/getUserMedia\s*\(|\.requestSession\s*\(/);
  const links=file.endsWith('.html')?/ (?:src|href)="([^"]+)"/g:
    file.endsWith('.css')?/url\(["']?([^"')]+)/g:/["'](\.\/[\w.-]+\.(?:js|css|woff2|png))["']/g;
  for(const [,href] of text.matchAll(links)){
    if(game&&file==='index.html'&&href==='https://zfcvs.github.io/Zeal_2027/')continue;
    if(!game&&file==='index.html'&&href==='./?demo=1')continue;
    if(href==='./'||href.startsWith('#')||href.startsWith('data:'))continue;
    assert.doesNotMatch(href,/^(\/|\w+:)/);
    const local=posix.join(posix.dirname(file),href.split(/[?#]/)[0]);
    assert.ok(runtime.has(local),file+' missing '+local);
  }
}
if(output){
  mkdirSync(output,{recursive:false});
  for(const [file,bytes] of runtime){
    const path=resolve(output,file);
    mkdirSync(dirname(path),{recursive:true});
    writeFileSync(path,bytes,{flag:'wx'});
  }
}
console.log(build, runtime.size, 'verified files');
