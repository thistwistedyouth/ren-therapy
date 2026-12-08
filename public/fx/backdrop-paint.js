/* Backdrop: Paint swirl (brief 134, the light show). Slow swirling ink or marbled paint in the artist's own colours (one to four), stirred
   harder by the part of the sound the artist chooses, like the moving canvas behind an album.

   HOW IT IS DRAWN. With WebGL (LVM.webgl): a small program on the phone's graphics chip folds a field of soft noise into itself twice
   (domain warping) and colours it from the palette, at half the stage's size at most; the result is laid on the stage, which softens it
   as paint should be. Without WebGL (an old phone, a lost context, or the suites' LVM.noWebGL) THE PLAIN CANVAS FORM: soft blobs of the
   same colours stirred round on a small hidden canvas, laid on the stage the same way. Both are drawn by the suites (gl: true).

   NOTHING FLASHES. The sound changes how deeply the paint is folded (where the colours lie), never how bright it is: Brightness is the
   artist's own setting. The music's numbers arrive smoothed (LVM.numbers), so a fold can only deepen so fast.

   THE SAME PICTURE FOR THE SAME MOMENT. Everything is a function of f.t, the four numbers, the options and the seed: no frame is kept and
   nothing is added up as it plays, so a seek or a pause cannot put it out. Speed is how far the paint travels in a second of the song;
   with recorded moves (brief 134, slice 2) the distance is worked out from the whole track (m.sum), still a function of f.t alone.
   Speed, Swirl, Size, Reacts and Brightness are LIVE sliders: read in draw only, and their moves can be recorded.

   Less motion: one still picture (the paint as it stands at a moment chosen by the seed), and the sound moves nothing. */
