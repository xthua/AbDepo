// Secondary structure ribbons from simplified, pre-oriented PDB assembly geometry.
const protein = (() => {
  const palette = [[10,157,156],[79,108,213],[57,180,215]];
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
  function draw(canvas,code,roll=0.55,tilt=0,turn=-0.27,zoom=1,fast=false) {
    const W=canvas.width,H=canvas.height,ctx=canvas.getContext('2d');
    const chains=read(code),s=Math.sin,c=Math.cos;
    const project=(x,y,z)=>{
      let y1=y*c(roll)-z*s(roll),z1=y*s(roll)+z*c(roll);
      let x1=x*c(tilt)+z1*s(tilt);
      return [x1*c(turn)-y1*s(turn),x1*s(turn)+y1*c(turn),z1*c(tilt)-x*s(tilt)];
    };
    let xmin=1e3,xmax=-1e3,ymin=1e3,ymax=-1e3,zmin=1e3,zmax=-1e3;
    const list=[];
    for(let n=0;n<chains.length;n++) {
      const points=chains[n].map(([x,y,z,u,v,w,type])=>{
        const [a,b,d]=project(x,y,z),[e,f,g]=project(u,v,w);
        xmin=Math.min(xmin,a);xmax=Math.max(xmax,a);ymin=Math.min(ymin,b);ymax=Math.max(ymax,b);zmin=Math.min(zmin,d);zmax=Math.max(zmax,d);
        return [a,b,d,e,f,g,type];
      });
      let prev;
      for(let i=0;i<points.length-1;i++){
        const P=points[i],Q=points[i+1],A=points[i-1]||P,B=points[i+2]||Q;
        if(Math.hypot(Q[0]-P[0],Q[1]-P[1],Q[2]-P[2])>6){prev=null;continue;}
        const steps=fast?1:3;
        for(let k=0;k<steps;k++){
          const f=k/steps, f2=f*f, f3=f2*f;
          const mix=j=>A[j]*(-f3+2*f2-f)*.5+P[j]*(1.5*f3-2.5*f2+1)+Q[j]*(-1.5*f3+2*f2+.5*f)+B[j]*(f3-f2)*.5;
          const x=mix(0),y=mix(1),z=mix(2),dx=mix(3),dy=mix(4),dz=mix(5);
          let width=P[6]===1?1.62:P[6]===2?1.36:0;
          if(P[6]===1&&Q[6]!==1)width=2.55*(1-f);
          const p=[x,y,z,dx*width,dy*width];
          if(prev) {
            const vx=x-prev[0],vy=y-prev[1],vz=z-prev[2];
            const nx=vy*dz-vz*dy,ny=vz*dx-vx*dz,nz=vx*dy-vy*dx;
            const lit=width?Math.abs((-nx*.28-ny*.48+nz*.83)/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)):0.67;
            list.push([(prev[2]+z)/2,prev,p,n,lit,!!(width||prev[3])]);
          }
          prev=p;
        }
      }
    }
    const sc=Math.min(W/(xmax-xmin+7),H/(ymax-ymin+7))*zoom;
    ctx.resetTransform();ctx.clearRect(0,0,W,H);
    ctx.setTransform(sc,0,0,sc,W/2-sc*(xmin+xmax)/2,H/2-sc*(ymin+ymax)/2);
    ctx.lineJoin=ctx.lineCap='round';
    list.sort((a,b)=>a[0]-b[0]);
    for(const [z,p,q,ch,l,broad] of list){
      const depth=(z-zmin)/(zmax-zmin),sat=.43+.45*l+.29*depth, shine=42*Math.pow(l,4)+Math.max(0,depth-.44)*29;
      const color='rgb('+palette[ch].map(v=>Math.min(255,Math.round(v*sat+shine))).join(',')+')';
      ctx.beginPath();
      if(broad){
        ctx.moveTo(p[0]-p[3],p[1]-p[4]);ctx.lineTo(p[0]+p[3],p[1]+p[4]);
        ctx.lineTo(q[0]+q[3],q[1]+q[4]);ctx.lineTo(q[0]-q[3],q[1]-q[4]);
        ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.lineWidth=.34;
      }else{
        ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.lineWidth=.78;
      }
      ctx.strokeStyle=color;ctx.stroke();
    }
  }
  const pics=new Map();
  function pic(code,small=false){
    const key=code+small;
    if(!pics.has(key)){
      const el=document.createElement('canvas');
      el.width=small?220:1250;el.height=small?166:650;
      draw(el,code,code==='8OPZ'?2.32:.83,0,small?-.59:-.28,1,small);
      pics.set(key,el.toDataURL('image/png'));
    }
    return pics.get(key);
  }
  function viewer(canvas,code){
    let angle,tilt,turn,zoom,drag=null,pending;
    const render=(fast=false)=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>draw(canvas,code,angle,tilt,turn,zoom,fast))};
    function reset(){angle=.83;tilt=0;turn=-.24;zoom=.92;render()}
    reset();
    canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,angle,tilt];canvas.setPointerCapture(e.pointerId)};
    canvas.onpointermove=e=>{if(drag){angle=drag[2]+(e.clientY-drag[1])*.013;tilt=drag[3]+(e.clientX-drag[0])*.012;render(true)}};
    canvas.onlostpointercapture=()=>{drag=null;render()};
    function control(action){
      if(action==='reset')return reset();
      if(action==='in'||action==='out')zoom=Math.min(2.5,Math.max(.45,zoom*(action==='in'?1.16:.86)));
      if(action==='left'||action==='right')tilt+=(action==='left'?-.18:.18);
      if(action==='up'||action==='down')angle+=(action==='up'?-.18:.18);
      render();
    }
    canvas.onkeydown=e=>{const cmd={ArrowDown:'down',ArrowUp:'up',ArrowRight:'right',ArrowLeft:'left','+':'in','-':'out','0':'reset'}[e.key];if(cmd){e.preventDefault();control(cmd)}};
    return control;
  }
  return {pic,viewer};
})();
