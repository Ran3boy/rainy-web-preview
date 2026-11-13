import {useEffect, useRef, useState} from 'react';
import {asset} from './data';

export type Layer = 'look'|'structure'|'search';
const poses={
  look:{x:.14,y:-.30,z:-.12,scale:1,color:0x5a6068,roughness:.22,metalness:1},
  structure:{x:.03,y:.37,z:-.04,scale:.94,color:0x363d44,roughness:.48,metalness:.55},
  search:{x:.22,y:-.67,z:.06,scale:.98,color:0x746056,roughness:.31,metalness:.86},
};
const motionQuery='(prefers-reduced-motion: reduce)';
// Intersect the real surface with evenly spaced planes for the structure view.
// This draws readable sections rather than all 255,030 triangle edges.
function sectionPositions(position: {count:number;getX(i:number):number;getY(i:number):number;getZ(i:number):number}, index:{count:number;getX(i:number):number}) {
  let min=Infinity,max=-Infinity;
  for(let i=0;i<position.count;i++){const y=position.getY(i);min=Math.min(min,y);max=Math.max(max,y);}
  const step=(max-min)/21, lines:number[]=[];
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
    const y0=position.getY(a),y1=position.getY(b),y2=position.getY(c);
    const start=Math.max(1,Math.ceil((Math.min(y0,y1,y2)-min)/step));
    const end=Math.min(20,Math.floor((Math.max(y0,y1,y2)-min)/step));
    for(let j=start;j<=end;j++){
      const y=min+j*step;
      for(const [u,v,yu,yv] of [[a,b,y0,y1],[b,c,y1,y2],[c,a,y2,y0]]){
        if((yu<=y&&y<yv)||(yv<=y&&y<yu)){
          const t=(y-yu)/(yv-yu);
          lines.push(position.getX(u)+(position.getX(v)-position.getX(u))*t,y,position.getZ(u)+(position.getZ(v)-position.getZ(u))*t);
        }
      }
    }
  }
  return new Float32Array(lines);
}
type DataConnection=EventTarget & {saveData?:boolean};
const connection=()=> (navigator as Navigator & {connection?:DataConnection}).connection;
const prefersStatic=()=>matchMedia(motionQuery).matches || !!connection()?.saveData;

