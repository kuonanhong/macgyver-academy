/* C08 original three-isothermal-node teaching reconstruction.
 * Uniform identity colors, assigned branch parameters, no spatial hotspot field.
 * Thermal curves come from the frozen CSV and the same reviewed linear model. */
(()=>{'use strict';
const LONG=['scope','electrical-handoff','power-map','boundary','units','slab','storage','equations','passivity','steady','coupling','effective-scalar','initial-state','power-step','transition','numerical-check','pulse-maximum','delayed-maximum','energy-integral','periodic-initial','mean-versus-peak','duty-cycle','controlled-candidate','unfair-ambient','sustained-fail','nominal-candidate','corner','model-class','validation','handoff'];
const SHORT=['thermal-route','power-and-boundary','thermal-network','steady-balance','single-pulse','heat-storage','periodic-peak','fair-comparison','candidate-and-corner','evidence-handoff'];
const KEYS=[...LONG,...SHORT],C={bg:'#081522',panel:'#102538',ink:'#edf3f7',muted:'#acc5d5',mint:'#8ee1c7',gold:'#edbf80',red:'#f39e89',blue:'#8cb9ec',purple:'#c3a7ed'};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),f=(x,n=4)=>Number(x).toFixed(n);
function validateScript(d){
 const keys=d?.id==='C08'?SHORT:LONG;
 if(!['C08','C08-long'].includes(d?.id)||d.durationSeconds!==(d.id==='C08'?300:900)||d.cues.length!==keys.length)throw Error('Invalid frozen C08 timeline');
 d.cues.forEach((c,i)=>{if(c.key!==keys[i]||c.start!==i*30||c.end!==(i+1)*30||c.visual.diagram.type!=='three-isothermal-node-thermal-teaching-reconstruction')throw Error('Invalid C08 cue '+i);});
 const n=d.scenario.analyticResults;if(n.parameters.R_A_to_B_K_per_W!==8||n.parameters.C_S_J_per_K!==10||n.baseline.nodeLimitsDegC.A!==85||!n.decision.startsWith('HOLD'))throw Error('Wrong thermal contract');
 return n;
}
function prepareThermal(n,data){
 if(data.singlePulseRows.length!==2551||data.periodicDisplayTraces.length!==3||data.rowColumns.join(',')!=='time_s,P_A_W,P_B_W,T_A_degC,T_B_degC,T_S_degC,q_AS_W,q_BS_W,q_AB_W,q_Sambient_W')throw Error('Wrong thermal data');
 const modal=data.modalEvaluator;
 function advance(x,ss,t){const q=[0,0,0];for(let k=0;k<3;k++)for(let j=0;j<3;j++)q[k]+=modal.orthonormalEigenvectors[j][k]*modal.sqrtHeatCapacities[j]*(x[j]-ss[j]);return ss.map((v,i)=>v+q.reduce((z,a,k)=>z+modal.orthonormalEigenvectors[i][k]*Math.exp(-modal.decayRatesPerSecond[k]*t)*a/modal.sqrtHeatCapacities[i],0));}
 function transient(t,periodic=false,duty=.25){let x,power;const on=periodic?2*duty:.5;const cycle=data.periodicDisplayTraces.find(x=>x.dutyCycle===duty),start=periodic?cycle.cycleStartRiseK:modal.baselineRiseK,end=periodic?cycle.onEndRiseK:modal.pulseEndRiseK;
  if(t<=on)x=advance(start,modal.sustainedHighRiseK,t);else x=advance(end,modal.baselineRiseK,t-on);
  power=[t<on?16:8,4,0];const T=x.map(z=>z+25),p=n.parameters,q=[(T[0]-T[2])/p.R_A_to_S_K_per_W,(T[1]-T[2])/p.R_B_to_S_K_per_W,(T[0]-T[1])/p.R_A_to_B_K_per_W,(T[2]-25)/p.R_S_to_ambient_K_per_W];
  return {id:periodic?'PERIODIC_25_PERCENT':'SINGLE_PULSE',T,power,q,parameters:p,physicalTime:t,kind:periodic?'periodic':'single-pulse'};
 }
 function steady(id,row,parameters=n.parameters){return{id,T:row.temperaturesDegC.slice(),power:row.inputPowerW.slice(),q:row.heatFlowsW_AtoS_BtoS_AtoB_StoAmbient.slice(),parameters,physicalTime:null,kind:'independent-steady-case'};}
 return{advance,transient,steady};
}
function viewAt(d,t){t=clamp(Number(t)||0,0,d.durationSeconds);const index=Math.min(d.cues.length-1,Math.floor(Math.min(t,d.durationSeconds-1e-6)/30)),cue=d.cues[index];return{time:t,index,key:cue.key,p:(t-cue.start)/30,station:cue.visual.station,shot:cue.visual.shot,profile:'network'};}
function create({canvas,sceneCanvas,script,thermalData}={}){
 const T=window.THREE,n=validateScript(script),thermal=prepareThermal(n,thermalData);if(!T||!canvas||!sceneCanvas)throw Error('Three/native canvases required');
 canvas.width=1280;canvas.height=720;const ctx=canvas.getContext('2d'),renderer=new T.WebGLRenderer({canvas:sceneCanvas,antialias:true,preserveDrawingBuffer:true});renderer.setSize(620,452,false);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=true;
 const scene=new T.Scene();scene.background=new T.Color(C.bg);const camera=new T.PerspectiveCamera(37,620/452,.02,200),owned=new Set(),labels=[],groups={};let state=null,ink=[],plotLedger=[],layoutWarnings=[],disposed=false;
 const own=o=>(owned.add(o),o),mat=(color,metal=.4)=>own(new T.MeshStandardMaterial({color,metalness:metal,roughness:.35}));
 const M={base:mat('#183549'),dark:mat('#20495c'),A:mat('#dca773',.65),B:mat('#79bba7',.6),S:mat('#aaa0ca',.7),boundary:mat('#6e9bbf',.4),wire:mat('#b9b6a7',.65),flow:mat('#f2d18c',.2)};
 const cube=own(new T.BoxGeometry(1,1,1)),cylinder=own(new T.CylinderGeometry(1,1,1,14)),sphere=own(new T.SphereGeometry(1,10,6));
 const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
 const box=(g,w,h,d,x,y,z,m)=>{const o=new T.Mesh(cube,m);o.scale.set(w,h,d);o.position.set(x,y,z);g.add(o);return o;};
 const label=(txt,x,y,z,color)=>{const l={txt,p:new T.Vector3(x,y,z),color};labels.push(l);return l;};
 const g=groups.network=group(scene);box(g,12.5,.22,10,0,-.8,.4,M.base);box(g,12.0,.08,9.5,0,-.65,.4,M.dark);
 // Three objects with one temperature each. Fixed identity colors do not encode a spatial field.
 box(g,2.7,.65,2.2,-2.65,1.1,-1.8,M.A);box(g,2.7,.65,2.2,2.65,1.1,-1.8,M.B);box(g,8.4,.45,3.3,0,-.05,1.0,M.S);
 for(const x of [-4.4,4.4])for(const z of [-3.3,3.1]){const o=new T.Mesh(cylinder,M.wire);o.scale.set(.18,.38,.18);o.position.set(x,-.4,z);g.add(o);}
 // An unfilled boundary outline, not a fourth solid or finite storage node.
 for(const z of[4.25,5.05])box(g,5.8,.025,.025,0,-.35,z,M.boundary);
 for(const x of[-2.9,2.9])box(g,.025,.025,.8,x,-.35,4.65,M.boundary);
 const nodeLabels=[label('A',-2.65,1.75,-1.8,C.gold),label('B',2.65,1.75,-1.8,C.mint),label('S',0,.5,1.0,C.purple)];
 const ambientLabel=label('AMBIENT = 25 °C (fixed)',0,.05,4.65,C.blue);
 const paths=[[[ -2.65,1.1,-.65],[-2.65,.45,.65]],[[2.65,1.1,-.65],[2.65,.45,.65]],[[-1.3,1.2,-2.6],[1.3,1.2,-2.6]],[[0,.15,2.65],[0,.0,4.25]]];
 const flows=paths.map(points=>{const a=new T.Vector3(...points[0]),b=new T.Vector3(...points[1]),v=b.clone().sub(a),o=new T.Mesh(cylinder,M.wire);o.scale.set(.10,v.length(),.10);o.position.copy(a.clone().add(b).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());g.add(o);return{a,b,particles:Array.from({length:2},()=>{const p=new T.Mesh(sphere,M.flow);p.scale.set(.15,.15,.15);g.add(p);return p;})};});
 scene.add(new T.HemisphereLight('#e5efff','#405e73',2.7));const sun=new T.DirectionalLight('#fff0d6',4.8);sun.position.set(-18,28,22);scene.add(sun);const fill=new T.DirectionalLight('#b8d3ff',3.5);fill.position.set(20,20,-15);scene.add(fill);
 function sample(v){
  if(['single-pulse','power-step','pulse-maximum','transition','numerical-check'].includes(v.key))return thermal.transient(v.p*1.2);
  if(v.key==='delayed-maximum')return thermal.transient(.45+v.p*.65);
  if(['heat-storage','energy-integral'].includes(v.key))return thermal.transient(v.p*120);
  if(['periodic-peak','periodic-initial','mean-versus-peak','duty-cycle'].includes(v.key))return thermal.transient(v.p*2,true);
  if(v.key==='power-map')return v.p<.5?thermal.steady('ALL_12_W_AT_A',n.sameTotal12WDifferentPowerMaps.allA):thermal.steady('ALL_12_W_AT_B',n.sameTotal12WDifferentPowerMaps.allB);
  if(['fair-comparison','controlled-candidate'].includes(v.key))return thermal.steady('CANDIDATE_25_C',n.comparison.candidate25C_Rsa1_2,{...n.parameters,R_S_to_ambient_K_per_W:1.2});
  if(v.key==='unfair-ambient')return thermal.steady('CANDIDATE_35_C',n.comparison.candidate35C_Rsa1_2_UnfairBoundary,{...n.parameters,ambient_degC:35,R_S_to_ambient_K_per_W:1.2});
  if(v.key==='sustained-fail')return thermal.steady('ORIGINAL_SUSTAINED_HIGH',n.sustainedHigh);
  if(v.key==='nominal-candidate')return thermal.steady('CANDIDATE_SUSTAINED_HIGH',n.comparison.candidateSustainedHigh25C,{...n.parameters,R_S_to_ambient_K_per_W:1.2});
  if(['corner','candidate-and-corner'].includes(v.key))return thermal.steady('DECLARED_CORNER',n.declaredCorner.result,n.declaredCorner.parameters);
  return thermal.steady('BASELINE_25_C',n.baseline);
 }
 function txt(v,x,y,size=17,color=C.ink,bold=false){v=String(v);ink.push(v);ctx.font=`${bold?600:400} ${size}px system-ui`;const width=ctx.measureText(v).width;if(x<0||x+width>1255||y<105||y+size>566)layoutWarnings.push({text:v,x,y,width,size});ctx.fillStyle=color;ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText(v,x,y);}
 function rect(x,y,w,h,color=C.panel){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
 function wrap(v,x,y,width=548,size=18,color=C.ink){ctx.font=`400 ${size}px system-ui`;let line='',n=0;for(const word of String(v).split(' ')){if(line&&ctx.measureText(line+' '+word).width>width){txt(line,x,y+n*(size+5),size,color);n++;line=word;}else line+=(line?' ':'')+word;}if(line){txt(line,x,y+n*(size+5),size,color);n++;}return n*(size+5);}
 function note(v,y=506,color=C.gold){wrap(v,676,y,552,16,color);}
 function badge(text,x=1135,y=146,color=C.red){rect(x,y,92,28,color);txt(text,x+10,y+5,17,C.bg,true);}
 function cards(rows,y=218,size=18){for(let i=0;i<rows.length;i++){rect(672,y+i*67,560,59,'#153246');wrap(rows[i],685,y+10+i*67,531,size,i%2?C.gold:C.mint);}}
 function table(head,rows,{y=224,widths=[260,155,128],height=42}={}){let x=679;for(let i=0;i<head.length;i++){txt(head[i],x,y,15,C.gold,true);x+=widths[i];}for(let j=0;j<rows.length;j++){rect(672,y+29+j*height,560,height-3,j%2?'#153246':'#102333');let x=680;for(let i=0;i<rows[j].length;i++){txt(rows[j][i],x,y+39+j*height,16,String(rows[j][i]).includes('FAIL')?C.red:i?C.mint:C.muted);x+=widths[i];}}}
 function chart({xmin=0,xmax=200,ymin=0,ymax=20,xticks=[0,50,100,150,200],yticks=[0,5,10,15,20],xlabel='Time / ns',ylabel='Incremental droop / mV',logX=false,x=724,y=254,w=478,h=202}={}){const f=v=>logX?Math.log10(v):v;const p={x,y,w,h,xmin,xmax,ymin,ymax,logX,X:v=>x+(f(v)-f(xmin))/(f(xmax)-f(xmin))*w,Y:v=>y+h-(v-ymin)/(ymax-ymin)*h};ctx.lineWidth=1;ctx.strokeStyle='#355060';for(const q of xticks){const v=Array.isArray(q)?q[0]:q,lab=Array.isArray(q)?q[1]:Number(Number(q).toPrecision(8));ctx.beginPath();ctx.moveTo(p.X(v),y);ctx.lineTo(p.X(v),y+h);ctx.stroke();txt(lab,p.X(v)-11,y+h+8,13,C.muted);}for(const v of yticks){ctx.beginPath();ctx.moveTo(x,p.Y(v));ctx.lineTo(x+w,p.Y(v));ctx.stroke();txt(v,x-45,p.Y(v)-7,13,C.muted);}txt(ylabel,676,y-27,15,C.gold);txt(xlabel,x+w-90,y+h+28,14,C.gold);return p;}
 function trace(p,rows,color=C.mint,width=2){ctx.save();ctx.beginPath();ctx.rect(p.x,p.y,p.w,p.h);ctx.clip();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();for(let i=0;i<rows.length;i++){const a=rows[i],x=p.X(a[0]),y=p.Y(a[1]);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();ctx.restore();}
 function hline(p,y,text,color=C.red){ctx.save();ctx.setLineDash([5,4]);trace(p,[[p.xmin,y],[p.xmax,y]],color,1.7);ctx.restore();txt(text,p.x+8,p.Y(y)-18,13,color,true);}
 function legend(items){let x=677;for(const[a,c]of items){rect(x,226,13,4,c);txt(a,x+18,220,14,c);x+=a.length*7.7+42;}}
 function temperaturePlot(rows,{xmax=2,ymin=45,ymax=90,limits=false,onlyA=false,footer='',marker=null}={}){
  const p=chart({xmax,ymin,ymax,xticks:[0,xmax/4,xmax/2,xmax*3/4,xmax],yticks:[ymin,(ymin+ymax)/2,ymax],xlabel:'Physical time / s',ylabel:'Node temperature / °C',y:282,h:170});
  legend(onlyA?[['A',C.gold]]:[['A',C.gold],['B',C.mint],['S',C.purple]]);
  for(const i of onlyA?[0]:[0,1,2])trace(p,rows.map(r=>[r[0],r[3+i]]),[C.gold,C.mint,C.purple][i],2.5);
  if(limits)hline(p,85,'A: hypothetical 85 °C screen');
  if(marker!==null){ctx.save();ctx.setLineDash([3,4]);trace(p,[[marker,ymin],[marker,ymax]],C.blue,1.5);ctx.restore();}
  plotLedger.push({kind:rows===thermalData.singlePulseRows?'locked-single-pulse-csv':'periodic-from-reviewed-model',rows:rows.length,columns:onlyA?[0,3]:[0,3,4,5],units:['s','°C'],visiblePhysicalInterval:[0,xmax],separateFromFilmClock:true});note(footer,516);
 }
 function releaseTable(){table(['Declared thermal screen','A / B (°C)','Result'],[['Original high, 25 °C','86.91 / 75.78','FAIL A'],['Candidate high, 25 °C','70.91 / 59.78','PASS*'],['Declared corner, 35 °C','96.93 / 82.23','FAIL BOTH'],['C07 electrical evidence','unresolved','HOLD']],{y:235,widths:[270,172,100],height:48});note('*Assigned nominal conditions only. Real-design decision remains HOLD.',490,C.red);}
 function drawNetworkDiagram(){
  const dots={A:[755,289],B:[1154,289],S:[952,394],ambient:[952,485]};
  ctx.strokeStyle=C.muted;ctx.lineWidth=2;for(const [a,b]of [['A','B'],['A','S'],['B','S'],['S','ambient']]){ctx.beginPath();ctx.moveTo(...dots[a]);ctx.lineTo(...dots[b]);ctx.stroke();}
  for(const [k,[x,y]]of Object.entries(dots)){rect(x-28,y-15,k==='ambient'?105:56,31,'#28465d');txt(k,x-16,y-9,17,k==='A'?C.gold:k==='B'?C.mint:k==='S'?C.purple:C.blue,true);}
  txt('R_AB = 8 K/W',893,250,15,C.gold);txt('R_AS = 1.5',696,339,15,C.gold);txt('R_BS = 2',1084,339,15,C.gold);txt('R_Sa = 2',1020,438,15,C.blue);
  note('C_A / C_B / C_S = 0.08 / 0.04 / 10 J/K. Ambient has no storage.',532,C.muted);
 }
 function diagram(v,current){
  rect(650,113,602,442);txt('THERMAL EVIDENCE / '+String(v.index+1).padStart(2,'0'),674,130,13,C.gold,true);wrap(script.cues[v.index].shortTitle.en,674,153,440,21,C.ink);badge('HOLD',1135,146,C.red);
  if(v.time>=script.durationSeconds-10){wrap('C08 evidence → C09 stress / warpage',678,231,340,22,C.mint);wrap('Keep corner FAIL and C07 electrical HOLD. A compact model is not hardware approval.',678,306,340,19,C.red);wrap('郭南宏 LINE 官方帳號',678,405,340,19,C.gold);wrap('@530pgchc',678,441,340,25,C.mint);wrap('Scan the official QR code →',678,487,340,18,C.ink);wrap('line.me/R/ti/p/%40530pgchc',678,525,340,15,C.muted);return;}
  switch(v.key){
   case 'scope':case 'thermal-route':cards(['A / B / S: three finite heat-storage nodes.','Each node has ONE uniform temperature.','Ambient is a fixed boundary, not a fourth storage node.','Original assumptions; no measured hotspot field.'],230,18);break;
   case 'electrical-handoff':cards(['C07 impedance and contact-current FAIL remain.','Amperes are not deposited heat in watts.','Assign real losses to location and time; never count twice.','Here: A 8 W + B 4 W are NEW thermal assumptions.'],230,17);break;
   case 'power-and-boundary':cards(['Deposited heat: A 8 W, B 4 W, S 0 W.','Fixed ambient = 25 °C; all R / C / P are assumed.','Hypothetical screens: A 85 °C, B 80 °C.','Pulse starts from the existing 12 W equilibrium.'],230,18);break;
   case 'thermal-network':drawNetworkDiagram();break;
   case 'power-map':table(['Same total input = 12 W','A / B (°C)','S (°C)'],[['All heat at A','64.6522 / 52.1304','49'],['All heat at B','52.1304 / 68.8261','49'],['Baseline 8 W / 4 W','60.4783 / 57.6957','49']],{y:244,widths:[240,220,80],height:53});note('Independent steady cases, not one transient. The lateral heat can reverse.',478);break;
   case 'boundary':txt('12 W × 2 K/W = 24 K',678,239,29,C.mint,true);cards(['Only external path: S → fixed ambient.','T_S = 25 + 24 = 49 °C at steady state.','A board, fan or second outlet would define a new model.'],302,17);break;
   case 'units':table(['Quantity','Definition','Unit'],[['Thermal resistance','ΔT / heat-flow rate','K/W'],['Heat capacity','ΔE / ΔT','J/K'],['Heat-flow rate','ΔT / R','W'],['Storage rate','C × dT/dt','W']],{y:232,widths:[224,220,90],height:49});note('1 K temperature difference = 1 °C difference. Node °C needs ambient.',491);break;
   case 'slab':txt('R = thickness / (k × area)',678,231,27,C.mint,true);cards(['50 µm; k = 2 W/(m K); area = 100 mm²','Area = 0.0001 m² → R = 0.25 K/W','Separate uniform slab; no contact / spreading resistance.','Does NOT derive the network R_AS = 1.5 K/W.'],283,16);break;
   case 'storage':txt('ΔE = C × ΔT',678,234,31,C.mint,true);cards(['C_A / C_B / C_S = 0.08 / 0.04 / 10 J/K','One temperature per node; constant heat capacity.','Steady state: dT/dt = 0, so storage rate = 0.','Larger C alone does not lower steady temperature.'],292,17);break;
   case 'equations':cards(['C_A dT_A/dt = P_A − q_AS − q_AB','C_B dT_B/dt = P_B − q_BS + q_AB','C_S dT_S/dt = q_AS + q_BS − q_Sa','Sum: total input − ambient heat = total storage rate.'],230,18);note('q_AB is positive A → B; internal transfers cancel in the sum.',516);break;
   case 'passivity':txt('C dθ/dt = P − G θ',678,229,27,C.mint,true);cards(['Branch conductance = 1/R, in W/K; NOT material k.','G is symmetric: negative off-diagonals; branch sums on diagonal.','Every storage node is connected to fixed ambient.','Positive C and this passive network → decaying disturbances.'],281,16);break;
   case 'steady':case 'steady-balance':table(['Baseline: 8 / 4 / 0 W','Temperature','Rise above 25 °C'],[['Node A','60.4783 °C','35.4783 K'],['Node B','57.6957 °C','32.6957 K'],['Node S','49.0000 °C','24.0000 K'],['Ambient discharge','12.0000 W','equals total input']],{y:229,widths:[210,150,180],height:49});note('Solve G θ = P, then add ambient ONCE; internal heat is not extra loss.',496);break;
   case 'coupling':txt('Steady rise = G⁻¹ × nodal power',678,233,25,C.mint,true);table(['Transfer coefficient','Value','Meaning'],[['G⁻¹_AA','3.30435 K/W','self'],['G⁻¹_AB','2.26087 K/W','cross coupling'],['Actual branch R_AB','8.00000 K/W','different object']],{y:297,widths:[225,155,160],height:48});note('The inverse includes all network paths; reciprocity holds for this model.',494);break;
   case 'effective-scalar':cards(['One rise-per-total-watt scalar hides heat location.','Junction-to-ambient metrics depend on mounting and boundaries.','ΨJT is not an isolated heat-path resistance.','Check definitions before combining thermal numbers.'],230,18);break;
   case 'initial-state':cards(['Initial condition = existing 8 W + 4 W steady state.','A / B / S = 60.4783 / 57.6957 / 49 °C.','Starting all nodes at 25 °C would be a different cold start.','Keep node temperatures separate from incremental event energy.'],230,18);break;
   case 'single-pulse':case 'power-step':case 'pulse-maximum':temperaturePlot(thermalData.singlePulseRows,{xmax:1.2,ymin:45,ymax:90,limits:true,marker:current.physicalTime,footer:v.key==='power-step'?'A: 8 → 16 → 8 W at 0 / 0.5 s. Initial dT_A/dt = 100 K/s; T stays continuous.':'A single-pulse peak 71.0310 °C < 85; sustained high 86.9130 °C > 85.'});break;
   case 'transition':temperaturePlot(thermalData.singlePulseRows,{xmax:1.2,ymin:45,ymax:75,marker:current.physicalTime,footer:'Three time constants: 20.2413 / 0.10818 / 0.06100 s. Carry the state across segments.'});break;
   case 'numerical-check':table(['At physical t = 0.5 s','Maximum error','Interpretation'],[['RK4 Δt = 1 ms','2.77 × 10⁻¹¹ K','implementation'],['RK4 Δt = 0.5 ms','1.70 × 10⁻¹² K','implementation'],['Both compared to','same exponential','not hardware']],{y:246,widths:[225,170,145],height:54});note('Both below 10⁻⁹ K. Numerical agreement is not measured validation.',476);break;
   case 'delayed-maximum':table(['Single-pulse node peak','Physical time','Temperature'],[['A','0.500000 s','71.0310 °C'],['B','0.503916 s','59.9757 °C'],['S','0.913840 s','49.3826 °C']],{y:245,widths:[240,150,150],height:53});cards(['The extra power ends at 0.5 s; B and S peak later.','Derivative brackets + stationary points + segment endpoints.'],432,16);break;
   case 'heat-storage':case 'energy-integral':{
    txt('4 J = incremental event input',678,232,25,C.mint,true);table(['Energy ledger','Amount','Scope'],[['Total: 20 W × 0.5 s','10 J','includes baseline'],['Baseline: 12 W × 0.5 s','6 J','not added twice'],['Extra: 8 W × 0.5 s','4 J','increment only'],['At 120 s: ambient + stored','3.989157 + 0.010843 J','sum = 4 J']],{y:286,widths:[247,190,105],height:44});note('Finite observation leaves residual energy; ending extra power is not instant cooling.',510);break;}
   case 'periodic-initial':temperaturePlot(thermalData.periodicDisplayTraces[1].rows,{xmax:2,ymin:45,ymax:80,marker:current.physicalTime,footer:'Steady cycle x(2 s) = x(0); A starts at 64.3751 °C. Never reset each cycle to baseline.'});break;
   case 'periodic-peak':case 'mean-versus-peak':temperaturePlot(thermalData.periodicDisplayTraces[1].rows,{xmax:2,ymin:45,ymax:80,marker:current.physicalTime,footer:'25% duty: total mean 14 W; A mean 67.0870 °C ≠ peak 74.8328 °C at 0.5 s.'});break;
   case 'duty-cycle':{
    const p=chart({xmax:2,ymin:60,ymax:85,xticks:[0,.5,1,1.5,2],yticks:[60,65,70,75,80,85],xlabel:'Physical time / s',ylabel:'Periodic A temperature / °C',y:282,h:170});legend([['10% duty',C.blue],['25%',C.gold],['50%',C.red]]);thermalData.periodicDisplayTraces.forEach((c,i)=>trace(p,c.rows.map(r=>[r[0],r[3]]),[C.blue,C.gold,C.red][i],2.5));plotLedger.push({kind:'three-independent-periodic-cases',dutyCycles:[.1,.25,.5],periodSeconds:2,rowsEach:1001,columns:[0,3],units:['s','°C']});note('Peaks: 70.8822 / 74.8328 / 79.0209 °C. Same period, powers and network.',516);break;}
   case 'controlled-candidate':case 'fair-comparison':table(['Baseline power, same 25 °C','R_Sa','A (°C)'],[['Original','2 K/W','60.4783'],['Candidate','1.2 K/W','50.8783'],['Only outlet R changes','−0.8 K/W','−9.6 K']],{y:244,widths:[280,125,135],height:54});cards([v.key==='fair-comparison'?'At 35 °C ambient candidate A = 60.8783: unequal boundary.':'All three nodes drop 9.6 K at the SAME 12 W input.','Assumed resistance change; not a measured cooler specification.'],435,16);break;
   case 'unfair-ambient':table(['Comparison','Ambient','A (°C)'],[['Original, R_Sa 2','25 °C','60.4783'],['Candidate, R_Sa 1.2','35 °C','60.8783'],['Misleading apparent ranking','different','+0.4 °C']],{y:244,widths:[280,125,135],height:54});cards(['The candidate gained 10 K from its warmer boundary.','Restore identical ambient conditions before ranking cooling.'],435,16);break;
   case 'sustained-fail':table(['Original, 20 W / 25 °C','Temperature','Screen'],[['A, limit 85 °C','86.9130 °C','FAIL'],['B, limit 80 °C','75.7826 °C','PASS*'],['S, R_Sa = 2 K/W','65.0000 °C','20 W outlet']],{y:245,widths:[260,160,120],height:53});note('A brief pulse passing does not clear sustained-load failure. Overall HOLD.',482,C.red);break;
   case 'nominal-candidate':table(['Candidate, 20 W / 25 °C','Temperature','Screen'],[['A, limit 85 °C','70.9130 °C','PASS*'],['B, limit 80 °C','59.7826 °C','PASS*'],['S, R_Sa = 1.2 K/W','49.0000 °C','20 W outlet']],{y:245,widths:[260,160,120],height:53});note('*Declared nominal thermal assumptions only; not corner, lifetime or C07 clearance.',482);break;
   case 'corner':cards(['35 °C ambient; R_AS / R_BS / R_AB = 1.8 / 2.4 / 9.6 K/W','R_Sa = 1.5 K/W; P_A / P_B = 17.6 / 4.4 W','C_A / C_B / C_S = 0.072 / 0.036 / 9 J/K','A 96.9252 > 85 °C; B 82.2330 > 80 °C: BOTH FAIL.'],230,17);note('Declared sensitivity, not proven worst case. C does not change steady results.',516,C.red);break;
   case 'candidate-and-corner':releaseTable();break;
   case 'model-class':cards(['Foster fitting nodes are not physical material layers.','Do not attach a heatsink to an arbitrary fitted internal node.','A suitable Cauer representation still needs checked meaning.','This three-node branch model is assumed, not vendor-extracted.'],230,17);break;
   case 'validation':cards(['Match loads, mounting, ambient sensor and uncertainty.','Check detailed geometry, materials, interfaces and convergence.','Three uniform node values cannot certify intradie hotspots.','Temperature dependence, airflow and leakage feedback remain.'],230,17);break;
   case 'handoff':case 'evidence-handoff':releaseTable();break;
   default:throw Error('Missing C08 diagram '+v.key);
  }
 }
 function setCamera(v){
  g.updateWorldMatrix(true,true);const bounds=new T.Box3().setFromObject(g),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
  const az=.08+.14*Math.sin(v.p*Math.PI*2-Math.PI/3),elevation=1.02+.035*Math.cos(v.p*Math.PI*2),dir=new T.Vector3(Math.sin(az)*Math.cos(elevation),Math.sin(elevation),Math.cos(az)*Math.cos(elevation)),corners=[];
  for(const x of[bounds.min.x,bounds.max.x])for(const y of[bounds.min.y,bounds.max.y])for(const z of[bounds.min.z,bounds.max.z])corners.push(new T.Vector3(x,y,z));let distance=Math.max(size.x,size.z)*1.25;
  for(let k=0;k<50;k++){camera.position.copy(center).addScaledVector(dir,distance);camera.lookAt(center);camera.updateMatrixWorld(true);if(corners.map(p=>p.clone().project(camera)).every(p=>Math.abs(p.x)<.87&&Math.abs(p.y)<.67))break;distance*=1.045;}
  const ps=corners.map(p=>p.clone().project(camera));return{position:camera.position.toArray(),target:center.toArray(),projectedBounds:{minX:Math.min(...ps.map(p=>p.x)),maxX:Math.max(...ps.map(p=>p.x)),minY:Math.min(...ps.map(p=>p.y)),maxY:Math.max(...ps.map(p=>p.y))}};
 }
 function projectedLabels(){let shown=0;for(const l of labels){const p=g.localToWorld(l.p.clone()).project(camera),x=17+(p.x+1)*310,y=113+(1-p.y)*226;ctx.font='600 14px system-ui';const w=ctx.measureText(l.txt).width+14,left=x-w/2,top=y-11;if(left<22||left+w>632||top<118||top+25>548){layoutWarnings.push({projectedLabel:l.txt,left,top,w});continue;}rect(left,top,w,25,'#081522ed');txt(l.txt,left+7,top+5,14,l.color,true);shown++;}return shown;}
 function render(t){
  if(disposed)throw Error('Disposed');const v=viewAt(script,t),current=sample(v);ink=[];plotLedger=[];layoutWarnings=[];
  nodeLabels.forEach((l,i)=>l.txt=['A','B','S'][i]+'  '+f(current.T[i],3)+' °C');ambientLabel.txt='AMBIENT '+f(current.parameters.ambient_degC,0)+' °C · FIXED';
  flows.forEach((flow,i)=>flow.particles.forEach((particle,j)=>{const phase=((v.time*.38+j*.5)%1+1)%1,u=current.q[i]<0?1-phase:phase;particle.position.copy(flow.a).lerp(flow.b,u);particle.visible=Math.abs(current.q[i])>1e-8;}));
  const cameraState=setCamera(v);renderer.render(scene,camera);rect(0,0,1280,720,C.bg);ctx.drawImage(sceneCanvas,17,113,620,452);
  txt('ORIGINAL 3D TEACHING RECONSTRUCTION',31,122,12,C.gold,true);txt('CASE: '+current.id,31,145,14,C.mint,true);
  txt(current.physicalTime===null?'STEADY CASE · no transient time axis':'PHYSICAL t = '+f(current.physicalTime,3)+' s · distinct from film clock',31,168,14,C.blue);
  const labelCount=projectedLabels();
  txt('P_A '+f(current.power[0],1)+' W  /  P_B '+f(current.power[1],1)+' W  /  ambient '+f(current.parameters.ambient_degC,0)+' °C',31,483,14,C.gold);
  txt('R_AS / R_BS / R_AB / R_Sa: '+[current.parameters.R_A_to_S_K_per_W,current.parameters.R_B_to_S_K_per_W,current.parameters.R_A_to_B_K_per_W,current.parameters.R_S_to_ambient_K_per_W].map(x=>f(x,2)).join(' / ')+' K/W',31,505,13,C.muted);
  txt('q_AB = '+f(current.q[2],3)+' W; positive A → B; markers show direction only.',31,526,13,C.muted);
  txt('Uniform identity colors; not a spatial heatmap or measured package.',31,547,13,C.muted);
  diagram(v,current);
  state={...v,camera:cameraState,drawnText:ink.slice(),layoutWarnings,plots:plotLedger,labelsShown:labelCount,thermal:current,storageNodes:['A','B','S'],ambientIsStorageNode:false,temperatureFieldResolved:false,uniformIdentityColors:true,qrPanel:v.time>=script.durationSeconds-10,qrRect:{x:1038,y:246,width:210,height:289},captionSafeArea:{x:0,y:577,width:1280,height:140},releaseDecision:'HOLD',originalModel:true,hardwareMeasurement:false,extractedGeometry:false,photorealFactoryFootage:false};return JSON.parse(JSON.stringify(state));
 }
 return{render,getState:()=>state&&JSON.parse(JSON.stringify(state)),dispose(){if(!disposed){renderer.dispose();for(const x of owned)x.dispose();disposed=true;}},resize(){canvas.width=1280;canvas.height=720;renderer.setSize(620,452,false);}};
}
window.MG_C08_SCENE={version:'35.0.0-scene-draft',keys:KEYS,create,validateScript,prepareThermal,viewAt};
})();
