// يولّد مشروع أندرويد (TWA) من manifest الواجهة السريعة — بلا أسئلة تفاعلية
const core=require('/home/claude/.npm-global/lib/node_modules/@bubblewrap/cli/node_modules/@bubblewrap/core');
const {TwaManifest,TwaGenerator,ConsoleLog}=core;
(async()=>{
  const host=process.argv[2], path=process.argv[3]||'/app/', out=process.argv[4];
  const url=new URL('https://'+host+path+'manifest.webmanifest');
  const tm=await TwaManifest.fromWebManifest(url.toString());
  tm.packageId='com.darkhadim.quran';
  tm.name='دار خادم القرآن الكريم'; tm.launcherName='دار القرآن';
  tm.host=host; tm.startUrl=path+'index.html';
  tm.themeColor=tm.themeColor; tm.navigationColor=tm.themeColor;
  tm.signingKey={path:'/opt/tw/keys/dar-upload.keystore',alias:'dar'};
  tm.appVersionName='1.0.0'; tm.appVersionCode=1; tm.enableNotifications=false; tm.fallbackType='customtabs';
  tm.webManifestUrl=url;
  const g=new TwaGenerator(); await g.createTwaProject(out,tm,new ConsoleLog('gen'));
  await tm.saveToFile(out+'/twa-manifest.json'); console.log('GEN_OK',tm.host,tm.startUrl);
})().catch(e=>{console.error('ERR',e);process.exit(1)});
