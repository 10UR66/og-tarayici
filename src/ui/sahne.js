/* Canlı sahne: gökyüzü, bulut, deniz ve şehir silueti ekran kartında işlenir. Başlangıç sayfası açık değilken durur. */
const ANLAR=[[0,'#050a1a','#142c54','#9db6de','#030d1b'],[5,'#141d46','#7d5a86','#ff9a6a','#0a1530'],[6.8,'#345aa0','#ffab78','#ffb070','#102c4a'],[9,'#1f63b4','#a9d0ec','#fff0d2','#08344f'],[15,'#1f60b0','#b4d8ec','#ffecc4','#08344e'],[17.3,'#2d4c94','#ffae68','#ffa24e','#0e2846'],[18.8,'#20245e','#ff6a4c','#ff7a3c','#0e1734'],[20,'#10163e','#94467a','#ff8a66','#090f24'],[21.5,'#060b1e','#1a3562','#a6bfe8','#040d1d'],[24,'#050a1a','#142c54','#9db6de','#030d1b']];
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;uniform vec2 R,S;uniform float T,Y,A,F,L,X;uniform vec3 Z,H,C,D;uniform sampler2D K;const float U=-.17;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
mat2 m=mat2(.8,.6,-.6,.8);
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<6;i++){v+=a*n(p);p=m*p*2.03;a*=.5;}return v;}
vec3 sun(){return normalize(vec3(S.x,S.y,1.25));}
vec3 sky(vec3 d,float ince){float y=max(d.y,0.);vec3 c=mix(H,Z,pow(smoothstep(0.,.6,y),.6));float g=max(dot(d,sun()),0.);
 c+=C*(pow(g,5.)*.16+pow(g,40.)*.26+pow(g,420.)*.55)*(1.-.72*Y);
 vec2 p=d.xz/(d.y+.11);float q=fb(p*.42+vec2(T*.005,T*.002)),k=fb(p*.9+q*1.5+vec2(T*.009,0.));k=smoothstep(.36,.74,k)*smoothstep(.0,.13,y);
 vec3 lit=mix(H*.55+Z*.34,C*1.25+H*.25,clamp(pow(g,3.)*.75+.12,0.,1.));lit*=mix(1.,.72+.5*q,.8);c=mix(c,lit,k*(.86-.42*Y));
 if(Y>.02&&ince>.5){vec2 s=d.xy/d.z*170.;vec2 i=floor(s);float r=h(i);if(r>.972){vec2 o=fract(s)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.6;float b=(r-.972)*36.;c+=vec3(.8,.9,1.)*b*Y*(1.-k)*smoothstep(.22*b+.06,0.,length(o))*(.7+.3*sin(T*1.3+r*900.))*smoothstep(.02,.25,y);}}
 if(A>.02){float x=d.x*2.6,v=0.;vec3 u=vec3(0.);for(int i=0;i<3;i++){float fi=float(i);float w=fb(vec2(x*1.1+fi*3.1+T*.03,T*.045+fi))*.34+.1+fi*.085;float e=d.y-w;v=smoothstep(-.012,.02,e)*exp(-max(e,0.)*8.5);v*=.45+.75*n(vec2(x*17.+fi*9.+T*.22,fi));u+=v*mix(vec3(.05,1.,.52),vec3(.45,.16,1.),clamp(e*4.4+fi*.12,0.,1.));}c+=u*A*.62;}
 return c;}