(function () {
  var MAX_PX = 720 * 405, SMALL = 20000, PIECES = 9;
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}';
  var FS = [
    'precision highp float;',
    'uniform vec2 R;uniform vec2 O;uniform float T;uniform float W;uniform float S;uniform float L;uniform float N;uniform float M;uniform float Y;',
    'uniform vec3 C0;uniform vec3 C1;uniform vec3 C2;uniform vec3 C3;',
    // a hash with no sine in it (so it is the same on every graphics chip with high precision), soft value noise, four octaves of it
    'float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
    'float ns(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hs(i),hs(i+vec2(1.0,0.0)),f.x),mix(hs(i+vec2(0.0,1.0)),hs(i+vec2(1.0,1.0)),f.x),f.y);}',
    'const mat2 RM=mat2(1.6,1.2,-1.2,1.6);',
    'float fb(vec2 p){float v=0.0;float a=0.5;for(int k=0;k<4;k++){v+=a*ns(p);p=RM*p;a*=0.5;}return v/0.9375;}',
    // the palette as one smooth run of up to four colours
    'vec3 pal(float x){float k=clamp(x,0.0,1.0)*(N-1.0);vec3 c=mix(C0,C1,clamp(k,0.0,1.0));c=mix(c,C2,clamp(k-1.0,0.0,1.0));return mix(c,C3,clamp(k-2.0,0.0,1.0));}',
    'void main(){',
    '  vec2 p=(gl_FragCoord.xy-0.5*R)/min(R.x,R.y);',
    // Mirror: 2 folds left onto right, 4 the four corners onto one, 6 is a kaleidoscope of six
    '  if(M>5.0){float s=1.0471976;float a=atan(p.y,p.x+0.000001);a=mod(a,s);a=abs(a-0.5*s);p=length(p)*vec2(cos(a),sin(a));}',
    '  else if(M>3.0){p=abs(p);}',
    '  else if(M>1.0){p.x=abs(p.x);}',
    '  p=p*S+O;',
    // the fold: the field read where another field of it points, twice
    '  vec2 q=vec2(fb(p+vec2(0.31,0.17)*T),fb(p+vec2(5.2,1.3)-vec2(0.23,0.29)*T));',
    '  vec2 r=vec2(fb(p+W*q+vec2(1.7,9.2)+vec2(0.13,-0.21)*T),fb(p+W*q+vec2(8.3,2.8)+vec2(-0.19,0.11)*T));',
    '  float v=fb(p+W*r);',
    '  vec3 col;',
    // Ink: the field spread over the whole palette (it gathers round a half, so it is stretched), darker seams where the ink thins
    '  if(Y<0.5){float x=clamp((v-0.5)*2.6+0.5+(q.x-q.y)*0.9,0.0,1.0);col=pal(x)*mix(0.18,1.15,smoothstep(0.3,0.7,v+0.35*(r.y-0.5)));}',
    '  else{float b=0.5+0.5*sin(6.2831853*(v*2.5+r.x*1.2));col=pal(b)*(0.3+0.8*smoothstep(0.15,0.85,v));}',
    '  gl_FragColor=vec4(clamp(col*L,0.0,1.0),1.0);',
    '}'
  ].join('\n');
  var NAMES = ['R', 'O', 'T', 'W', 'S', 'L', 'N', 'M', 'Y', 'C0', 'C1', 'C2', 'C3'];

  LVM.piece('backdrop', 'paint', {
    name: 'Paint swirl',
    order: 50,
    gl: true,
    options: [
      { key: 'colours', label: 'Colours', type: 'palette', def: LVM.PALETTES[0].c },
      { key: 'style', label: 'Paint', type: 'choice', choices: ['Ink', 'Marble'], def: 'Ink' },
      { key: 'speed', label: 'Speed', type: 'slider', min: 0.1, max: 2, step: 0.05, def: 0.6, live: true, std: 'speed' },
      { key: 'swirl', label: 'Swirl', type: 'slider', min: 0, max: 1, step: 0.05, def: 0.5, live: true },
      { key: 'size', label: 'Size', type: 'slider', min: 0.5, max: 2, step: 0.05, def: 1, live: true, std: 'size' },
      { key: 'react', label: 'Reacts', type: 'slider', min: 0, max: 1, step: 0.05, def: 0.6, live: true, std: 'react' },
      { key: 'drive', label: 'Moves with', type: 'choice', choices: ['Bass', 'Middle', 'Treble', 'All'], def: 'Bass' },
      { key: 'light', label: 'Brightness', type: 'slider', min: 0.3, max: 1, step: 0.05, def: 0.85, live: true, std: 'light' },
      { key: 'mirror', label: 'Mirror', type: 'choice', choices: ['Off', '2', '4', '6'], def: 'Off' }
    ],
    setup: function (w, h, o, seed) {
      var cols = LVM.util.rgb(o.colours), rnd = LVM.util.rng(seed * 7 + 3), i;
      this.cols = cols;
      this.glc = [0, 1, 2, 3].map(function (k) { return cols[Math.min(k, cols.length - 1)]; });
      this.off = [(seed % 997) * 0.0517, (seed % 991) * 0.0613];
      this.blobs = [];
      for (i = 0; i < PIECES; i++) this.blobs.push({ w1: 0.35 + rnd() * 0.5, p1: rnd() * 6.2832, w2: 0.2 + rnd() * 0.4, p2: rnd() * 6.2832, s: 0.75 + rnd() * 0.5, dir: rnd() > 0.5 ? 1 : -1 });
    },
    // m.sum('speed') is how far the paint has travelled: the running total of Speed over the song, its recorded moves too (brief 134,
    // slice 2), so a change of speed moves the paint on faster or slower and never makes it jump
    draw: function (ctx, w, h, f, o, m) {
      var U = LVM.util, rest = !!f.reduce, lvl = rest ? 0.5 : U.clamp(+U.level(f, o.drive) || 0, 0, 1);
      var T = (rest ? 20 + (f.seed % 17) * 3 : (m ? m.sum('speed') : f.t * o.speed)) * 0.1;
      var W = 0.8 + 2.4 * o.swirl + 1.4 * o.react * lvl;
      var q = Math.min(0.5, Math.sqrt(MAX_PX / Math.max(1, w * h))), iw = Math.max(8, Math.round(w * q)), ih = Math.max(8, Math.round(h * q));
      var g = LVM.webgl(iw * ih <= SMALL ? 'small' : 'big', iw, ih), p = g && LVM.glProgram(g, 'paint-1', VS, FS);
      if (p) {
        var gl = g.gl, u = p.lvmU || (p.lvmU = {}), c = this.glc, mir = o.mirror === 'Off' ? 0 : +o.mirror;
        if (!u.R) NAMES.forEach(function (n) { u[n] = gl.getUniformLocation(p, n); });
        gl.viewport(0, 0, iw, ih); gl.useProgram(p);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.buf);
        var at = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
        gl.uniform2f(u.R, iw, ih); gl.uniform2f(u.O, this.off[0], this.off[1]);
        gl.uniform1f(u.T, T); gl.uniform1f(u.W, W); gl.uniform1f(u.S, 1.6 / o.size); gl.uniform1f(u.L, o.light);
        gl.uniform1f(u.N, this.cols.length); gl.uniform1f(u.M, mir); gl.uniform1f(u.Y, o.style === 'Marble' ? 1 : 0);
        gl.uniform3fv(u.C0, c[0]); gl.uniform3fv(u.C1, c[1]); gl.uniform3fv(u.C2, c[2]); gl.uniform3fv(u.C3, c[3]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        ctx.drawImage(g.canvas, 0, 0, iw, ih, 0, 0, w, h);
        return;
      }
      this.plain(ctx, w, h, f, o, T, W);
    },
    // THE PLAIN CANVAS FORM: soft blobs of the palette stirred round a small hidden canvas (a fifth of the stage), laid on the stage. The
    // fold (W) swings each blob off its round, so the sound stirs it as it does the paint; Mirror copies each blob as the paint is folded.
    plain: function (ctx, w, h, f, o, T, W) {
      if (typeof document === 'undefined') return;
      var c = this.small || (this.small = document.createElement('canvas')), cw = Math.max(24, Math.round(w / 5)), ch = Math.max(24, Math.round(h / 5));
      if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
      var x = c.getContext('2d'), cols = this.cols, n = cols.length, R = Math.min(cw, ch), cx = cw / 2, cy = ch / 2, sx = cw / R, sz = 1 / o.size;
      var dk = cols[n - 1], css = function (k, a) { var v = cols[k % n]; return 'rgba(' + Math.round(v[0] * 255) + ',' + Math.round(v[1] * 255) + ',' + Math.round(v[2] * 255) + ',' + a + ')'; };
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      x.fillStyle = 'rgb(' + Math.round(dk[0] * 30) + ',' + Math.round(dk[1] * 30) + ',' + Math.round(dk[2] * 30) + ')'; x.fillRect(0, 0, cw, ch);
      x.globalCompositeOperation = 'screen';
      var mir = o.mirror === 'Off' ? 1 : +o.mirror, marble = o.style === 'Marble';
      for (var i = 0; i < this.blobs.length; i++) {
        var b = this.blobs[i], ang = b.dir * T * b.w1 * 4 + b.p1 + 0.22 * W * Math.sin(T * b.w2 * 3 + b.p2);
        var rad = R * (0.1 + 0.34 * (0.5 + 0.5 * Math.sin(T * b.w2 * 2.4 + b.p2 * 1.7))), size = R * 0.34 * b.s * sz * (0.85 + 0.05 * W);
        var spots = [], fa = mir === 6 ? 0.45 : mir === 4 ? 0.55 : mir === 2 ? 0.75 : 1;      // more copies, each fainter, so a mirror never washes to white
        if (mir === 6) { for (var k = 0; k < 6; k++) { var a6 = (k % 2 ? -ang : ang) + k * 1.0471976; spots.push([Math.cos(a6), Math.sin(a6)]); } }
        else {
          var px = Math.cos(ang), py = Math.sin(ang);
          spots.push([px, py]);
          if (mir >= 2) spots.push([-px, py]);
          if (mir >= 4) { spots.push([px, -py]); spots.push([-px, -py]); }
        }
        for (var s = 0; s < spots.length; s++) {
          var bx = cx + spots[s][0] * rad * sx, by = cy + spots[s][1] * rad, gr = x.createRadialGradient(bx, by, 0, bx, by, size);
          if (marble) { gr.addColorStop(0, css(i, 0)); gr.addColorStop(0.45, css(i, 0.75 * fa)); gr.addColorStop(0.62, css(i + 1, 0.8 * fa)); gr.addColorStop(1, css(i + 1, 0)); }
          else { gr.addColorStop(0, css(i, 0.85 * fa)); gr.addColorStop(0.55, css(i, 0.4 * fa)); gr.addColorStop(1, css(i, 0)); }
          x.fillStyle = gr; x.fillRect(bx - size, by - size, size * 2, size * 2);
        }
      }
      x.globalCompositeOperation = 'source-over';
      ctx.drawImage(c, 0, 0, cw, ch, 0, 0, w, h);
      ctx.fillStyle = 'rgba(0,0,0,' + LVM.util.round3(1 - o.light) + ')'; ctx.fillRect(0, 0, w, h);
    }
  });
})();
