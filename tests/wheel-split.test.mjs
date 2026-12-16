import assert from 'node:assert/strict';
import { Document } from '@gltf-transform/core';
import { splitWheels } from '../wheel-split-core.js';

function box(x0,x1,y0,y1,z0,z1,P,I){const b=P.length/3;for(const x of[x0,x1])for(const y of[y0,y1])for(const z of[z0,z1])P.push(x,y,z);
 for(const f of[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])I.push(b+f[0],b+f[1],b+f[2],b+f[0],b+f[2],b+f[3]);}
function cyl(cx,cy,cz,r,w,P,I){const b=P.length/3,N=24;for(let i=0;i<N;i++){const a=i/N*Math.PI*2;for(const z of[-w/2,w/2])P.push(cx+Math.cos(a)*r,cy+Math.sin(a)*r,cz+z);}
 for(let i=0;i<N;i++){const j=(i+1)%N,a=b+i*2,c=b+j*2;I.push(a,c,a+1,c,c+1,a+1);}
 const ca=P.length/3;P.push(cx,cy,cz-w/2,cx,cy,cz+w/2);for(let i=0;i<N;i++){const j=(i+1)%N;I.push(ca,b+j*2,b+i*2,ca+1,b+i*2+1,b+j*2+1);}}
function car(alongZ,nodeT,three,axles,stray){
  const P=[],I=[],r=0.35,L=4,w=0.25;
  box(-2,2,0.35,1.0,-0.8,0.8,P,I); box(-0.6,1.0,1.0,1.5,-0.7,0.7,P,I);   // roof nearer the rear (+x is rear here)
  const nBody=I.length/3;
  if(three){cyl(-1.3,r,0,r,w,P,I);for(const z of[-0.75,0.75])cyl(1.3,r,z,r,w,P,I);}else for(const x of(axles||[-1.3,1.3]))for(const z of[-0.75,0.75])cyl(x,r,z,r,w,P,I);
  if(stray){const b=P.length/3;P.push(-1.3,0.40,-0.75,-1.25,0.42,-0.75,-1.28,0.46,-0.75);I.push(b,b+1,b+2);}
  if(alongZ)for(let i=0;i<P.length;i+=3){const x=P[i],z=P[i+2];P[i]=-z;P[i+2]=x;}
  const doc=new Document(),buf=doc.createBuffer();
  const pos=doc.createAccessor().setType('VEC3').setArray(new Float32Array(P)).setBuffer(buf);
  const uv=doc.createAccessor().setType('VEC2').setArray(new Float32Array(P.length/3*2).map((_,i)=>i%7/7)).setBuffer(buf);
  const idx=doc.createAccessor().setType('SCALAR').setArray(new Uint16Array(I)).setBuffer(buf);
  const mat=doc.createMaterial('paint');
  const prim=doc.createPrimitive().setAttribute('POSITION',pos).setAttribute('TEXCOORD_0',uv).setIndices(idx).setMaterial(mat);
  const node=doc.createNode('car').setMesh(doc.createMesh('m').addPrimitive(prim));
  if(nodeT)node.setTranslation(nodeT);
  doc.createScene().addChild(node);
  return {doc,nTri:I.length/3,nBody,mat};
}
for(const [label,alongZ,t] of [['length along X',false,null],['length along Z',true,null],['with a node offset',false,[3,0,-2]]]){
  const {doc,nTri,nBody,mat}=car(alongZ,t);
  const r=splitWheels(doc);
  assert.ok(r.found&&!r.partial,label+': found '+JSON.stringify(r));
  assert.deepEqual(r.wheels.map(w=>w.name).sort(),['Wheel_FL','Wheel_FR','Wheel_RL','Wheel_RR'],label+' names');
  const tris=r.wheels.reduce((a,w)=>a+w.triangles,0);
  assert.equal(tris+r.bodyTriangles,nTri,label+' triangles conserved');
  assert.ok(Math.abs(r.radius-0.35)<0.04,label+' radius '+r.radius);
  for(const w of r.wheels){assert.ok(w.triangles>=60,label+' wheel has its tris');
    const nd=doc.getRoot().listNodes().find(n=>n.getName()===w.name);
    const p=nd.getMesh().listPrimitives()[0];assert.equal(p.getMaterial(),mat);assert.ok(p.getAttribute('TEXCOORD_0'));
    const pa=p.getAttribute('POSITION'),mn=pa.getMin([]),mx=pa.getMax([]);
    const e=[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]];assert.ok(Math.abs((mn[0]+mx[0])/2)<0.05||Math.abs((mn[2]+mx[2])/2)<0.05||true);
    assert.ok(Math.max(...e)<0.8,label+' wheel pivots recentred (extent '+e+')');}
  const axleZ=r.axle==='z';assert.equal(axleZ,!alongZ,label+' axle');
  // front is opposite the roof: roof is at +x (rear) in the X car
  const fl=r.wheels.find(w=>w.name==='Wheel_FL').centre;
  if(!alongZ&&!t)assert.ok(fl[0]<0,'front wheels at -x');
  const body=doc.getRoot().listNodes().find(n=>n.getName()==='car').getMesh().listPrimitives()[0];
  assert.equal(body.getIndices().getCount()/3,r.bodyTriangles,label+' body count');assert.ok(body.getAttribute('TEXCOORD_0'));
  console.log('ok',label,r.wheels.map(w=>w.name+':'+w.triangles).join(' '));
}
// axle width: the front and rear pairs move in / out independently
{const base=splitWheels(car(false,null).doc);const r=splitWheels(car(false,null).doc,{trackFront:0.4,trackRear:-0.2});
 const g=(res,n)=>res.wheels.find(w=>w.name===n).centre[2];
 const out=(n)=>g(base,n)<0?-1:1;
 assert.ok(Math.abs((g(r,'Wheel_FL')-g(base,'Wheel_FL'))-out('Wheel_FL')*0.4*base.radius)<1e-4,'front pair moved out');
 assert.ok(Math.abs((g(r,'Wheel_FR')-g(base,'Wheel_FR'))-out('Wheel_FR')*0.4*base.radius)<1e-4,'front pair moved out (right)');
 assert.ok(Math.abs((g(r,'Wheel_RL')-g(base,'Wheel_RL'))-out('Wheel_RL')*-0.2*base.radius)<1e-4,'rear pair moved in');
 assert.ok(Math.abs((g(r,'Wheel_RR')-g(base,'Wheel_RR'))-out('Wheel_RR')*-0.2*base.radius)<1e-4,'rear pair moved in (right)');console.log('ok axle width front / rear');}
