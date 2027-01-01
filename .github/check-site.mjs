// Run unchanged in local staging and on the Pages runner. Only listed files are copied.
import { strict as assert } from 'node:assert';
import { readFileSync, mkdirSync, writeFileSync, lstatSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname, posix } from 'node:path';

const [source,manifest,output] = process.argv.slice(2);
const release = JSON.parse(readFileSync(manifest,'utf8'));
const approved78={
  "audio/TA01-Street-373fe4a89e.wav": "373fe4a89e8d793f913bda32d6fa6cdb3e98eb77ce7e4225f71d4601ea21d9f4",
  "audio/TA02-Street-a10c196517.wav": "a10c196517a936af922ce3a790632d9f5da02540ae7bf0ba8ac0258aa363b613",
  "audio/HI01-D-9e939a73f9.wav": "9e939a73f9fd30ee50355bb1136c9e605b79a34dcce0842fc3f03e7114a684f4",
  "audio/HI02-D-584a6bf9e5.wav": "584a6bf9e5513f6250e23331341b87d7bc706ded70384c40e7cf2ba8388f2207",
  "audio/HI03-Street-a6a04c88ac.wav": "a6a04c88acbd29660eae4b9c77161f37c072040140ab17ef145a861df0c0da5b",
  "audio/HI04-Street-5f45d241b0.wav": "5f45d241b0983c87c721bca29126ebc032441b4d9eab24a5d8b8b0d37edb4c8f",
  "audio/MR01-Street-983325d63e.wav": "983325d63e3b7ea0fd52a30758c68b2223194b226a34c58542164228d15e61ba",
  "audio/MR02-Street-b229c66fdb.wav": "b229c66fdbd85b13f8f082852b6aa9c55410ce9c6f9089c2066fc057a5adb93c",
  "audio/PA01-Street-ac43384671.wav": "ac43384671c289390a0768585bb7a447a754a311fb381477078b23a77b9ce80f",
  "audio/PA02-Street-1ab5f47be1.wav": "1ab5f47be10fa3720daf3477cb415380d28d99d3efd2a0886eeb13c794cfb984",
  "audio/PA03-Street-188871e2d1.wav": "188871e2d188b1344199dd7f1cbaa583451ea2fc9d23ac71e1c418384f331ca9",
  "audio/TE01-Street-53f2e6916a.wav": "53f2e6916ae2b5023fdc3f9886a608735ed8fce8ec1a5b5264e7e68f2fedf88d",
  "audio/TE02-Street-65e7801544.wav": "65e78015441e9b3007c1b39cfac3597af354978a254016b7c414d76281b19917",
  "audio/TE03-Street-66c2e50424.wav": "66c2e50424c46604885a712968713a70c0c46bde9d030ede72cc55ae77865441",
  "audio/TE04-Street-f74cb37933.wav": "f74cb37933223a747d68c671380e6a3d13bb2a117816fe9520fb5991ccacfcfd",
  "audio/KN01-Street-385021e3e0.wav": "385021e3e00a50821ed7b7eff6948d4a736fed6f44b75e2f7160453b37ac9400",
  "audio/KN02-C-66942f96c9.wav": "66942f96c99d759ccade78e1e84fa804df1c8769316a59d11b4c7ae5385f72af",
  "audio/KN03-C-36ff2c0ec5.wav": "36ff2c0ec537f2e0a4f4533255e2808e11abe25a0e427823935c79dad390b913",
  "audio/KN04-C-0dec893916.wav": "0dec893916cd2aa00a8613a5fd112cba005bdf4b7b2146d291d2e691b1a68db8",
  "audio/ML01-C-98be0ab6f1.wav": "98be0ab6f1f0b639ab019034c46fdf916408d97d798912c2e4da035c2d1646be",
  "audio/ML02-C-b91da92ec9.wav": "b91da92ec94bb08051ca8315db5075f36404f18a8b1481d41617cca5bf52e667",
  "audio/ML03-C-1bccc29c2a.wav": "1bccc29c2a6529206de588bb59874e339b7fcc612c106f61229c82ddc99bfc76",
  "audio/EN01-Street-ab566eae82.wav": "ab566eae824138bfb84f2a2e95be4085ae4fc3582f58c506785a86be62cc524d",
  "audio/EN02-B-ec67b861b1.wav": "ec67b861b1aeb566546d5c2fbd993dad63c901c52ce508064569b5ad2506d483",
  "audio/EN04-B-7fa1bf8487.wav": "7fa1bf848739527db597fdf3d669a6564cd79775f5367c30a500d879bb0a7a42",
  "audio/DE01-Street-43da1810be.wav": "43da1810beb8b1c0d3ba7efc1436ac5032ff880fda8e2d21b70622f64745de46",
  "audio/DE02-Street-6c8b28b15c.wav": "6c8b28b15cec8382138f0e16462a76c16f7a4523c7227830764e0e125ae021e1",
  "audio/DE03-Street-f051b6bd38.wav": "f051b6bd382c65f30d5ff306468c3bb94bdeac529b07919a25aefafcd2776730",
  "audio/DE04-Street-a750cc9711.wav": "a750cc97114f7aaa544cf4f35949dd89acf26e354281d3574314f38d84ae267f",
  "audio/HIR2-Street-ac029e4c93.wav": "ac029e4c9376a3f08d850cd99b12104da46350e5642b4ec97a1ce71104e5277b",
  "audio/TER1-Street-caf7a23130.wav": "caf7a231303e20ea3b16fc09ab571ad0606c6ad7d288363e42e748ac96048cec"
};
const coastAudio={
  "audio/HI01-D-9e939a73f9.wav": "9e939a73f9fd30ee50355bb1136c9e605b79a34dcce0842fc3f03e7114a684f4",
  "audio/HI02-D-584a6bf9e5.wav": "584a6bf9e5513f6250e23331341b87d7bc706ded70384c40e7cf2ba8388f2207",
  "audio/PA02-B-2fbce733ec.wav": "2fbce733ec513d8a6140781ff469ebe544bfd54f2f2cd83f5721c0fef6f1793f",
  "audio/KN02-C-66942f96c9.wav": "66942f96c99d759ccade78e1e84fa804df1c8769316a59d11b4c7ae5385f72af",
  "audio/KN03-C-36ff2c0ec5.wav": "36ff2c0ec537f2e0a4f4533255e2808e11abe25a0e427823935c79dad390b913",
  "audio/KN04-C-0dec893916.wav": "0dec893916cd2aa00a8613a5fd112cba005bdf4b7b2146d291d2e691b1a68db8",
  "audio/ML01-C-98be0ab6f1.wav": "98be0ab6f1f0b639ab019034c46fdf916408d97d798912c2e4da035c2d1646be",
  "audio/ML02-C-b91da92ec9.wav": "b91da92ec94bb08051ca8315db5075f36404f18a8b1481d41617cca5bf52e667",
  "audio/ML03-C-1bccc29c2a.wav": "1bccc29c2a6529206de588bb59874e339b7fcc612c106f61229c82ddc99bfc76",
  "audio/ML04-D-c1b7886bf0.wav": "c1b7886bf062215133314a3c3af2b015ee6e48c108e22ae7bf196685766aa555",
  "audio/EN02-B-ec67b861b1.wav": "ec67b861b1aeb566546d5c2fbd993dad63c901c52ce508064569b5ad2506d483",
  "audio/EN04-B-7fa1bf8487.wav": "7fa1bf848739527db597fdf3d669a6564cd79775f5367c30a500d879bb0a7a42",
  "audio/leadership-wish.wav": "a56bdcac9c8ab69f822b7bef57de0b65005cc7dcfeef5c022fa7061bac605df7",
  "audio/leadership-theme.wav": "5fd7a72e0a887504428ec009e1132a75c2db61eafac884662d93990bfa0b0602"
};
if (release.production) {
  assert.deepEqual(release.production, { from: 'v7-8-6-review' });
  // Keep the employee release pinned to the approved file list and checksums.
  assert.equal(createHash('sha256').update(JSON.stringify(release.drive786)).digest('hex'),
    '83f1cc5a93d28934cdddb17f96b5f2b8f77bae5083afafc143cfd2dd7e2946d3');
  verify(source, release);
  verify(resolve(source, release.production.from), release.drive786, output);
} else {
  verify(source, release, output);
}
if (Object.hasOwn(release, 'review')) {
  assert.ok(release.build.startsWith('ZEAL-3D-V4 '));
  assert.ok(release.review.build.startsWith('ZEAL-3D-V7 '));
  assert.ok(!Object.hasOwn(release.review, 'review'));
  verify(resolve(source, 'v7-review'), release.review, output && resolve(output, 'v7-review'));
}

