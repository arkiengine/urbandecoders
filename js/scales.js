// Axonometric views. Each drawing uses its own model units and a shared projection.
(() => {
  'use strict';
  const section = document.querySelector('#services');
  const tools = section.querySelector('.drawing-tools');
  const motion = tools.querySelector('.motion-control');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const f = n => (Math.round(n * 10) / 10);
  const point = (x,y,z=0) => [f(220+(x-y)*.92),f(190+(x+y)*.408-z)];
  const path = pts => 'M'+pts.map(p=>point(...p).join(',')).join('L');
  const points = (x,y,z,w,d)=>[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];
  const group = (cls,s) => '<g class="'+cls+'">'+s+'</g>';
  const line = (d,stroke='#539fbf',width=.8,attributes='') =>
    '<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+'" '+attributes+'/>';
  const face = (pts,fill,stroke='#72c4e0',width=.85) =>
    '<path d="'+path(pts)+'Z" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
  const rect = (x,y,z,w,d,...style)=>face(points(x,y,z,w,d),...style);
  const ice = '#a4e3fb', blue = '#559ec0', thin = '#245d78', coral = '#ff6452';
  const material = {
    base: ['#092032','#06101d','#0d293a','#357592'],
    slab: ['#3d7891','#193d54','#234d63',ice],
    glazing: ['#174c68','#092943','#15354c','#58a5c5'],
    tile: ['#10364d','#071f31','#0c1d2c','#6dacc5'],
    stone: ['#28576f','#153347','#396781','#75b8d8'],
    detail: ['#3f7a94','#153245','#4592ac','#86c4e0'],
    warm: ['#933732','#542627','#d15143','#ff9780'],
    lit: ['#ee8b54','#d3623d','#ffc498','#ffd4a6']
  };
  function block(x,y,z,w,d,h,palette=material.slab,weight=.85) {
    const [front,side,top,edge]=palette;
    const X=x+w,Y=y+d,Z=z+h;
    return face([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],front,edge,weight)+
      face([[X,Y,z],[X,y,z],[X,y,Z],[X,Y,Z]],side,edge,weight)+
      rect(x,y,Z,w,d,top,edge,weight);
  }
  // The two exposed faces share a consistent floor pitch and bay spacing.
  function facade(x,y,z,w,d,h,nx,ny,levels,colour,thickness=.8) {
    let mullions='';
    for(let i=1;i<nx;i++) {
      const u=x+i*w/nx;
      mullions+=path([[u,y+d,z],[u,y+d,z+h]]);
    }
    for(let j=1;j<ny;j++) {
      const v=y+j*d/ny;
      mullions+=path([[x+w,v,z],[x+w,v,z+h]]);
    }
    for(let k=1;k<levels;k++) {
      const l=z+k*h/levels;
      mullions+=path([[x,y+d,l],[x+w,y+d,l],[x+w,y,l]]);
    }
    return line(mullions,colour,thickness);
  }
  function canopy(id) {
    let dots='';
    for(let i=0;i<73;i++) {
      const a=i*2.4,r=Math.sqrt(i/73),x=f(Math.cos(a)*r*9),y=f(Math.sin(a)*r*13);
      dots+='<circle cx="'+x+'" cy="'+y+'" r="'+(i%3===0?1.4:.88)+'" fill="'+(x+y>0?'#377990':'#91dcde')+'"/>';
    }
    return '<g id="'+id+'-tree"><path d="M0 1V-22M0-7L-5-14M0-9L6-19" fill="none" stroke="#79c9ce" stroke-width="1.3"/><g transform="translate(0 -20)"><ellipse rx="9" ry="13" fill="#103643" stroke="#4a909a" stroke-width=".7"/>'+dots+'</g></g>';
  }
  const tree=(id,x,y,z,k=1)=>'<use href="#'+id+'-tree" transform="translate('+point(x,y,z).join(' ')+') scale('+k+')"/>';
  function ground(w,d) {
    let guides='';
    for(let k=-180;k<=180;k+=24) {
      guides+=path([[k,-195],[k,195]])+path([[-195,k],[195,k]]);
    }
    let s=group('site-grid',line(guides,'#255d79',.55));
    s+=block(-w,-d,-7,w*2,d*2,7,material.base);
    let grid='';
    for(let i=-w+16;i<w;i+=16) grid+=path([[i,-d],[i,d]]);
    for(let i=-d+16;i<d;i+=16) grid+=path([[-w,i],[w,i]]);
    s+=line(grid,'#123e55',.7);
    // Dimension ticks mark the outside edges of the site.
    let rulers=path([[-w,d+13],[w,d+13]])+path([[w+13,d],[w+13,-d]]);
    for(const [x,y] of [[-w,d+13],[w,d+13],[w+13,d],[w+13,-d]]) {
      rulers+=path([[x-4,y-4],[x+4,y+4]]);
    }
    return s+line(rulers,'#45768c',.85);
  }
  function house() {
    const {stone,slab,tile,glazing}=material;
    let s=ground(106,80);
    s+=block(-83,-63,0,169,130,2,tile);
    // Paving, deck, pool and sun loungers.
    for(let i=0;i<8;i++) s+=line(path([[-80,24+i*5,2],[81,24+i*5,2]]),thin,.6);
    s+=rect(-13,32,2,90,27,'#155b7c',ice,1.4);
    for(let i=0;i<10;i++) {
      const x=-9+i*8;
      s+=line(path([[x,37+i%4*4,2],[x+8,37+i%4*4,2]]),'#77d9ee',.8);
    }
    for(let i=0;i<2;i++) s+=block(-42+i*13,35,2,8,18,2,stone)+block(-42+i*13,35,4,8,5,2,stone);
    for(let i=0;i<5;i++) s+=tree('house',-93,-65+i*24,1,1.15+i%2*.4);
    s+=tree('house',90,-51,0,1.42)+tree('house',93,-20,0,1.1);
    let guides='';
    for(const [x,y] of [[-68,14],[70,14],[70,-57],[-68,-57]]) guides+=path([[x,y,3],[x,y,128]]);
    s+=line(guides,blue,.85,'stroke-dasharray="3 4"');
    function level(z,upper) {
      let a=block(-71,-58,z,144,75,3,slab);
      a+=block(-66,-54,z+3,133,63,30,glazing,1);
      for(const i of upper?[0,1,5,6]:[1,2,3,7]) {
        const x=-66+i*13.3;
        a+=face([[x,9,z+4],[x+13.3,9,z+4],[x+13.3,9,z+32],[x,9,z+32]],upper?'#875344':'#c87950','none',0);
      }
      a+=facade(-66,-54,z+3,133,63,30,10,5,1,ice,1.1);
      for(const x of [-66,-14,26,64]) a+=block(x,10,z+3,3,2,30,stone,.65);
      a+=block(67,-30,z+3,2.5,25,30,stone,.8);
      for(let i=0;i<6;i++) a+=line(path([[70,-29+i*4,z+3],[70,-29+i*4,z+33]]),blue,.9);
      a+=rect(-66,-54,z+33,133,63,'#112e40',blue);
      a+=line(path([[-15,9,z+33],[-15,-54,z+33]])+path([[25,9,z+33],[25,-30,z+33],[67,-30,z+33]]),ice,1.2);
      return a;
    }
    s+=level(2,false);
    s+=group('house-upper',level(35,true));
    let roof=block(-75,-62,68,152,82,4,slab);
    roof+=rect(-70,-57,72,142,72,'#204c64',blue);
    for(let i=0;i<15;i++) roof+=line(path([[-66+i*9.5,-56,72],[-66+i*9.5,14,72]]),'#396581',.7);
    roof+=block(-38,-38,72,43,21,2,tile)+facade(-38,-38,72,43,21,2,4,2,1,blue);
    for(let i=1;i<=3;i++) roof+=line(path([[-38+10.75*i,-38,74],[-38+10.75*i,-17,74]]),ice,1);
    s+=group('house-roof',roof);
    s+=tree('house',-82,57,2,1.12)+tree('house',-68,64,2,.7)+tree('house',95,34,0,.8);
    return s;
  }
  function apartment() {
    const {slab,glazing,stone,tile,warm}=material;
    let s=ground(106,80);
    s+=rect(-86,-60,1,170,120,'#123248',blue);
    s+=line(path([[-105,68],[105,68]])+path([[96,-80],[96,80]]),blue,1,'stroke-dasharray="9 6"');
    for(let j=0;j<4;j++) {
      s+=tree('apartment',-82,j*28-55,2,.82)+tree('apartment',81,j*27-60,2,.66);
    }
    s+=block(-72,-45,1,144,88,3,slab);
    for(const [x,y] of [[-68,39],[68,39],[68,-40]]) {
      s+=line(path([[x,y,4],[x,y,137]]),blue,.9,'stroke-dasharray="3 4"');
    }
    function level(k) {
      const z=4+k*14;
      let floor=block(-64,-36,z,128,66,12,glazing);
      floor+=facade(-64,-36,z,128,66,12,12,6,1,'#79b9ce',.85);
      for(let i=0;i<4;i++) {
        const x=i*32-64;
        floor+=block(x,30,z,2,9,12,stone,.75);
        floor+=line(path([[x,39,z+5],[x+31,39,z+5]]),ice,.85);
        if ((k+i)%3===0) floor+=line(path([[x+5,31,z+8],[x+13,31,z+8]]),'#ffb78a',2.5);
      }
      floor+=block(64,-35,z,2.5,18,12,stone,.8);
      floor+=block(-68,-40,z+12,136,80,2,slab,.85);
      return floor;
    }
    for(let i=0;i<3;i++) s+=level(i);
    // Isolate one of the flats on the fourth floor.
    let flat=level(3);
    flat+=rect(-66,-38,60,132,76,'#133749',blue);
    flat+=line(path([[-66,-4,60],[66,-4,60]])+path([[-16,-38,60],[-16,38,60]])+path([[32,-38,60],[32,38,60]]),ice,.9);
    let unit=block(-16,-3,46,48,43,14,warm,1.35);
    unit+=facade(-16,-3,46,48,43,14,5,3,1,'#ffe0c0',.85);
    unit+=line(path([[6,40,60],[6,12,60],[32,12,60]])+path([[-16,18,60],[0,18,60]]),'#ffd5b8',1.2);
    flat+=group('unit-detail',unit);
    s+=group('apartment-level',flat);
    let upper=level(4)+level(5)+level(6);
    upper+=rect(-62,-35,102,124,70,'#15374d',blue);
    upper+=block(-46,-29,102,43,28,7,stone)+block(0,-24,102,13,14,5,tile);
    upper+=block(25,-26,102,26,48,2,tile);
    for(let i=0;i<6;i++) upper+=line(path([[25,-24+i*8,104],[51,-24+i*8,104]]),blue,.7);
    upper+=line(path([[38,-26,104],[38,22,104]]),blue,.8);
    s+=group('apartment-top',upper);
    for(let i=0;i<7;i++) s+=tree('apartment',i*25-75,54,1,.6+i%2*.12);
    for(let i=0;i<5;i++) s+=line(path([[88,45+i*3,1],[103,45+i*3,1]]),ice,1.4);
    return '<g transform="translate(0 10)">'+s+'</g>';
  }
  function masterplan() {
    let s=ground(107,102);
    const route=(pts,cls)=>group(cls,line(path(pts),'#ff8970',2.4,'stroke-linecap="round" stroke-dasharray="6 260"'));
    // Waterfront, quays and three connections across the river.
    s+=rect(-106,15,1,212,27,'#0b4367','#4b9bb9');
    for(let i=0;i<16;i++) {
      const x=-100+i*12, y=19+(i*7%19);
      s+=line(path([[x,y,1],[x+12,y,1]]),'#3a84a5',.7);
    }
    for(const x of [-67,0,67]) {
      s+=block(x-3,14,1,6,29,2,material.stone,.6);
      s+=line(path([[x-3,15,4],[x-3,42,4]])+path([[x+3,15,4],[x+3,42,4]]),ice,1.2);
    }
    for(const x of [-67,-33,0,33,67]) s+=line(path([[x,-100,1],[x,14,1]])+path([[x,43,1],[x,101,1]]),thin,.8);
    for(const y of [-61,-23,11,46,74]) s+=line(path([[-105,y,1],[105,y,1]]),thin,.9);
    s+=route([[-100,11,2],[0,11,2],[0,45,4],[106,45,2]],'quay-traffic');
    s+=route([[67,100,2],[67,43,3],[67,14,3],[67,-100,2]],'bridge-traffic');
    s+=route([[-92,31,2],[95,31,2]],'river-traffic');
    const heights=[
      [26,36,32,47,16,24],
      [32,49,84,69,38,17],
      [13,24,49,112,77,27],
      [10,21,15,16,22,14],
      [7,10,18,13,15,8]
    ];
    const blocks=[];
    const rows=[-96,-57,-20,49,78];
    let seed=31;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    heights.forEach((row,j)=>row.forEach((h,i)=>{
      const x=-101+i*34,y=rows[j];
      const w=j>=3?10:12,d=j>=3?8:12;
      const landmark=h>=65;
      const selected=i===4&&j===2;
      if(selected) s+=rect(x-2,y-2,1,32,31,'#7e3a34',coral,1.3);
      for(let a=0;a<2;a++) for(let b=0;b<2;b++) {
        if(landmark&&(a||b)) continue;
        const X=x+a*15,Y=y+b*(d+2),height=a||b?Math.floor(h*(.32+rand()*.54)):h;
        const W=landmark?21:w,D=landmark?23:d;
        let building='';
        if(!landmark&&b===1&&a===1&&rand()>.5) {
          building=tree('masterplan',X+3,Y+3,1,.23)+tree('masterplan',X+9,Y+6,1,.19);
        } else {
          const edge=j>=3?'#559bb9':'#70b5d4';
          const mat=selected?material.warm:landmark?material.stone:['#16405b','#0c263e','#235372',edge];
          building=block(X,Y,1,W,D,height,mat,landmark?1:.65);
          if(height>19) building+=facade(X,Y,1,W,D,height,landmark?4:2,landmark?4:2,Math.max(2,Math.floor(height/6)),selected?'#ffd0a4':landmark?ice:blue,landmark?.73:.5);
          if(height>38) building+=block(X+2,Y+2,height+1,W-4,D-4,4,selected?material.warm:material.tile,.65);
          if(height>80) building+=line(path([[X+6,Y+5,height+5],[X+6,Y+5,height+17]]),ice,1);
        }
        blocks.push({depth:X+Y,building});
      }
    }));
    blocks.sort((a,b)=>a.depth-b.depth).forEach(obj=>s+=obj.building);
    // A survey point rises from the selected building.
    const [x,y]=point(46,-9,83);
    s+=line('M'+x+','+y+'v-33',coral,1.3);
    s+='<g transform="translate('+x+' '+(y-33)+')"><circle class="city-pulse" r="6" fill="none" stroke="'+coral+'"/><circle r="3.7" fill="'+coral+'"/></g>';
    return s;
  }

  const drawings = {house,apartment,masterplan};
  for(const button of section.querySelectorAll('.scale-option')) {
    const id = button.dataset.product;
    const diagram = '<svg class="building-study" aria-hidden="true" focusable="false" viewBox="0 0 440 304" stroke-linejoin="round"><defs>'+canopy(id)+'</defs>'+drawings[id]()+'</svg>';
    button.querySelector('.scale-view').insertAdjacentHTML('beforeend', diagram);
  }

  const choices = tools.querySelectorAll('[data-view]');
  let playing = !reduced.matches;
  let visible = false;
  function syncMotion() {
    motion.hidden = reduced.matches || section.dataset.view === 'renders';
    const running = playing && !motion.hidden && visible && !document.hidden && !document.querySelector('dialog[open]');
    section.classList.toggle('is-animated',running);
    const label = (playing ? 'Pause' : 'Play')+' diagrams';
    motion.title = label;
    motion.setAttribute('aria-label',label);
    motion.querySelector('use').setAttribute('href',playing?'#pause':'#play');
  }
  function setView(view) {
    section.dataset.view=view;
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
    syncMotion();
  }
  tools.hidden=false;
  setView('diagrams');
  choices.forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
  motion.addEventListener('click',()=>{playing=!playing;syncMotion();});
  reduced.addEventListener('change',()=>{playing=!reduced.matches;syncMotion();});
  document.addEventListener('visibilitychange',syncMotion);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    syncMotion();
  }).observe(section);
  new MutationObserver(syncMotion).observe(document.querySelector('#viewer'),{attributes:true,attributeFilter:['open']});
})();