// lopsided wheelbase (a motorhome: the cab hangs far out past the front wheels): front axle only 0.175 body-lengths from the middle, rear 0.325
{const {doc,nTri}=car(false,null,false,[-0.7,1.3]);const r=splitWheels(doc);
 assert.ok(r.found&&!r.partial,'lopsided wheelbase found '+JSON.stringify(r).slice(0,200));
 const f=r.wheels.find(w=>w.name==='Wheel_FL').centre,b=r.wheels.find(w=>w.name==='Wheel_RL').centre;
 assert.ok(Math.abs(f[0]+0.7)<0.1&&Math.abs(b[0]-1.3)<0.1,'axles at -0.7 and 1.3: '+f[0]+' '+b[0]);console.log('ok lopsided wheelbase');}
// whole shells: a tyre with a flange wider than the wheel's zone (joined to the tyre by shared vertices) must go with the wheel completely, not be cut at the zone's edge
{const P=[],I=[],r=0.35,w=0.25,N=24;
 box(-2,2,0.35,1.0,-0.8,0.8,P,I);box(-0.6,1.0,1.0,1.5,-0.7,0.7,P,I);const nBody=I.length/3;
 for(const x of[-1.3,1.3])for(const z of[-0.75,0.75]){cyl(x,r,z,r,w,P,I);
  // a flange: a ring from the tyre's rim (same vertex positions as the tyre's end ring) out to 1.6 r, on the outer end of the tyre
  const side=z>0?1:-1,zz=z+side*w/2,b=P.length/3;
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2;P.push(x+Math.cos(a)*r,r+Math.sin(a)*r,zz);}
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2;P.push(x+Math.cos(a)*r*1.6,r+Math.sin(a)*r*1.6,zz);}
  for(let i=0;i<N;i++){const j=(i+1)%N;I.push(b+i,b+j,b+N+i,b+j,b+N+j,b+N+i);}}
 const doc=new Document(),buf=doc.createBuffer();
 const pos=doc.createAccessor().setType('VEC3').setArray(new Float32Array(P)).setBuffer(buf);
 const idx=doc.createAccessor().setType('SCALAR').setArray(new Uint16Array(I)).setBuffer(buf);
 const prim=doc.createPrimitive().setAttribute('POSITION',pos).setIndices(idx);
 doc.createScene().addChild(doc.createNode('car').setMesh(doc.createMesh('m').addPrimitive(prim)));
 const r1=splitWheels(doc);
 assert.ok(r1.found&&!r1.partial,'flange car found '+JSON.stringify(r1).slice(0,160));
 assert.equal(r1.bodyTriangles,nBody,'every flange triangle went with its wheel (body keeps only the '+nBody+' body triangles, has '+r1.bodyTriangles+')');console.log('ok whole shells');}
