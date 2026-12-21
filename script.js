const graph = {"directed": true, "unit": "minutes", "nodes": [{"id": "A", "name": "School", "x": 100, "y": 75}, {"id": "B", "name": "Library", "x": 290, "y": 75}, {"id": "C", "name": "Park", "x": 480, "y": 75}, {"id": "D", "name": "Market", "x": 670, "y": 75}, {"id": "E", "name": "Tower", "x": 860, "y": 75}, {"id": "F", "name": "Cafe", "x": 100, "y": 225}, {"id": "G", "name": "Museum", "x": 290, "y": 225}, {"id": "H", "name": "Stadium", "x": 480, "y": 225}, {"id": "I", "name": "Pool", "x": 670, "y": 225}, {"id": "J", "name": "Garden", "x": 860, "y": 225}, {"id": "K", "name": "Station", "x": 100, "y": 375}, {"id": "L", "name": "Arcade", "x": 290, "y": 375}, {"id": "M", "name": "Plaza", "x": 480, "y": 375}, {"id": "N", "name": "Cinema", "x": 670, "y": 375}, {"id": "O", "name": "Lake", "x": 860, "y": 375}, {"id": "P", "name": "Bakery", "x": 100, "y": 525}, {"id": "Q", "name": "Studio", "x": 290, "y": 525}, {"id": "R", "name": "Pier", "x": 480, "y": 525}, {"id": "S", "name": "Mall", "x": 670, "y": 525}, {"id": "T", "name": "Lighthouse", "x": 860, "y": 525}], "edges": [{"from": "A", "to": "B", "weight": 9}, {"from": "A", "to": "F", "weight": 2}, {"from": "F", "to": "G", "weight": 2}, {"from": "G", "to": "B", "weight": 1}, {"from": "B", "to": "C", "weight": 3}, {"from": "C", "to": "D", "weight": 6}, {"from": "D", "to": "E", "weight": 2}, {"from": "E", "to": "J", "weight": 3}, {"from": "J", "to": "I", "weight": 2}, {"from": "I", "to": "D", "weight": 1}, {"from": "I", "to": "H", "weight": 4}, {"from": "C", "to": "H", "weight": 2}, {"from": "H", "to": "G", "weight": 3}, {"from": "G", "to": "L", "weight": 4}, {"from": "L", "to": "K", "weight": 3}, {"from": "K", "to": "F", "weight": 5}, {"from": "K", "to": "P", "weight": 3}, {"from": "P", "to": "Q", "weight": 4}, {"from": "Q", "to": "L", "weight": 2}, {"from": "Q", "to": "R", "weight": 6}, {"from": "R", "to": "M", "weight": 2}, {"from": "M", "to": "L", "weight": 1}, {"from": "M", "to": "H", "weight": 3}, {"from": "M", "to": "N", "weight": 4}, {"from": "N", "to": "I", "weight": 3}, {"from": "J", "to": "O", "weight": 7}, {"from": "O", "to": "N", "weight": 2}, {"from": "O", "to": "S", "weight": 3}, {"from": "S", "to": "T", "weight": 5}, {"from": "N", "to": "S", "weight": 4}, {"from": "S", "to": "R", "weight": 2}]};
const COLORS=['#22c55e','#3b82f6','#f59e0b'];
// مقیاس قراردادی برای فاصله نمایشی؛ با داده واقعی طول جاده جایگزین شود.
const METERS_PER_PIXEL=2;
const byId=Object.fromEntries(graph.nodes.map(n=>[n.id,n]));
let start=null,end=null,routes=[],activeRoute=0;
const $=id=>document.getElementById(id);
function dist(edge){const a=byId[edge.from],b=byId[edge.to];return Math.round(Math.hypot(a.x-b.x,a.y-b.y)*METERS_PER_PIXEL)}
function edgeKey(e){return e.from+'>'+e.to}
function adjacency(bannedEdges=new Set(),bannedNodes=new Set()){
 const adj={};graph.nodes.forEach(n=>adj[n.id]=[]);
 graph.edges.forEach(e=>{if(!bannedEdges.has(edgeKey(e))&&!bannedNodes.has(e.from)&&!bannedNodes.has(e.to))adj[e.from].push(e)});
 return adj;
}
function dijkstra(source,target,bannedEdges=new Set(),bannedNodes=new Set()){
 if(bannedNodes.has(source)||bannedNodes.has(target))return null;
 const adj=adjacency(bannedEdges,bannedNodes),d={},prev={},used=new Set();
 graph.nodes.forEach(n=>d[n.id]=Infinity);d[source]=0;
 while(true){let u=null,best=Infinity;for(const id in d)if(!used.has(id)&&d[id]<best){best=d[id];u=id}
 if(u===null)break;if(u===target)break;used.add(u);
 for(const e of adj[u]){const alt=d[u]+e.weight;if(alt<d[e.to]){d[e.to]=alt;prev[e.to]=e}}
 }
 if(!Number.isFinite(d[target]))return null;
 const edges=[];let cur=target;while(cur!==source){const e=prev[cur];if(!e)return null;edges.unshift(e);cur=e.from}
 return makeRoute(edges);
}
function makeRoute(edges){return {edges,nodes:edges.length?[edges[0].from,...edges.map(e=>e.to)]:[start||end],time:edges.reduce((s,e)=>s+e.weight,0),meters:edges.reduce((s,e)=>s+dist(e),0)}}
// Yen: تولید K مسیر ساده با کمترین مجموع وزن
function yen(source,target,K){
 const first=dijkstra(source,target);if(!first)return [];
 const A=[first],B=[],seen=new Set([first.edges.map(edgeKey).join('|')]);
 for(let k=1;k<K;k++){
  const prevRoute=A[k-1];
  for(let i=0;i<prevRoute.nodes.length-1;i++){
   const rootNodes=prevRoute.nodes.slice(0,i+1),rootEdges=prevRoute.edges.slice(0,i);
   const bannedEdges=new Set(),bannedNodes=new Set(rootNodes.slice(0,-1));
   for(const p of A){if(p.edges.length>i&&rootEdges.every((e,j)=>edgeKey(e)===edgeKey(p.edges[j])))bannedEdges.add(edgeKey(p.edges[i]))}
   const spur=dijkstra(rootNodes[rootNodes.length-1],target,bannedEdges,bannedNodes);
   if(spur){const edges=[...rootEdges,...spur.edges],key=edges.map(edgeKey).join('|');if(!seen.has(key)){seen.add(key);B.push(makeRoute(edges))}}
  }
  if(!B.length)break;B.sort((a,b)=>a.time-b.time||a.meters-b.meters);A.push(B.shift());
 }
 return A;
}
function el(tag,attrs={},text){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(text!==undefined)n.textContent=text;return n}
function renderBase(){
 const rg=$('roads'),ng=$('nodes');rg.innerHTML='';ng.innerHTML='';
 const defs=$('map').querySelector('defs');for(let i=0;i<COLORS.length;i++){const marker=el('marker',{id:'routeArrow'+i,markerWidth:5,markerHeight:5,refX:4.5,refY:2.5,orient:'auto'});marker.append(el('path',{d:'M0 0L5 2.5L0 5',fill:'none',stroke:COLORS[i],'stroke-width':1}));defs.append(marker)}
 graph.edges.forEach((e,i)=>{const a=byId[e.from],b=byId[e.to],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
 const sx=a.x+ux*19,sy=a.y+uy*19,ex=b.x-ux*25,ey=b.y-uy*25;
 rg.append(el('line',{x1:sx,y1:sy,x2:ex,y2:ey,class:'road','data-edge':edgeKey(e)}));
 const mx=(sx+ex)/2,my=(sy+ey)/2;const label=el('text',{x:mx+uy*10,y:my-ux*10,class:'road-label','data-label':'1'},String(e.weight));rg.append(label);
 });
 graph.nodes.forEach(n=>{const g=el('g',{class:'node',transform:`translate(${n.x} ${n.y})`,'data-id':n.id,tabindex:'0',role:'button','aria-label':n.id+' '+n.name});
 g.append(el('circle',{r:17}));g.append(el('text',{y:1},n.id));g.append(el('text',{y:32,class:'name'},n.name));g.addEventListener('click',()=>selectNode(n.id));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectNode(n.id)}});ng.append(g)});
}
function selectNode(id){if(!start|| (start&&end)){start=id;end=null;routes=[];$('onlyShortest').checked=false;$('status').textContent='مبدأ انتخاب شد'}else if(id===start){return}else{end=id;$('status').textContent='مقصد انتخاب شد'}updateLabels();renderSelection();renderRoutes()}
function updateLabels(){$('startLabel').textContent=start?start+' · '+byId[start].name:'انتخاب نشده';$('endLabel').textContent=end?end+' · '+byId[end].name:'انتخاب نشده'}
function renderSelection(){document.querySelectorAll('.node').forEach(g=>{g.classList.toggle('start',g.dataset.id===start);g.classList.toggle('end',g.dataset.id===end)})}
function drawRoutes(){
 const layer=$('routeLayer');layer.innerHTML='';if(!routes.length)return;
 const visible=$('onlyShortest').checked?routes.slice(0,1):routes;
 // مسیرهای جایگزین اول رسم می‌شوند تا مسیر سبز در بالاترین لایه و کاملاً خوانا بماند.
 const order=visible.map((r,i)=>i).sort((a,b)=>b-a);
 order.forEach(idx=>{const r=routes[idx];r.edges.forEach((e,j)=>{const a=byId[e.from],b=byId[e.to];const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
 const lane=idx===0?0:(idx===1?8:-8);const x1=a.x+ux*20+uy*lane,y1=a.y+uy*20-ux*lane,x2=b.x-ux*25+uy*lane,y2=b.y-uy*25-ux*lane;
 layer.append(el('line',{x1,y1,x2,y2,stroke:COLORS[idx%COLORS.length],'marker-end':'url(#routeArrow'+idx+')',class:'route-road'+(idx===0?' shortest':'')}));
 });});
}
function renderRoutes(){
 const box=$('results');box.innerHTML='';$('resultCount').textContent=routes.length+' مسیر';
 if(!routes.length){box.innerHTML='<div class="empty">برای این انتخاب هنوز مسیری محاسبه نشده است.</div>';drawRoutes();return}
 routes.forEach((r,i)=>{const card=document.createElement('div');card.className='route-card'+(i===activeRoute?' active':'');card.style.setProperty('--route-color',COLORS[i%COLORS.length]);card.addEventListener('click',()=>{activeRoute=i;renderRoutes()});
 const top=document.createElement('div');top.className='route-top';const name=document.createElement('div');name.className='route-name';const index=document.createElement('span');index.className='route-index';index.textContent=String(i+1);const title=document.createElement('span');title.textContent=i===0?'سریع‌ترین مسیر':'مسیر جایگزین '+i;const colorName=document.createElement('span');colorName.className='route-color-name';colorName.textContent=['سبز','آبی','نارنجی'][i%3];name.append(index,title,colorName);const time=document.createElement('div');time.className='route-time';time.textContent=String(r.time);top.append(name,time);
 const detail=document.createElement('div');detail.className='route-details';detail.textContent=r.nodes.join(' ← ');
 const meta=document.createElement('div');meta.className='route-meta';[r.edges.length,r.meters.toLocaleString('fa-IR')].forEach(value=>{const item=document.createElement('span');item.textContent=String(value);meta.append(item)});
 card.append(top,detail,meta);box.append(card)});
 drawRoutes();
}
$('findBtn').addEventListener('click',()=>{if(!start||!end){$('status').textContent='مبدأ و مقصد را انتخاب کن';return}const t=performance.now();routes=yen(start,end,Number($('kSelect').value));const elapsed=(performance.now()-t).toFixed(2);activeRoute=0;$('status').textContent=routes.length?'محاسبه در '+elapsed+' ms':'مسیری پیدا نشد';$('onlyShortest').checked=false;renderRoutes()});
$('clearBtn').addEventListener('click',()=>{start=end=null;routes=[];activeRoute=0;$('onlyShortest').checked=false;updateLabels();renderSelection();renderRoutes();$('status').textContent='پاک شد'});
$('onlyShortest').addEventListener('change',drawRoutes);
$('showRoadLabels').addEventListener('change',e=>document.querySelectorAll('.road-label').forEach(x=>x.style.display=e.target.checked?'':'none'));
renderBase();updateLabels();renderSelection();
