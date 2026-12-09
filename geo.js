/* Ruta Fija: geometría, codificación de rutas e indicaciones (compartido por panel y app) */
/* Funciones de geometría y codificación (sin DOM) */
(function(g){
const R=6371000,rad=Math.PI/180;
const hav=(a,b)=>{const dLa=(b[0]-a[0])*rad,dLo=(b[1]-a[1])*rad;const s=Math.sin(dLa/2)**2+Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.min(1,Math.sqrt(s)));};
const bearing=(a,b)=>{const y=Math.sin((b[1]-a[1])*rad)*Math.cos(b[0]*rad);const x=Math.cos(a[0]*rad)*Math.sin(b[0]*rad)-Math.sin(a[0]*rad)*Math.cos(b[0]*rad)*Math.cos((b[1]-a[1])*rad);return (Math.atan2(y,x)/rad+360)%360;};
const cumul=c=>{const d=[0];for(let i=1;i<c.length;i++)d.push(d[i-1]+hav(c[i-1],c[i]));return d;};
function segInfo(p,a,b){const k=Math.cos(p[0]*rad)*rad*R,m=rad*R;const ax=(a[1]-p[1])*k,ay=(a[0]-p[0])*m,bx=(b[1]-p[1])*k,by=(b[0]-p[0])*m;const dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy;let t=L2?-(ax*dx+ay*dy)/L2:0;t=Math.max(0,Math.min(1,t));return {t,d:Math.hypot(ax+t*dx,ay+t*dy),pt:[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]};}
function simplify(c,tol){if(c.length<3)return c.slice();const keep=new Uint8Array(c.length);keep[0]=keep[c.length-1]=1;const st=[[0,c.length-1]];while(st.length){const [i,j]=st.pop();let md=0,mi=-1;for(let k=i+1;k<j;k++){const d=segInfo(c[k],c[i],c[j]).d;if(d>md){md=d;mi=k;}}if(md>tol){keep[mi]=1;st.push([i,mi],[mi,j]);}}return c.filter((_,i)=>keep[i]);}
function enc(c){let out='',pa=0,pb=0;const e=v=>{v=v<0?~(v<<1):v<<1;let s='';while(v>=0x20){s+=String.fromCharCode((0x20|(v&0x1f))+63);v>>=5;}return s+String.fromCharCode(v+63);};for(const [la,lo] of c){const a=Math.round(la*1e5),b=Math.round(lo*1e5);out+=e(a-pa)+e(b-pb);pa=a;pb=b;}return out;}
function dec(s){const c=[];let i=0,la=0,lo=0;const r=()=>{let res=0,sh=0,b;do{b=s.charCodeAt(i++)-63;res|=(b&0x1f)<<sh;sh+=5;}while(b>=0x20);return res&1?~(res>>1):res>>1;};while(i<s.length){la+=r();lo+=r();c.push([la/1e5,lo/1e5]);}return c;}
const b64={to:u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');},from:s=>{const b=atob(s.replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,ch=>ch.charCodeAt(0));}};
async function pipe(u,st){return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(st)).arrayBuffer());}
async function pack(o){const u=new TextEncoder().encode(JSON.stringify(o));if(g.CompressionStream){try{return 'z'+b64.to(await pipe(u,new CompressionStream('deflate-raw')));}catch(e){}}return 'j'+b64.to(u);}
async function unpack(s){let u=b64.from(s.slice(1));if(s[0]==='z')u=await pipe(u,new DecompressionStream('deflate-raw'));return JSON.parse(new TextDecoder().decode(u));}
function nearestIdx(C,ll,from=0){let bi=from,bd=Infinity;for(let i=from;i<Math.min(C.length,from+3000);i++){const d=hav(C[i],ll);if(d<bd){bd=d;bi=i;}}return bi;}
const MODMAP={'right':'R','left':'L','slight right':'SR','slight left':'SL','sharp right':'HR','sharp left':'HL','uturn':'U','straight':'S'};
function fromSteps(legs,C,cum){const out=[];let from=0;
  for(const leg of legs)for(const st of leg.steps||[]){
    const mv=st.maneuver||{},ty=mv.type;let k;
    if(['depart','arrive','new name','notification','exit roundabout','exit rotary','use lane'].includes(ty))continue;
    if(ty==='roundabout'||ty==='rotary')k='RB';
    else{k=MODMAP[mv.modifier];if(!k||k==='S')continue;if(ty==='continue'&&(k==='SR'||k==='SL'))continue;}
    const idx=nearestIdx(C,[mv.location[1],mv.location[0]],from);from=idx;
    const last=out[out.length-1];if(last&&cum[idx]-cum[last[0]]<15)continue;
    const name=(st.name||st.ref||'').slice(0,40);
    out.push(k==='RB'?[idx,k,name,mv.exit||0]:name?[idx,k,name]:[idx,k]);
  }
  out.push([C.length-1,'ARR']);return out;}