if (Object.hasOwn(release, 'desktopAudio')) {
  assert.ok(release.build.startsWith('ZEAL-3D-V4 '));
  assert.ok(release.review?.build.startsWith('ZEAL-3D-V7 '));
  assert.ok(release.desktopAudio.build.startsWith('ZEAL-3D-V7.3 '));
  verify(resolve(source,'v7-3-review'),release.desktopAudio,output && resolve(output,'v7-3-review'));
}

// The listening room has a separate allowlist. Never copy a voice into the employee application.
if(Object.hasOwn(release,'listening')){
  assert.ok(release.build.startsWith('ZEAL-3D-V4 '));
  const {build,files}=release.listening;
  assert.equal(build,'ZEAL-3D-V7.4-AUDIO');
  const folder='v7-4-audio-review';
  const base=resolve(source,folder);
  assert.ok(!lstatSync(base).isSymbolicLink());
  const page=readFileSync(resolve(base,'index.html'),'utf8');
  const match=page.match(/const manifest=(.+?);const media=null;/s);
  assert.ok(match);
  const data=JSON.parse(match[1]);
  assert.equal(data.version,'V7.4');
  assert.equal(data.candidates.length,30);
  assert.equal(data.archive.length,25);
  assert.deepEqual(data.references.map(r=>r.id),['HIR2','TER1','LEAD01','LEAD02']);
  assert.deepEqual(data.pending.map(r=>r.id),['MLR1']);
  const expected=new Set(['index.html']);
  for(const row of [...data.candidates,...data.references,...data.pending]){
    assert.ok(!data.archive.some(r=>r.id===row.id));
    for(const take of row.takes){
      assert.ok(!expected.has(take.file));
      if(data.candidates.includes(row)){
        assert.match(row.id,/^[A-Z]{2}0[1-4]$/);
        assert.match(take.take,/^[AB]$/);
        assert.equal(take.file,'audio/'+row.id+'-'+take.take+'.wav');
        assert.equal(take.recordingStatus,'Awaiting listening review');
      }else{
        const originals={HIR2:'road/hi/m2',TER1:'road/te/m1',LEAD01:'leadership-wish',LEAD02:'leadership-theme',MLR1:'road/ml/m1'};
        assert.equal(take.file,'audio/'+originals[row.id]+'.wav');
        assert.equal(take.sha256,release.desktopAudio.files[take.file]);
      }
      assert.equal(files[take.file],take.sha256);
      expected.add(take.file);
    }
  }
  assert.deepEqual(new Set(Object.keys(files)),expected);
  for(const path of expected){
    const file=resolve(base,path);
    assert.equal(realpathSync(file),resolve(realpathSync(base),path));
    assert.ok(lstatSync(file).isFile());
    const bytes=readFileSync(file);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),files[path]);
    if(path.endsWith('.wav'))assert.equal(bytes.toString('ascii',0,4),'RIFF');
    if(output){
      const dest=resolve(output,folder,path);
      mkdirSync(dirname(dest),{recursive:true});
      writeFileSync(dest,bytes,{flag:'wx'});
    }
  }
  console.log(build,expected.size,'verified listening files');
}

