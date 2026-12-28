const backgroundGL = (() => {
  const layer = document.createElement('canvas')
  layer.id = 'ribbons'
  layer.width = 960
  layer.height = 550
  layer.style.display = 'none'
  box.insertBefore(layer, ui)
  const gl = layer.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
  })
  if (!gl) return null
  const vs = `#version 300 es
 out vec2 uv;
 void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
 }`
  const fs = `#version 300 es
 precision highp float;
 in vec2 uv;
 out vec4 pixel;
 uniform float t;
 uniform int mode;
 uniform bool blue;
 uniform vec3 tint;
 uniform float luminance;
 uniform bool paper;
 // Flag proportions in units of the fabric height.
 vec3 fabric(vec2 uv){
  float x=uv.x;
  float a=x*9.-t*2.35;
  float b=x*16.-t*3.25+uv.y*2.;
  vec2 p=vec2(x*1.5,uv.y);
  p.y+=x*(.046*sin(a)+.017*sin(b))+.013*sin(uv.y*4.+a);
  p.x+=.013*sin(a+uv.y);
  vec2 c=p-vec2(.5,.5);
  float moon=max(length(c)-.25,.20-length(c-vec2(.0625,0.)));
  vec2 q=p-vec2(.835,.5);
  float sector=mod(atan(q.y,-q.x),1.25663706);
  float theta=abs(sector-.62831853);
  float star=length(q)*cos(theta+.62831853)-.03863;
  float d=min(moon,star);
  float white=1.-smoothstep(-.0017,.0017,d);
  float silk=.91+.15*cos(a)+.062*sin(b)+.027*cos(a*2.+.3);
  return mix(vec3(.89,.014,.112),vec3(1.),white)*silk;
 }
 float bell(float v){return exp2(-.721348*v*v);}
 float ribbon(vec2 p,float side){
  float x=p.x,y=p.y;
  float cycle=t*.33+side*.09;
  float k=sin(cycle-.35);
  float q=cos(cycle*.84);
  float dx=x-421.-9.*sin(t*.36);
  float arch=66.+10.*cos(t*.29)+dx*dx*(.00166-.00000065*dx);
  float r=y-arch;
  float lum=(17.*bell(r/2.)+11.*bell(r/6.)+5.*bell((r-5.)/18.))*(1.-.39*bell((x-385.)/161.));
  if(x>370.)return lum;
  float mid=129.+22.*k+x*(.61+.045*q)-.00096*x*x;
  float m=y-mid;
  lum+=(49.*bell(m/5.)+27.*bell(m/12.)+18.*bell((m+13.)/38.))*bell(x/125.);
  float focus=83.+14.*sin(cycle-1.6);
  float height=311.+21.*cos(cycle-.18)+4.*sin(1.13*t)-side*6.;
  float d=x-focus,dist=abs(d);
  float fold=height+d*(.34+.09*k)-d*d*(d<0.?.010+.0014*q:.0036);
  float a=y-fold;
  float power=bell(d/(d<0.?84.:43.));
  float width=1.03+.00064*d*d;
  float edge=a/(width+.026*dist);
  lum+=power*(109.*bell(edge)+24.*bell(edge/3.)+13.*bell(a/(16.+dist*.24)));
  float fan=d*(.48+.15*q);
  lum+=power*(20.*bell((a-fan)/(3.+dist*.19))+20.*bell((a+.5*fan)/(3.+dist*.13)));
  lum+=bell(d/100.)*bell((a-.34*d)/53.)*8.;
  return lum;
 }
 float panel(vec2 p){
  float x=p.x,y=p.y;
  float a=t*.48;
  if(mode<2){
   float glow=0.;
   for(int i=0;i<3;i++){
    float u=a+float(i)*2.1;
    float h=.49+.27*sin(x*5.+u)+.09*cos(8.*x-u*.7);
    if(mode==1)h=.47+.31*tanh(10.*(x-.65+.12*sin(u)))+.11*cos(x*5.+u)+.16*float(i-1);
    float d=y-h;
    float w=mode==1?.051:.008+.028*abs(sin(5.*x+u));
    glow+=.31*bell(d/w)+.14*bell(d/(w*3.))+.065*bell(d/.21);
   }
   return glow;
  }
  float d=mode==2?(y-.5-.22*sin(x*6.75+t))/.136:sin(length((p-.5)*vec2(17.,11.))-t)+cos(x*6.+t);
  float rad=.46*exp(-d*d);
  return (1.-smoothstep(rad-.11,rad+.11,length(fract(gl_FragCoord.xy/4.)-.5)))*.77;
 }
 void main(){
  if(mode==-2){pixel=vec4(fabric(uv)*luminance,1.);return;}
  float v;
  if(mode<0){
   vec2 p=uv*vec2(750.,478.);
   v=(ribbon(p,0.)+ribbon(vec2(750.,478.)-p,1.))/255.;
  }else{
   v=panel(uv)*(.025+.78*smoothstep(.35,1.,uv.x));
  }
  if(paper){
   vec3 dye=blue?vec3(.12,.35,.84):mix(vec3(.27,.36,.65),tint,.26);
   pixel=vec4(mix(vec3(.957,.967,.993),dye,min(.63,v*luminance*.86)),1.);
   return;
  }
  pixel=vec4(vec3(.0353)+v*(blue?vec3(.59,.72,1.):vec3(1.))*tint*luminance,1.);
 }`
  let program, loc
  function setup() {
    program = gl.createProgram()
    for (const [type, src] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, src)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    loc = ['t', 'mode', 'blue', 'tint', 'luminance', 'paper'].map((k) =>
      gl.getUniformLocation(program, k),
    )
  }
  try {
    setup()
  } catch (err) {
    console.error(err.message)
    return null
  }
  layer.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    layer.style.display = 'none'
  })
  layer.addEventListener('webglcontextrestored', setup)
  return (mode, t) => {
    if (mode === null || gl.isContextLost()) {
      layer.style.display = 'none'
      return false
    }
    if (layer.style.display !== 'block') layer.style.display = 'block'
    gl.uniform1f(loc[0], t * prefs.speed)
    gl.uniform1i(loc[1], mode)
    gl.uniform1i(loc[2], lang === HEBREW ? 1 : 0)
    gl.uniform3fv(loc[3], rgb)
    gl.uniform1f(loc[4], prefs.brightness)
    gl.uniform1i(loc[5], light ? 1 : 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    return true
  }
})()