float w(vec2 p){float v=0.,a=.55;p.x*=.62;for(int i=0;i<5;i++){v+=a*(1.-abs(n(p+vec2(T*.32,T*.5)*(1.-.12*float(i)))*2.-1.));p=m*p*1.92;a*=.47;}return v;}
vec2 kc(vec2 q){return vec2(q.x/2.4+.5,(q.y-U)/.6);}
void main(){vec2 q=(gl_FragCoord.xy-.5*R)/R.y,o=q;q.x+=X;vec3 d=normalize(vec3(q.x,q.y-U,1.25)),c;
 vec3 uz=mix(H*.46+Z*.2,vec3(.012,.02,.04),.42+.26*Y),yk=mix(H*.1+Z*.06,vec3(.004,.007,.014),.7);
 if(q.y>U){c=sky(d,1.);float a=distance(q,S+vec2(0.,U)),r=.036-.003*Y;float dk=smoothstep(r,r-.0016,a),al=smoothstep(.24,.6,S.y);vec3 sic=mix(vec3(1.,.42,.12)*2.2,vec3(1.,.93,.78)*7.,al);sic=mix(sic*vec3(1.,.72,.55),sic,smoothstep(-r,r,q.y-S.y-U));vec3 ay=mix(sic,C*1.5,Y);c+=C*exp(-a*13.)*.34*(1.-.6*Y);if(Y>.5)ay*=.72+.4*fb(q*34.);c=mix(c,ay,dk*.96);
  vec3 k=texture2D(K,kc(q)).rgb;if(q.y-U<.598){float sis=smoothstep(.11,0.,q.y-U);c=mix(c,mix(uz,H*.8,sis*(.3+.4*F)),k.r*.93);c=mix(c,yk,k.g);c+=vec3(1.,.66,.28)*k.b*L*1.25;}
  c=mix(c,H*1.02,exp(-(q.y-U)*(26.-20.*F))*(.26+.55*F)*(1.-k.g*.8));
 }else{float z=.115/-d.y;vec2 p=d.xz*z*9.;p.y+=T*.12;float e=.012+z*.012,b=w(p);vec2 g=vec2(w(p+vec2(e,0.))-b,w(p+vec2(0.,e))-b)/e;float at=.21/(1.+z*.34);vec3 N=normalize(vec3(-g.x*at,1.,-g.y*at)),r=reflect(d,N);r.y=abs(r.y)+.012;r=normalize(r);
  float fr=.035+.965*pow(1.-max(dot(N,-d),0.),5.);fr=min(fr,.93);c=mix(D*(.7+.55*b),sky(r,0.),fr);float s=max(dot(r,sun()),0.);c+=C*(pow(s,900.)*2.6+pow(s,130.)*.42)*(1.-.45*Y);
  float dy=U-q.y;vec2 y=vec2(q.x+N.x*(.02+dy*.22),U+dy*(1.05)+N.z*(.03+dy*.35));vec3 k=texture2D(K,kc(y)).rgb;k*=step(U,y.y);c=mix(c,uz*.8,k.r*.42*fr);c=mix(c,yk*1.2,k.g*.68*(1.-smoothstep(.13,.25,dy)));
  vec3 l=vec3(0.);for(int i=0;i<5;i++){float fi=float(i);float yl=dy*(.25+fi*.17);l+=texture2D(K,kc(vec2(q.x+N.x*(.012+dy*.14),U+yl))).b*max(step(.44,q.x),smoothstep(.032,.02,yl));}c+=vec3(1.,.6,.25)*l*L*.17*(.35+b);
  vec3 nk=texture2D(K,vec2(q.x/2.4+.5,(q.y-U)/.6)).rgb;c=mix(c,H*.95,exp(-dy*30.)*(.4+.35*F));}
 c*=1.12;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.12);
 c*=1.-.34*pow(length(o*vec2(.62,.95)),2.4);c+=(h(gl_FragCoord.xy+fract(T))-.5)/160.;gl_FragColor=vec4(c,1.);}`;
/* Siluet dokusu: R uzak şehir, G Kız Kulesi, B ışıklar */
function siluet(o=1){const W=4096,B=1024,k=document.createElement('canvas');k.width=W*o;k.height=B*o;const x=k.getContext('2d');x.scale(o,o);x.fillStyle='#000';x.fillRect(0,0,W,B);x.globalCompositeOperation='lighter';let r=11;const rn=()=>(r=r*16807%2147483647)/2147483647,X=q=>(q/2.4+.5)*W,E=W/2.4,yy=v=>B-v*E;
 const uzak='#f00',isik=(a,b,s=2.4,g=1)=>{const d=x.createRadialGradient(a,b,0,a,b,s*2.6);d.addColorStop(0,`rgba(0,0,255,${g})`);d.addColorStop(.35,`rgba(0,0,255,${g*.55})`);d.addColorStop(1,'rgba(0,0,255,0)');x.fillStyle=d;x.fillRect(a-s*3,b-s*3,s*6,s*6)};
 /* tepeler */
 const t=(a,b,g)=>{x.fillStyle=`rgba(255,0,0,${g})`;x.beginPath();x.moveTo(0,B);for(let i=0;i<=W;i+=8){const q=(i/W-.5)*2.4,v=a(q)+Math.sin(i*.021)*.0012+Math.sin(i*.0047+b)*.004;x.lineTo(i,yy(Math.max(v,.002)))}x.lineTo(W,B);x.fill()};
 x.globalCompositeOperation='lighten';t(q=>.034+.03*Math.min(1,Math.abs(q+.1)*1.5)**2,1,.42);
 /* evler ve kuleler */
 for(let g=0;g<2;g++)for(let i=0;i<W;){const q=(i/W-.5)*2.4,kiyi=Math.min(1,Math.max(0,(Math.abs(q+.12)-.2)*3)),en=7+rn()*17,hh=(.006+rn()*.017+(rn()>.95?.02*rn():0))*(.45+kiyi*.9)+kiyi*.012*g;x.fillStyle=g?'rgba(255,0,0,.8)':'rgba(255,0,0,.6)';x.fillRect(i,yy(hh),en,B);if(rn()>.55){x.beginPath();x.moveTo(i-1,yy(hh));x.lineTo(i+en/2,yy(hh+.0032));x.lineTo(i+en+1,yy(hh));x.fill()}i+=en*(.8+rn()*.35)}
 const minare=(a,v,s=1)=>{x.fillStyle=uzak;x.fillRect(a-1.7*s,yy(v),3.4*s,B);for(const o of[.62,.8])x.fillRect(a-3.1*s,yy(v*o),6.2*s,3.2*s);x.beginPath();x.moveTo(a-2.5*s,yy(v));x.lineTo(a,yy(v+.013*s));x.lineTo(a+2.5*s,yy(v));x.fill()};
 const kubbe=(a,v,w)=>{x.fillStyle=uzak;x.beginPath();x.ellipse(a,yy(v),w,w*.82,0,Math.PI,0);x.fill();x.fillRect(a-.9,yy(v)-w*.82-7,1.8,8)};
 const cami=(q,s)=>{const a=X(q);x.fillStyle=uzak;x.fillRect(a-46*s,yy(.02*s),92*s,B);x.fillRect(a-30*s,yy(.031*s),60*s,B);kubbe(a,.031*s,25*s);for(const o of[-1,1]){kubbe(a+o*30*s,.02*s,14*s);kubbe(a+o*44*s,.014*s,9*s);minare(a+o*54*s,.066*s,s);minare(a+o*68*s,.052*s,s*.85)}};
 cami(-.82,1.25);cami(-.55,.85);cami(.86,1.1);cami(1.05,.8);cami(.36,.66);
 {const a=X(-.67);x.fillStyle=uzak;x.fillRect(a-7,yy(.06),14,B);x.fillRect(a-10,yy(.053),20,5);x.beginPath();x.moveTo(a-10,yy(.06));x.lineTo(a,yy(.079));x.lineTo(a+10,yy(.06));x.fill()}
 /* köprü */
 const p1=X(-.36),p2=X(.14),tv=.096,ty=.034;x.strokeStyle=uzak;x.fillStyle=uzak;for(const p of[p1,p2]){x.fillRect(p-5,yy(tv),3.4,B);x.fillRect(p+1.6,yy(tv),3.4,B);for(const o of[.98,.72,.5])x.fillRect(p-5,yy(tv*o),10,3)}
 x.fillRect(X(-.6),yy(ty),X(.36)-X(-.6),4.6);x.lineWidth=2;const ip=i=>{const u=(i-(p1+p2)/2)/((p2-p1)/2);return ty+.006+(tv-ty-.006)*u*u};x.beginPath();for(let i=p1;i<=p2;i+=6)x.lineTo(i,yy(ip(i)));x.stroke();x.lineWidth=2;for(const[a,b]of[[p1,X(-.58)],[p2,X(.34)]]){x.beginPath();x.moveTo(a,yy(tv));x.quadraticCurveTo((a+b)/2,yy(.05),b,yy(ty));x.stroke()}
 x.globalAlpha=.5;x.lineWidth=.9;for(let i=p1+14;i<p2;i+=14){x.beginPath();x.moveTo(i,yy(ip(i)));x.lineTo(i,yy(ty));x.stroke()}x.globalAlpha=1;
 x.globalCompositeOperation='lighter';for(let i=0;i<620;i++){const q=(rn()-.5)*2.4,kiyi=Math.min(1,Math.max(0,(Math.abs(q+.12)-.2)*3));if(rn()<kiyi*.85+.1)isik(X(q),yy(.003+rn()**1.7*.03),1.1+rn()*1.5,.35+rn()*.6)}
 for(let i=p1;i<=p2;i+=17)isik(i,yy(ip(i)),1.6,.85);for(let i=X(-.6);i<X(.36);i+=21)isik(i,yy(ty)-2,1.4,.8);for(const p of[p1,p2])isik(p,yy(tv)-3,3,1);
 /* Kız Kulesi */
 x.globalCompositeOperation='source-over';const a=X(.56),N='#0f0',kt=(l,u,w,v)=>x.fillRect(a+l*E,yy(v),w*E,(v-u)*E+1);x.fillStyle=N;
 x.beginPath();x.moveTo(a-.125*E,B);x.bezierCurveTo(a-.1*E,yy(.012),a-.07*E,yy(.013),a-.05*E,yy(.013));x.lineTo(a+.08*E,yy(.013));x.bezierCurveTo(a+.1*E,yy(.012),a+.115*E,yy(.006),a+.13*E,B);x.fill();
 kt(-.078,0,.15,.03);for(let i=0;i<15;i++)kt(-.078+i*.0101,.03,.006,.0345);kt(-.066,.03,.05,.043);x.beginPath();x.moveTo(a-.07*E,yy(.043));x.lineTo(a-.041*E,yy(.056));x.lineTo(a-.012*E,yy(.043));x.fill();
 kt(-.0165,.02,.033,.112);kt(-.0195,.112,.039,.1165);for(let i=0;i<9;i++)kt(-.0193+i*.00455,.1165,.0014,.122);kt(-.0195,.1215,.039,.1228);kt(-.0115,.1165,.023,.145);kt(-.014,.145,.028,.148);kt(-.009,.148,.018,.156);
 x.beginPath();x.moveTo(a-.0125*E,yy(.156));x.bezierCurveTo(a-.0125*E,yy(.169),a-.003*E,yy(.171),a-.0012*E,yy(.181));x.lineTo(a+.0012*E,yy(.181));x.bezierCurveTo(a+.003*E,yy(.171),a+.0125*E,yy(.169),a+.0125*E,yy(.156));x.fill();kt(-.0005,.18,.001,.214);
 x.beginPath();x.moveTo(a+.0005*E,yy(.213));x.quadraticCurveTo(a+.009*E,yy(.216),a+.018*E,yy(.211));x.lineTo(a+.018*E,yy(.2));x.quadraticCurveTo(a+.009*E,yy(.205),a+.0005*E,yy(.202));x.fill();
 x.globalCompositeOperation='lighter';const pn=(l,v,w=.0045,b=.0085)=>{x.fillStyle='#00f';x.beginPath();x.roundRect(a+l*E,yy(v+b),w*E,b*E,[w*E/2,w*E/2,0,0]);x.fill();isik(a+(l+w/2)*E,yy(v+b/2),5,.2)};
 for(const v of[.05,.072,.094])for(const l of[-.0095,.005])pn(l,v);pn(-.0022,.127,.0044,.011);for(const l of[-.055,-.043,-.031])pn(l,.032,.004,.0065);for(const l of[.028,.042,.056])pn(l,.015,.004,.0075);isik(a,yy(.152),6,.85);for(let i=0;i<9;i++)isik(a+(-.07+i*.017)*E,yy(.012),2,.8);return k}
const Sahne={calis:false,say:0,t0:performance.now(),son:0,
 kur(){const c=this.c=document.getElementById('gok'),g=this.g=c.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!g)return document.documentElement.classList.add('gokyok');
  const y=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o},p=g.createProgram();try{g.attachShader(p,y(g.VERTEX_SHADER,VS));g.attachShader(p,y(g.FRAGMENT_SHADER,FS));g.linkProgram(p)}catch(e){console.error(e.message);this.g=null;return document.documentElement.classList.add('gokyok')}g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);
  this.u={};for(const n of['R','S','T','Y','A','F','L','X','Z','H','C','D'])this.u[n]=g.getUniformLocation(p,n);c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.g=null;document.documentElement.classList.add('gokyok')});new ResizeObserver(()=>{this.boy();this.ciz()}).observe(c);this.boy()},
 /* Ekranın gerçek pikseli kadar çizer (4K'ya kadar). Büyük ekranda şehir dokusu da iki kat ayrıntılı üretilir. */
 kademe:0,kalite:'oto',
 boy(){const c=this.c,g=this.g;if(!g)return;const enc=this.kalite==='hafif'?2.1e6:8.3e6,d=Math.min(devicePixelRatio,this.kalite==='hafif'?1:3.5),o=Math.min(d,Math.sqrt(enc/Math.max(1,c.clientWidth*c.clientHeight)));
  const w=Math.max(2,Math.round(c.clientWidth*o)),h=Math.max(2,Math.round(c.clientHeight*o));if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  const t=(w>1700||h>1500)&&g.getParameter(g.MAX_TEXTURE_SIZE)>=8192?2:1;if(!(this.dk>=t)){this.dk=t;g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,siluet(t));g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)}},
 kaliteSec(k){if(k===this.kalite)return;this.kalite=k;this.kademe=0;this.yavas=false;this.say=this.top=0;if(this.g){this.boy();this.ciz()}},
 ayarla(o){this.o=o;if(!this.calis)this.ciz()},
 ciz(){const g=this.g,o=this.o;if(!g||!o)return;const u=this.u,l=x=>{const v=parseInt(x.slice(1),16);return[v>>16,v>>8&255,v&255].map(i=>(i/255)**2.2)};g.viewport(0,0,this.c.width,this.c.height);g.uniform2f(u.R,this.c.width,this.c.height);g.uniform2f(u.S,...o.gunes);g.uniform1f(u.T,40+(performance.now()-this.t0)/1000);g.uniform1f(u.Y,o.yildiz);g.uniform1f(u.A,o.kutup);g.uniform1f(u.F,o.sis);g.uniform1f(u.L,o.isik);g.uniform1f(u.X,o.kay||0);g.uniform3f(u.Z,...l(o.z));g.uniform3f(u.H,...l(o.h));g.uniform3f(u.C,...l(o.c));g.uniform3f(u.D,...l(o.d));g.drawArrays(g.TRIANGLES,0,3)},
 oynat(b){b=b&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&!document.hidden&&!this.yavas;if(b===this.calis)return;this.calis=b;this.say=this.top=0;this.bas=performance.now();
  /* Zorlanırsa yalnız kare hızını düşürür, netlik hiç azalmaz; yetmezse tam netlikte sabit resme döner */
  const f=t=>{if(!this.calis)return;requestAnimationFrame(f);const ara=this.kalite==='oto'?[33,50,66][this.kademe]||66:33,f0=t-this.son;if(f0<ara-3)return;this.son=t;
   if(this.kalite!=='yuksek'&&t-this.bas>2500&&f0<1000){this.top+=f0;++this.say;if(this.say>=6&&this.top/this.say>ara*3.2){this.kademe=0;this.yavas=true;this.calis=false}else if(this.say>=40){const o=this.top/this.say;this.say=this.top=0;if(o>ara*1.55){if(++this.kademe>2){this.kademe=0;this.yavas=true;this.calis=false}this.boy()}}}this.ciz()};if(b)requestAnimationFrame(f)}};