// Separate V7.5 tests. Only previously cleared takes can enter the drive.
if (release.voiceTest) {
  const {drive,listen}=release.voiceTest;
  assert.ok(drive.build.startsWith('ZEAL-3D-V7.5-TEST '));
  const folder='v7-5-audio-review', base=resolve(source,folder);
  assert.ok(!lstatSync(base).isSymbolicLink());
  const html=readFileSync(resolve(base,'index.html'),'utf8');
  const manifest=JSON.parse(html.match(/const manifest=(.+?);const media=null;/s)[1]);
  assert.equal(manifest.version,'V7.5');
  assert.equal(manifest.rows.length,34);
  assert.equal(new Set(manifest.rows.map(d=>d.language)).size,9);
  assert.doesNotMatch(html,/voice_[a-f0-9]{20}|data:audio|github_pat_|-----BEGIN PRIVATE|[A-Z]:[\\/]Users[\\/]/i);
  const expected=new Set(['index.html']);
  const approved=new Set(['HI01-B','HI04-B','MR01-B','PA01-B','PA02-B','TE02-A','ML03-B','EN02-B','EN04-B','HIR2-Original','TER1-Original','LEAD01-Original','LEAD02-Original']);
  let corrections=0;
  for(const d of manifest.rows){
    assert.equal(d.scriptStatus,'Approved');
    if(d.revision)corrections++;
    for(const t of [...d.takes,...(d.revision?[d.revision]:[])]){
      const slug=d.id+'-'+t.take;
      assert.match(slug,/^(?:[A-Z]{2}(?:0[1-4]|R[12])|LEAD0[12])-(?:[A-EN]|Original)$/);
      assert.match(t.sha256,/^[a-f0-9]{64}$/);
      assert.equal(t.file,'audio/'+slug+'-'+t.sha256.slice(0,10)+'.wav');
      assert.equal(t.comments,'');
      assert.equal(t.inGame,approved.has(slug));
      assert.equal(t.initial,t.inGame?'Approved':'Pending');
      assert.equal(t.sha256,listen.files[t.file]);
      if(t.inGame){
        const legacy={HIR2:'road/hi/m2',TER1:'road/te/m1',LEAD01:'leadership-wish',LEAD02:'leadership-theme'}[d.id];
        assert.equal(release.listening.files['audio/'+(legacy||slug)+'.wav'],t.sha256);
        assert.equal(drive.files[d.id.startsWith('LEAD')?'audio/'+legacy+'.wav':t.file],t.sha256);
        approved.delete(slug);
      }
      const txt=t.file.replace('.wav','.txt');
      assert.equal(readFileSync(resolve(base,txt),'utf8'),[slug+' · '+d.language,d.line,d.meaning,''].join('\n'));
      expected.add(t.file);expected.add(txt);
    }
  }
  assert.equal(approved.size,0);
  assert.equal(corrections,22);
  assert.equal(expected.size,103);
  assert.deepEqual(new Set(Object.keys(listen.files)),expected);
  for(const file of expected){
    const path=resolve(base,file);
    assert.equal(realpathSync(path),resolve(realpathSync(base),file));
    assert.ok(lstatSync(path).isFile());
    const bytes=readFileSync(path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),listen.files[file]);
    if(output){
      const target=resolve(output,folder,file);
      mkdirSync(dirname(target),{recursive:true});
      writeFileSync(target,bytes,{flag:'wx'});
    }
  }
  assert.equal(Object.keys(drive.files).filter(p=>p.endsWith('.wav')).length,13);
  verify(resolve(source,'v7-5-game-review'),drive,output&&resolve(output,'v7-5-game-review'));
  console.log('Verified V7.5 voice review and approved-only game');
}

