// Live Earth, drawn in one fragment shader from NASA imagery (public domain):
// Blue Marble (day), Black Marble (city lights) and VIIRS clouds for 23 September 2025.
// Small textures load first so the planet appears fast; the 8K set replaces them when ready. Phones stop at 4K: 8K fills their memory.
const RAD = Math.PI / 180;
const VERT = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}`;
const FRAG = `#version 300 es
precision highp float;precision highp sampler2D;
in vec2 v;out vec4 o;
uniform sampler2D uDay,uNight,uCloud,uIndia,uPunjab;
uniform vec3 uC,uF,uR,uU,uSun;uniform vec2 uTan,uShift;
uniform float uTime,uPx,uReady,uCloudAmt,uIndiaOn,uPunjabOn,uSunVis,uLow,uAlpha;
const float PI=3.14159265;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float box(vec2 q){vec2 e=smoothstep(vec2(0.),vec2(.08),q)*smoothstep(vec2(0.),vec2(.08),1.-q);return e.x*e.y;}
void main(){
  vec2 s=(v-uShift)*uTan;
  vec3 rd=normalize(uF+uR*s.x+uU*s.y);
  float b=dot(uC,rd),d2=dot(uC,uC),h=sqrt(max(d2-b*b,0.)),alt=h-1.;
  if(b>0.)alt=9.;
  float t=-b-sqrt(max(1.-h*h,0.));
  vec3 n=normalize(uC+rd*t);
  vec2 uv=vec2(atan(n.y,n.x)/(2.*PI)+.5,.5-asin(clamp(n.z,-1.,1.))/PI);
  vec2 dx=dFdx(uv),dy=dFdy(uv);
  if(abs(dx.x)>.5)dx.x-=sign(dx.x);if(abs(dy.x)>.5)dy.x-=sign(dy.x);
  float pix=uPx*max(-b,.02);
  float cover=smoothstep(pix,-pix,alt);
  float ndl=dot(n,uSun),lit=smoothstep(-.10,.26,ndl),dark=1.-smoothstep(-.16,.05,ndl),air=smoothstep(-.28,.34,ndl);
  vec3 col=vec3(0.);
  if(cover>0.){
    vec3 V=-rd;float mu=max(dot(n,V),0.);
    vec3 day=textureGrad(uDay,uv,dx,dy).rgb;
    float water=smoothstep(.02,.10,day.b-day.r)*(1.-smoothstep(.25,.4,day.g));
    day=pow(day,vec3(2.1));day=mix(day,day*vec3(.55,.85,1.25)+vec3(.0,.004,.014),water);

    float li=textureGrad(uNight,uv,dx,dy).r,halo=textureLod(uNight,uv,5.).r;
    vec2 ll=vec2(uv.x*360.-180.,90.-uv.y*180.);
    vec2 q=(ll-vec2(60.,2.))/40.;q.y=1.-q.y;float w=box(q)*uIndiaOn;
    if(w>0.){vec2 k=vec2(9.,4.5);li=mix(li,textureGrad(uIndia,q,dx*k,dy*k).r,w);halo=mix(halo,textureLod(uIndia,q,5.).r,w);}
    q=(ll-vec2(71.3,26.7))/9.;q.y=1.-q.y;w=box(q)*uPunjabOn;
    if(w>0.){vec2 k=vec2(40.,20.);li=mix(li,textureGrad(uPunjab,q,dx*k,dy*k).r,w);halo=mix(halo,textureLod(uPunjab,q,5.).r,w*.8);}

    float cs=0.,sh=0.;
    if(uCloudAmt>.01){
      vec2 cu=uv+vec2(uTime*.00006,0.);
      cs=textureGrad(uCloud,cu,dx,dy).r;
      vec3 e=normalize(vec3(-n.y,n.x,1e-4)),no=cross(n,e);
      vec2 so=vec2(dot(uSun,e),-dot(uSun,no))*vec2(1.,2.)*.0011;
      sh=textureGrad(uCloud,cu+so,dx,dy).r;
      cs*=uCloudAmt;sh*=uCloudAmt;
    }
    float relief=clamp(.62+(cs-sh)*.9+.38,.45,1.25);
    vec3 sunCol=mix(vec3(1.,.42,.16),vec3(1.,.97,.92),smoothstep(-.02,.34,ndl));
    col=day*sunCol*lit*2.3*(1.-sh*.55);
    vec3 hv=normalize(uSun+V);
    col+=sunCol*water*pow(max(dot(n,hv),0.),70.)*lit*.75*(1.-cs);
    col=mix(col,sunCol*lit*relief*.98,cs*.94);

    vec3 moon=day*vec3(.10,.15,.30)*.55+vec3(.0016,.0026,.006);
    moon=mix(moon,vec3(.020,.028,.050),cs*.8);
    float tw=1.+.16*sin(uTime*2.2+hash(floor(uv*vec2(5200.,2600.)))*40.);
    vec3 lamp=mix(vec3(1.,.50,.16),vec3(1.,.86,.62),smoothstep(.15,.95,li))*li*(1.5+li*2.2)*tw;
    lamp+=vec3(1.,.48,.16)*halo*mix(.55,.38,uLow);
    col+=(moon+lamp*(1.-cs*.72))*dark;

    float rim=pow(1.-mu,3.2);
    vec3 sky=mix(vec3(1.,.36,.10),vec3(.16,.46,1.),smoothstep(-.12,.22,ndl));
    col+=sky*rim*air*1.15;
    col+=vec3(.05,.12,.26)*pow(1.-mu,5.)*(1.-air)*.9;
  }
  float H=mix(.0125,.0055,uLow);
  float a0=max(alt,0.);
  vec3 sk=mix(vec3(1.,.40,.12),vec3(.20,.52,1.),smoothstep(-.14,.20,ndl));
  vec3 g=sk*(exp(-a0/H)*1.25+exp(-a0/(H*4.))*.22)*air;
  g+=vec3(.10,.20,.42)*exp(-a0/(H*1.3))*(1.-air)*.42;
  g+=vec3(.24,.42,.16)*exp(-pow((a0-H*1.55)/(H*.42),2.))*(1.-air)*.20;
  if(b>0.)g=vec3(0.);
  vec3 c=col*cover+g*(1.-cover);
  float sd=max(dot(rd,uSun),0.);
  vec3 sun=vec3(1.,.93,.80)*(pow(sd,9000.)*30.+pow(sd,900.)*1.1)*(1.-cover);
  sun+=vec3(1.,.62,.32)*(pow(sd,140.)*.55+pow(sd,22.)*.16);
  c+=sun*uSunVis;
  c=sqrt(1.-exp(-c*1.35));
  c+=(hash(gl_FragCoord.xy+fract(uTime))-.5)/200.*step(.004,max(c.r,max(c.g,c.b)));
  float a=mix(clamp(max(c.r,max(c.g,c.b))*1.05,0.,1.),1.,cover);
  o=vec4(max(c,0.),a)*uReady*uAlpha;
}`;

const vec = (lat, lon) => { const a = lat * RAD, b = lon * RAD; return [Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b), Math.sin(a)]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (...t) => [0, 1, 2].map(i => t.reduce((s, [k, u]) => s + k * u[i], 0));

export function createEarth(canvas, base) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const units = { uDay: 0, uNight: 1, uCloud: 2, uIndia: 3, uPunjab: 4 };
  let U, aniso, maxTex, lost = false;
  function boot() {
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    U = {};
    for (let i = 0; i < gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(prog, i).name; U[n] = gl.getUniformLocation(prog, n); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    for (const k in units) {
      gl.uniform1i(U[k], units[k]);
      gl.activeTexture(gl.TEXTURE0 + units[k]); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    }
    maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  }
  boot();
  async function load(unit, file, gray, repeat) {
    const blob = await (await fetch(base + file)).blob();
    const bmp = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    if (lost) { bmp.close(); throw new Error('graphics paused'); }
    const old = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + units[unit]);
    const prev = gl.getParameter(gl.TEXTURE_BINDING_2D);
    gl.bindTexture(gl.TEXTURE_2D, old);
    gl.texImage2D(gl.TEXTURE_2D, 0, gray ? gl.R8 : gl.RGB8, gray ? gl.RED : gl.RGB, gl.UNSIGNED_BYTE, bmp);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    gl.deleteTexture(prev); bmp.close();
  }

  const cur = { lat: 4, lon: 76, d: 2.4, pitch: 20, heading: 0, fov: 34, sunLat: 4, sunLon: 172, cloud: 1, alpha: 1, x: 0, y: 0 };
  const goal = { ...cur };
  let W = 1, H = 1, dpr = 1, india = 0, punjab = 0, indiaOn = 0, punjabOn = 0, ready = 0, on = false, cam = null, raf = 0, last = 0, speed = 4.2, readyCb;
  // slower graphics chips get fewer pixels instead of a stutter
  let scale = 1, ema = .016, seen = 0, firstEma = 0, settled = false, late = 0;
  function tune(raw) {
    if (settled || !loaded || cur.alpha < .1) return;
    if (raw > .1) { if (++late < 6) return; raw = .1; } else late = 0; // one long pause is a hiccup, six in a row is a slow phone
    ema += (raw - ema) * .06;
    if (++seen < 70) return;
    seen = 0;
    if (ema < .024) return;
    if (scale === 1) { firstEma = ema; scale = .75; }
    else if (scale === .75) scale = .55;
    else { settled = true; if (ema > firstEma * .85) scale = 1; else return; } // fewer pixels did not help (battery saver), so keep it sharp
    resize();
  }
  const lowPower = matchMedia('(max-width: 820px), (pointer: coarse)').matches || (navigator.deviceMemory || 8) < 6;

  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(devicePixelRatio || 1, lowPower ? 1.5 : 1.6) * scale;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (cam) draw(last);
  }
  function camera() {
    const n = vec(cur.lat, cur.lon), lo = cur.lon * RAD, la = cur.lat * RAD, h = cur.heading * RAD, th = cur.pitch * RAD;
    const e = [-Math.sin(lo), Math.cos(lo), 0], no = [-Math.sin(la) * Math.cos(lo), -Math.sin(la) * Math.sin(lo), Math.cos(la)];
    const Hd = add([Math.cos(h), no], [Math.sin(h), e]);
    const R = add([Math.cos(h), e], [-Math.sin(h), no]);
    // the field of view is measured on the longer side so phones keep the same framing
    const tan = Math.tan(cur.fov * RAD / 2), ty = W >= H ? tan : tan * Math.min(1.75, H / W * .8), tx = ty * W / H;
    cam = { C: n.map(v => v * cur.d), F: add([-Math.cos(th), n], [Math.sin(th), Hd]), U: add([Math.sin(th), n], [Math.cos(th), Hd]), R, tx, ty };
  }
  function draw(now) {
    camera(); if (lost) return;
    const sun = vec(cur.sunLat, cur.sunLon);
    const sb = dot(cam.C, sun), miss = Math.sqrt(Math.max(cur.d * cur.d - sb * sb, 0));
    const sunVis = sb > 0 ? 1 : Math.min(1, Math.max(0, (miss - .992) / .02));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3fv(U.uC, cam.C); gl.uniform3fv(U.uF, cam.F); gl.uniform3fv(U.uR, cam.R); gl.uniform3fv(U.uU, cam.U); gl.uniform3fv(U.uSun, sun);
    gl.uniform2f(U.uTan, cam.tx, cam.ty); gl.uniform2f(U.uShift, cur.x, cur.y);
    gl.uniform1f(U.uTime, now / 1000); gl.uniform1f(U.uPx, 2 * cam.ty / canvas.height); gl.uniform1f(U.uReady, ready);
    gl.uniform1f(U.uCloudAmt, cur.cloud); gl.uniform1f(U.uIndiaOn, india); gl.uniform1f(U.uPunjabOn, punjab);
    gl.uniform1f(U.uSunVis, sunVis); gl.uniform1f(U.uAlpha, cur.alpha);
    gl.uniform1f(U.uLow, 1 - Math.min(1, Math.max(0, (cur.d - 1.06) / .9)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const listeners = [];
  function frame(now) {
    raf = on ? requestAnimationFrame(frame) : 0;
    const raw = (now - last) / 1000 || .016, dt = Math.min(.05, raw); last = now; tune(raw);
    if (loaded) ready = Math.min(1, ready + dt / .9);
    if (indiaOn) india = Math.min(1, india + dt * 1.6);
    if (punjabOn) punjab = Math.min(1, punjab + dt * 1.6);
    const k = 1 - Math.exp(-dt * speed);
    for (const key in goal) {
      if (key === 'd') cur.d = 1 + Math.exp(Math.log(cur.d - 1) + (Math.log(goal.d - 1) - Math.log(cur.d - 1)) * k);
      else if (key === 'lon' || key === 'sunLon') { let dl = ((goal[key] - cur[key] + 540) % 360) - 180; cur[key] += dl * k; }
      else cur[key] += (goal[key] - cur[key]) * k;
    }
    if (cur.alpha > .004) { draw(now); if (canvas.style.visibility) canvas.style.visibility = ''; } else { camera(); canvas.style.visibility = 'hidden'; }
    listeners.forEach(f => f(now, dt));
  }
  let loaded = false;
  const paint = () => Promise.all([load('uDay', 'day-2k.webp', 0, 1), load('uNight', 'night-2k.webp', 1, 1), load('uCloud', 'clouds-1k.webp', 1, 1)]).then(async () => {
    loaded = true; readyCb && readyCb();
    const idle = ms => new Promise(r => setTimeout(r, ms));
    const big = !lowPower && maxTex >= 8192;
    let steps = [
      ...(maxTex >= 4096 ? [['uNight', big ? 'night-8k.webp' : 'night-4k.webp', 1, 1]] : []),
      ['uCloud', big ? 'clouds-4k.webp' : 'clouds-2k.webp', 1, 1],
      ...(maxTex >= 4096 ? [['uDay', big ? 'day-8k.webp' : 'day-4k.webp', 0, 1]] : []),
      ['uIndia', big ? 'india.webp' : 'india-2k.webp', 1, 0], ['uPunjab', 'punjab.webp', 1, 0],
    ];
    if (navigator.connection?.saveData) steps = steps.slice(0, 1);
    steps.forEach(s => fetch(base + s[1]).catch(() => {})); // download together, hand to the graphics chip one by one
    await idle(2300); // let the headline finish rising first
    for (const s of steps) { if (lost) return; try { await load(...s); if (s[0] === 'uIndia') indiaOn = 1; if (s[0] === 'uPunjab') punjabOn = 1; } catch (e) { console.warn('Earth detail skipped', e); } await idle(180); }
    api.full = true;
  }).catch(e => { if (lost) return; console.warn('Earth could not load', e); canvas.hidden = true; });
  paint();
  // phones take the graphics chip away from pages in the background; draw everything again when it is back
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; ready = india = punjab = indiaOn = punjabOn = 0; loaded = false; });
  canvas.addEventListener('webglcontextrestored', () => { try { boot(); lost = false; paint(); } catch (e) { console.warn('Earth could not come back', e); } });

  new ResizeObserver(resize).observe(canvas); resize();
  const api = {
    cur, goal, full: false,
    set: (o, now) => { Object.assign(goal, o); if (now) Object.assign(cur, o); },
    get info() { return { scale, ms: +(ema * 1000).toFixed(1), full: api.full, size: canvas.width + 'x' + canvas.height }; },
    pace: v => { speed = v; },
    onReady: f => { readyCb = f; if (loaded) f(); },
    onFrame: f => listeners.push(f),
    start() { if (!on) { on = true; last = performance.now(); raf = requestAnimationFrame(frame); } },
    stop() { on = false; cancelAnimationFrame(raf); },
    get ready() { return ready; },
    view: () => cam && { ...cam, x: cur.x, y: cur.y },
    // screen position of a place, in CSS pixels
    project(lat, lon, up = 1) {
      if (!cam) return null;
      const P = vec(lat, lon).map(v => v * up), V = [0, 1, 2].map(i => P[i] - cam.C[i]), z = dot(V, cam.F);
      if (z <= 0) return null;
      return { x: ((dot(V, cam.R) / z / cam.tx + cur.x) * .5 + .5) * W, y: (.5 - (dot(V, cam.U) / z / cam.ty + cur.y) * .5) * H, seen: dot(P, cam.C) > 1 };
    },
  };
  return api;
}