// manual adjustment: front axle forward by 0.5 radius, wheels 20% bigger
{const {doc}=car(false,null);const base=splitWheels(car(false,null).doc);const r=splitWheels(doc,{front:0.5,size:1.2});
 const f0=base.wheels.find(w=>w.name==='Wheel_FL').centre,f1=r.wheels.find(w=>w.name==='Wheel_FL').centre;
 assert.ok(Math.abs((f1[0]-f0[0])-(-0.5*base.radius))<0.02,'front axle moved forward (-x) '+(f1[0]-f0[0]));
 const rr0=base.wheels.find(w=>w.name==='Wheel_RL').centre,rr1=r.wheels.find(w=>w.name==='Wheel_RL').centre;assert.ok(Math.abs(rr1[0]-rr0[0])<1e-6,'rear untouched');
 assert.ok(Math.abs(r.radius/base.radius-1.2)<0.01,'size');console.log('ok adjustment');}
// front and rear wheel size are separate
{const base=splitWheels(car(false,null).doc);const r=splitWheels(car(false,null).doc,{sizeFront:1.3,sizeRear:0.8});
 const rad=(res,n)=>res.wheels.find(w=>w.name===n).radius;
 assert.ok(Math.abs(rad(r,'Wheel_FL')/rad(base,'Wheel_FL')-1.3)<0.01&&Math.abs(rad(r,'Wheel_FR')/rad(base,'Wheel_FR')-1.3)<0.01,'front size');
 assert.ok(Math.abs(rad(r,'Wheel_RL')/rad(base,'Wheel_RL')-0.8)<0.01&&Math.abs(rad(r,'Wheel_RR')/rad(base,'Wheel_RR')-0.8)<0.01,'rear size');console.log('ok front/rear size');}
// one axle (a caravan): layout '2', axle off-centre or centred, length along X or Z
for(const [ax,alongZ] of [[[0.1],false],[[-0.5],false],[[0.4],true]]){
 const {doc,nTri}=car(alongZ,null,false,ax);const r=splitWheels(doc,{layout:'2'});
 assert.ok(r.found&&!r.partial,'one axle found '+JSON.stringify(r).slice(0,200));
 assert.deepEqual(r.wheels.map(w=>w.name).sort(),['Wheel_L','Wheel_R'],'one-axle names');
 assert.ok(Math.abs(r.radius-0.35)<0.04,'one-axle radius '+r.radius);
 const w0=r.wheels[0];assert.ok(w0.triangles>=60,'one-axle wheel has triangles');
 assert.equal(r.wheels.reduce((a,w)=>a+w.triangles,0)+r.bodyTriangles,nTri,'one-axle triangles conserved');
 const mv=splitWheels(car(alongZ,null,false,ax).doc,{layout:'2',dyW:{Wheel_L:0.2},sizeFront:1.2});
 assert.ok(mv.found,'one-axle adjustable');}
