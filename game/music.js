// Eight original pentatonic call-and-response bars. Zero leaves an eighth-note rest.
const melody = [
  [74,0,78,81,0,78,76,0], [71,74,0,76,0,0,69,0],
  [74,76,78,0,81,0,83,81], [78,0,76,0,74,0,0,0],
  [81,83,0,86,0,83,81,0], [78,0,74,76,0,69,71,0],
  [76,78,81,0,78,76,0,71], [74,0,0,69,0,71,76,0]
];
const roots=[50,47,55,50,55,47,45,50];
const rate=16000;
function pluck(samples,start,duration,note,volume){
  const omega=2*Math.PI*440*2**((note-69)/12)/rate;
  const offset=Math.round(start*rate), length=Math.round(duration*rate);
  for(let i=0;i<length&&offset+i<samples.length;i++){
    const phase=i*omega;
    const envelope=Math.min(1,i/64)*Math.exp(-4*i/length)*Math.min(1,(length-i)/96);
    samples[offset+i]+=volume*envelope*(Math.sin(phase)+.24*Math.sin(phase*2)+.12*Math.sin(phase*3));
  }
}
export function score(context,mode){
  const fast=mode==='game',beat=60/(fast?132:106);
  const buffer=context.createBuffer(1,Math.round(32*beat*rate),rate);
  const samples=buffer.getChannelData(0);
  melody.forEach((bar,b)=>{
    bar.forEach((note,i)=>{
      const at=(4*b+i/2)*beat;
      if(note)pluck(samples,at,beat*.83,note,fast?.105:.08);
      if(i===0||i===4)pluck(samples,at,beat*1.45,roots[b]+(i===4?7:0),.085);
      if(fast&&i%2===1)pluck(samples,at,.05,82,.026);
    });
  });
  return buffer;
}
