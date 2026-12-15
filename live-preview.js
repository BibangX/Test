const css=document.createElement('link');
css.rel='stylesheet';css.href=new URL('./live-preview.css',import.meta.url);document.head.append(css);
function el(parent,tag,text,cls){
 const e=document.createElement(tag);if(cls)e.className=cls;
 if(tag==='button')e.type='button';e.textContent=text;parent.append(e);return e
}
export function live(form,id,values){
 const root=document.createElement('div');root.className='lp';form.before(root);
 const tabs=el(root,'div','','lp-tabs'),edit=el(tabs,'button','Fill details'),view=el(tabs,'button','Preview');
 root.append(form);
 const box=el(root,'aside','','lp-box'),bar=el(box,'div','','lp-bar');
 const prev=el(bar,'button','‹'),label=el(bar,'strong','Live preview'),next=el(bar,'button','›');
 const minus=el(bar,'button','−'),zoom=el(bar,'button','100%'),plus=el(bar,'button','+');
 [prev,next,minus,zoom,plus].forEach((b,i)=>b.setAttribute('aria-label',['Previous page','Next page','Zoom out','Fit page width','Zoom in'][i]));
 const msg=el(box,'div','Loading preview…','lp-msg');
 const scroll=el(box,'div','','lp-scroll');scroll.tabIndex=0;
 const paper=el(scroll,'div','','lp-paper'),image=el(paper,'img','');
 image.alt='';const background=new URL('./vendor/live-'+id+'.png',import.meta.url);
 const layer=el(paper,'canvas','');layer.setAttribute('aria-label','Draft document preview');
 el(box,'div','Draft only · Blue: editing · Yellow: missing. Review the final PDF before printing.','lp-note');
 let worker,timer,n=0,pages=[],page=0,size=100,active='',busy=false,queued=false;
 const mobile=matchMedia('(max-width:960px)');
 function tab(show){root.classList.toggle('lp-show',show);edit.setAttribute('aria-pressed',!show);view.setAttribute('aria-pressed',show)}
 edit.onclick=()=>tab(false);view.onclick=()=>{tab(true);update()};tab(false);
 function draw(){
  const p=pages[page];if(!p)return;
  label.textContent='Page '+(page+1)+' / '+pages.length;
  prev.disabled=!page;next.disabled=page>=pages.length-1;
  const ctx=layer.getContext('2d');layer.width=p.width*2;layer.height=p.height*2;ctx.scale(2,2);
  paper.style.aspectRatio=p.width+'/'+p.height;
  for(const t of p.items){
   const y=p.height-t.y;
   if(t.mark){ctx.fillStyle=t.mark===2?'#a6def7bb':'#ffe18dad';ctx.fillRect(t.x-1,y-t.size,t.width+2,t.size*1.25)}
   ctx.font=(t.bold?'bold ':'')+t.size+'px '+(['moa','waiver'].includes(id)?'"Times New Roman",serif':'Arial,sans-serif');
   ctx.fillStyle='#181716';ctx.fillText(t.value,t.x,y,t.width||20)
  }
 }
 function go(i){if(!pages[i])return;page=i;scroll.scrollTop=0;draw()}
 prev.onclick=()=>go(page-1);next.onclick=()=>go(page+1);
 function scale(v){size=v;paper.style.width=v+'%';zoom.textContent=v+'%';minus.disabled=v<=75;plus.disabled=v>=225}
 zoom.onclick=()=>scale(100);minus.onclick=()=>scale(size-25);plus.onclick=()=>scale(size+25);
 function fail(reason){pages=[];paper.hidden=true;prev.disabled=next.disabled=true;label.textContent='Preview';msg.textContent=reason||'Preview unavailable. Continue filling in details and use the final review.'}
 function run(){
  if(!root.isConnected||root.hidden||root.closest('[hidden]')||!root.closest('dialog[open]'))return;
  if(mobile.matches&&!root.classList.contains('lp-show'))return;
  if(!image.hasAttribute('src'))image.src=background;
  if(busy){queued=true;return}
  try{
   if(!worker){
    worker=new Worker(new URL('./live-worker.js',import.meta.url),{type:'module'});
    worker.onerror=()=>{busy=false;worker?.terminate();worker=null;fail()};
    worker.onmessage=({data})=>{
     busy=false;
     if(data.n===n){
      if(data.error)fail(data.error);
      else{
       pages=data.pages;paper.hidden=false;
       const index=pages.findIndex(p=>p.items.some(t=>t.mark===2));
       const target=index<0?Math.min(page,pages.length-1):index;
       if(target!==page)go(target);else draw();
       msg.textContent='Live preview';
      }
     }
     if(queued){queued=false;run()}
    }
   }
   busy=true;worker.postMessage({id,n,active,v:values()})
  }catch{busy=false;fail()}
 }
 function update(){n++;queued=false;clearTimeout(timer);msg.textContent='Updating…';timer=setTimeout(run,360)}
 function stop(){clearTimeout(timer);n++;worker?.terminate();worker=null;busy=queued=false;pages=[];layer.width=1;paper.hidden=true;tab(false)}
 form.addEventListener('focusin',e=>{if(e.target.name&&active!==e.target.name){active=e.target.name;update()}});
 form.addEventListener('input',update);form.addEventListener('change',update);form.addEventListener('reset',update);
 form.addEventListener('click',e=>{if(e.target.closest('button'))update()});
 const dialog=document.getElementById('level-dialog');dialog?.addEventListener('close',stop);
 mobile.addEventListener('change',update);
 update();
 return {update,stop,dispose(){stop();mobile.removeEventListener('change',update);dialog?.removeEventListener('close',stop)}}
}