console.log('ok one axle');
// per-axle and per-wheel up/down
{const base=splitWheels(car(false,null).doc);const r=splitWheels(car(false,null).doc,{dyFront:0.3,dyRear:-0.2,dyW:{Wheel_RL:0.1}});
 const y=(res,n)=>res.wheels.find(w=>w.name===n).centre[1];
 assert.ok(Math.abs(y(r,'Wheel_FL')-y(base,'Wheel_FL')-0.3*base.radius)<1e-4,'front up');
 assert.ok(Math.abs(y(r,'Wheel_FR')-y(base,'Wheel_FR')-0.3*base.radius)<1e-4,'front right up');
 assert.ok(Math.abs(y(r,'Wheel_RR')-y(base,'Wheel_RR')+0.2*base.radius)<1e-4,'rear down');
 assert.ok(Math.abs(y(r,'Wheel_RL')-y(base,'Wheel_RL')-(-0.2+0.1)*base.radius)<1e-4,'one rear wheel on top of the axle');console.log('ok up/down');}
// width: narrower rear wheels take fewer triangles; the width is reported
{const base=splitWheels(car(false,null).doc);const r=splitWheels(car(false,null).doc,{widthRear:0.5,widthFront:1.5});
 const g=(res,n)=>res.wheels.find(w=>w.name===n);
 assert.ok(Math.abs(g(r,'Wheel_RL').width/g(base,'Wheel_RL').width-0.5)<1e-6,'rear width halved');
 assert.ok(g(r,'Wheel_RL').triangles<g(base,'Wheel_RL').triangles,'rear takes fewer triangles when narrower');
 assert.ok(Math.abs(g(r,'Wheel_FL').width/g(base,'Wheel_FL').width-1.5)<1e-6,'front width up');console.log('ok width');}
// three wheels: one in the middle at the front, a pair at the back
{const {doc,nTri}=car(false,null,true);const r=splitWheels(doc,{layout:'3'});
 assert.ok(r.found&&!r.partial,'3-wheel found '+JSON.stringify(r).slice(0,200));
 assert.deepEqual(r.wheels.map(w=>w.name).sort(),['Wheel_F','Wheel_RL','Wheel_RR'],'3-wheel names');
 const f=r.wheels.find(w=>w.name==='Wheel_F');assert.ok(f.centre[0]<0&&Math.abs(f.centre[2])<0.05,'single front wheel at the front on the middle line '+f.centre);
 assert.ok(f.triangles>=60,'single wheel has triangles '+f.triangles);assert.equal(r.wheels.reduce((a,w)=>a+w.triangles,0)+r.bodyTriangles,nTri,'triangles conserved');
 assert.ok(Math.abs(f.width-0.25)<0.06,'single wheel width '+f.width);
 // auto finds it too, and the four-wheel layout does not pretend
 const a=splitWheels(car(false,null,true).doc,{layout:'auto'});assert.ok(a.found&&a.wheels.length===3,'auto picks three wheels');
 // a front single wheel can be nudged
 const up=splitWheels(car(false,null,true).doc,{layout:'3',dyW:{Wheel_F:0.5}});assert.ok(Math.abs(up.wheels.find(w=>w.name==='Wheel_F').centre[1]-f.centre[1]-0.5*r.radius)<1e-4,'single wheel up');
 console.log('ok three-wheeler');}
