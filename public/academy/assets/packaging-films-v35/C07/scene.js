/* C07 original teaching reconstruction. Circuit geometry is illustrative.
 * Every response trace is taken directly from the locked analytic CSV rows.
 * No factory imagery, extracted layout, supplier rating or hardware signoff. */
(()=>{'use strict';
const KEYS=['mission','boundaries','rail-budget','dc-return','dc-revision','budget-accounting','target-impedance','load-profile','rlc-model','loop-inductance','effective-capacitance','self-resonance','network-impedance','state-equations','reference-state','remote-bank','placement-only','lower-loop','pulse-release','frequency-mask','cap-corner','nominal-trap','sharing-map','overcurrent','unequal-sharing','current-density','thermal-coupling','measurement','review','handoff'];
const IDS=['remote_bank','placement_only','lower_loop_design','nameplate_mistake','lower_capacitance_corner'];
const C={bg:'#081522',panel:'#102538',ink:'#ecf2f6',muted:'#aac3d2',mint:'#8ee1c7',gold:'#edbf80',red:'#f39e89',blue:'#8cb9ec',purple:'#c3a7ed'};
const CASE_LABELS=['Remote bank','Placement only','Lower loop','Wrong nominal C','C = 5 µF corner'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function validateScript(d){
 if(!['C07','C07-long'].includes(d?.id)||d.durationSeconds!==(d.id==='C07'?300:900)||d.cues.length!==d.durationSeconds/30)throw Error('Invalid C07 timeline');
 for(const[i,c]of d.cues.entries())if(!KEYS.includes(c.key)||c.start!==30*i||c.end!==30*(i+1)||c.visual?.diagram?.type!=='lumped-pdn-circuit-teaching-reconstruction')throw Error('Invalid C07 chapter '+c.key);
 if(d.scenario?.dc?.newBaselineDrop_mV!==20||d.scenario.budget.targetImpedance_mOhm!==7.5||d.scenario.cases?.length!==5)throw Error('Frozen C07 scenario required');
 return d.scenario;
}
function prepareModels(models){
 const out={};
 for(const id of IDS){const m=models?.[id];if(!m)throw Error('Missing CSV model '+id);out[id]={};
  for(const kind of ['step','pulse','impedance']){const a=m[kind];if(!Array.isArray(a)||a.length!==({step:10002,pulse:10004,impedance:3001}[kind])||a.some(r=>r.length!==(kind==='impedance'?4:5)||r.some(v=>!Number.isFinite(v))))throw Error('Invalid CSV rows '+id+'/'+kind);out[id][kind]=a;}
  const step=out[id].step,pulse=out[id].pulse,z=out[id].impedance;let peak=step[0],minimum=pulse[0],localZ=z[0];
  for(const r of step)if(r[4]>peak[4])peak=r;
  for(const r of pulse)if(r[4]<minimum[4])minimum=r;
  for(const r of z)if(r[0]<=1e7&&r[3]>localZ[3])localZ=r;
  out[id].metrics={peakMv:peak[4]*1e3,peakNs:peak[0]*1e9,totalMv:20+peak[4]*1e3,pulseMinMv:minimum[4]*1e3,z100MHzMilliOhm:z[z.length-1][3]*1e3,localPeakMHz:localZ[0]/1e6,localPeakMilliOhm:localZ[3]*1e3,eventScreen:peak[4]<=.015?'PASS':'FAIL',frequencyScreen:z.some(r=>r[3]>.0075)?'FAIL':'PASS'};
 }
 return out;
}
function validateContacts(contacts){
 if(!Array.isArray(contacts)||contacts.length!==48||new Set(contacts.map(p=>p.padId)).size!==48)throw Error('C04 exact map required');
 const count=f=>contacts.filter(f).length;
 if(count(p=>p.net==='VDD_CORE')!==8||count(p=>p.net==='VDD_IO')!==4||count(p=>p.net==='VSS')!==8||count(p=>p.siteClass==='signal')!==20||count(p=>p.siteClass==='keepout')!==4||count(p=>p.siteClass==='reserved-no-bump')!==4)throw Error('Contact allocations changed');
 for(const p of contacts)if(p.localXmm!==(p.column.charCodeAt(0)-65-3.5)*.25||p.localYmm!==(p.row-3.5)*.25)throw Error('C04 coordinate mismatch');
 return contacts;
}
function viewAt(d,t){t=clamp(Number(t)||0,0,d.durationSeconds);const i=Math.min(d.cues.length-1,Math.floor(Math.min(t,d.durationSeconds-1e-6)/30)),c=d.cues[i],key=c.key;return{time:t,index:i,key,p:(t-c.start)/30,station:c.visual.station,shot:c.visual.shot,profile:['sharing-map','overcurrent','current-density'].includes(key)?'contacts':['unequal-sharing','thermal-coupling'].includes(key)?'branches':key==='remote-bank'?'remote':key==='placement-only'?'comparison':key==='lower-loop'?'lowercompare':'pdn'};}
function create({canvas,sceneCanvas,script,models,contacts}={}){
 const T=window.THREE,s=validateScript(script),data=prepareModels(models),sites=validateContacts(contacts);if(!T||!canvas||!sceneCanvas)throw Error('Three.js and two canvases required');
 canvas.width=1280;canvas.height=720;const ctx=canvas.getContext('2d');const renderer=new T.WebGLRenderer({canvas:sceneCanvas,antialias:true,preserveDrawingBuffer:true});renderer.setSize(620,452,false);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=true;
 const scene=new T.Scene();scene.background=new T.Color(C.bg);const camera=new T.PerspectiveCamera(37,620/452,.02,200);const owned=new Set(),groups={},labels=[];let state=null,disposed=false,ink=[],plotLedger=[],layoutWarnings=[];
 const own=o=>(owned.add(o),o),mat=(color,metal=.4,rough=.36)=>own(new T.MeshStandardMaterial({color,metalness:metal,roughness:rough}));
 const M={base:mat('#132d41'),board:mat('#285b63'),silicon:mat('#7775ae',.5),copper:mat('#dba677',.8,.26),silver:mat('#bbccd6',.7,.3),mint:mat('#81d1b6',.35),red:mat('#da8c79',.25),blue:mat('#7db2dc',.3),purple:mat('#b399d7',.3),dark:mat('#2a4255'),white:mat('#d8e0df',.15)};
 const cube=own(new T.BoxGeometry(1,1,1)),cylinder=own(new T.CylinderGeometry(1,1,1,18));
 const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
 const box=(g,w,h,d,x,y,z,m=M.base)=>{const o=new T.Mesh(cube,m);o.scale.set(w,h,d);o.position.set(x,y,z);g.add(o);return o;};
 function wire(g,points,r=.06,m=M.copper){const h=group(g);for(let i=1;i<points.length;i++){const a=new T.Vector3(...points[i-1]),b=new T.Vector3(...points[i]),v=b.clone().sub(a),o=new T.Mesh(cylinder,m);o.scale.set(r,v.length(),r);o.position.copy(a.add(b).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());h.add(o);}return h;}
 function label(g,txt,x,y,z,color=C.mint){const l={g,txt,p:new T.Vector3(x,y,z),color};labels.push(l);return l;}
 const profile=n=>(groups[n]=group(scene));
 scene.add(new T.HemisphereLight('#e5efff','#405e73',2.7));const sun=new T.DirectionalLight('#fff0d6',4.8);sun.position.set(-18,28,22);scene.add(sun);const fill=new T.DirectionalLight('#b8d3ff',3.5);fill.position.set(20,20,-15);scene.add(fill);
 function pdn(g,{bankX=2.4,bankZ=1.3,small=false}={}){
  box(g,12,.24,6.8,0,-.35,0);box(g,11.6,.12,6.4,0,-.17,0,M.board);
  box(g,1.5,.72,1.6,-4.5,.32,-1.1,M.silicon);box(g,2.2,.42,2.0,3.7,.18,-1.1,M.silver);box(g,1.7,.28,1.5,3.7,.54,-1.1,M.silicon);
  for(let k=0;k<6;k++)box(g,.15,.1,1.4,3.1+k*.23,.73,-1.1,M.copper);
  wire(g,[[-3.7,.48,-1.1],[-2.8,.48,-1.1]]);box(g,.85,.28,.48,-2.4,.48,-1.1,M.silver);wire(g,[[-1.98,.48,-1.1],[-1.5,.48,-1.1]]);
  const coil=[];for(let i=0;i<=45;i++){const a=i/45*6*Math.PI;coil.push([-1.5+i/45*1.5,.48+.22*Math.sin(a),-1.1+.22*Math.cos(a)]);}wire(g,coil,.04);wire(g,[[0,.48,-1.1],[2.6,.48,-1.1]]);
  wire(g,[[4.7,.3,-.4],[4.7,.22,2.65],[-4.5,.22,2.65],[-4.5,.3,-.25]],.10,M.mint);
  // Local bank branch is a diagram, not an extracted physical loop.
  wire(g,[[2.6,.40,-1.1],[bankX,.4,-1.1],[bankX,.4,bankZ-.5]],.06,M.copper);
  for(let k=0;k<3;k++)box(g,.35,.42,.8,bankX+(k-1)*.46,.32,bankZ,M.white);
  wire(g,[[bankX,.25,bankZ+.45],[bankX,.22,2.65]],.07,M.mint);
  box(g,1.1,.5,1.0,-2.7,.18,1.0,M.purple);wire(g,[[-2.7,.3,1.5],[-2.7,.22,2.65]],.07,M.purple);
  label(g,'INPUT CORE / VSS',-4.4,1.1,-2.3,C.gold);label(g,'CORE LOAD',3.7,1.2,-2.3,C.purple);
  label(g,'Rs + Ls',-1.7,1.2,-1.2,C.gold);label(g,'Rc + Lc + C',bankX,1.05,bankZ,C.ink);label(g,'SHARED RETURN',.5,.7,3.0,C.mint);
  if(!small)label(g,'IO 2 A · held fixed',-2.7,1,1.2,C.purple);
 }
 pdn(profile('pdn'));
 pdn(profile('remote'),{bankX:-.7,bankZ:1.25});
 const comparison=profile('comparison');pdn(group(comparison,0,0,-4.0),{bankX:-.7,bankZ:1.25,small:true});pdn(group(comparison,0,0,4.0),{bankX:2.5,bankZ:1.25,small:true});
 const lowercompare=profile('lowercompare');pdn(group(lowercompare,0,0,-4.0),{bankX:2.5,bankZ:1.25,small:true});pdn(group(lowercompare,0,0,4.0),{bankX:2.5,bankZ:1.25,small:true});
 const contactGroup=profile('contacts');box(contactGroup,10.4,.25,8.2,0,-.25,0,M.board);
 const role=p=>p.net==='VDD_CORE'?'CORE':p.net==='VDD_IO'?'IO':p.net==='VSS'?'VSS':p.siteClass==='signal'?'SIG':p.siteClass==='keepout'?'KO':'RES';
 const roleMat={CORE:M.copper,IO:M.purple,VSS:M.mint,SIG:M.silver,KO:M.red,RES:M.dark};const roleColor={CORE:C.gold,IO:C.purple,VSS:C.mint,SIG:C.muted,KO:C.red,RES:'#547486'};
 for(const p of sites){const x=p.localXmm*5,z=-p.localYmm*5,r=role(p);if(p.electricalPad){const o=new T.Mesh(cylinder,roleMat[r]);o.scale.set(.34,.40,.34);o.position.set(x,.12,z);contactGroup.add(o);}else box(contactGroup,.65,.05,.65,x,-.08,z,roleMat[r]);}
 label(contactGroup,'C04 NET MAP · SAME 48 SITES',0,.9,-4.0,C.gold);label(contactGroup,'KEEP OUT / RESERVED STAY EMPTY',0,.85,4.0,C.red);
 const branches=profile('branches');box(branches,11,.2,7.6,0,-.25,0,M.board);wire(branches,[[-4.5,.5,-3.2],[-4.5,.5,3.2]],.09,M.copper);wire(branches,[[4.5,.5,-3.2],[4.5,.5,3.2]],.09,M.mint);
 for(let i=0;i<8;i++){const z=(i-3.5)*.82;wire(branches,[[-4.5,.5,z],[-.6,.5,z]],i===0?.12:.06,i===0?M.red:M.copper);wire(branches,[[.6,.5,z],[4.5,.5,z]],i===0?.12:.06,i===0?M.red:M.mint);box(branches,1.2,.3,.43,0,.5,z,i===0?M.red:M.silver);}
 label(branches,'ONE 4 mΩ BRANCH',0,1,-3.2,C.red);label(branches,'SEVEN 8 mΩ BRANCHES',0,1,3.2,C.mint);label(branches,'TWO IDEAL NODES · SEPARATE 10 A SCREEN',0,1.4,0,C.gold);
 function txt(v,x,y,size=17,color=C.ink,bold=false){v=String(v);ink.push(v);ctx.font=`${bold?600:400} ${size}px system-ui`;const width=ctx.measureText(v).width;if(x<0||x+width>1255||y<105||y+size>566)layoutWarnings.push({text:v,x,y,width,size});ctx.fillStyle=color;ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText(v,x,y);}
 function rect(x,y,w,h,color=C.panel){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
 function wrap(v,x,y,width=548,size=18,color=C.ink){ctx.font=`400 ${size}px system-ui`;let line='',n=0;for(const word of String(v).split(' ')){if(line&&ctx.measureText(line+' '+word).width>width){txt(line,x,y+n*(size+5),size,color);n++;line=word;}else line+=(line?' ':'')+word;}if(line){txt(line,x,y+n*(size+5),size,color);n++;}return n*(size+5);}
 function note(v,y=506,color=C.gold){wrap(v,676,y,552,16,color);}
 function badge(text,x=1135,y=146,color=C.red){rect(x,y,92,28,color);txt(text,x+10,y+5,17,C.bg,true);}
 function cards(rows,y=218,size=18){for(let i=0;i<rows.length;i++){rect(672,y+i*67,560,59,'#153246');wrap(rows[i],685,y+10+i*67,531,size,i%2?C.gold:C.mint);}}
 function table(head,rows,{y=224,widths=[260,155,128],height=42}={}){let x=679;for(let i=0;i<head.length;i++){txt(head[i],x,y,15,C.gold,true);x+=widths[i];}for(let j=0;j<rows.length;j++){rect(672,y+29+j*height,560,height-3,j%2?'#153246':'#102333');let x=680;for(let i=0;i<rows[j].length;i++){txt(rows[j][i],x,y+39+j*height,16,String(rows[j][i]).includes('FAIL')?C.red:i?C.mint:C.muted);x+=widths[i];}}}
 function chart({xmin=0,xmax=200,ymin=0,ymax=20,xticks=[0,50,100,150,200],yticks=[0,5,10,15,20],xlabel='Time / ns',ylabel='Incremental droop / mV',logX=false,x=724,y=254,w=478,h=202}={}){const f=v=>logX?Math.log10(v):v;const p={x,y,w,h,xmin,xmax,ymin,ymax,logX,X:v=>x+(f(v)-f(xmin))/(f(xmax)-f(xmin))*w,Y:v=>y+h-(v-ymin)/(ymax-ymin)*h};ctx.lineWidth=1;ctx.strokeStyle='#355060';for(const q of xticks){const v=Array.isArray(q)?q[0]:q,lab=Array.isArray(q)?q[1]:q;ctx.beginPath();ctx.moveTo(p.X(v),y);ctx.lineTo(p.X(v),y+h);ctx.stroke();txt(lab,p.X(v)-11,y+h+8,13,C.muted);}for(const v of yticks){ctx.beginPath();ctx.moveTo(x,p.Y(v));ctx.lineTo(x+w,p.Y(v));ctx.stroke();txt(v,x-45,p.Y(v)-7,13,C.muted);}txt(ylabel,676,y-27,15,C.gold);txt(xlabel,x+w-90,y+h+28,14,C.gold);return p;}
 function trace(p,rows,color=C.mint,width=2){ctx.save();ctx.beginPath();ctx.rect(p.x,p.y,p.w,p.h);ctx.clip();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();for(let i=0;i<rows.length;i++){const a=rows[i],x=p.X(a[0]),y=p.Y(a[1]);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();ctx.restore();}
 function hline(p,y,text,color=C.red){ctx.save();ctx.setLineDash([5,4]);trace(p,[[p.xmin,y],[p.xmax,y]],color,1.7);ctx.restore();txt(text,p.x+8,p.Y(y)-18,13,color,true);}
 function legend(items){let x=677;for(const[a,c]of items){rect(x,204,13,4,c);txt(a,x+18,198,14,c);x+=a.length*7.7+42;}}
 function waveform(ids,{kind='step',xmax=200,ymin=0,ymax=80,yticks=[0,20,40,60,80],mask=true,noteText=''}={}){const palette=[C.gold,C.mint,C.red],p=chart({xmax,ymin,ymax,yticks,xticks:[0,xmax/4,xmax/2,xmax*3/4,xmax]});legend(ids.map((id,i)=>[CASE_LABELS[IDS.indexOf(id)],palette[i]]));ids.forEach((id,i)=>{trace(p,data[id][kind].map(r=>[r[0]*1e9,r[4]*1e3]),palette[i]);plotLedger.push({case:id,kind,rows:data[id][kind].length,columns:[0,4],units:['ns','mV'],visibleTimeNs:[0,xmax],oneSidedEdgesRetained:true});});if(mask)hline(p,15,'15 mV event allocation');note(noteText);}
 function impedance(ids=['lower_loop_design'],{zoom=false,footer=''}={}){const palette=[C.mint,C.gold,C.red];const p=chart({xmin:1e3,xmax:1e8,logX:true,xticks:[[1e3,'1k'],[1e4,'10k'],[1e5,'100k'],[1e6,'1M'],[1e7,'10M'],[1e8,'100M']],ymin:0,ymax:zoom?12:32,yticks:zoom?[0,3,6,9,12]:[0,8,16,24,32],xlabel:'Frequency / Hz',ylabel:'|Zout| / mΩ'});legend(ids.map((id,i)=>[CASE_LABELS[IDS.indexOf(id)],palette[i]]));ids.forEach((id,i)=>{trace(p,data[id].impedance.map(r=>[r[0],r[3]*1e3]),palette[i]);plotLedger.push({case:id,kind:'impedance',rows:3001,columns:[0,3],units:['Hz','mΩ'],frequencyHz:[1e3,1e8],logarithmicXAxis:true});});hline(p,7.5,'7.5 mΩ declared mask');note(footer);}
 function drawCircuit(){
  const line=(points,color=C.mint)=>{ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();};
  line([[709,369],[709,262],[751,262]]);line([[852,262],[924,262],[1193,262],[1193,430],[709,430],[709,369]]);line([[1034,262],[1034,303]]);line([[1034,374],[1034,430]]);
  rect(750,245,102,34,'#34536a');txt('Rs + Ls',765,252,17,C.gold,true);rect(1001,303,66,71,'#34536a');txt('Rc',1020,309,16,C.gold);txt('Lc',1020,329,16,C.gold);txt('C',1024,350,16,C.gold);rect(1161,314,63,66,'#293b58');txt('u(t)',1175,338,17,C.purple,true);rect(676,325,65,49,'#293b58');txt('0 V',688,339,17,C.ink,true);txt('i →',875,232,18,C.gold);txt('LOAD NODE',1085,233,15,C.mint);txt('reference',907,440,15,C.muted);txt('Small-signal source = 0; NOT zero absolute rail.',681,478,16,C.muted);
 }
 function drawContactMap(){
  const x0=722,y0=235,dx=61,dy=41;for(let i=0;i<8;i++)txt(String.fromCharCode(65+i),x0+i*dx+7,207,15,C.gold);
  for(const p of sites){const x=x0+(p.column.charCodeAt(0)-65)*dx,y=y0+(6-p.row)*dy,r=role(p);rect(x-3,y-3,48,32,r==='KO'?'#5c3639':r==='RES'?'#203749':'#1d4051');txt(p.padId,x+1,y,13,roleColor[r],true);txt(r,x+1,y+16,10,roleColor[r]);}
  note('Die-front view: x →, y ↑. All 48 pad identities and positions from C04.',492);note('8 CORE · 4 IO · 8 VSS · 20 signals · 4 keepout · 4 reserved',526,C.muted);
 }
 function releaseTable(){table(['Independent screen','Result','Meaning'],[['Nominal event, 13.69 mV','PASS','15 mV only'],['5 µF corner, 15.20 mV','FAIL','same L'],['Frequency, 100 MHz','FAIL','28.78 > 7.5'],['CORE, 1.25 A/contact','FAIL','limit 1.2'],['VSS, 1.50 A/contact','AT LIMIT','no margin']],{widths:[290,90,164],y:214,height:45});badge('HOLD',1135,149);note('No package release. Extract, correlate and reassess contacts / corners.',496,C.red);}
 function diagram(v){
  rect(650,113,602,442);txt('ENGINEERING EVIDENCE / '+String(v.index+1).padStart(2,'0'),674,130,13,C.gold,true);wrap(script.cues[v.index].shortTitle?.en||script.cues[v.index].title.en,674,153,440,21,C.ink);
  const lo=data.lower_loop_design.metrics,remote=data.remote_bank.metrics,place=data.placement_only.metrics,corner=data.lower_capacitance_corner.metrics,wrong=data.nameplate_mistake.metrics;
  if(v.time>=script.durationSeconds-10){badge('HOLD',1135,149);wrap('C07 evidence → C08 thermal review',678,231,340,22,C.mint);wrap('Mask FAIL · CORE FAIL · corner FAIL. Keep the evidence with the model.',678,306,340,20,C.red);wrap('郭南宏 LINE 官方帳號',678,403,340,19,C.gold);wrap('@530pgchc',678,440,340,25,C.mint);wrap('Scan the official QR code →',678,485,340,18,C.ink);wrap('line.me/R/ti/p/%40530pgchc',678,525,340,15,C.muted);return;}
  switch(v.key){
   case 'mission':cards(['Follow the source → CORE load → shared return.','Test voltage, frequency response and contact current.','A better waveform can still leave the design on HOLD.','Original analytical teaching model; computed, not measured.'],218,18);break;
   case 'boundaries':cards(['Port 1: package-input CORE / VSS pair.','Port 2: load-side CORE / VSS pair.','IO remains 2 A in the shared resistive return.','C06 signal-channel parameters are not PDN parameters.']);break;
   case 'rail-budget':table(['Quantity','Baseline','High state'],[['CORE current','8 A','10 A'],['IO current','2 A','2 A'],['Shared return','10 A','12 A'],['Ideal CORE rail','0.8 V','0.8 V']],{y:222,widths:[270,140,130]});note('CORE perturbation is 2 A; IO has no AC perturbation.');break;
   case 'dc-return':cards(['Positive path: 8 A × 2 mΩ = 16 mV','Shared return: (8 + 2) A × 3 mΩ = 30 mV','Original baseline drop = 16 + 30 = 46 mV','Return current includes IO. Keep both port references.']);break;
   case 'dc-revision':cards(['Assumed positive path: 1.25 mΩ = 1 + 0.25 mΩ','Assumed shared return: 1 mΩ','8 × 1.25 + 10 × 1 = 20 mV baseline','Resistance reduction is assumed, not measured layout improvement.']);break;
   case 'budget-accounting':{
    const y=226;let x=678;for(const[a,w,c]of[['20 mV DC',270,C.gold],['15 mV event',202.5,C.mint],['5',67.5,C.purple]]){rect(x,y,w-3,67,c);txt(a,x+10,y+23,18,C.bg,true);x+=w;}cards(['40 mV = baseline 20 + event 15 + reserve 5','High-state DC = 24.5 mV; increment = 4.5 mV','Total = 20 mV + full incremental waveform'],316,17);note('Do not add 24.5 mV + that same incremental waveform again.',522,C.red);break;}
   case 'target-impedance':txt('15 mV / 2 A = 7.5 mΩ',678,226,32,C.mint,true);cards(['15 mV is the additional event allocation.','A declared frequency mask is a separate screening test.','Passing one pulse does not prove arbitrary workloads.'],290);note('Bandwidth and workloads must be specified; no rise-time cutoff claim.',514);break;
   case 'load-profile':{
    const p=chart({xmax:1200,ymax:2.5,xticks:[0,300,600,900,1200],yticks:[0,.5,1,1.5,2,2.5],ylabel:'Incremental load u / A'});legend([['Step',C.gold],['Pulse',C.mint]]);for(const[k,c]of[['step',C.gold],['pulse',C.mint]]){trace(p,data.lower_loop_design[k].map(r=>[r[0]*1e9,r[1]]),c);plotLedger.push({case:'lower_loop_design',kind:k,rows:data.lower_loop_design[k].length,columns:[0,1],units:['ns','A'],visibleTimeNs:[0,1200]});}note('Rise 20 ns; pulse falls at 1000–1020 ns. Both observed to 5 µs.');break;}
   case 'rlc-model':drawCircuit();note('Rs = 2.25 mΩ; the local branch is series Rc, Lc and effective C.',511);break;
   case 'loop-inductance':cards(['Ls is the feeder-loop inductance.','Lc includes the entire effective local bank loop.','50 pH is an assumed aggregate bank target.','Geometry requires extraction; it is not a stocked-part claim.']);break;
   case 'effective-capacitance':table(['Case','Effective C','Interpretation'],[['Lower-loop design','10 µF','assumed'],['Nameplate mistake','20 µF','wrong input'],['Sensitivity corner','5 µF','invented']],{widths:[248,120,170],y:235});cards(['Rc = 5 mΩ in all five cases.','No universal derating factor or supplier worst-case claim.'],410,16);break;
   case 'self-resonance':txt('fself = 1 / (2π √(Lc C))',678,218,26,C.mint,true);cards(['Lc = 50 pH, C = 10 µF → 7.12 MHz','Series reactances cancel; Rc = 5 mΩ remains.','Network local peak: 8.25 mΩ near 2.22 MHz.','Branch self resonance ≠ output-network impedance peak.'],266,17);break;
   case 'network-impedance':txt('Zout = Zs Zc / (Zs + Zc)',677,216,25,C.mint,true);cards(['Zs = Rs + s Ls','Zc = Rc + s Lc + 1 / (s C)','Add complex impedances; keep phase.','The complete network can peak above 7.5 mΩ.'],266);break;
   case 'state-equations':cards(['(Ls + Lc) di/dt = −(Rs + Rc)i + Rc u + Lc du/dt − x','dx/dt = (i − u) / C','d = Rs i + Ls di/dt','i: feeder increment; u: load increment; x: capacitor-voltage increment'],216,17);note('Feeder and load currents differ during a transient. States are continuous.',512);break;
   case 'reference-state':waveform(['lower_loop_design'],{xmax:5000,ymax:20,yticks:[0,5,10,15,20],noteText:'i = x = 0 means zero increment at 8 A. Both one-sided edge voltages retained.'});break;
   case 'remote-bank':badge('FAIL');waveform(['remote_bank'],{noteText:`Ls 1 nH, Lc 2 nH, C 10 µF. Peak ${remote.peakMv.toFixed(2)} mV; total ${remote.totalMv.toFixed(2)} mV.`});break;
   case 'placement-only':badge('FAIL');waveform(['remote_bank','placement_only'],{noteText:`Only Lc: 2 → 0.1 nH. Increment ${place.peakMv.toFixed(2)} > 15 mV; total ${place.totalMv.toFixed(2)} mV uses reserve.`});break;
   case 'lower-loop':badge('PASS*',1135,146,C.mint);waveform(['placement_only','lower_loop_design'],{ymax:22,yticks:[0,5,10,15,20],noteText:script.id==='C07'?`Nominal ${lo.peakMv.toFixed(2)} < 15 mV; 5 µF corner ${corner.peakMv.toFixed(2)} > 15 mV FAIL. Overall HOLD.`:`Ls 0.5 nH, Lc 50 pH. ${lo.peakMv.toFixed(2)} mV incremental; ${lo.totalMv.toFixed(2)} mV total. *Specified event only.`});break;
   case 'pulse-release':waveform(['remote_bank','lower_loop_design'],{kind:'pulse',xmax:1500,ymin:-80,ymax:80,yticks:[-80,-40,0,40,80],mask:false,noteText:`Minima: ${remote.pulseMinMv.toFixed(2)}, ${lo.pulseMinMv.toFixed(2)} mV. Vrail = 0.8 − 0.020 − signed d (V).`});break;
   case 'frequency-mask':badge('FAIL');impedance(undefined,{footer:`100 MHz: ${lo.z100MHzMilliOhm.toFixed(2)} > 7.5 mΩ. All 5 cases FAIL this full 1 kHz–100 MHz mask.`});break;
   case 'cap-corner':badge('FAIL');waveform(['lower_loop_design','lower_capacitance_corner'],{ymax:20,yticks:[0,5,10,15,20],noteText:`Same assumed L; C 10 → 5 µF. ${corner.peakMv.toFixed(2)} mV at ${corner.peakNs.toFixed(1)} ns. Invented sensitivity.`});break;
   case 'nominal-trap':waveform(['lower_loop_design','nameplate_mistake'],{ymax:20,yticks:[0,5,10,15,20],noteText:`Wrong nominal 20 µF predicts ${wrong.peakMv.toFixed(2)} vs ${lo.peakMv.toFixed(2)} mV. Changed input, not improved hardware.`});break;
   case 'sharing-map':drawContactMap();break;
   case 'overcurrent':badge('FAIL');table(['Steady contact screen','Equal share','Status'],[['CORE: 10 A / 8','1.25 A','FAIL > 1.2'],['VSS: 12 A / 8','1.50 A','AT LIMIT'],['IO: 2 A / 4','0.50 A','< 0.7']],{y:225,widths:[260,136,145],height:56});cards(['CORE capacity: 8 × 1.2 = 9.6 A < 10 A','Invented thresholds; no reliability approval.'],430,16);break;
   case 'unequal-sharing':table(['Isolated 10 A network','Current','Count'],[['One branch: 4 mΩ',(20/9).toFixed(3)+' A','1'],['Other branch: 8 mΩ',(10/9).toFixed(3)+' A','7'],['Current sum','10.000 A','8']],{y:223,widths:[280,138,120],height:47});cards(['Low-R branch takes 2/9 of the total; no equal sharing.','Separate submodel; do not add its R to the PDN again.'],421,16);break;
   case 'current-density':txt('Javerage = I / A',678,222,29,C.mint,true);table(['Assumed area = 0.01 mm²','Current','Density'],[['Equal CORE sharing','1.25 A','125 A/mm²'],['Low-R branch','2.222 A','222.22 A/mm²']],{y:280,widths:[255,118,172],height:49});cards(['Invented conducting area, not actual bump dimensions.','Average density, not local crowding or allowable rating.'],424,16);break;
   case 'thermal-coupling':txt('Pbranch = I² R',678,224,31,C.mint,true);cards(['Contact sharing changes local power distribution.','Temperature needs geometry, materials and cooling.','Carry actual duty cycle and current into C08.','No temperature, lifetime or EM qualification computed here.'],275,17);break;
   case 'measurement':cards(['Use the same source/load CORE/VSS reference ports.','Specify load edges, probe bandwidth and fixture response.','Correlate impedance AND transient behavior.','No measured hardware data is present in this model.']);break;
   case 'review':releaseTable();break;
   case 'handoff':releaseTable();break;
   default:throw Error('Unmapped C07 chapter '+v.key);
  }
 }
 function setCamera(v){
  Object.entries(groups).forEach(([k,g])=>g.visible=k===v.profile);const g=groups[v.profile];g.updateWorldMatrix(true,true);const bounds=new T.Box3().setFromObject(g),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
  // Every chapter has an actual smooth overhead orbit; declared illustrative geometry.
  const az=.10+.16*Math.sin(v.p*Math.PI*2-Math.PI/3),elevation=v.profile==='contacts'?1.21:.80+.045*Math.cos(v.p*Math.PI*2),dir=new T.Vector3(Math.sin(az)*Math.cos(elevation),Math.sin(elevation),Math.cos(az)*Math.cos(elevation));
  const corners=[];for(const x of[bounds.min.x,bounds.max.x])for(const y of[bounds.min.y,bounds.max.y])for(const z of[bounds.min.z,bounds.max.z])corners.push(new T.Vector3(x,y,z));let distance=Math.max(size.x,size.z)*1.2;
  for(let k=0;k<50;k++){camera.position.copy(center).addScaledVector(dir,distance);camera.lookAt(center);camera.updateMatrixWorld(true);const ps=corners.map(p=>p.clone().project(camera));if(ps.every(p=>Math.abs(p.x)<.87&&Math.abs(p.y)<.69))break;distance*=1.045;}
  const ps=corners.map(p=>p.clone().project(camera));return{position:camera.position.toArray(),target:center.toArray(),projectedBounds:{minX:Math.min(...ps.map(p=>p.x)),maxX:Math.max(...ps.map(p=>p.x)),minY:Math.min(...ps.map(p=>p.y)),maxY:Math.max(...ps.map(p=>p.y))}};
 }
 function visible(g){for(let o=g;o;o=o.parent)if(!o.visible)return false;return true;}
 function projectLabels(){const used=[];for(const l of labels){if(!visible(l.g))continue;const p=l.g.localToWorld(l.p.clone()).project(camera),x=17+(p.x+1)*310,y=113+(1-p.y)*226;ctx.font='600 12px system-ui';const w=ctx.measureText(l.txt).width+14,h=23,left=x-w/2,top=y-12;if(left<22||left+w>632||top<118||top+h>548||used.some(a=>left<a.x+a.w&&left+w>a.x&&top<a.y+a.h&&top+h>a.y))continue;used.push({x:left,y:top,w,h});rect(left,top,w,h,'#081522e8');txt(l.txt,left+7,top+5,12,l.color,true);}return used.length;}
 function render(t){if(disposed)throw Error('Disposed');const v=viewAt(script,t);ink=[];plotLedger=[];layoutWarnings=[];const cameraState=setCamera(v);renderer.render(scene,camera);rect(0,0,1280,720,C.bg);ctx.drawImage(sceneCanvas,17,113,620,452);const labelCount=projectLabels();txt('ORIGINAL 3D TEACHING RECONSTRUCTION',31,122,12,C.gold,true);
  if(v.profile==='comparison'){txt('Upper: remote — Ls 1 nH / Lc 2 nH',31,145,14,C.gold,true);txt('Lower: placement — Ls 1 nH / Lc 100 pH',31,165,14,C.mint,true);}
  if(v.profile==='lowercompare'){txt('Upper: placement — Ls 1 nH / Lc 100 pH',31,145,14,C.gold,true);txt('Lower: design — Ls 0.5 nH / Lc 50 pH',31,165,14,C.mint,true);}
  if(v.profile==='remote')txt('Remote bank — assigned Ls 1 nH / Lc 2 nH / C 10 µF',31,149,14,C.gold,true);
  if(v.key==='cap-corner')txt('Same Ls / Lc; only effective C: 10 → 5 µF',31,149,14,C.gold,true);
  if(v.key==='nominal-trap')txt('Same Ls / Lc; compare effective 10 vs wrong nominal 20 µF',31,149,14,C.gold,true);
  txt('Illustrative layout; numerical L / R / C are assigned.',31,544,13,C.muted);diagram(v);
  state={...v,camera:cameraState,labelsShown:labelCount,drawnText:ink.slice(),layoutWarnings,plots:plotLedger,qrPanel:v.time>=script.durationSeconds-10,qrRect:{x:1038,y:246,width:210,height:289},captionSafeArea:{x:0,y:577,width:1280,height:140},metrics:Object.fromEntries(IDS.map(id=>[id,data[id].metrics])),contactCounts:{candidates:48,CORE:8,IO:4,VSS:8,signals:20,keepout:4,reserved:4},releaseDecision:'HOLD',originalModel:true,hardwareMeasurement:false,extractedGeometry:false,photorealFactoryFootage:false};return JSON.parse(JSON.stringify(state));
 }
 return{render,getState:()=>state&&JSON.parse(JSON.stringify(state)),dispose(){if(!disposed){renderer.dispose();for(const o of owned)o.dispose();disposed=true;}},resize(){canvas.width=1280;canvas.height=720;renderer.setSize(620,452,false);}};
}
window.MG_C07_SCENE={version:'35.0.0-scene-draft',keys:KEYS,create,validateScript,prepareModels,validateContacts,viewAt};
})();
