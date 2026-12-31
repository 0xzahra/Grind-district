// Lightweight 2.5D performance from the approved Studio mentor artwork.
// The cutout is deformed on the GPU: the head, shoulders, hands and mouth
// have independent motion. This is not a replacement for the city skeleton.
export function campusAnimatedPortrait(voiceUrl:string) {
 const canvas=document.createElement('canvas')
 canvas.className='st-campus-live-mentor'
 canvas.setAttribute('aria-hidden','true')
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,powerPreference:'low-power'})
 if(!gl)return null
 const vertex=`attribute vec2 p; varying vec2 uv;
 void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`
 const fragment=`precision mediump float;
 varying vec2 uv; uniform sampler2D tex; uniform float t; uniform float voice;
 float spot(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d)*2.);}
 void main(){
  vec2 screen=vec2(uv.x,1.-uv.y);
  // Preserve the artwork's aspect ratio on a 4:3 stage.
  vec2 q=(screen-vec2(.275,-.015))/vec2(.65,1.055);
  if(q.x<0.||q.x>1.||q.y<0.||q.y>1.){gl_FragColor=vec4(0.);return;}
  vec2 p=q;
  float head=1.-smoothstep(.34,.52,p.y);
  float angle=.050*sin(t*1.65)+.025*sin(t*.71);
  vec2 d=p-vec2(.50,.40);
  p+=head*(mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*d-d);
  p.x-=.012*sin(t*.93)*(1.-.55*p.y);
  float left=spot(p,vec2(.17,.80),vec2(.25,.22));
  float right=spot(p,vec2(.84,.81),vec2(.23,.22));
  p.y+=left*.038*sin(t*2.15)+right*.035*sin(t*1.77+1.);
  p.x+=left*.020*sin(t*2.15)+right*.018*sin(t*1.77+1.);
  // Small local mouth compression follows the narration envelope.
  float mouth=spot(p,vec2(.50,.335),vec2(.115,.060));
  p.y+=(p.y-.335)*mouth*(.30-.58*voice);
  if(p.x<0.||p.x>1.||p.y<0.||p.y>1.){gl_FragColor=vec4(0.);return;}
  gl_FragColor=texture2D(tex,vec2(p.x,1.-p.y));
 }`
 function shader(type:number,src:string){
  const sh=gl!.createShader(type)
  if(!sh)return null
  gl!.shaderSource(sh,src);gl!.compileShader(sh)
  if(!gl!.getShaderParameter(sh,gl!.COMPILE_STATUS)){gl!.deleteShader(sh);return null}
  return sh
 }
 const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment),program=gl.createProgram()
 if(!vs||!fs||!program){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);if(program)gl.deleteProgram(program);return null}
 gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);return null}
 gl.useProgram(program)
 const buffer=gl.createBuffer(),texture=gl.createTexture()
 if(!buffer||!texture){gl.deleteProgram(program);return null}
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW)
 const pos=gl.getAttribLocation(program,'p')
 gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
 gl.bindTexture(gl.TEXTURE_2D,texture)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 canvas.width=480;canvas.height=360
 const timeUniform=gl.getUniformLocation(program,'t'),voiceUniform=gl.getUniformLocation(program,'voice')
 let ready=false,disposed=false,running=false,time=0,frame=0,levels:Float32Array|undefined
 const abort=new AbortController(),image=new Image()
 const draw=()=>{
  frame=0
  if(disposed||!ready||gl!.isContextLost()||document.hidden)return
  const voice=running?(levels?.[Math.min(levels.length-1,Math.max(0,Math.floor(time*50)))]??Math.max(0,Math.sin(time*12))*.65):0
  gl!.viewport(0,0,canvas.width,canvas.height)
  gl!.uniform1f(timeUniform,time);gl!.uniform1f(voiceUniform,voice)
  gl!.drawArrays(gl!.TRIANGLES,0,6)
  // The lesson clock owns motion. No independent animation loop while paused.
 }
 image.onload=()=>{
  if(disposed)return
  gl.bindTexture(gl.TEXTURE_2D,texture)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
  ready=true;draw();canvas.dispatchEvent(new Event('mentorready'))
 }
 image.onerror=()=>{if(!disposed)canvas.dispatchEvent(new Event('mentorlost'))}
 image.src='/campus/mentor/studio-mentor-portrait-v1.webp'
 canvas.addEventListener('webglcontextlost',e=>{if(!disposed){e.preventDefault();canvas.dispatchEvent(new Event('mentorlost'))}})
 if(voiceUrl)void (async()=>{
  try{
   const res=await fetch(voiceUrl,{signal:abort.signal});if(!res.ok)return
   const ctx=new OfflineAudioContext(1,1,24000)
   const data=(await ctx.decodeAudioData(await res.arrayBuffer())).getChannelData(0)
   const n=Math.ceil(data.length/480),raw=new Float32Array(n)
   for(let i=0;i<n;i++){let sum=0;for(let j=i*480;j<Math.min(data.length,(i+1)*480);j++)sum+=data[j]!**2;raw[i]=Math.sqrt(sum/480)}
   const sorted=Array.from(raw).sort((a,b)=>a-b),peak=Math.max(.025,sorted[Math.floor(n*.95)]??.05)
   levels=raw.map(v=>Math.min(1,Math.max(0,(v/peak-.05)*1.1)))
  }catch{/* The timing fallback remains available when audio cannot be decoded. */}
 })()
 function sync(t:number,on:boolean){time=Math.max(0,t);running=on;if(!frame)frame=requestAnimationFrame(draw)}
 function dispose(){
  if(disposed)return
  disposed=true;abort.abort();cancelAnimationFrame(frame)
  gl!.deleteTexture(texture);gl!.deleteBuffer(buffer);gl!.deleteProgram(program);gl!.deleteShader(vs);gl!.deleteShader(fs)
  gl!.getExtension('WEBGL_lose_context')?.loseContext()
 }
 return {canvas,get ready(){return ready},sync,dispose}
}