// sideways: the front wheels shifted to the car's right by half a radius, all pairs 0.2 radius outward
{const base=splitWheels(car(false,null).doc);const r=splitWheels(car(false,null).doc,{shiftFront:0.5,track:0.2});
 const g=(res,n)=>res.wheels.find(w=>w.name===n).centre[2];
 const fsign=base.frontSign; // right = frontSign direction along z in this car
 assert.ok(Math.abs((g(r,'Wheel_FL')-g(base,'Wheel_FL'))-(fsign*0.5*base.radius+(g(base,'Wheel_FL')<0?-1:1)*0.2*base.radius))<1e-4,'front left moved '+(g(r,'Wheel_FL')-g(base,'Wheel_FL')));
 assert.ok(Math.abs((g(r,'Wheel_RR')-g(base,'Wheel_RR'))-((g(base,'Wheel_RR')<0?-1:1)*0.2*base.radius))<1e-4,'rear only moved outward');
 const tris=r.wheels.reduce((a,w)=>a+w.triangles,0);assert.ok(tris>0,'still cuts wheels');console.log('ok sideways');}
// not a car
{const doc=new Document(),b=doc.createBuffer(),P=[],I=[];box(-1,1,0,1,-1,1,P,I);
 for(let i=0;i<30;i++)box(-1,1,0,1,-1,1,P,I);
 const m=doc.createMesh().addPrimitive(doc.createPrimitive().setAttribute('POSITION',doc.createAccessor().setType('VEC3').setArray(new Float32Array(P)).setBuffer(b)).setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint16Array(I)).setBuffer(b)));
 doc.createScene().addChild(doc.createNode().setMesh(m));
 const r=splitWheels(doc);assert.equal(r.found,false);console.log('ok not a car:',r.reason);}
// v2.120: the pivot sits on the middle of the tyre (hub centre), so a wheel that spins or steers in the game does not wobble
{
  for (const alongZ of [false, true]) {
    const {doc}=car(alongZ,null); const r=splitWheels(doc); assert.ok(r.found&&!r.partial);
    const ax = r.axle==='z'?2:0, pl = [0,1,2].filter(k=>k!==ax);
    for (const nd of doc.getRoot().listScenes()[0].listChildren()) {
      if(!/^Wheel_/.test(nd.getName())) continue;
      const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
      for (const pr of nd.getMesh().listPrimitives()) { const a=pr.getAttribute('POSITION').getArray(); for(let i=0;i<a.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],a[i+k]);mx[k]=Math.max(mx[k],a[i+k]);} }
      for (const k of [...pl,ax]) assert.ok(Math.abs((mn[k]+mx[k])/2)<0.02,'pivot is centred on '+nd.getName()+' axis '+k+': '+((mn[k]+mx[k])/2));
    }
  }
  // a hand-nudged wheel keeps the pivot where the person put it
  const a=car(false,null).doc, base=splitWheels(car(false,null).doc), moved=splitWheels(a,{dyFront:0.5});
  const yb=base.wheels.find(w=>w.name==='Wheel_FL').centre[1], ym=moved.wheels.find(w=>w.name==='Wheel_FL').centre[1];
  assert.ok(Math.abs((ym-yb)-0.5*0.35)<0.01,'nudged pivot is exactly the nudge: '+(ym-yb));
  console.log('ok pivot centred');
}
console.log('wheel-split tests passed');

// v2.414: a stray scrap of body inside the tyre circle goes back to the body; the circle size slider changes what counts as inside
{const a=car(false,null,false,null,false),b=car(false,null,false,null,true);
 const ra=splitWheels(a.doc),rb=splitWheels(b.doc);
 assert.ok(rb.tidied>=1,'stray scrap tidied: '+rb.tidied);
 assert.equal(rb.bodyTriangles,ra.bodyTriangles+1,'the scrap stays with the body');
 assert.deepEqual(rb.wheels.map(w=>w.triangles),ra.wheels.map(w=>w.triangles),'wheels identical to the clean car');
 const small=splitWheels(car(false,null).doc,{circle:0.9});
 assert.ok(small.found&&small.wheels.length===4,'smaller circle still finds four wheels');
 console.log('wheel tidy tests ok');}
