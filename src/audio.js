const files=import.meta.glob('./audio/*.mp3',{eager:true,query:'?inline',import:'default'});
let ctx,master;const buf={},loops={};
export const audio={muted:false,
  async init(){if(ctx)return;ctx=new AudioContext();master=ctx.createGain();master.gain.value=this.muted?0:.8;master.connect(ctx.destination);
    await Promise.all(Object.entries(files).map(async([k,u])=>{const n=k.match(/(\w+)\.mp3/)[1];const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);buf[n]=await ctx.decodeAudioData(a.buffer)}));
    for(const n of['sizzle','boil','pour','whisk','cafe']){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf[n];s.loop=true;s.loopStart=.06;s.loopEnd=buf[n].duration-.08;g.gain.value=0;s.connect(g).connect(master);s.start(0,.1);loops[n]=g}
    this.level('cafe',.1)},
  level(n,v){if(loops[n])loops[n].gain.setTargetAtTime(v,ctx.currentTime,.12)},
  play(n,v=1,rate=1){if(!ctx||!buf[n])return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf[n];s.playbackRate.value=rate;g.gain.value=v;s.connect(g).connect(master);s.start()},
  mute(m){this.muted=m;if(master)master.gain.value=m?0:.8}};