// Separate review channels. Only exact approvals are allowed in the game.
if(release.coastTest){
  const {drive,listen}=release.coastTest;
  const folder='v7-6-audio-review',base=resolve(source,folder);
  const html=readFileSync(resolve(base,'index.html'),'utf8');
  const data=JSON.parse(html.match(/const manifest=(.+?);const media=null;/s)[1]);
  assert.equal(data.version,'V7.6');
  assert.equal(data.rows.length,34);
  assert.equal(data.rows.filter(d=>d.revision).length,21);
  assert.equal(new Set(data.rows.map(d=>d.language)).size,9);
  const expected=new Set(['index.html']);
  const permitted=new Set(Object.values(coastAudio));
  for(const row of data.rows){
    for(const t of [...row.takes,row.revision].filter(Boolean)){
      assert.match(t.file,/^audio\/(?:[A-Z]{2}(?:0[1-4]|R[12])|LEAD0[12])-(?:[A-Z]|Original|Street)-[0-9a-f]{10}\.wav$/);
      assert.equal(t.sha256,listen.files[t.file]);
      assert.ok(!t.comments&&!t.additionalComments);
      if(t.inGame){
        assert.equal(t.initial,'Approved');
        assert.ok(!t.flagged&&t.version!=='V7.6'&&permitted.delete(t.sha256));
      }
      if(t===row.revision)assert.equal(t.initial,'Pending');
      expected.add(t.file);expected.add(t.file.replace('.wav','.txt'));
    }
    for(const t of data.comparisons[row.id]){
      assert.ok(t.file.startsWith('../v7-4-audio-review/audio/'));
      assert.equal(release.listening.files[t.file.slice('../v7-4-audio-review/'.length)],t.sha256);
    }
  }
  assert.equal(permitted.size,0);assert.equal(expected.size,145);
  assert.deepEqual(new Set(Object.keys(listen.files)),expected);
  for(const file of expected){
    const path=resolve(base,file);
    assert.equal(realpathSync(path),resolve(realpathSync(base),file));
    const b=readFileSync(path);
    assert.equal(createHash('sha256').update(b).digest('hex'),listen.files[file]);
    if(output){
      const target=resolve(output,folder,file);
      mkdirSync(dirname(target),{recursive:true});
      writeFileSync(target,b,{flag:'wx'});
    }
  }
  assert.ok(drive.build.startsWith('ZEAL-3D-V7.7-TEST '));
  assert.equal(Object.keys(drive.files).filter(p=>p.endsWith('.wav')).length,14);
  verify(resolve(source,'v7-7-review'),drive,output&&resolve(output,'v7-7-review'));
  console.log('Verified V7.6 listening room and V7.7 game');
}

