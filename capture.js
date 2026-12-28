// 40 ms of mono PCM16 at the context's 24 kHz. Output stays silent.
class DeckCapture extends AudioWorkletProcessor {
 constructor(){super();this.samples=new Int16Array(960);this.index=0}
 process(inputs){
  const channel=inputs[0][0];
  if(channel)for(const sample of channel){
   this.samples[this.index++]=Math.max(-32768,Math.min(32767,sample*32768));
   if(this.index===960){
    this.port.postMessage(this.samples.buffer,[this.samples.buffer]);
    this.samples=new Int16Array(960);this.index=0;
   }
  }
  return true;
 }
}
registerProcessor('deck-capture',DeckCapture);
