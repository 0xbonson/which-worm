// Schematic pen and ink illustrations. Normal offsets follow a cubic centreline.
// Individual specks and tissue curves stay fixed in specimen coordinates.
function drawPlate(canvas) {
  const g=canvas.getContext('2d');
  let seed=790021;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tau=Math.PI*2;
  canvas.width=2400; canvas.height=700;
  g.scale(2,2);
  function dot(x,y,r,c) {
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
  }
  function stroke(coords,c,w) {
    g.beginPath();g.moveTo(...coords[0]);for(let i=1;i<coords.length;i++)g.lineTo(...coords[i]);
    g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  function animal(ctrl,radius,rgb,light) {
    let raw=[];
    for(let k=0;k<ctrl.length-1;k+=3) for(let i=0;i<300;i++){
      let u=i/300,v=1-u;
      raw.push([0,1].map(j=>ctrl[k][j]*v**3+3*v*v*u*ctrl[k+1][j]+3*v*u*u*ctrl[k+2][j]+u**3*ctrl[k+3][j]))
    }
    const pts=[raw[0]];
    for(const p of raw){const last=pts.at(-1);if(Math.hypot(p[0]-last[0],p[1]-last[1])>1.1)pts.push(p)}
    const body=pts.map(([x,y],i)=>{
      const a=pts[Math.max(0,i-2)],b=pts[Math.min(pts.length-1,i+2)];
      const theta=Math.atan2(b[1]-a[1],b[0]-a[0]),t=i/(pts.length-1);
      const width=radius*(.53+.47*Math.min(t*5,1))*Math.min(1,Math.sqrt(t*85))*Math.min(1,((1-t)*4.1)**.79)*(1+.028*Math.sin(t*17));
      return {x,y,nx:-Math.sin(theta)*width,ny:Math.cos(theta)*width}
    });
    const loc=(i,h)=>{const {x,y,nx,ny}=body[i];return [x+nx*h,y+ny*h]};
    function strand(fn,alpha,w,color=rgb,lo=0,hi=1) {
      const points=[];
      for(let i=Math.floor(body.length*lo);i<body.length*hi;i++) points.push(loc(i,fn(i/body.length)));
      stroke(points,'rgba('+color+','+alpha+')',w)
    }
    const shape=[...body.map((_,i)=>loc(i,-1)),...body.map((_,i)=>loc(i,1)).reverse()];
    g.beginPath();for(const p of shape)g.lineTo(...p);g.closePath();g.fillStyle='rgba('+rgb+',.12)';g.fill()
    
    for(let i=-30;i<=30;i++)strand(()=>i/30,.032+Math.pow(Math.abs(i)/30,4)*.41,1.46);
    for(let i=1;i<body.length-1;i++){
      if(i%3===1)stroke([loc(i,-1),loc(i+1,0),loc(i,1)],'rgba('+light+',.38)',.67);
      for(let j=0;j<13;j++)dot(...loc(i,rand()*2-1),rand()*.83,'rgba('+light+','+rand()*.65+')')
    }
    for(const sign of [-1,1]){
      strand(()=>sign,.86,1.3,light);strand(()=>sign*.88,.4,.9);
      strand(t=>sign*(.64+.02*Math.cos(76*t)),.5,1.4);
      for(let i=0;i<9;i++){const z=rand()*7;strand(t=>sign*(.43+.16*Math.sin(z+t*34)+.05*Math.cos(96*t)),.14,.62,light,.16,.89)}
    }
    strand(t=>.16*Math.sin(t*48),.55,2,light,0,.87);
    strand(t=>.12*Math.sin(t*46),.20,7,rgb,.12,.92);
    for(let j=0;j<83;j++){
      let i=Math.floor(body.length*(.13+.65*rand())),r=1+rand()**3*5.1;
      const [x,y]=loc(i,(rand()-.5)*1.03);
      g.beginPath();g.arc(x,y,r,0,tau);g.strokeStyle='rgba('+light+',.48)';g.lineWidth=.65;g.stroke();dot(x,y,r*.68,"#fffaea88")
    }
    for(let i=0;i<130;i++){
      const p=loc(Math.floor(rand()*body.length),rand()*1.8-.9);
      dot(...p,rand()*1.55,'rgba('+light+',.64)')
    }
    for(let f of [.059,.14]){
      const [x,y]=loc(Math.floor(body.length*f),0);
      dot(x,y,7,'rgba('+rgb+',.65)');dot(x,y,4,'#fffaea')
    }
  }
  animal([[568,184],[482,161],[505,48],[402,57],[294,66],[350,311],[183,284],[57,264],[134,77],[13,95]],28,'10,117,110','6,59,57');
  animal([[632,168],[715,167],[711,294],[806,289],[951,281],[838,45],[1003,63],[1108,74],[1065,247],[1191,246]],28,'211,77,34','115,42,17');
  g.lineCap='round';g.lineWidth=1.9;
  for(const d of ['M183 115Q205 171 193 239M186 226L193 240L202 229','M1013 235Q995 186 1007 105M996 118L1007 104L1012 120']){
    g.strokeStyle='#253331';g.stroke(new Path2D(d))
  }
}