if(release.drive78){
  assert.equal(Object.keys(release.drive78.files).filter(k=>k.endsWith('.wav')).length,33);
  verify(resolve(source,'v7-8-review'),release.drive78,output&&resolve(output,'v7-8-review'));
}
if(release.drive781){
  assert.equal(Object.keys(release.drive781.files).filter(k=>k.endsWith('.wav')).length,33);
  verify(resolve(source,'v7-8-1-review'),release.drive781,output&&resolve(output,'v7-8-1-review'));
}
if(release.drive782){
  assert.equal(Object.keys(release.drive782.files).filter(k=>k.endsWith('.wav')).length,33);
  verify(resolve(source,'v7-8-2-review'),release.drive782,output&&resolve(output,'v7-8-2-review'));
}
if(release.drive783){
  assert.equal(Object.keys(release.drive783.files).filter(k=>k.endsWith('.wav')).length,33);
  verify(resolve(source,'v7-8-3-review'),release.drive783,output&&resolve(output,'v7-8-3-review'));
}
if(release.drive784){
  assert.ok(release.drive784.build.startsWith('ZEAL-3D-V7.8.4-TEST '));
  assert.equal(Object.keys(release.drive784.files).filter(k=>k.endsWith('.wav')).length,33);
  verify(resolve(source,'v7-8-4-review'),release.drive784,output&&resolve(output,'v7-8-4-review'));
}
if(release.drive786){
  assert.equal(release.production.from,'v7-8-6-review');
  assert.ok(release.drive786.build.startsWith('ZEAL-3D-V7.8.6-REVIEW '));
  assert.equal(Object.keys(release.drive786.files).filter(n=>n.endsWith('.wav')).length,35);
  verify(resolve(source,'v7-8-6-review'),release.drive786,output&&resolve(output,'v7-8-6-review'));
  const folder='v7-8-6-audio-review';
  const files=release.listen786.files;
  const names=new Set(['index.html','review.js','review.css','lines.json','medium.woff2','zf.png']);
  const prefixes=['A-R2','B-R2','C-R1','D-R1'];
  for(const prefix of prefixes)for(const id of [prefix,prefix[0]+'-R3']){
    for(const ext of ['.mp3','.wav'])names.add('TA06-'+id+ext);
  }
  assert.deepEqual(new Set(Object.keys(files)),names);
  const manifest=JSON.parse(readFileSync(resolve(source,folder,'lines.json'),'utf8'));
  assert.equal(manifest.length,4);
  for(const [i,d] of manifest.entries()){
    assert.equal(d.language,'ta');
    assert.equal(d.takes.length,2);
    const [existing,variant]=d.takes;
    assert.equal(existing.recordingId,'TA06-'+prefixes[i]);
    assert.equal(variant.recordingId,'TA06-'+prefixes[i][0]+'-R3');
    for(const t of d.takes){
      assert.equal(t.sha256,files[t.recordingId+'.wav']);
      assert.deepEqual(Object.keys(t).filter(k=>!['recordingId','version','take','duration','sha256','revises'].includes(k)),[]);
    }
    const selected=["audio/TA06-A-R4-7cfffc2c45.wav","audio/TA06-B-R4-3bc1b8c60d.wav","audio/TA06-C-R1-1b3e99d15a.wav","audio/TA06-D-R4-6bf13b27cb.wav"][i];
    assert.ok(release.drive786.files[selected],selected);
    assert.equal(Object.values(release.drive786.files).includes(existing.sha256),i===2);
    assert.ok(!Object.values(release.drive786.files).includes(variant.sha256));
  }
  if(output)mkdirSync(resolve(output,folder));
  for(const file of names){
    const p=resolve(source,folder,file);
    assert.equal(realpathSync(p),resolve(realpathSync(source),folder,file));
    assert.ok(lstatSync(p).isFile());
    const data=readFileSync(p);
    assert.equal(createHash('sha256').update(data).digest('hex'),files[file]);
    if(file.endsWith('.wav'))assert.equal(data.toString('ascii',0,4),'RIFF');
    if(file.endsWith('.mp3'))assert.equal(data.toString('ascii',0,3),'ID3');
    if(output)writeFileSync(resolve(output,folder,file),data,{flag:'wx'});
  }
  console.log('V7.8.6 Tamil comparison files verified',names.size);
}
// Standalone gameplay review. The employee release continues to use the pinned drive786 entry.
if(release.drive786R7){
  const dir='v7-8-6-r7-review';
  assert.equal(createHash('sha256').update(JSON.stringify(release.drive786R7)).digest('hex'),
    'ff84306a1e0545c022eb91ccb4c02ced6fde297d03c59ce29ff18174feb0f489');
  verify(resolve(source,dir),release.drive786R7,output&&resolve(output,dir),true);
}
function verify(source, { files, build }, output, r7=false) {
const test=build.startsWith('ZEAL-3D-V7.5-TEST ');
const coast=build.startsWith('ZEAL-3D-V7.7-TEST ');
const v786=build.startsWith('ZEAL-3D-V7.8.6-REVIEW ');
const v784=v786||build.startsWith('ZEAL-3D-V7.8.4-TEST ');
const v783=v784||build.startsWith('ZEAL-3D-V7.8.3-TEST ');
const v782=v783||build.startsWith('ZEAL-3D-V7.8.2-TEST ');
const v781=build.startsWith('ZEAL-3D-V7.8.1-TEST ');
const v78=v782||v781||build.startsWith('ZEAL-3D-V7.8-TEST ');
const v73=v78||coast||test||build.startsWith('ZEAL-3D-V7.3 ');
const v7=v73||build.startsWith('ZEAL-3D-V7 ');
const game=v7||build.startsWith('ZEAL-3D-V4 ');
const entries = Object.entries(files);
if(game)for(const [path] of entries)assert.ok(!path.startsWith('vendor/')&&(!path.endsWith('.html')||path==='index.html'),path);
const allowed = /^(?:\.nojekyll|THIRD-PARTY-NOTICES\.txt|(?:index|ar-test|camera-test|cinematic|connectivity|mobile-test|studio|lite|spatial-review|spatial-xr8)\.html|mobile-probe\.glb|(?:startup|review-ui)\.css|(?:lite-stills|startup-watch)\.js|assets\/[\w-]+-[\w-]{8}\.(?:js|css|woff2|png)|lite-stills\/(?:truck|bus)\.png|vehicles\/(?:interaction\/|cockpits\/|interiors\/)?zeal-[\w-]+\.glb|vendor\/quar\/(?:LICENSE|quar_engine\.js|quar_engine_bg\.wasm)|vendor\/xr8\/(?:LICENSE|xr\.js|xr-slam\.js))$/;
// Only the reviewed campaign exports are eligible for the 3D artifact.
const approvedGameAssets = {
  "audio/leadership-theme.wav": "5fd7a72e0a887504428ec009e1132a75c2db61eafac884662d93990bfa0b0602",
  "audio/leadership-wish.wav": "a56bdcac9c8ab69f822b7bef57de0b65005cc7dcfeef5c022fa7061bac605df7",
  "audio/road/de/f1.wav": "86bc0951a4a6a700b15e5fef28790fa49052f41fff9c7f1dec817d93eb2c165c",
  "audio/road/de/f2.wav": "c422e41f0796dee32a6864f987d16bdae3cecb043982c505427743a1fda09535",
  "audio/road/de/m1.wav": "947d465743de3a9aee1d4afeb828633605e9c2ad1500c50254015df2081fef96",
  "audio/road/de/m2.wav": "a87a6b018b989d860c5078bdeb1d26253317b0467ad41da5c7614608514df291",
  "audio/road/hi/f1.wav": "5b7c0f240a689e0ae7a7fe44a403e46345ea108bdf70016b3709e34c3088168b",
  "audio/road/hi/f2.wav": "8af7952f8f64214af5df6d06248412bfad4cf0d8b51db11bd2c1c451394200f8",
  "audio/road/hi/m1.wav": "0adedd6758f1943b13d3258c3a2ee02c9da6c334a3151e8f53b436df0c5c87ed",
  "audio/road/hi/m2.wav": "c867041efdc1cb48260372a2b2ed7523170fc03846594450c536d2bdc07b8e87",
  "audio/road/kn/f1.wav": "0978a97729ce467d9a32cee49f96be6726bbaa9a01d8f11360adf4acbf584889",
  "audio/road/kn/f2.wav": "af81630cb5e19a662b650ce00684f90d086af72ecf12128ea820328291a54526",
  "audio/road/kn/m1.wav": "a640a621d1a3a218967e6e747c82a512376f992a9205ce4da9eefa10024d8327",
  "audio/road/kn/m2.wav": "16cb9ee779ebf0867e0f257e657d28e0b97366fe96f785be3b1af32c51275c76",
  "audio/road/ml/f1.wav": "b0969398082a9304886b7d540620d746983603199a529ac9e78978ef7efd64ca",
  "audio/road/ml/f2.wav": "f646c4bc62f7e8af82451d24781751981c17faea13a91b73ba9bd2ba4ae25207",
  "audio/road/ml/m1.wav": "942a456dbc0fdb23a9dc05d4d51457b304207534b8a881902bcd6372dd7c1e1d",
  "audio/road/ta/f1.wav": "f6a63a3526eec3e5fe2e7fb3d2408845901fb7910352873b1f04df0c00ffe559",
  "audio/road/ta/f2.wav": "80ffc74172c6f91556bcce42b6242a66e6d5a9058c47623026c8edb98935809f",
  "audio/road/ta/m1.wav": "ac1a9ef69b32985ce7b6285735ef2e92f1138993d27c1369ce03ee1dd61c233c",
  "audio/road/ta/m2.wav": "44c3147fe5759bd42636887240f61123853777591fb4f5abf0dff1b48c6d0da8",
  "audio/road/te/f1.wav": "ad3150aaee89788c56699dc8f212488cbf6b18143eb53a3f7921fd058ad16334",
  "audio/road/te/f2.wav": "60469aeed98cdc111e3873cdbe512e28afe03df00abc22bfb92ea28c1c08bffb",
  "audio/road/te/m1.wav": "9f5b2f8de7929e147dae57c03f7bf2f27b56998fa401bbc280f74d1b440ad186"
};
if(test){
  assert.equal(build,release.voiceTest.drive.build);
  for(const key of Object.keys(approvedGameAssets))if(key.startsWith('audio/road/'))delete approvedGameAssets[key];
  for(const [name,hash] of entries)if(/^audio\/[A-Z]{2}(?:0[1-4]|R[12])-(?:[AB]|Original)-[0-9a-f]{10}\.wav$/.test(name)){
    assert.equal(hash,release.voiceTest.listen.files[name]);
    approvedGameAssets[name]=hash;
  }
}
if(coast||v78){
  if(v782)approvedGameAssets['audio/collect-zeal-paced.mp3']='04fb41efb2d26fe81efc6d032f4275ae6d80ceb55790fa0c2de10c481348450e';
  if(v782)approvedGameAssets['audio/steel-run.mp3']='a51cc9a3c2602c21f916c8de3ef1a0fcc19fc4e9d210fd9510009cec7ff12da5';
  assert.equal(build,r7?release.drive786R7.build:v786?release.drive786.build:v784?release.drive784.build:v783?release.drive783.build:v782?release.drive782.build:v781?release.drive781.build:v78?release.drive78.build:release.coastTest.drive.build);
  for(const k of Object.keys(approvedGameAssets))if(k.startsWith('audio/road/'))delete approvedGameAssets[k];
  Object.assign(approvedGameAssets,v78?approved78:coastAudio);
  const fleet=entries.filter(([p])=>/^assets\/zeal-fleet-v77-[\w-]{8}\.webp$/.test(p));
  assert.equal(fleet.length,1);
  approvedGameAssets[fleet[0][0]]='444cc6506eb426d7fc4e56504fa0bc04e9a5543cdba7ad6366f75479a98677a2';
}else if(v73){
  const fleet=entries.filter(([path])=>/^assets\/zeal-fleet-[\w-]{8}\.webp$/.test(path));
  assert.equal(fleet.length,1);
  approvedGameAssets[fleet[0][0]]='0652bc3b87f3ef1fdb48d7d65418a0c5e2a18740fab6e3ca7ab47446b3d720de';
}
if(v7){
  if(!v73)for(const key of Object.keys(approvedGameAssets))if(key.startsWith('audio/road/'))delete approvedGameAssets[key];
  const gallery={
    "axle": "95ea2343a6b1a8dd28b9a850aac1943ed775990472066ede08b05dec92827642",
    "clutch": "497d5a9faec8ce7b01abedee562b87e5034d91ae20355746cc7034455812d33e",
    "maxx": "043a6936ec96207111ec247b79b58188322799cec9e1614332a897a525bd4dc2",
    "scroll": "6269ab7e0ea7f6d572582567fa784e8a4673d191c60110c77a3b1ac9674df1a3",
    "tebs": "0d6e4a60ebd193367bd7ad243c2eac2d20ce9afaca54306ec0de215279b2de7f",
    "traxon": "fa7393a81deb017c0f946ba42576cdcc128b2281faa23ad47ae323c0511bb913"
};
  for(const [product,hash] of Object.entries(gallery)){
    const matches=entries.filter(([name])=>name.startsWith('assets/'+product+'-')&&name.endsWith('.webp'));
    assert.equal(matches.length,1,product);
    const [[file,digest]]=matches;
    assert.match(file,/^assets\/[a-z]+-[\w-]{8}\.webp$/);
    assert.equal(digest,hash,file);
    approvedGameAssets[file]=hash;
  }
}
if(v784){
  approvedGameAssets['assets/ambattur-C8vlR1kj.webp']='2e573aa9e773774a34af49d9f20b25a623e7e493389591e24bb4cd90c7f13412';
  if(v786)approvedGameAssets['assets/postcard786-Btko7EH3.webp']='8e54af6afc71229bac39cfd49880174b96fd3bae72d04f69ee1326cf8aca2b6c';
  else approvedGameAssets['assets/postcard784-DEbgUVc9.webp']='03252ee2f5d38c1431b6212e906530909556b383826fc098ae95aa7304b73c49';
}
if(v786){
  for(const file of Object.keys(approvedGameAssets))if(/^audio\/TA0[12]-Street-|^assets\/ambattur-/.test(file))delete approvedGameAssets[file];
  Object.assign(approvedGameAssets,r7?{
  "audio/TA06-A-R7-657c8cf902.wav": "657c8cf902459a2a4204a7d4973ff563aebc585767d530bc03df5a0c12bb67ae",
  "audio/TA06-E-R6-2bd833fa40.wav": "2bd833fa40f8534db7b3e0c2c50f8b29b72cd0ae14c66247a94bf3b06f9d9386",
  "audio/TA06-F-R6-c5ccee62a8.wav": "c5ccee62a88feeb107cd1cb42e47b4807f4d81615fd90fd316443de5c77887e9"
}:{
  "audio/TA06-A-R4-7cfffc2c45.wav": "7cfffc2c45346cf9e108267636c6d7e332af357d8a4bf84525f8d376c5c5853c",
  "audio/TA06-B-R4-3bc1b8c60d.wav": "3bc1b8c60dea743a8b8ebdfed7ed26a4e206f7ad2ae714b726010ef4db3087b8",
  "audio/TA06-C-R1-1b3e99d15a.wav": "1b3e99d15af658884f6251535ab305f40e93504232ae33dc864aff70ff0c404c",
  "audio/TA06-D-R4-6bf13b27cb.wav": "6bf13b27cbad3b5fd8f1e0f6b04e9c2e4016f54d3e7fcb86a57dd39e69d9f4b1"
});
}
if(game)for(const [file,digest] of Object.entries(approvedGameAssets))assert.equal(files[file],digest,file);
const xr8 = {
  'vendor/xr8/LICENSE':'ed166ff1e5002cd7557f2c595a2398b092e76481070e6bc3b253e51517f3ae61',
  'vendor/xr8/xr.js':'b3973936862f4cb77ae32d24f253d8a0e8b1de4fa2a0cf688833742889ee829d',
  'vendor/xr8/xr-slam.js':'398f675c920892afd4521d5196df2b6b8a1b8a90b6a5c749cf5ad1a6e0a85270',
};
if (files['spatial-xr8.html'] || Object.keys(files).some(file=>file.startsWith('vendor/xr8/'))){
  assert.ok(files['spatial-xr8.html']);
  for(const [file,digest] of Object.entries(xr8))assert.equal(files[file],digest,file);
}
assert.ok(!lstatSync(source).isSymbolicLink());
const runtime = new Map();
for (const [file,digest] of entries) {
  if(!game||!Object.hasOwn(approvedGameAssets,file))assert.match(file,allowed);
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
  // These unmodified third-party files are checked against the publisher archive hashes.
  if(Object.hasOwn(xr8,file))continue;
  const text=bytes.toString('utf8');
  assert.doesNotMatch(text,/sourceMappingURL=|-----BEGIN [A-Z ]*PRIVATE KEY-----|github_pat_|ghp_[A-Za-z0-9]{30,}|[A-Z]:[\\/]Users[\\/]/i);
  if(game&&file.endsWith('.js'))assert.doesNotMatch(text,/getUserMedia\s*\(|\.requestSession\s*\(/);
  const links=file.endsWith('.html')?/ (?:src|href)="([^"]+)"/g:
    file.endsWith('.css')?/url\(["']?([^"')]+)/g:/["'](\.\/[\w.-]+\.(?:js|css|woff2|png|webp))["']/g;
  for(const [,href] of text.matchAll(links)){
    if(game&&!v7&&file==='index.html'&&href==='https://zfcvs.github.io/Zeal_2027/')continue;
    if(file==='spatial-review.html'&&href==='https://zfcvs.github.io/Zeal_2027_3D/')continue;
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
}