export default function Scene({layer,paused,onMotionAvailable}:{layer:Layer;paused:boolean;onMotionAvailable:(available:boolean)=>void}) {
  const host=useRef<HTMLDivElement>(null);
  const state=useRef({layer,paused});
  const wake=useRef(()=>{});
  const [staticMode,setStaticMode]=useState(prefersStatic);
  const [status,setStatus]=useState<'loading'|'ready'|'fallback'>('loading');
  useEffect(()=>{state.current={layer,paused};wake.current();},[layer,paused]);
  useEffect(()=>onMotionAvailable(!staticMode&&status==='ready'),[onMotionAvailable,staticMode,status]);
  useEffect(()=>{
    const media=matchMedia(motionQuery), network=connection();
    const sync=()=>setStaticMode(prefersStatic());
    media.addEventListener('change',sync);network?.addEventListener('change',sync);
    return()=>{media.removeEventListener('change',sync);network?.removeEventListener('change',sync);};
  },[]);
  useEffect(()=>{
    if(staticMode)return;
    const el=host.current!;
    const abort=new AbortController();
    let gone=false, started=false, visible=false, release=()=>{}, refresh=()=>{}, pendingSetup:(()=>void)|undefined;
    setStatus('loading');
    const visibility=()=>{
      if(visible&&!document.hidden){void load();const setup=pendingSetup;pendingSetup=undefined;setup?.();}
      refresh();
    };
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility();});
    io.observe(el);
    document.addEventListener('visibilitychange',visibility);

    async function load(){
      if(started||gone)return;
      started=true;
      try {
        const [T,{GLTFLoader},bytes]=await Promise.all([
          import('three'),import('three/addons/loaders/GLTFLoader.js'),
          fetch(asset('sculpture.glb'),{signal:abort.signal}).then(r=>{if(!r.ok)throw Error('Sculpture unavailable');return r.arrayBuffer();}),
        ]);
        if(gone)return;
        const {scene:model}=await new GLTFLoader().parseAsync(bytes,'');
        if(gone){model.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose();}});return;}
        const disposeModel=()=>model.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose();}});
        release=disposeModel;
        const setup=()=>{
          try{
          const renderer=new T.WebGLRenderer({alpha:true,antialias:innerWidth>700,powerPreference:'low-power'});
          const cleanup:Array<()=>void>=[()=>renderer.dispose()];
          release=()=>{while(cleanup.length)cleanup.pop()!();};
          model.traverse(o=>{if(o instanceof T.Mesh){cleanup.push(()=>o.geometry.dispose());o.material.dispose();}});
          renderer.outputColorSpace=T.SRGBColorSpace;
          renderer.toneMapping=T.ACESFilmicToneMapping;
          renderer.toneMappingExposure=1.12;
          renderer.domElement.setAttribute('aria-hidden','true');
          el.append(renderer.domElement);cleanup.push(()=>renderer.domElement.remove());
          const scene=new T.Scene(),studio=new T.Scene();
          studio.background=new T.Color(0x73767a);
          function panel(w:number,h:number,x:number,y:number,z:number,color:number,power:number){
            const geo=new T.PlaneGeometry(w,h);
            const mat=new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power),side:T.DoubleSide});
            const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.lookAt(0,0,0);studio.add(mesh);
            cleanup.push(()=>{geo.dispose();mat.dispose();});
          }
          panel(2.6,5.5,-3,2,2,0xfff8ef,3.8);
          panel(.85,5,3,1,1,0xffffff,4.1);
          panel(5,2,0,4,-2,0xffffff,4.2);
          panel(3,1.7,-1,-2,3,0xe2e8ee,1.8);
          panel(.7,2.4,3,-.6,-2,0xc68661,1.25);
          const pmrem=new T.PMREMGenerator(renderer);cleanup.push(()=>pmrem.dispose());
          let env=pmrem.fromScene(studio,.08,.1,20,{size:128});cleanup.push(()=>env.dispose());
          scene.environment=env.texture;
          const light=new T.DirectionalLight(0xfff6eb,1.45);light.position.set(-3,4,5);scene.add(light);
          const camera=new T.PerspectiveCamera(31,1,.01,100);camera.position.z=4.7;
          const pivot=new T.Group();scene.add(pivot);
          const material=new T.MeshStandardMaterial();
          const wire=new T.LineBasicMaterial({color:0xd8ddd9,transparent:true,opacity:.62,depthWrite:false});
          cleanup.push(()=>{material.dispose();wire.dispose();});
          model.position.sub(new T.Box3().setFromObject(model).getCenter(new T.Vector3()));
          const meshes:InstanceType<typeof T.Mesh>[]=[];
          model.traverse(o=>{if(o instanceof T.Mesh)meshes.push(o);});
          meshes.forEach(mesh=>{mesh.material=material;});
          let overlays:InstanceType<typeof T.LineSegments>[]|undefined;
          function showSections(active:boolean){
            material.polygonOffset=active;material.polygonOffsetFactor=1;material.polygonOffsetUnits=1;
            if(active&&!overlays)overlays=meshes.map(mesh=>{
              const geometry=new T.BufferGeometry();
              geometry.setAttribute('position',new T.BufferAttribute(sectionPositions(mesh.geometry.getAttribute('position'),mesh.geometry.index!),3));
              const lines=new T.LineSegments(geometry,wire);mesh.add(lines);
              cleanup.push(()=>geometry.dispose());return lines;
            });
            overlays?.forEach(lines=>{lines.visible=active;});
          }
          pivot.add(model);
          const color=new T.Color();
          let frame=0,last=0,elapsed=0,px=0,py=0,dirty=true,rendered=false,contextLost=false;
          let mobile=innerWidth<=700;
          function applySize(){
            const {width,height}=el.getBoundingClientRect();if(!width||!height)return;
            mobile=innerWidth<=700;
            renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1:1.35));
            renderer.setSize(width,height,false);
            camera.aspect=width/height;camera.updateProjectionMatrix();dirty=true;schedule();
          }
          function schedule(){if(!gone&&!frame&&!contextLost&&visible&&!document.hidden)frame=requestAnimationFrame(draw);}
          function halt(){cancelAnimationFrame(frame);frame=0;last=0;}
          let lastLayer:Layer|undefined;
          function draw(time:number){
            frame=0;
            if(!visible||document.hidden)return;
            if(last&&time-last<(mobile?48:32)){schedule();return;}
            const dt=last?Math.min(time-last,64):32;
            last=time;
            const {layer,paused}=state.current, pose=poses[layer];
            const changed=lastLayer!==layer;
            if(changed){showSections(layer==='structure');lastLayer=layer;}
            const moving=!paused&&layer==='look';
            if(moving)elapsed+=dt;
            const y=pose.y+(layer==='look'?Math.sin(elapsed/3900)*.13+px*.14:0);
            const x=pose.x+(layer==='look'?Math.sin(elapsed/4700)*.032+py*.06:0);
            const lift=layer==='look'?Math.sin(elapsed/3500)*.022:0;
            const ease=(!rendered||paused&&changed)?1:1-Math.exp(-dt/100);
            const lerp=(a:number,b:number)=>Math.abs(a-b)<.001?b:a+(b-a)*ease;
            color.set(pose.color);
            const transitioning= Math.abs(pivot.rotation.y-y)+Math.abs(pivot.rotation.x-x)+Math.abs(pivot.rotation.z-pose.z)+Math.abs(pivot.scale.x-pose.scale)+Math.abs(material.roughness-pose.roughness)>.003;
            if(!rendered||dirty||changed||moving||(!paused&&transitioning)){
              pivot.rotation.set(lerp(pivot.rotation.x,x),lerp(pivot.rotation.y,y),lerp(pivot.rotation.z,pose.z));
              pivot.position.y=lerp(pivot.position.y,lift);
              pivot.scale.setScalar(lerp(pivot.scale.x,pose.scale));
              material.color.lerp(color,ease);
              material.roughness=lerp(material.roughness,pose.roughness);
              material.metalness=lerp(material.metalness,pose.metalness);
              renderer.render(scene,camera);dirty=false;
              if(!rendered){rendered=true;setStatus('ready');}
            }
            if(moving||(!paused&&transitioning))schedule();else last=0;
          }
          const resize=new ResizeObserver(applySize);resize.observe(el);cleanup.push(()=>resize.disconnect());
          const move=(e:PointerEvent)=>{if(e.pointerType==='mouse'&&innerWidth>800&&!state.current.paused){const b=el.getBoundingClientRect();px=(e.clientX-b.left)/b.width-.5;py=(e.clientY-b.top)/b.height-.5;}};
          const leave=()=>{px=py=0;};
          const lost=(event:Event)=>{event.preventDefault();contextLost=true;halt();setStatus('fallback');};
          const restored=()=>{
            try{env.dispose();env=pmrem.fromScene(studio,.08,.1,20,{size:128});scene.environment=env.texture;contextLost=false;dirty=true;rendered=false;schedule();}
            catch{contextLost=true;setStatus('fallback');}
          };
          el.addEventListener('pointermove',move);el.addEventListener('pointerleave',leave);
          renderer.domElement.addEventListener('webglcontextlost',lost);
          renderer.domElement.addEventListener('webglcontextrestored',restored);
          cleanup.push(()=>{halt();el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);renderer.domElement.removeEventListener('webglcontextlost',lost);renderer.domElement.removeEventListener('webglcontextrestored',restored);});
          refresh=()=>{if(!visible||document.hidden)halt();else schedule();};
          wake.current=()=>{if(state.current.paused&&lastLayer===state.current.layer&&!dirty)halt();else schedule();};
          applySize();
          }catch{release();if(!gone)setStatus('fallback');}
        };
        if(visible&&!document.hidden)setup();else pendingSetup=setup;
      }catch{release();if(!gone)setStatus('fallback');}
    }
    return()=>{gone=true;abort.abort();io.disconnect();document.removeEventListener('visibilitychange',visibility);wake.current=()=>{};release();};
  },[staticMode]);
  return <div className={`liquid-scene layer-${layer} scene-${staticMode?'fallback':status}`} ref={host} role="img" aria-label={`Liquid Nexus: ${staticMode||status==='fallback'?'статичное изображение':layer==='look'?'чёрный хром':layer==='structure'?'сечения формы':'поисковый слой'}`}>
    <img src={asset('sculpture.webp')} alt="" fetchPriority="high"/>
    {layer==='search'&&<div className="scene-annotations" aria-hidden="true"><span>Содержание</span><span>Структура</span><span>Доступность</span></div>}
  </div>;
}
