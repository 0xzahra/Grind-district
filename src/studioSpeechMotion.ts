// Studio speech motion follows the actual recorded amplitude when available. This is an
// amplitude-driven mouth shape and phrase-level body emphasis, not phoneme reconstruction.
export function studioSpeechMotion() {
  let aperture=0, phrase=0, silence=0
  return {
    update(dt:number, speaking:boolean, sample:number) {
      const seconds=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0))
      const energy=speaking&&Number.isFinite(sample)?Math.min(1,Math.max(0,sample)):0
      const ease=(value:number,target:number,time:number)=>value+(target-value)*(1-Math.exp(-seconds/time))
      // Fast attack, deliberate release; avoid snapping between envelope frames.
      aperture=ease(aperture,energy,energy>aperture?.035:.065)
      if(!speaking) { silence=0; phrase=ease(phrase,0,.18) }
      else {
        silence=energy<.05?silence+seconds:0
        // A pause longer than a normal syllable closes the gesture, while short
        // gaps let a sentence breathe rather than repeatedly lifting the arm.
        const target=silence>.24?0:Math.min(1,.22+energy*.78)
        phrase=ease(phrase,target,target>phrase?.20:.32)
      }
      const closed=!speaking||aperture<.025
      return {
        visible:!closed,
        // A small wider/narrower change remains on the same existing lip mesh.
        width:1.37+.16*aperture-.10*aperture*aperture,
        height:.12+.62*aperture,
        phrase:Math.max(0,phrase),
      }
    }
  }
}
