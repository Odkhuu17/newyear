// Interior scenes share a 240 × 145 pixel stage.
// Guest IDs stay fixed when guests move between rooms and change seats.
const staff=[3,1,2,4,5,6,13,7,9,14,10,11,8,12].map(photo=>({
 photo,portrait:null,
 // Longer hair extends below the chin.
 height:photo===3?35:photo===12?33:30
}))
async function preparePortraits(loadPortrait){
 await Promise.all(staff.map(async guest=>{
  guest.portrait=await loadPortrait(guest.photo)
 }))
}
const featuredGuest=9
// Evening wear follows each portrait even when the seating order changes.
const gowns={3:'#bc2457',8:'#196e68',12:'#7952aa'}
const jackets=['#152340','#2e2941','#203e51','#422539','#173a3a','#252c43']
// Use the same walking distances for the guests and the clock's progress bar.
const officePlan=(()=>{
  const sx=135/232,first=1.2,interval=.95,speed=46
  const group=[[30,38],[58,38],[86,38],[124,38],
   [196,76],[50,73],[96,73],[134,72],[166,74],[182,134],
   [78,134],[70,75],[116,132],[149,133]]
  // Fill the far places first, keeping the aisle between desks clear.
  const arrivals=[featuredGuest,13,12,10,4,8,7,6,3,2,1,0,11,5]
  const routes=arrivals.map((id,order)=>{
   const [x,y]=group[id]
   const path=[[-23,38],[13,38]]
   if(y>100)path.push([25,51],[66,53],[66,114],[x,115])
   else if(y>50)path.push([24,51],[x,53])
   path.push([x,y])
   const segments=path.slice(1).map(([u,v],i)=>{
    const [a,b]=path[i]
    return {a,b,u,v,length:Math.hypot((u-a)*sx,v-b)}
   })
   const start=first+order*interval
   const finish=start+segments.reduce((sum,segment)=>sum+segment.length,0)/speed
   return {id,start,finish,segments}
  })
  const finish=Math.max(...routes.map(route=>route.finish))
  return {sx,first,interval,speed,group,routes,finish}
})()
// Use the same clock for the digits, the sky outside and the next drive.
const sceneTimes=[
 {from:9,to:11,start:officePlan.first,end:officePlan.finish},
 {from:12,to:17,start:0,end:15},
 {from:18,to:24,start:0,end:6}
]
const skyColors=[
 // Hour, zenith, low sky, horizon
 [9, 0x676bad,0xffac99,0xffdfac],
 [11,0x408acb,0x9edffa,0xffedc4],
 [13,0x3684d2,0x81d2fa,0xd3f2ff],
 [16,0x696cbb,0xff9984,0xffda86],
 [17,0x493f91,0xe46d91,0xffac69],
 [18,0x242963,0x76559d,0xf2827a],
 [20,0x10183e,0x283e78,0x5363a2],
 [24,0x080f2f,0x192b54,0x354279]
]
function sceneLighting(room,time,target=room,travel=0){
 const {from,to,start,end}=sceneTimes[room]
 const progress=Math.min(1,Math.max(0,(time-start)/(end-start)))
 const current=from+(to-from)*progress
 const hour=current+(sceneTimes[target].from-current)*travel
 const index=skyColors.findIndex(row=>row[0]>=hour)
 const a=skyColors[Math.max(0,index-1)],b=skyColors[index]
 const blend=index?(hour-a[0])/(b[0]-a[0]):0
 const colors=[1,2,3].map(i=>{
  const rgb=[16,8,0].map(shift=>{
   const low=(a[i]>>shift)&255,high=(b[i]>>shift)&255
   return Math.round(low+(high-low)*blend)
  })
  return 'rgb('+rgb.join(',')+')'
 })
 function gradient(top,bottom){
  const sky=c.createLinearGradient(0,top,0,bottom)
  sky.addColorStop(0,colors[0]);sky.addColorStop(.66,colors[1]);sky.addColorStop(1,colors[2])
  return sky
 }
 return {hour,progress,gradient,night:Math.min(1,Math.max(0,(hour-15)/3.5))}
}
// The curbside pickup and the road scene share the same 56 x 30 sprite.
function drawXLVan(x,y,color,scale=1){
  const night='#101b34',ice='#eff8ff',gold='#ffd253'
  c.save();c.translate(x,y);c.scale(scale,scale)
  box(0, 5, 46, 19, color);
  box(3, 3, 36, 2, color);
  box(46, 10, 5, 14, color);
  box(51, 15, 4, 9, color);
  box(0, 18, 55, 2, "#ed9444");
  for (const offset of [3, 13, 23, 36]) {
    box(offset, 7, 8, 8, night);
    box(offset + 1, 8, 4, 2, "#719bc0");
  }
  box(44, 10, 4, 5, night);
  box(53, 17, 3, 3, ice);
  box(0, 16, 2, 4, "#fc5764");
  box(16, 0, 11, 4, gold);
  for (const offset of [6, 38]) {
    box(offset, 21, 10, 8, night);
    box(offset + 1, 20, 8, 10, night);
    box(offset + 3, 23, 4, 4, "#8ba3b8");
  }
  c.restore()
}
function interior(room,time,pointer,onProgress){
 const ink='#181b35',ice='#d8f1ff',cream='#fff3ce',red='#ed5963',amber='#ffc65c',teal='#41cfb9'
 const kitchen=room===1,party=room===2
 const lightOutside=sceneLighting(room,time)
 const midnight=sceneTimes[2].end
 const fireworksEnd=midnight+3
 const changeStart=midnight/3,changeDuration=midnight/3,toastStart=changeStart+changeDuration
 const phase=party?Math.max(0,Math.min(1,(time-changeStart)/changeDuration)):0
 const changing=phase>0&&phase<1
 // Gather light at the feet, sweep upwards, then scatter the last sparks.
 const sweep=Math.max(0,Math.min(1,(phase-.12)/.7))
 const reveal=sweep*sweep*(3-2*sweep)
 const magic=changing&&!pointer?.reducedMotion?Math.sin(phase*Math.PI):0
 const r=(x,y,w,h,color)=>box(Math.round(x),Math.round(y),w,h,color)
 function line(x,y,u,v,color,w=1){
  const n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v),1))
  for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,w,w,color)
 }
 function spark(x,y){
  r(x-2,y,5,1,amber);r(x,y-2,1,5,cream)
 }
 function glow(x,y,radius,color){
  const light=c.createRadialGradient(x,y,0,x,y,radius)
  light.addColorStop(0,color);light.addColorStop(1,'transparent')
  r(x-radius,y-radius,radius*2,radius*2,light)
 }
 function traffic(y){
  r(0,y,240,5,'#132343')
  for(let i=0;i<4;i++){
   const x=(time*(12+i*2)+i*68)%256-12
   r(x,y-1,9,3,i%2?'#51739d':'#8982a2');r(x+2,y-3,5,2,'#364664')
   r(x,y,2,1,red);r(x+8,y,2,1,cream);r(x+10,y,4,1,'#ffdc8155')
  }
 }
 function reflections(y){
  for(let i=0;i<35;i++){
   const x=(i*59)%237
   r(x,y+(i*13)%31,4+Math.round(3*Math.sin(time*1.3+i)),1,i%2?'#ffdf9933':'#bedcff33')
  }
 }
 function midnightShow(){
  const elapsed=time-midnight
  if(elapsed<0||time>=fireworksEnd)return
  const colors=['#ffcb50','#ff5276','#54eaff','#bc88ff','#57ffab']
  const reduced=pointer?.reducedMotion
  function burst(x,y,delay,size,color){
   const age=elapsed-delay
   if(age<-.2||age>=.84)return
   if(age<0){
    if(reduced)return
    const head=y+42*(age/.2)**2
    for(let k=0;k<7;k++)r(x,head+2*k,1,1,k<3?cream:color)
    return
   }
   const t=age/.84
   c.save()
   c.globalAlpha=Math.min(1,(1-t)*2)
   if(reduced)c.globalAlpha=Math.sin(t*Math.PI)*.7
   const radius=reduced?size*.68:size*(1-(1-t)**4)
   glow(x,y,size,color+'66')
   if(!reduced && age<.13)glow(x,y,15*(1-age/.13),cream)
   for(let i=0;i<40;i++){
    const angle=i*Math.PI/20+delay
    const d=radius*(i%2 ? .6 : 1)*(.93+.07*Math.cos(i*3))
    const dx=d*Math.cos(angle),dy=d*Math.sin(angle)
    const fall=reduced?0:t*t*24
    for(let j=0;j<4;j++){
     const trail=1-j*.065
     const bright=j===0 && (i%3===0||Math.sin(i+age*12)>.5)
     r(x+dx*trail,y+dy*trail+fall*trail*trail,bright?2:1,1,bright?cream:color)
    }
   }
   c.restore()
  }
  // Three opening blooms, a sweep across the skyline, then a golden cascade.
  burst(120,30,0,30,colors[0])
  burst(35,27,.14,30,colors[1])
  burst(205,27,.14,30,colors[2])
  for(let i=0;i<6;i++)burst(20+40*i,22+10*(i%2),.64+i*.14,23,colors[(i+2)%5])
  for(let i=0;i<5;i++)burst(22+49*i,25+5*(i%2),1.72+.1*Math.abs(2-i),32,colors[i])
  burst(120,27,2.16,39,colors[0])
 }
 function confetti(start){
  for(let i=0;i<100;i++){
   const x=(i*67+4*Math.sin(3*time+i))%240
   const y=((time-start)*(29+i%13)-i*1.2)%170
   if(y<0)continue
   r(x,y,1+Math.round(Math.abs(Math.cos(time*4+i))),2,i%3?amber:cream)
  }
 }
 function candle(x,y){
  const h=4+Math.round(Math.sin(8*time+x))
  glow(x+1,y,10,'#ffb03080')
  r(x,y-h,3,h,amber);r(x+1,y-h+1,1,h-1,cream)
 }
 c.save();c.scale(4,4)
 if(!room){
  office()
  const parked=pickup(officePlan.finish)
  c.restore()
  return parked
 }
 const mealStart=11,mealCycle=8,kitchenFinish=sceneTimes[1].end
 const walkers=[]
 const table={x:19,y:46,s:.295},island={x:129,y:52,s:.28}
 const transfer=id=>Math.min(1,Math.max(0,(time-7-(id<6?id:id===6?0:id===7?5:id-8)*.24)/2.7))
 const seats=[]
 if(kitchen){
  studio()
  sceneClock()
  meal()
 }else{
  restaurant()
  if(magic){
   c.save();c.globalAlpha=.48*magic
   r(0,0,240,145,'#0e082b')
   c.restore()
  }
  midnightShow()
  sceneClock()
 }
 function restaurant(){
 r(0,0,240,145,'#64364b')
 for(let i=0;i<240;i+=12)r(i,0,1,101,'#ffffff0c')
 r(0,98,240,47,party?'#63364a':'#825451')
 for(let y=99;y<145;y+=8){
  r(0,y,240,1,'#452e43')
  for(let x=y%16*3;x<240;x+=46)r(x,y,1,8,'#452e43')
 }
 r(0,94,240,5,ink)
 const evening=lightOutside.gradient(16,68)
 for(let j=0;j<3;j++){
  let x=8+76*j
  r(x,14,72,63,ink);r(x+2,16,68,58,evening)
  c.save();c.beginPath();c.rect(x+2,16,68,58);c.clip()
  for(let k=0;k<7;k++){
   const h=13+(k*13+j*17)%26
   r(x+3+k*9,74-h,8,h,k%2?'#304979':'#101e40')
   for(let z=0;z<h-4;z+=5)for(let v=0;v<2;v++)
    if((z+v+j+k)%3)r(x+4+k*9+4*v,76-h+z,2,2,(z+k)%2?amber:'#75b8da')
  }
  for(let i=0;i<58;i++)r(x+3+(i*19+j*5)%66,17+(i*37+time*(5+i%6))%55,1,1,ice)
  traffic(70);c.restore()
  r(x+34,15,3,59,ink);r(x,34,71,2,ink);r(x-2,75,76,3,ice)
 }
 r(0,0,240,5,ink)
 for(let i=0;i<240;i++){
  let h=5+Math.round(6*Math.abs(Math.sin(i*Math.PI/60)))
  r(i,h,1,1,ink)
  if(i%8===0)r(i,h+1,2,3,[red,teal,amber,cream][(i/8+Math.floor(time*2))%4])
 }
 function lamp(x){
  r(x,0,1,22,ink)
  for(let j=0;j<6;j++)r(x-3-j,21+j,7+2*j,1,'#b47843')
  r(x-9,27,19,2,amber);r(x-3,29,7,2,cream)
 }
 lamp(42);lamp(196);fir(211,109)
 glow(42,32,22,'#ffcc6335');glow(196,32,22,'#ffcc6335')
 reflections(107)
 }
 function fir(x,y){
  r(x-4,y-12,9,12,'#512f35')
  for(let j=0;j<4;j++){
   let b=y-9-j*13
   for(let i=0;i<19;i++){
    let w=22-j*3-Math.floor(i*.8)
    if(w>0)r(x-w,b-i,w*2,1,i<4?'#07565a':'#128574')
   }
   for(let i=-2;i<=2;i++){
    let dx=i*(8-j)
    const bulb=[amber,red,ice][(i+2+j)%3]
    const yy=b-5+Math.abs(i)
    r(x+dx,yy,3,3,bulb)
    if(Math.sin(time*3+i+j)>0){glow(x+dx+1,yy+1,6,bulb+'aa');r(x+dx+1,yy+1,1,1,cream)}
   }
  }
  spark(x,y-68);r(x-1,y-68,3,3,amber)
 }
 function studio(){
  const dark='#332a2c',brass='#936143',light='#fff9e4'
  function circle(x,y,n,color){
   for(let j=-n;j<=n;j++){
    const w=Math.round(Math.sqrt(n*n-j*j))
    r(x-w,y+j,w*2+1,1,color)
   }
  }
  r(0,0,240,145,'#e6cabc')
  r(0,17,240,70,'#c5a18d')
  r(0,82,240,63,'#eadacf')
  for(let i=-5;i<=5;i++)line(120+i*25,82,120+i*48,145,'#d6c3b8')
  for(let y of [94,112,138])r(0,y,240,1,'#d6c3b8')
  // Recessed arches, backlit shelves and round mirror.
  for(let x of [13,40,67]){
   for(const [size,color] of [[12,cream],[10,'#956f60']]){
    circle(x,34,size,color);r(x-size,34,2*size+1,40,color)
   }
   if(x===67){
    circle(x,38,9,dark);circle(x,38,8,'#ad9187')
    line(x-5,40,x+3,32,'#dfc4b5',2)
   }else for(let y of [44,58]){
    r(x-11,y,23,2,brass);r(x-10,y+2,21,1,cream)
    for(let j=0;j<4;j++){
     let a=x-9+j*5,b=y-6-j%2*2
     r(a+1,b-3,2,4,dark);r(a,b,4,y-b,[dark,'#455039','#7c3828','#48312c'][j])
     r(a,b+2,4,2,cream)
    }
   }
  }
  r(0,64,80,21,'#865538')
  for(let i=1;i<80;i+=3)r(i,65,1,20,'#d7a477')
  r(0,62,80,4,dark)
  r(81,17,131,45,'#ac7751')
  for(let i=0;i<131;i++)r(81+i,18,1,42,'rgba(255,211,155,'+(.22+.12*Math.cos(i*.16))+')')
  r(80,59,160,24,dark);r(81,58,159,2,cream)
  for(let x=88;x<240;x+=20)r(x,62,1,21,'#766052')
  for(let x of [212,226]){
   r(x,15,14,67,'#af9485');r(x+1,16,12,65,'#ceb5a5');r(x+2,41,1,11,dark)
  }
  r(185,36,25,45,dark);r(187,38,21,11,'#b7a599')
  for(let x of [191,198,205]){circle(x,43,2,dark);circle(x,43,1,ice)}
  r(187,52,21,22,'#19161f');r(189,57,17,14,'#514348');r(188,54,19,1,ice)
    // Dining alcove along the rear wall, opening into the kitchen.
  r(53,17,72,65,'#d8b8a6')
  for(const a of [64,113]){
   for(const [size,color] of [[11,light],[10,'#edcfbc']]){
    circle(a,34,size,color);r(a-size,34,2*size+1,26,color)
   }
   circle(a,41,8,brass);circle(a,41,7,'#8e7267')
   line(a-4,43,a+2,36,'#ccb4a3',2)
  }
  const outside=lightOutside.gradient(28,53)
  for(const x of [64,113]){
   circle(x,37,9,outside);r(x-9,37,19,21,outside)
   for(let i=0;i<5;i++){
    const h=6+(i*7+x)%10
    r(x-9+i*4,57-h,3,h,'#243963')
    for(let y=59-h;y<56;y+=3)r(x-8+i*4,y,1,1,lightOutside.night>(y%5)/8?amber:'#74aed8')
   }
   r(x,28,1,30,'#263757');r(x-9,41,19,1,'#263757')
   glow(x,46,30,lightOutside.night>.4?'#ffad6533':'#80baff33')
  }
  r(76,35,25,15,dark);r(77,36,23,13,'#211c25')
  line(78,37,82,41,'#43363b')
  r(53,60,71,22,'#986448')
  for(let x=54;x<124;x+=3)r(x,61,1,21,'#b77f58')
  r(0,70,240,2,'#63463e');r(0,72,240,11,'#eadacf')
  c.save();c.scale(.5,1)
  // Ribbed coffee bar and two glass pastry shelves.
  for(let y=64;y<142;y++){
   const w=51-Math.floor((y-64)*.24)
   r(0,y,w,1,y<108?'#543934':'#a47553')
   if(y>=110)for(let x=1;x<w;x+=3)r(x,y,1,1,'#e5b781')
  }
  r(1,61,30,19,dark);r(3,63,26,7,'#907669')
  for(let x of [5,13,21]){r(x,71,4,4,ink);r(x-1,75,7,4,cream)}
  r(0,81,36,25,ink);r(1,83,33,21,'#624a47')
  for(let y of [89,100]){
   for(let x=5;x<34;x+=8){
    circle(x,y,3,y===89?'#edb772':'#e3c597')
    r(x-2,y-1,4,1,cream)
   }
   r(0,y+3,35,1,light)
  }
  r(2,83,2,21,'#ffffff50');r(29,83,1,21,'#ffffff50')
  r(0,106,41,3,dark)
  c.restore()
  for(const x of [126,193]){
   r(x,0,1,20,brass);r(x-5,19,11,6,'#5c4136')
   for(let i=0;i<14;i++){
    const a=x-6+i,b=23+(i*7)%10
    r(a,22,1,b-21,'#536631');circle(a,b,1,i%2?'#7a883e':'#394c2c')
   }
  }
  // Ceiling tracks and brushed steel extraction hood.
  r(0,4,240,1,dark)
  for(let x of [8,35,66,176,205,228]){r(x,4,3,4,dark);r(x,8,3,1,light)}
  for(let [x,y,n] of [[13,15,5],[35,17,4],[54,19,3],[183,19,3],[183,30,3],[223,24,6]]){
   r(x,0,1,y,brass);circle(x,y,n+1,'#ffdaa477');circle(x,y,n,light)
   if(x>150)r(x-n,y,2*n+1,1,dark)
  }
  c.save();c.translate(22,0)
  r(100,0,46,11,'#94766a');r(104,0,29,11,'#c4ada1')
  r(91,10,66,12,'#705856');r(92,10,61,10,'#c2afa8')
  const dusk=c.createLinearGradient(0,0,0,145)
  dusk.addColorStop(0,'#384c9d44');dusk.addColorStop(.55,'#4261bb12');dusk.addColorStop(1,'#28498e6b')
  c.save()
  c.globalAlpha=.22+lightOutside.night
  r(-22,0,240,145,dusk)
  c.restore()
  glow(132,50,42,'#ffbd5955')
  reflections(110)
  r(98,10,34,10,'#e1d3c8');r(94,21,59,3,dark);r(101,22,45,1,light)
  c.restore()
 }
 // The two pot rims are at (153, 133) and (247, 133) on the island.
 function kitchenSurprises(){
  const left=island.x+153*island.s,right=island.x+247*island.s
  const rim=island.y+133*.38
  const toss=(time-1.1)/1.65
  if(toss>=0&&toss<1){
   const x=left+(right-left)*toss,y=rim-3-4*51*toss*(1-toss)
   c.save();c.translate(Math.round(x),Math.round(y));c.rotate((toss-.5)*1.5)
   r(-4,-4,8,9,'#912435');r(-5,-3,10,7,'#912435')
   r(-4,-3,8,6,'#ff493a');r(-3,3,6,1,'#ea3936')
   r(-3,-2,2,1,cream);r(-2,0,1,2,ink);r(2,0,1,2,ink)
   r(-3,-5,6,2,'#268246');r(0,-7,2,3,'#68c34b')
   c.restore()
   if(toss>.34&&toss<.68){spark(x-9,y+2);spark(x+9,y-5)}
  }
  const splash=(time-2.75)/.55
  if(splash>=0&&splash<1){
   for(let i=-3;i<=3;i++){
    const y=rim-4*splash*(1-splash)*(13-Math.abs(i)*2)
    r(right+i*4*splash,y,2,2,i%2?amber:cream)
   }
  }
  const pop=(time-4)/1.45
  if(pop>=0&&pop<=1){
   const lift=4*pop*(1-pop)
   c.save();c.translate(Math.round(left),Math.round(rim-1-47*lift))
   c.rotate(Math.sin(pop*4*Math.PI)*lift*.38)
   r(-7,-1,15,2,ink);r(-6,-2,13,2,'#a7c4d2')
   r(-4,-3,9,2,ice);r(-2,-5,5,2,ink);r(-4,-2,4,1,'#fff')
   c.restore()
  }
  for(let i=0;i<3;i++){
   const age=(time-4.25-i*.38)/1.85
   if(age<0||age>1)continue
   const y=rim-5-age*61
   const x=left+Math.sin(age*6+i*2)*Math.min(7,age*age*20)
   c.save()
   c.globalAlpha=Math.min(1,age*5,(1-age)*5)
   // Let the steam curl between the chefs before it forms a heart.
   if(y>81){
    r(x,y,2,4,cream)
    c.restore()
    continue
   }
   c.globalCompositeOperation='screen'
   glow(x,y,9,'#ff6b8d88')
   c.globalCompositeOperation='source-over'
   r(x-4,y-3,3,2,cream);r(x+1,y-3,3,2,cream)
   for(let j=0;j<5;j++)r(x-5+j,y-1+j,10-2*j,1,cream)
   r(x-3,y-2,2,1,red);r(x+1,y-2,2,1,red)
   for(let j=0;j<3;j++)r(x-3+j,y-1+j,6-2*j,1,red)
   c.restore()
  }
 }
 function head(id,tilt,cooking){
  const {portrait:image,height,photo}=staff[id]
  c.save()
  c.translate(1,-35)
  // Compensate for the kitchen's narrower stage before pivoting at the neck.
  if(kitchen)c.scale(1.34,1)
  const pace=time*(1.8+id%5*.21)+id*2.7
  const speaking=Math.sin(pace*.84)>.45
  c.translate(Math.sin(pace*.65)*1.1,speaking?Math.sin(pace*4)*.7:0)
  c.rotate(tilt+.045*Math.sin(pace))
  c.imageSmoothingQuality='high'
  c.drawImage(image,-height/2,-29,height,height)
  // Coordinates follow the individual portrait crops.
  const eyes=[.51,.5,.48,.48,.5,.49,.48,.49,.5,.48,.49,.49,.5,.49]
  const eyeY=-29+height*eyes[photo-1]
  if((time+id*.79)%(3.1+(id%5)*.57)<.12){
   for(const dx of [-.12,.12]){
    r(dx*height-2,eyeY-1,4,2,'#e7a17b')
    r(dx*height-2,eyeY,4,1,'#522d29')
   }
  }
  if(cooking){
   r(-9,-31,19,8,ice);r(-12,-35,25,7,cream);r(-6,-38,13,6,cream)
  }
  c.restore()
 }
 function eveningWear(id,gown,coat,skin){
  r(-9,-34,19,20,coat)
  r(-3,-38,7,6,skin)
  if(gown){
   // Flared skirt, satin folds, belt and pendant.
   for(let i=0;i<6;i++)r(-7-i,-22+3*i,15+2*i,3,gown)
   for(const side of [-1,1]){
    line(side*4,-19,side*8,-7,'#240e354d',2)
    line(side*5,-34,side*2,-31,skin,3)
    r(side*4,-32,2,2,cream)
   }
   r(-7,-22,16,2,amber);r(-1,-22,4,2,cream)
   r(-1,-30,3,3,amber);r(0,-30,1,2,cream)
   r(-12,-5,25,1,'#efbf84')
   return
  }
  // White shirt framed by stepped lapels.
  for(let i=0;i<5;i++){
   const w=5-i
   r(-w-2,-33+i*2,2*w+5,2,'#ffffff38')
   r(-w,-33+i*2,2*w+1,2,'#fff7e8')
  }
  const tie=id%3===0?amber:id%3===1?'#a82340':ink
  if(id%2){
   r(-5,-33,4,4,tie);r(2,-33,4,4,tie);r(-1,-32,3,2,ink)
  }else{
   r(-2,-33,5,3,tie);r(-1,-30,3,7,tie)
  }
  r(-6,-26,4,2,cream)
  r(0,-21,2,2,amber);r(0,-17,2,2,amber)
 }
 function transformation(id,edge,front){
  c.save()
  const flare=Math.max(0,Math.sin(Math.PI*Math.max(0,(phase-.64)/.36)))
  const radius=12+6*magic
  c.globalAlpha=magic
  if(!front){
   glow(0,-28,40,'#8c72ffb0')
   glow(0,-4,23,'#60eeffbb')
   // Narrow columns of light behind the silhouette.
   for(let j=-3;j<=3;j++){
    const h=20+magic*(40+10*Math.sin(id+j*7+phase*9))
    r(j*5,-h,2,h,j%2?'#90dbff46':'#fff5bd4d')
   }
  }else{
   glow(0,edge,20,'#ffde7899')
  }
  // Draw each ribbon in two passes so it wraps around the guest.
  for(let band=0;band<2;band++){
   const color=band?'#70eeff':'#ffce50'
   const spin=phase*6*Math.PI+id*.6+band*Math.PI
   for(let k=0;k<48;k++){
    const a=k*Math.PI/24
    if((k<24)!==front)continue
    const x=radius*Math.cos(a)
    const y=edge+4*Math.sin(a)+(band?1:-1)*(.29*x+3)
    const strength=(1+Math.cos(a-spin))*.5
    c.globalAlpha=magic*(.38+.62*strength)
    r(x,y,2,strength>.75?2:1,strength>.94?cream:color)
    if(strength>.995)spark(x,y)
   }
  }
  if(front){
   // The final stars fan out beside the face, keeping the portrait clear.
   for(let k=0;k<12;k++){
    const f=(phase*1.6+k/12+id*.37)%1
    const side=k%2?1:-1
    const x=side*(13+5*Math.sin(k+id+f*4)+flare*4)
    const y=-5-49*f
    c.globalAlpha=Math.min(1,magic+flare)*Math.sin(f*Math.PI)
    if(k%3===0)spark(x,y)
    else r(x,y,2,2,k%2?cream:'#b2faff')
   }
   if(flare>0){
    c.globalAlpha=flare
    for(const side of [-1,1]){
     const x=side*(12+9*(phase-.64)/.36),y=-32-6*flare
     glow(x,y,9,'#ffe583')
     r(x-4,y,9,1,amber);r(x,y-5,1,11,cream);r(x-1,y-1,3,3,cream)
    }
   }
  }
  c.restore()
 }
 function person(x,y,id,dir,action){
  const featured=id===featuredGuest
  const formal=phase===1
  const gown=gowns[staff[id].photo]
  const eveningCoat=gown || jackets[id%jackets.length]
  const coat=formal ? eveningCoat :
   ['#d65561','#24ab9e','#7363ba','#d57a36','#407ab5','#ba5986','#418381','#9e5258','#b98027','#252433','#297d9b','#cb6952','#8b559d','#38a077'][id]
  const skin=featured?'#ef9e84':'#f6ab79'
  const moving=action==='walk'||action==='carry'
  const stride=moving?Math.sin(time*9+id):0
  const bob=Math.round(Math.sin(time*(2.4+.15*(id%7))+id))
  c.save();c.translate(Math.round(x),y);c.scale(dir,1)
  r(-11,-2,24,3,'#231c3666')
  const edge=Math.round(1-40*reveal)
  if(magic){
   c.translate(0,-6*magic)
   transformation(id,edge,false)
  }
  for(const dx of [-7,2]){
   const side=Math.sign(dx)
   const step=Math.round(5*stride*side)
   const lift=moving?Math.round(4*Math.max(0,side*Math.cos(time*9+id))):0
   line(dx,-17,dx+step,-6-lift,ink,6)
   r(dx+step,-3-lift,8,3,featured&&reveal===0?cream:'#11192a')
  }
  c.translate(0,bob)
  if(changing){
   c.save()
   c.beginPath();c.rect(-20,-42,40,42+edge);c.clip()
  }
  if(formal)eveningWear(id,gown,coat,skin)
  else{
   r(-9,-34,19,19,coat);r(-6,-35,12,3,featured?ink:cream)
   r(-3,-38,7,6,skin)
  }
  if(action==='dress')sleeves(coat,false)
  if(changing){
   c.restore()
   c.save()
   c.beginPath();c.rect(-20,edge,40,42);c.clip()
   eveningWear(id,gown,eveningCoat,skin)
   sleeves(eveningCoat,true)
   c.restore()
  }
  function sleeves(color,dressed){
   for(const side of [-1,1]){
    const palmX=side*(11+5*magic),palmY=-18-8*magic
    line(side*9-2,-31,side*11-2,-24,color,5)
    line(side*11-2,-24,palmX-2,palmY,color,4)
    if(dressed)r(palmX-2,palmY-2,5,2,gown?amber:cream)
    r(palmX-2,palmY,5,5,skin)
   }
  }
  const cooking=kitchen && !['meal','walk','carry'].includes(action)
  const clink=action==='toast'?Math.min(1,(1-Math.cos((time-toastStart)*2.5))*.6):0
  let tilt=.04*Math.sin(time*3+id)
  if(moving)tilt=.055*stride
  else if(cooking)tilt=.09+.04*Math.sin(time*5+id)
  else if(action==='toast')tilt=.09*clink
  head(id,tilt,cooking)
  if(cooking){
   r(-8,-30,16,16,ice);r(-5,-25,10,6,'#9db6c5')
  }
  if(action==='dress'){
   if(magic)transformation(id,edge,true)
   c.restore();return
  }
  if(action!=='carry'){
   const swing=action==='walk'?Math.round(6*stride):0
   line(-11,-31,-11+swing,-21,coat,5);r(-11+swing,-19,5,5,skin)
   if(formal)r(-11,-21,5,2,gown?amber:cream)
  }
  if(action==='carry'){
   for(const side of [-1,1]){
    const palm=side<0?-2:17
    line(side*8,-31,palm,-20,coat,5)
    r(palm,-22,5,5,skin)
   }
   c.restore();return
  }
  if(action==='meal'){
   const phase=(Math.max(0,time-mealStart)+id*.117)%mealCycle
   const sip=phase>=5
   const lift=Math.min(1,(1-Math.cos((sip?(phase-5)/3:phase%2.5/2.5)*Math.PI*2))*.62)
   const u=19-10*lift,v=-20-(sip?10:15)*lift
   line(6,-31,13,-23,coat,5);line(13,-23,u-2,v,coat,4)
   if(sip){
    c.save();c.translate(u,v);c.rotate(-lift*.33)
    r(-3,1,7,1,ice);r(0,-6,1,8,ice);r(-4,-13,9,8,ice)
    r(-3,-10,7,4,'#8d1645');r(-2,-11,4,1,'#d74766')
    c.restore()
   }else{
    line(u,v,u-4,v-5,ice,2)
    if(phase%2.5<1.34)r(u-5,v-6,4,3,'#da7035')
    r(25,-20,7,1,ice);r(28,-24,1,4,ice)
    r(25,-31,7,7,ice);r(26,-28,5,3,'#8d1645')
   }
   r(u-1,v-1,4,4,skin)
   c.restore();return
  }
  let u=16,v=-24
  if(action==='walk'){u=10-6*stride;v=-19-3*Math.abs(stride)}
  if(action==='wave') {u=17+4*Math.sin(time*6+id);v=-42}
  if(action==='toast'){
   u=16+8*clink;v=-28-10*clink-bob
   r(u-3,v+1,7,1,ice);r(u,v-7,1,8,ice);r(u-3,v-13,7,7,ice);r(u-2,v-11,5,4,'#c43760')
   if(clink===1&&dir===1)spark(u+3,v-17)
  }
  if(action==='mix'){
   u=17+5*Math.sin(time*5);v=-39+2*Math.cos(time*5)
   line(u+2,v-6,u-1,-34,'#94522f',2)
   r(9,-37,16,6,ice);r(7,-39,20,3,teal)
  }
  if(action==='chop'){u=18;v=-26-4*Math.sin(time*9+id);r(u,v-3,10,4,ice);r(u,v-4,10,1,ink)}
  if(action==='stir'){u=24+4*Math.sin(time*4);v=-40;line(u,v,26,-26,'#b66b42',2)}
  line(6,-31,12,-24,coat,5);line(12,-24,u-2,v,coat,4);r(u-2,v-1,5,4,skin)
  c.restore()
 }
 function place(id){
  if(id===6)return [53,134]
  if(id===7)return [347,134]
  return [70+(id%8)*52,id<6?108:150]
 }
 function serving(x,y,id){
  for(let i=0;i<2;i++){
   const t=(time*.62+id*.21+i*.5)%1
   c.save();c.globalAlpha=(1-t)*.7
   r(x-4+7*i+2*Math.sin(t*6),y-10-13*t,2,4,cream)
   c.restore()
  }
  r(x-14,y-2,28,6,'#9abaCE');r(x-12,y-4,24,6,cream)
  r(x-9,y-8,13,8,['#a94628','#c17827','#ae5039'][id%3])
  r(x-6,y-9,7,3,'#ffc05c');r(x+4,y-7,6,6,'#479058')
  r(x+7,y-5,4,3,red)
 }
 function meal(){
  c.save();c.translate(table.x,table.y);c.scale(table.s,.39)
  const wood='#754132',chair='#472d30'
  r(32,156,336,39,'#4e3027')
  r(36,180,328,15,wood)
  function seat(x,y,id,dir){
   r(x-14,y-30,28,26,chair);r(x-12,y-28,24,21,'#925846')
   for(let dx of [-12,9])r(x+dx,y-5,3,15,chair)
   seats[id]=[table.x+x*table.s,table.y+y*.39]
   if(transfer(id)===1)person(x,y,id,dir,'meal')
   if(id>=8){
    r(x-13,y-16,26,14,chair);r(x-11,y-15,22,10,'#925846')
    r(x-10,y-15,20,1,'#d39868')
   }
  }
  for(let i=0;i<6;i++)seat(70+i*52,115,i,i<3?1:-1)
  r(38,98,324,79,wood)
  r(38,98,324,74,'#dba06b')
  for(let y=105;y<172;y+=10)r(38,y,324,1,'#c38a5c')
  r(38,98,324,2,cream);r(38,170,324,3,'#ffce92')
  r(67,123,266,22,'#315448')
  for(let id=0;id<staff.length;id++){
   if(transfer(id)===1)serving(...place(id),id)
  }
  for(let x of [105,200,295]){
   for(let k of [-1,1]){
    r(x+20*k,130,6,7,'#ad364c');candle(x+20*k+1,130)
   }
  }
  for(let x of [145,249]){
   r(x,117,6,20,'#351e39');r(x+1,110,3,9,'#351e39')
   r(x+1,110,3,3,red);r(x,126,6,7,cream)
  }

  seat(25,157,6,1);seat(375,157,7,-1)
  for(let i=0;i<6;i++)seat(70+i*52,211,8+i,i<3?1:-1)
  c.restore()
 }
 function mysteryPouch(){
  const shade='#570f2a',velvet='#c51236',light='#fc4951'
  r(-6,0,4,2,velvet);r(-1,0,3,3,light);r(3,0,3,2,velvet)
  r(-5,1,10,2,shade);r(-4,1,3,2,light);r(1,1,3,2,velvet)
  r(-4,3,8,2,amber);r(-3,3,5,1,cream)
  r(4,2,3,2,amber);r(5,4,1,3,amber)
  r(-5,5,10,1,shade);r(-7,6,14,2,shade)
  r(-9,8,18,8,shade);r(-8,8,14,8,velvet);r(-5,6,9,2,velvet)
  r(4,7,2,8,'#8e1030');r(6,10,1,4,light)
  r(-7,9,2,4,light);r(-5,7,2,2,light)
  // Gold star seal.
  r(-1,6,2,7,amber);r(-4,9,8,2,amber);r(-2,8,4,4,cream)
  r(-3,12,2,2,amber);r(1,12,2,2,amber)
 }
 function mysteryGift(sx){
  const phase=time%3
  function ease(start,end){
   const t=Math.max(0,Math.min(1,(phase-start)/(end-start)))
   return t*t*(3-2*t)
  }
  const shake=(ease(.6,.72)-ease(.88,1))*Math.sin(phase*10*Math.PI)
  const lid=ease(1,1.6)-ease(2.2,2.8)
  const pop=ease(1.25,1.5)-ease(1.5,1.78)
  const squash=.07*(ease(.65,.96)-ease(.96,1.13))-.035*(ease(1,1.18)-ease(1.18,1.4))
  const rise=ease(1.18,1.72)-ease(2.08,2.62)
  c.save();c.translate(27,88);c.scale(.8/sx,.8)
  const hover=pointer?.giftHover||0
  function outline(x,y,w,h){
   if(hover<.01)return
   c.save()
   c.globalAlpha=hover
   c.strokeStyle='#ffdf81';c.lineWidth=.7
   c.shadowColor=amber;c.shadowBlur=6
   c.strokeRect(x,y,w,h)
   c.restore()
  }
  r(-10,9,21,2,'#844441')
  // Rock around the base, keeping the shadow still.
  c.translate(0,10);c.rotate(.055*shake)
  c.scale(1+.1*hover+squash,1+.1*hover-squash);c.translate(0,-10)
  r(-9,-1,18,4,'#711739')
  if(lid>0){
   c.save();c.globalAlpha=lid
   const glow=c.createRadialGradient(0,0,0,0,0,12)
   glow.addColorStop(0,'#ffec9b');glow.addColorStop(.6,'#ffad4188');glow.addColorStop(1,'#ffb34600')
   c.scale(1,.65);r(-12,-12,24,24,glow)
   c.restore()
  }
  if(rise>0){
   c.save()
   c.beginPath();c.rect(-9,-8,18,9);c.clip()
   c.translate(0,1-5.6*rise)
   c.scale(.36,.36);mysteryPouch()
   c.restore()
  }
  r(-9,1,18,9,'#991b41');r(-8,1,14,8,red);r(-8,1,14,1,'#ff9590')
  r(-9,5,18,2,amber);r(-2,1,4,9,amber);r(-2,1,1,8,cream)
  outline(-9,-1,18,11)
  c.save()
  c.translate(0,-3-6.4*lid-.7*pop);c.rotate(.06*lid)
  r(-10,0,20,5,'#871435');r(-10,0,20,3,red);r(-10,0,20,1,'#ff9792')
  r(-2,0,4,4,amber);r(-2,0,1,4,cream)
  for(const x of [-6,1]){
   r(x,-3,5,3,amber);r(x,-4,4,1,cream);r(x+1,-3,2,2,'#b64b37')
  }
  r(-1,-2,2,2,cream)
  outline(-10,0,20,5)
  c.restore()
  for(let i=0;i<3;i++){
   const t=(phase-1.3-i*.19)/.95
   if(t<=0||t>=1)continue
   c.save();c.globalAlpha=.85*Math.sin(Math.PI*t)
   r((i===1?1:-1)*(6+7*t),-1-(i===2?8:13)*t,1,1,i===1?cream:amber)
   c.restore()
  }
  c.restore()
 }
 function sceneClock(sx=1){
  c.save()
  c.translate(120,1)
  c.scale(.5/sx,.5)
  r(-27,-1,54,22,'#080d1c')
  r(-26,0,52,20,'#48516a')
  // Prepare the photo during the fireworks so it opens on the last frame.
  const progress=party?Math.min(1,time/fireworksEnd):lightOutside.progress
  const postcard=party&&time>=midnight?(time>=fireworksEnd?'visible':'preparing'):null
  onProgress?.(progress,postcard)
  r(-24,2,48,16,'#210d17')
  // Seven segments in order: top, upper right, lower right, bottom,
  // lower left, upper left and middle.
  const minutes=Math.floor(lightOutside.hour*60)
  const hours=Math.floor(minutes/60)%24
  const masks=[63,6,91,79,102,109,125,7,127,111]
  const segments=[[1,4,6,2],[6,5,2,5],[6,10,2,5],[1,14,6,2],[0,10,2,5],[0,5,2,5],[1,9,6,2]]
  const led='#ff3636'
  c.shadowColor='#ff1010';c.shadowBlur=4
  function digit(x,value){
   segments.forEach(([dx,y,w,h],i)=>{
    if(masks[value] & (1<<i))r(x+dx,y,w,h,led)
   })
  }
  if(hours>0&&hours<10)c.translate(-5,0)
  else digit(-22,Math.floor(hours/10))
  digit(-12,hours%10)
  r(-1,7,2,2,led);r(-1,11,2,2,led)
  digit(4,Math.floor(minutes%60/10));digit(14,minutes%10)
  c.restore()
 }
 function pickup(finish){
  const elapsed=time-finish
  if(elapsed<0)return false
  const instant=pointer?.reducedMotion
  c.save()
  // Approach from the right, above the island and clear of the dining table.
  if(kitchen){c.translate(240,-30);c.scale(-1,1)}
  r(0,54,50,2,ice);r(0,56,50,51,'#273953');r(0,107,50,2,ice)
  for(let x=0;x<50;x+=10)r(x,81,6,1,'#8096b5')
  const parked=instant||elapsed>=.9
  for(let i=0;i<2;i++){
   const t=instant?1:Math.max(0,Math.min(1,(elapsed-i*.18)/.72))
   const x=4-48*(1-t)**3,y=57+26*i
   const lift=parked?(pointer?.vanLift?.[i]||0):0
   const top=y-(instant?0:1.6*lift)
   r(x,y+20,41,3,'#0c1830')
   if(parked){
    const pulse=instant?0:Math.sin(elapsed*4-i*.5)
    glow(x+16,top+2,7+pulse,'#ffde7388')
    glow(x+40,top+13,5+pulse,'#fff5be88')
   }
   c.save()
   if(lift>.01){
    c.shadowBlur=12*lift;c.shadowColor=amber
   }
   drawXLVan(x,top,i?'#ffd253':'#eff8ff',.74)
   c.restore()
  }
  c.restore()
  return parked
 }
 function office(){
  // Square plan assumed from the sketch. The clear floor is 10 m × 10 m.
  const {sx,first,interval}=officePlan
  r(0,0,240,145,lightOutside.gradient(0,108))
  const sunX=212+13*lightOutside.progress,sunY=72-47*lightOutside.progress
  glow(sunX,sunY,25,'#ffbf7499')
  for(let y=-8;y<=8;y++){
   const w=Math.round(Math.sqrt(68-y*y))
   r(sunX-w,sunY+y,w*2,1,'#fff2bc')
  }
  for(let i=0;i<24;i++){
   const x=i*11,h=16+(17*i)%54
   r(x,145-h,10,h,'#20385a')
   for(let j=0;j<h-4;j+=6)r(x+2,148-h+j,3,2,(i+j)%5? '#426386':amber)
  }
  traffic(137)
  for(let i=0;i<170;i++)r((i*53+Math.floor(time*2))%240,(i*79+time*(5+i%5))%145,1,1,ice)
  c.save();c.translate(120-120*sx,0);c.scale(sx,1)
  r(0,0,240,145,ink)
  for(let y=6;y<141;y+=7){
   r(4,y,232,6,y%2?'#986254':'#a46b57')
   for(let x=9+(y*9)%37;x<235;x+=37)r(x,y,1,6,'#784653')
  }
  reflections(106)
  r(4,6,232,3,'#573746')
  for(let i=8;i<235;i+=8)r(i,3,3,3,[red,teal,amber,cream][(i/8+Math.floor(time*2))%4])
  r(-36,14,36,32,ink);r(-36,16,36,28,"#597694");r(-36,41,36,3,ice)
  const open=Math.max(0,Math.min(1,(time-first+.45)*3,(first+interval*(staff.length-1)+1.1-time)*3))
  r(0,15,6,29,'#86b1d2');r(6,15,15,29,'#3b4862')
  for(let j=0;j<6;j++)r(7,18+j*4,12,1,'#556980')
  r(0,15,5,Math.round(29*(1-open)),'#215465')
  r(0,14,7,2,ice);r(0,44,7,2,ice)
  if(open<1)r(3,15+24*(1-open),2,2,amber)
  function top(x,y,w,h){
   r(x+1,y+3,w,h+1,'#52354a');r(x,y,w,h,'#663a36')
   r(x+1,y+1,w-2,h-2,'#df9b62');r(x+1,y+1,w-2,1,'#ffcf8d')
   for(let k=6;k<h-2;k+=5)r(x+2,y+k,w-4,1,'#cb8455')
  }
  sceneClock(sx)
  top(144,10,34,34);top(176,29,60,15)
  r(174,31,6,12,'#df9b62')
  top(4,81,47,18);top(81,79,134,22)
  function computer(x,y){
   r(x-1,y+2,16,9,ink);r(x,y+3,14,6,'#3872a0')
   r(x+2,y+4,8,1,ice);r(x+2,y+6,5,1,teal)
   r(x-2,y+11,18,3,'#bcd6df');r(x+1,y+12,12,1,'#617596')
  }
  c.save()
  c.translate(203,36)
  c.rotate(Math.PI)
  computer(-7,-8)
  c.restore()
  // Five workstations on each side of the long desk.
  for(const x of [96,122,148,174,200]){
   for(const side of [-1,1]){
    c.save()
    c.translate(x,90)
    c.scale(1,side*.68)
    computer(-7,0)
    c.restore()
   }
  }
  mysteryGift(sx)
  function tv(x,y,w,h){
   c.save();c.translate(x,y)
   if(h>w){c.translate(0,h);c.rotate(-Math.PI/2);[w,h]=[h,w]}
   r(w/2-2,h,4,3,ink);r(w/2-7,h+2,14,1,ink)
   r(-2,-2,w+4,h+4,'#0b1021');r(w-3,h,2,1,teal)
   r(0,0,w,h,'#215c9a')
   r(3,1,4,3,cream)
   for(let i=0;i<w;i++){
    const height=2+Math.round(4*Math.abs(Math.sin(i*.24)))
    r(i,h-height,1,height,'#103958');r(i,h-height,1,1,ice)
   }
   for(let i=0;i<14;i++)r((i*11+Math.floor(time*3))%w,(i*7+time*5)% (h-1),1,1,ice)
   c.restore()
  }
  tv(22,129,46,11);tv(221,76,12,27)
  c.save();c.translate(218,134);c.scale(.41/sx,.41);fir(0,0);c.restore()
  const guests=[]
  for(const {id,start,segments} of officePlan.routes){
   if(time<start)continue
   let [x,y]=officePlan.group[id]
   let remaining=(time-start)*officePlan.speed,action=id%3===0?'wave':'talk',dir=x<112?1:-1
   for(const {a,b,u,v,length} of segments){
    if(remaining<length){
     x=a+(u-a)*remaining/length;y=b+(v-b)*remaining/length
     action='walk';dir=u<a?-1:1;break
    }
    remaining-=length
   }
   guests.push({x,y,id,action,dir})
  }
  guests.sort((a,b)=>a.y-b.y).forEach(({x,y,id,action,dir})=>{
   r(x-6,y-1,13,3,'#38283566')
   c.save();c.translate(Math.round(x),Math.round(y));c.scale(.38/sx,.38)
   person(0,0,id,dir,action)
   c.restore()
  })
  c.restore()
 }
 c.save()
 if(kitchen){c.translate(island.x,island.y);c.scale(island.s,.38)}
 else c.scale(.6,.6)
 {
  function guest(id,x,y,dir){
   if(party)return person(x,y,id,dir,time<toastStart?'dress':'toast')
   const p=transfer(id)
   if(!p)return person(x,y,id,dir,id>=8?'mix':id%3===1?'stir':'chop')
   if(p===1)return
   const a=island.x+x*island.s,b=island.y+y*.38
   const [endX,endY]=seats[id]
   const lane=id<6||id===6||id===7?81:137
   const f=Math.max(0,Math.min(1,(p-.15)/.7))
   const walkY=p<.15?b+(lane-b)*p/.15:p>.85?lane+(endY-lane)*(p-.85)/.15:lane
   walkers.push([a+(endX-a)*f,walkY,id])
  }
  // Six at the back, two on each side and four in front.
  for(let i=0;i<6;i++)guest(i,95+42*i,kitchen?146:134,i<3?1:-1)
  function oval(y,w,h,color){
   for(let dy=-h;dy<=h;dy++){
    const half=Math.round(w*Math.sqrt(1-(dy/h)**2))
    r(200-half,y+dy,half*2,1,color)
   }
  }
  if(party){
   oval(171,157,44,'#261a3099')
  oval(160,148,46,'#492b3d')
  oval(152,148,46,'#952f51')
  oval(146,148,44,amber)
  oval(146,144,41,'#bb4558')
   oval(147,93,14,'#136058')
   for(let i=0;i<14;i++){
    const theta=2*Math.PI*i/14
    const x=200+119*Math.cos(theta),y=146+30*Math.sin(theta)
    r(x-10,y-3,20,6,ice);r(x-8,y-5,16,9,cream)
    r(x-5,y-4,10,6,'#b55737');r(x+2,y-5,5,4,teal)
   }
   for(let x of [134,166,234,266]){
    r(x-2,133,4,15,cream);candle(x-1,133)
   }
   oval(146,23,9,ice);oval(144,17,7,'#a44931')
   r(189,139,16,3,amber)
  }else{
   // Granite worktop, inset hobs and dark drawer fronts.
   r(56,175,288,39,'#58352a44')
   r(61,172,278,38,'#30282b')
   for(let i=0;i<7;i++)for(let j=0;j<2;j++){
    let x=63+i*39,y=176+16*j
    r(x,y,38,15,'#605253');r(x+1,y+1,36,13,'#392f33')
    r(x+14,y+3,10,1,'#c4ab98')
   }
   for(let y=115;y<175;y++){
    let x=Math.round(20*(175-y)/60)
    r(54+x,y,292-x*2,1,y<120?'#fff4e1':'#d5b497')
   }
   r(54,174,292,5,'#eed8bd')
   for(let x of [141,238])r(x-20,133,52,24,'#493736')
   for(let [x,y] of [[113,125],[200,125],[287,125],[87,149],[313,149],[144,165],[256,165]]){
    r(x-17,y-5,34,11,'#f7cf8c')
    for(let i=0;i<5;i++)r(x-14+i*6,y-3+i%2,4,5,[teal,'#ff7844',red][i%3])
   }
   for(let x of [153,247]){
    r(x-23,149,46,7,ink);r(x-16,135,32,17,'#7997b8')
    r(x-22,133,44,4,ice);r(x-11,140,4,8,ice)
    if(time<10)for(let k=0;k<3;k++)for(let j=0;j<9;j++)r(x-8+k*8+Math.sin(time*4+j*.5)*2,130-j*2,2,2,'#fffb')
   }
  }
  guest(6,42,158,1);guest(7,358,158,-1)
  guest(8,62,201,1);guest(9,338,201,-1)
  guest(10,119,222,1);guest(11,173,232,1)
  guest(12,227,232,-1);guest(13,281,222,-1)
 }
 c.restore()
 for(const [x,y,id] of walkers){
  const p=transfer(id)
  const lower=Math.max(0,(p-.89)/.11)
  const [px,py]=place(id)
  const handX=x-3,handY=y-9+Math.round(Math.sin(time*3+id))*.38
  c.save();c.translate(x,y);c.scale(.29,.38);person(0,0,id,-1,'carry');c.restore()
  c.save()
  c.translate(handX+(table.x+px*table.s-handX)*lower,handY+(table.y+py*.39-handY)*lower)
  c.scale(table.s,.39);serving(0,0,id);c.restore()
 }
 if(kitchen&&time<7&&!pointer?.reducedMotion)kitchenSurprises()
 if(party&&time>=toastStart&&time<midnight)confetti(toastStart)
 if(party&&time>=midnight&&time<fireworksEnd&&!pointer?.reducedMotion)confetti(midnight)
 const parked=kitchen && pickup(kitchenFinish)
 c.restore()
 return parked
}
