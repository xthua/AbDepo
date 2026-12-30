// Secondary structure ribbons from simplified, pre-oriented PDB assembly geometry.
const protein = (() => {
  // Each ribbon keeps its hue from the shaded underside to the lit edge.
  // Quantise the lighting once to avoid constructing thousands of CSS colours per frame.
  const palette = [
    [[10,31,93],[21,99,227],[84,171,255],[193,226,255]],
    [[4,54,74],[0,147,161],[42,215,201],[184,251,239]],
    [[47,28,107],[112,75,209],[169,136,252],[229,215,255]],
    // Display colours for C-alpha pLDDT, distinct from the chain palette.
    [[7,34,105],[1,80,199],[18,119,247],[153,210,255]],
    [[10,92,147],[40,174,226],[110,212,247],[205,246,255]],
    [[165,123,5],[229,190,21],[255,222,43],[255,244,165]],
    [[144,53,5],[235,98,10],[255,143,62],[255,202,160]]
  ].map(stops=>Array.from({length:256},(_,i)=>{
    const t=i/85, a=Math.min(2,Math.floor(t));
    return 'rgb('+stops[a].map((v,k)=>Math.round(v+(stops[a+1][k]-v)*(t-a))).join(',')+')';
  }));
  const shade=(ch,t)=>palette[ch][Math.round(255*Math.max(0,Math.min(1,t)))];
  const cache = new Map();
  function read(code) {
    if(cache.has(code))return cache.get(code);
    const chains=TRACES[code].map(str=>{
      const b=Uint8Array.from(atob(str),c=>c.charCodeAt(0)), data=new DataView(b.buffer), rows=[];
      for(let i=0;i<b.length;i+=10)rows.push([data.getInt16(i,true)/10,data.getInt16(i+2,true)/10,data.getInt16(i+4,true)/10,
        data.getInt8(i+6)/105,data.getInt8(i+7)/105,data.getInt8(i+8)/105,b[i+9]]);
      return rows;
    });
    cache.set(code,chains);
    return chains;
  }
  // Cache the original trace interpolation, independent of the viewing angle.
  const geometry=new Map();
  function segments(code,steps){
    const key=code+':'+steps;
    if(geometry.has(key))return geometry.get(key);
    const paths=read(code).map(points=>{
      const samples=[];
      const gap=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])>6;
      for(let i=0;i<points.length-1;i++){
        const P=points[i],Q=points[i+1];
        if(gap(P,Q)){samples.push(null);continue}
        const A=i&&!gap(points[i-1],P)?points[i-1]:P;
        const B=points[i+2]&&!gap(Q,points[i+2])?points[i+2]:Q;
        for(let k=0;k<steps;k++){
          const f=k/steps, f2=f*f, f3=f2*f;
          const mix=j=>A[j]*(-f3+2*f2-f)*.5+P[j]*(1.5*f3-2.5*f2+1)+Q[j]*(-1.5*f3+2*f2+.5*f)+B[j]*(f3-f2)*.5;
          let width=P[6]===1?1.62:P[6]===2?1.36:0;
          if(P[6]===1&&Q[6]!==1)width=2.55*(1-f);
          samples.push([mix(0),mix(1),mix(2),mix(3),mix(4),mix(5),width,f<.5?P[7]:Q[7]]);
        }
      }
      return samples;
    });
    geometry.set(key,paths);
    return paths;
  }
  let scratch;
  function draw(canvas,code,roll=0.55,tilt=0,turn=-0.27,zoom=1,fast=false) {
    const upgrade=!fast&&canvas.width<800&&canvas.height<800;
    const surface=upgrade?(scratch??=document.createElement('canvas')):canvas;
    if(upgrade){surface.width=canvas.width*2;surface.height=canvas.height*2}
    const W=surface.width,H=surface.height,ctx=surface.getContext('2d');
    const chains=segments(code,fast?1:4);
    const sr=Math.sin(roll),cr=Math.cos(roll),st=Math.sin(tilt),ct=Math.cos(tilt),su=Math.sin(turn),cu=Math.cos(turn);
    const project=(x,y,z)=>{
      const y1=y*cr-z*sr,z1=y*sr+z*cr,x1=x*ct+z1*st;
      return [x1*cu-y1*su,x1*su+y1*cu,z1*ct-x*st];
    };
    let xmin=1e3,xmax=-1e3,ymin=1e3,ymax=-1e3,zmin=1e3,zmax=-1e3;
    const list=[];
    for(let n=0;n<chains.length;n++) {
      let prev;
      for(const q of chains[n]){
        if(!q){prev=null;continue}
        const [x,y,z]=project(q[0],q[1],q[2]),[dx,dy,dz]=project(q[3],q[4],q[5]);
        xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);zmin=Math.min(zmin,z);zmax=Math.max(zmax,z);
        const p=[x,y,z,dx*q[6],dy*q[6],q[6]];
        if(prev) {
          const vx=x-prev[0],vy=y-prev[1],vz=z-prev[2];
          const broad=!!(q[6]||prev[5]);
          let lit=.22;
          if(broad){
            const nx=vy*dz-vz*dy,ny=vz*dx-vx*dz,nz=vx*dy-vy*dx;
            const scale=(nz<0?-1:1)/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
            const sun=Math.max(0,(-nx*.4-ny*.52+nz*.75)*scale);
            const spec=Math.max(0,(-nx*.21-ny*.28+nz*.936)*scale);
            lit=.37*sun+.20*spec**12;
          }
          const colour=q[7]==null?n:q[7]>=90?3:q[7]>=70?4:q[7]>=50?5:6;
          list.push([(prev[2]+z)/2,prev,p,colour,lit,broad]);
        }
        prev=p;
      }
    }
    const sc=Math.min(W/(xmax-xmin+7),H/(ymax-ymin+7))*zoom;
    ctx.resetTransform();ctx.clearRect(0,0,W,H);
    ctx.setTransform(sc,0,0,sc,W/2-sc*(xmin+xmax)/2,H/2-sc*(ymin+ymax)/2);
    ctx.lineJoin=ctx.lineCap='round';
    list.sort((a,b)=>a[0]-b[0]);
    // Draw connected highlights together. Overpainting every rounded segment
    // separately would leave a dark seam at each join along the narrow coils.
    const glints=[];
    function finishTube(){
      for(const [p,q,ch,tone] of glints){
        ctx.beginPath();ctx.moveTo(p[0]-.06,p[1]-.08);ctx.lineTo(q[0]-.06,q[1]-.08);
        ctx.lineWidth=.5;ctx.strokeStyle=shade(ch,tone+.095);ctx.stroke();
      }
      glints.length=0;
    }
    let slice=-Infinity;
    for(const [z,p,q,ch,l,broad] of list){
      if(!fast&&z>slice){finishTube();slice=z+2}
      const depth=(z-zmin)/(zmax-zmin||1),tone=.01+.30*depth+l*(.65+.50*depth);
      const color=shade(ch,tone);
      ctx.beginPath();
      if(broad){
        ctx.moveTo(p[0]-p[3],p[1]-p[4]);ctx.lineTo(p[0]+p[3],p[1]+p[4]);
        ctx.lineTo(q[0]+q[3],q[1]+q[4]);ctx.lineTo(q[0]-q[3],q[1]-q[4]);
        ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.lineWidth=Math.max(.15,1/sc);
      }else{
        ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.lineWidth=ch>=3?1.18:.78;
        if(!fast){
          ctx.strokeStyle=shade(ch,tone-.13);ctx.stroke();
          glints.push([p,q,ch,tone]);continue;
        }
      }
      ctx.strokeStyle=color;ctx.stroke();
    }
    finishTube();
    if(upgrade){
      const target=canvas.getContext('2d');
      target.resetTransform();target.clearRect(0,0,canvas.width,canvas.height);
      target.imageSmoothingQuality='high';target.drawImage(surface,0,0,canvas.width,canvas.height);
    }
  }
  const pics=new Map();
  function pic(code,small=false){
    const key=code+small;
    if(!pics.has(key)){
      const el=document.createElement('canvas');
      el.width=small?220:1250;el.height=small?166:650;
      draw(el,code,code==='8OPZ'?2.32:.83,0,small?-.59:-.28,1);
      pics.set(key,el.toDataURL('image/png'));
    }
    return pics.get(key);
  }
  const mounted=new WeakMap();
  function viewer(canvas,code,initial={}){
    mounted.get(canvas)?.destroy();
    const {roll=.83,tilt:startTilt=0,turn=-.24,zoom:startZoom=.92}=initial;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const oldTouch=canvas.style.touchAction;
    canvas.style.touchAction='pan-y pinch-zoom';
    let angle=roll,tilt=startTilt,zoom=startZoom;
    let pointer=null,coast=null,frame=0,removed=false;
    const attached=canvas.isConnected;
    function schedule(){
      if(!removed&&!frame)frame=requestAnimationFrame(paint);
    }
    function paint(now){
      frame=0;
      if(removed||attached&&!canvas.isConnected)return;
      if(coast&&motion.matches)coast=null;
      if(coast){
        // Integrate exponential friction in time, independent of the display frame rate.
        const dt=Math.max(0,now-coast.time),decay=Math.exp(-dt/86);
        angle+=coast.dy*86*(1-decay);tilt+=coast.dx*86*(1-decay);
        coast.dy*=decay;coast.dx*=decay;coast.time=now;
        if(Math.hypot(coast.dx,coast.dy)<.00010)coast=null;
      }
      draw(canvas,code,angle,tilt,turn,zoom,Boolean(coast||pointer?.moved));
      if(coast)schedule();
    }
    function down(e){
      if(pointer||!e.isPrimary||e.button!==0)return;
      coast=null;
      pointer={id:e.pointerId,originX:e.clientX,originY:e.clientY,angle,tilt,moved:false,history:[e]};
      canvas.setPointerCapture(e.pointerId);
    }
    function move(e){
      if(!pointer||pointer.id!==e.pointerId)return;
      const dx=e.clientX-pointer.originX,dy=e.clientY-pointer.originY;
      if(!pointer.moved&&e.pointerType==='touch'&&(Math.abs(dx)<7||Math.abs(dx)<Math.abs(dy)))return;
      if(!pointer.moved&&dx===0&&dy===0)return;
      pointer.moved=true;
      angle=pointer.angle+dy*.013;tilt=pointer.tilt+dx*.012;
      const h=pointer.history;
      h.push(e);while(h.length>2&&e.timeStamp-h[0].timeStamp>72)h.shift();
      schedule();
    }
    function finish(e){
      if(pointer?.id!==e.pointerId)return;
      if(e.type==='pointerup'&&pointer.moved&&!motion.matches){
        const h=pointer.history,a=h[0],b=h[h.length-1];
        const dt=Math.max(12,b.timeStamp-a.timeStamp);
        if(e.timeStamp-b.timeStamp<60&&dt<110){
          const dx=(b.clientX-a.clientX)*.012/dt,dy=(b.clientY-a.clientY)*.013/dt;
          const gain=Math.min(1,.009/Math.hypot(dx,dy));
          coast={time:performance.now(),dx:dx*gain,dy:dy*gain};
        }
      }
      pointer=null;schedule();
    }
    function release(){
      const id=pointer?.id;
      pointer=null;coast=null;
      if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
    }
    function control(action){
      if(removed)return;
      release();
      if(action==='reset'){angle=roll;tilt=startTilt;zoom=startZoom}
      if(action==='in'||action==='out')zoom=Math.min(2.5,Math.max(.45,zoom*(action==='in'?1.16:.86)));
      if(action==='left'||action==='right')tilt+=(action==='left'?-.18:.18);
      if(action==='up'||action==='down')angle+=(action==='up'?-.18:.18);
      schedule();
    }
    function key(e){
      if(e.ctrlKey||e.altKey||e.metaKey)return;
      const cmd={ArrowDown:'down',ArrowUp:'up',ArrowRight:'right',ArrowLeft:'left','+':'in','=':'in','-':'out','0':'reset'}[e.key];
      if(cmd){e.preventDefault();control(cmd)}
    }
    const events={pointerdown:down,pointermove:move,pointerup:finish,pointercancel:finish,lostpointercapture:finish,keydown:key};
    for(const [event,fn] of Object.entries(events))canvas.addEventListener(event,fn);
    control.destroy=()=>{
      if(removed)return;
      removed=true;cancelAnimationFrame(frame);
      for(const [event,fn] of Object.entries(events))canvas.removeEventListener(event,fn);
      release();canvas.style.touchAction=oldTouch;mounted.delete(canvas);
    };
    mounted.set(canvas,control);
    schedule();
    return control;
  }
  // Use a separate key for each mounted AlphaFold Server trace.
  function registerTrace(code,points){
    if(!/^AFS-SEQ[0-9]{3}(-preview)?$/.test(code))throw Error('Invalid trace key');
    function clear(){
      cache.delete(code);
      for(const n of [1,4])geometry.delete(code+':'+n);
    }
    clear();
    cache.set(code,[points]);
    return clear;
  }
  return {pic,viewer,draw,registerTrace};
})();
