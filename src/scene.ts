// @ts-nocheck
import * as THREE from "three";

const COMMON = /* glsl */ `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float hash3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float vnoise(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vnoise(p);p=p*2.07+vec3(1.7,9.2,3.1);a*=.5;}return v;}
const float RIN=1.42; const float ROUT=2.48;
float ringDen(float r){
  float x=(r-RIN)/(ROUT-RIN);
  if(x<0.||x>1.) return 0.;
  float d=.62+.38*sin(x*70.)*sin(x*27.+1.3);
  d*=.75+.25*sin(x*190.+vnoise(vec3(x*40.,1.,2.))*6.);
  d*=smoothstep(0.,.05,x)*(1.-smoothstep(.95,1.,x));
  d*=smoothstep(.0,.045,abs(x-.67));          // Cassini division
  d*=smoothstep(.0,.02,abs(x-.9));            // thin outer gap
  d*=mix(.4,1.,smoothstep(.0,.2,x));          // faint inner C-ring
  return clamp(d,0.,1.);
}
`;

const VERT = /* glsl */ `
varying vec3 vP; varying vec3 vN; varying vec3 vVN;
void main(){
  vP=position; vN=normal; vVN=normalize(normalMatrix*normal);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;

const PLANET_FRAG = /* glsl */ `
uniform vec3 uC1,uC2,uC3,uRim,uLight; uniform float uTime;
varying vec3 vP; varying vec3 vN; varying vec3 vVN;
${COMMON}
void main(){
  vec3 n=normalize(vN);
  float ct=cos(uTime),st=sin(uTime);
  vec3 q=vec3(vP.x*ct-vP.z*st,vP.y,vP.x*st+vP.z*ct)/1.05;
  float turb=fbm(q*vec3(2.2,.7,2.2)+vec3(0.,4.,0.));
  float band=sin(q.y*8.5+turb*3.6)*.5+.5;
  float fine=sin(q.y*30.+turb*6.)*.5+.5;
  vec3 col=mix(uC1,uC2,smoothstep(.2,.8,band));
  col=mix(col,uC3,fine*.34*smoothstep(.35,.85,fbm(q*vec3(3.,6.,3.))));
  col+=(fbm(q*9.)-.5)*.05;
  // storm spot
  float storm=smoothstep(.2,.03,distance(normalize(q),normalize(vec3(.8,-.32,.55))));
  col=mix(col,uC3,storm*.55);

  vec3 L=normalize(uLight);
  float ndl=dot(n,L);
  float diff=smoothstep(-.18,.95,ndl);
  // ring shadow cast on the planet
  float sh=0.;
  if(abs(L.y)>.001){
    float t=-vP.y/L.y;
    if(t>0.){vec3 h=vP+L*t; float r=length(h.xz); sh=ringDen(r)*.8;}
  }
  float light=.1+.95*diff*(1.-sh);
  col*=light;
  // warm terminator glow
  col+=uRim*.12*smoothstep(.25,-.05,ndl)*smoothstep(-.4,.1,ndl);
  // rim / fresnel
  float f=pow(1.-max(dot(normalize(vVN),vec3(0.,0.,1.)),0.),2.6);
  col=mix(col,uRim,f*(.25+.6*clamp(ndl+.4,0.,1.)));
  // soft spec
  vec3 hv=normalize(L+vec3(0.,0.,1.));
  col+=uRim*pow(max(dot(normalize(vVN),hv),0.),40.)*.25;
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`;

const RING_FRAG = /* glsl */ `
uniform vec3 uR1,uR2,uLight;
varying vec3 vP; varying vec3 vN; varying vec3 vVN;
${COMMON}
void main(){
  float r=length(vP.xz);
  float den=ringDen(r);
  if(den<.015) discard;
  float x=(r-RIN)/(ROUT-RIN);
  float streak=.5+.5*sin(x*44.)+hash(vec2(floor(r*110.),3.))*.35;
  vec3 col=mix(uR2,uR1,clamp(streak,0.,1.));
  vec3 L=normalize(uLight);
  float b=dot(vP,L); float c=dot(vP,vP)-1.1025; float disc=b*b-c;
  float sh=(b<0.&&disc>0.)?smoothstep(0.,.2,disc):0.;
  col*=1.-.8*sh;
  col*=.82+.18*abs(L.y);
  gl_FragColor=vec4(col,den*.94);
  #include <colorspace_fragment>
}`;

const ATMO_FRAG = /* glsl */ `
uniform vec3 uRim; varying vec3 vVN;
void main(){
  float d=clamp(-dot(normalize(vVN),vec3(0.,0.,1.)),0.,1.);
  float i=pow(clamp(d/.6,0.,1.),2.4);
  gl_FragColor=vec4(uRim,i*.42);
  #include <colorspace_fragment>
}`;

const setC = (c, rgb) => c.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.z = 8;

  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const dl = new THREE.DirectionalLight(0xfff1dc, 2.6);
  dl.position.set(3.2, 3.6, 5);
  scene.add(dl);
  const pl = new THREE.PointLight(0xe8a598, 50, 0, 2);
  pl.position.set(-4, -2, 3);
  scene.add(pl);

  const group = new THREE.Group();
  scene.add(group);
  const saturn = new THREE.Group();
  group.add(saturn);

  const lightLocal = { value: new THREE.Vector3(0.5, 0.6, 0.6) };
  const col = () => ({ value: new THREE.Color() });

  // planet
  const planetU = { uC1: col(), uC2: col(), uC3: col(), uRim: col(), uLight: lightLocal, uTime: { value: 0 } };
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 96, 64),
    new THREE.ShaderMaterial({ uniforms: planetU, vertexShader: VERT, fragmentShader: PLANET_FRAG })
  );
  saturn.add(planet);

  // atmosphere halo
  const atmoU = { uRim: planetU.uRim };
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 64, 48),
    new THREE.ShaderMaterial({ uniforms: atmoU, vertexShader: VERT, fragmentShader: ATMO_FRAG, side: THREE.BackSide, transparent: true, depthWrite: false })
  );
  saturn.add(atmo);

  // rings
  const ringU = { uR1: col(), uR2: col(), uLight: lightLocal };
  const ringGeo = new THREE.RingGeometry(1.4, 2.5, 200, 1);
  ringGeo.rotateX(-Math.PI / 2);
  const ring = new THREE.Mesh(
    ringGeo,
    new THREE.ShaderMaterial({ uniforms: ringU, vertexShader: VERT, fragmentShader: RING_FRAG, side: THREE.DoubleSide, transparent: true, depthWrite: false })
  );
  saturn.add(ring);

  // ring debris sparkle
  const DN = 1800, dp = new Float32Array(DN * 3);
  for (let i = 0; i < DN; i++) {
    const r = 1.45 + Math.pow(Math.random(), 0.85) * 1.0, a = Math.random() * Math.PI * 2;
    dp[i * 3] = Math.cos(a) * r; dp[i * 3 + 1] = (Math.random() - 0.5) * 0.045; dp[i * 3 + 2] = Math.sin(a) * r;
  }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dmat = new THREE.PointsMaterial({ color: 0xf6ead0, size: 0.024, transparent: true, opacity: 0.85, depthWrite: false, sizeAttenuation: true });
  const debris = new THREE.Points(dg, dmat);
  saturn.add(debris);

  // moons + orbit lines
  const moonMat = new THREE.MeshStandardMaterial({ color: 0xf6ead0, roughness: 0.5, metalness: 0.15 });
  const moonMat2 = new THREE.MeshStandardMaterial({ color: 0xedb9ae, roughness: 0.4, metalness: 0.3 });
  const moonA = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 3), moonMat);
  const moonB = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 16), moonMat2);
  const moonC = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 1), moonMat);
  const orbA = new THREE.Group(), orbB = new THREE.Group(), orbC = new THREE.Group();
  orbA.add(moonA); orbB.add(moonB); orbC.add(moonC);
  orbA.rotation.set(0.1, 0, 0.08); orbB.rotation.set(-0.5, 0, 0.35); orbC.rotation.set(0.7, 0, -0.3);
  saturn.add(orbA, orbB, orbC);
  const lineMat = new THREE.LineBasicMaterial({ color: 0xedb9ae, transparent: true, opacity: 0.3 });
  const mkOrbit = (R, host) => {
    const pts = [];
    for (let i = 0; i <= 120; i++) { const a = (i / 120) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R)); }
    host.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
  };
  mkOrbit(2.95, orbA); mkOrbit(3.35, orbB); mkOrbit(2.7, orbC);

  // stars / dust
  const PN = 240, pp = new Float32Array(PN * 3);
  for (let i = 0; i < PN; i++) { pp[i * 3] = (Math.random() - 0.5) * 26; pp[i * 3 + 1] = (Math.random() - 0.5) * 18; pp[i * 3 + 2] = -12 + Math.random() * 12; }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute("position", new THREE.BufferAttribute(pp, 3));
  const pmat = new THREE.PointsMaterial({ color: 0x8a3e4c, size: 0.05, transparent: true, opacity: 0.55, sizeAttenuation: true });
  const pts = new THREE.Points(pg, pmat);
  scene.add(pts);

  const inv = new THREE.Matrix4();
  const tmpL = new THREE.Vector3();

  return {
    resize(w, h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    render(o) {
      const p = o.pal;
      group.position.set(o.x, o.y, o.z);
      group.scale.setScalar(o.s);
      saturn.rotation.set(0.42 + o.my * 0.16, Math.sin(o.phase * 0.2) * 0.35 + o.mx * 0.4, 0.3);
      planetU.uTime.value = o.phase * 0.22;
      setC(planetU.uC1.value, p.pa); setC(planetU.uC2.value, p.pb); setC(planetU.uC3.value, p.pc); setC(planetU.uRim.value, p.rim);
      setC(ringU.uR1.value, p.ra); setC(ringU.uR2.value, p.rb);
      dmat.color.copy(ringU.uR1.value);
      setC(moonMat.color, p.ra); setC(moonMat2.color, p.pb);
      setC(lineMat.color, p.rim);
      setC(pmat.color, p.ac);
      // ring / planet shadow light in saturn-local space
      group.updateMatrixWorld(true);
      inv.copy(saturn.matrixWorld).invert();
      tmpL.copy(dl.position).transformDirection(inv);
      lightLocal.value.copy(tmpL);
      debris.rotation.y = o.phase * 0.07;
      const a = o.phase * 0.85, b = -o.phase * 0.6 + 2.1, c = o.phase * 1.25 + 4.2;
      moonA.position.set(Math.cos(a) * 2.95, 0, Math.sin(a) * 2.95); moonA.rotation.y = a * 2;
      moonB.position.set(Math.cos(b) * 3.35, 0, Math.sin(b) * 3.35);
      moonC.position.set(Math.cos(c) * 2.7, 0, Math.sin(c) * 2.7); moonC.rotation.x = c * 2; moonC.rotation.y = c;
      pts.position.y = o.sy * 0.0012;
      pts.rotation.y = o.phase * 0.015;
      renderer.render(scene, camera);
    },
    dispose() {
      renderer.dispose();
    },
  };
}
