type Options={frames:readonly string[];frameMs:number;loop:boolean;onFrame:(frame:string,index:number)=>void;onComplete:()=>void;reducedIndex?:number};
/** Single-owner playback: cancel invalidates pending timers and never calls completion. */
export function createFramePlayer(options:Options){
 if(!options.frames.length || options.frameMs <= 0) throw new Error("A sequence needs frames and a positive duration");
 let index=0, speed=1,remaining=options.frameMs,started=0,timer:ReturnType<typeof setTimeout>|undefined,playing=false,complete=false;
 const clear=()=>{if(timer!==undefined)clearTimeout(timer);timer=undefined;};
 const schedule=()=>{started=Date.now();timer=setTimeout(()=>{timer=undefined;remaining=options.frameMs;if(index+1<options.frames.length){index++;options.onFrame(options.frames[index],index);schedule();}else if(options.loop){index=0;options.onFrame(options.frames[index],index);schedule();}else{playing=false;complete=true;options.onComplete();}},remaining/speed);};
 const pause=()=>{if(!playing)return;remaining=Math.max(0,remaining-(Date.now()-started)*speed);playing=false;clear();};
 const play=()=>{if(playing || complete)return;playing=true;schedule();};
 return {play,pause,cancel(){clear();playing=false;complete=true;},replay(){clear();index=0;remaining=options.frameMs;playing=false;complete=false;options.onFrame(options.frames[0],0);play();},setSpeed(value:number){if(!Number.isFinite(value)||value<=0)throw new Error("Speed must be positive");const was=playing;pause();speed=value;if(was)play();},showReduced(){clear();playing=false;complete=true;index=options.reducedIndex ?? options.frames.length-1;options.onFrame(options.frames[index],index);}};
}
/** Local paths only; callers may await before starting a sequence. */
export async function preloadFrames(frames:readonly string[]){await Promise.all(frames.map(src=>new Promise<void>((resolve,reject)=>{if(!src.startsWith("/") || src.startsWith("//")){reject(new Error("Only local frames are supported"));return;}const image=new Image();image.onload=()=>resolve();image.onerror=()=>reject(new Error(`Could not load ${src}`));image.src=src;})));}