function geoTurns(C,cum){const out=[],n=C.length;
  for(let i=1;i<n-1;i++){let a=i;while(a>0&&cum[i]-cum[a]<20)a--;let b=i;while(b<n-1&&cum[b]-cum[i]<20)b++;
    if(cum[i]-cum[a]<8||cum[b]-cum[i]<8)continue;
    let d=bearing(C[i],C[b])-bearing(C[a],C[i]);d=((d+540)%360)-180;const ad=Math.abs(d);let k=null;
    if(ad>=150)k='U';else if(ad>=110)k=d>0?'HR':'HL';else if(ad>=50)k=d>0?'R':'L';else if(ad>=28)k=d>0?'SR':'SL';
    if(!k)continue;const last=out[out.length-1];
    if(last&&cum[i]-cum[last[0]]<30){if(ad>last[2])out[out.length-1]=[i,k,ad];continue;}
    out.push([i,k,ad]);}
  return out.map(m=>[m[0],m[1]]).concat([[n-1,'ARR']]);}
const TXT={R:'Gira a la derecha',L:'Gira a la izquierda',SR:'Mantente a la derecha',SL:'Mantente a la izquierda',HR:'Vuelta cerrada a la derecha',HL:'Vuelta cerrada a la izquierda',U:'Haz retorno',S:'Sigue derecho',RB:'En la glorieta',ARR:'Llegas a tu destino'};
const ANG={R:90,L:-90,SR:45,SL:-45,HR:135,HL:-135,U:180,S:0,RB:0,ARR:0};
const ORD=['','primera','segunda','tercera','cuarta','quinta','sexta','séptima','octava'];
function mText(m){const k=m[1],name=m[2];let t=TXT[k]||'Continúa';if(k==='RB'&&m[3])t+=ORD[m[3]]?`, toma la ${ORD[m[3]]} salida`:`, toma la salida ${m[3]}`;if(name&&k!=='ARR')t+=(k==='RB'?' hacia ':' en ')+name;return t;}
const lcFirst=s=>s.charAt(0).toLowerCase()+s.slice(1);
const fmtDist=d=>d<1000?`${Math.round(d/10)*10} m`:`${(d/1000).toFixed(d<10000?1:0)} km`;
const sayDist=d=>d<100?`${Math.round(d/10)*10} metros`:d<1000?`${Math.round(d/50)*50} metros`:`${(d/1000).toFixed(1).replace('.0','')} kilómetros`;
function pointAt(C,cum,s){let lo=0,hi=C.length-1;if(s<=0)return [C[0],bearing(C[0],C[1])];if(s>=cum[hi])return [C[hi],bearing(C[hi-1],C[hi])];while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m;}const t=(s-cum[lo])/((cum[hi]-cum[lo])||1);return [[C[lo][0]+t*(C[hi][0]-C[lo][0]),C[lo][1]+t*(C[hi][1]-C[lo][1])],bearing(C[lo],C[hi])];}
function offsetPt(p,brg,m){return [p[0]+m*Math.cos(brg*rad)/R/rad,p[1]+m*Math.sin(brg*rad)/(R*Math.cos(p[0]*rad))/rad];}
function parseTrack(txt,name){let line=[];
  if(/\.gpx$/i.test(name)||txt.includes('<gpx')){const x=new DOMParser().parseFromString(txt,'application/xml');let ns=x.getElementsByTagName('trkpt');if(!ns.length)ns=x.getElementsByTagName('rtept');line=[...ns].map(n=>[+n.getAttribute('lat'),+n.getAttribute('lon')]);}
  else if(/\.kml$/i.test(name)||txt.includes('<kml')){const x=new DOMParser().parseFromString(txt,'application/xml');const cs=[...x.getElementsByTagName('coordinates')].map(n=>n.textContent.trim().split(/\s+/).map(t=>t.split(',').map(Number)).filter(a=>a.length>=2&&!isNaN(a[0])&&!isNaN(a[1])).map(a=>[a[1],a[0]]));line=cs.sort((a,b)=>b.length-a.length)[0]||[];}
  else{const gj=JSON.parse(txt),gs=[];const walk=o=>{if(!o)return;if(o.type==='FeatureCollection')o.features.forEach(f=>walk(f.geometry));else if(o.type==='Feature')walk(o.geometry);else if(o.type==='LineString')gs.push(o.coordinates);else if(o.type==='MultiLineString')gs.push(o.coordinates.flat());};walk(gj);line=(gs.sort((a,b)=>b.length-a.length)[0]||[]).map(a=>[a[1],a[0]]);}
  return line.filter(p=>isFinite(p[0])&&isFinite(p[1]));}
function gpx(name,pts,wpts=[]){const e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Ruta fija" xmlns="http://www.topografix.com/GPX/1/1">\n${wpts.map(w=>`<wpt lat="${w[0][0]}" lon="${w[0][1]}"><name>${e(w[1])}</name></wpt>`).join('\n')}\n<trk><name>${e(name)}</name><trkseg>\n${pts.map(p=>`<trkpt lat="${p[0].toFixed(6)}" lon="${p[1].toFixed(6)}">${p[2]?`<time>${new Date(p[2]).toISOString()}</time>`:''}</trkpt>`).join('\n')}\n</trkseg></trk>\n</gpx>`;}
g.RF={hav,bearing,cumul,segInfo,simplify,enc,dec,pack,unpack,nearestIdx,fromSteps,geoTurns,mText,lcFirst,fmtDist,sayDist,pointAt,offsetPt,parseTrack,gpx,ANG};
})(window);
