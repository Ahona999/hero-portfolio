/** Run in a browser to render the transparent voxel sprites at native resolution. */
export function renderSprite(kind) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 160
  const ctx = canvas.getContext('2d')
  const cells = new Map()
  const put = (x,y,z,color) => cells.set([x,y,z].join(), {x,y,z,color})
  const box = (x,y,z,w,d,h,c) => {
    for(let i=x;i<x+w;i++) for(let j=y;j<y+d;j++)
      for(let k=z;k<z+h;k++) put(i,j,k,c)
  }
  const ink = '282034'
  if(kind==='mac'){
    box(-10,-6,0,21,12,3,'535798')
    box(-11,-7,2,23,14,20,'788ced')
    box(-10,-7,22,21,14,1,'a7caff')
    box(-10,7,3,21,1,19,'9dbaff')
    box(-9,8,8,19,1,13,'464680')
    box(-8,9,9,17,1,11,ink)
    box(-7,9,10,15,1,9,'65e4ff')
    box(-6,9,17,13,1,2,'9afaff')
    for(const x of [-3,3]) box(x,9,14,1,1,3,ink)
    box(-2,9,11,5,1,1,ink)
    for(const x of [-3,3]) put(x,9,12,ink)
    box(2,8,5,7,1,1,ink)
    box(-8,8,5,2,1,1,'abff53')
    box(-10,10,0,21,7,2,'97afff')
    for(let x=-9;x<=9;x+=2) for(let y=11;y<=15;y+=2)
      put(x,y,2,y===15?'636bd1':'f7faff')
    box(-4,15,2,9,1,1,'e1eaff')
  }
  if(kind==='plant'){
    for(let z=0;z<11;z++)for(let x=-9;x<=9;x++)for(let y=-9;y<=9;y++){
      const r=Math.hypot(x,y)
      if(r< (z>=8?9:6+z*.26))put(x,y,z,z===10&&r<7?'572838':z===8?'be4128':z===10?'ff9853':'f96735')
    }
    box(0,0,11,2,2,13,'398c24')
    for(const [s,h,l] of [[1,14,12],[-1,19,14],[1,22,9]]){
      for(let i=1;i<=l;i++){
        const w=Math.round(4*Math.sin(Math.PI*i/l))
        for(let j=-w;j<=w;j++){
          const z=h+Math.round(i*.65+2*Math.sin(i*3/l)-Math.abs(j)*.45)
          put(i*s,j,z-1,'14743a')
          put(i*s,j,z,j===0?'cbf544':j<0?'479f23':'80d82b')
        }
      }
    }
  }
  if(kind==='coffee'){
    for(let x=-13;x<=13;x++)for(let y=-13;y<=13;y++){
      const r=Math.hypot(x,y)
      if(r<13)put(x,y,0,'efae70')
      if(r<12)put(x,y,1,'fff1bd')
      for(let z=2;z<=16;z++)if(r<Math.min(9.5,6+(z-2)*.8)){
        const heart=['0110110','1111111','1111111','0111110','0011100','0001000'][12-z]?.[x+3]==='1'&&y>6
        put(x,y,z,z===16?r>8?'fff0cc':Math.hypot(x+1,y-1)<5?'aa5026':'642433':heart?'fff4de':'f13436')
      }
    }
    for(let x=9;x<=16;x++)for(let z=4;z<=14;z++){
      const r=Math.hypot(x-11,z-9)
      if(r<6&&r>3)box(x,-1,z,1,3,1,'ff4439')
    }
    for(let i=0;i<9;i++)for(const x of [-4,2])
      box(x+Math.round(Math.sin(i*.83+x)),0,19+i,2,1,1,'ead9c5')
  }
  if(kind==='wing'){
    const rows=[
      '            ####','         ###.##.#','       ##oo##oo##','     ##.oyy#ooo.#',
      '    #ooyyy#ooo##','   #oyyyy#ooo#.#','  #oyyy##ooo#.#',' #oyy##ooo##.#',
      ' #y##ooo##o.#',' #oooo##oo##',' ######oo#',' #yyyy###',' #oy#oyyo#',
      ' #oy#oyyyo#',' #oo#oy#oo.#',' #oo#oy#oo.#','  #o#oo#o.#','  #.####.#','   ##..##','     ##']
    for(const s of [-1,1]){
      rows.forEach((row,i)=>[...row].forEach((c,j)=>{
        if(c===' ')return
        box(s*j,0,21-i+Math.round(j*.24),1,2,2,({'#':ink,'.':'fff6da',o:'ff6908',y:'ffba12'})[c])
      }))
      for(let i=0;i<5;i++)put(s*Math.round(i*.65),1,14+i,ink)
    }
    box(0,1,5,1,2,10,ink)
  }
  const angle=kind==='wing'?-.15:.48
  const a=Math.cos(angle), b=Math.sin(angle), tilt=kind==='wing'?.13:.48
  const project=(x,y,z)=>[x*a-y*b,(x*b+y*a)*Math.sin(tilt)-z*Math.cos(tilt)]
  const voxels=[...cells.values()]
  const depth=({x,y,z})=>x*b+y*a+z*Math.tan(tilt)
  voxels.sort((u,v)=>depth(u)-depth(v))
  const coords=voxels.map(({x,y,z})=>project(x,y,z))
  const bounds=[0,1].map(i=>{
    const values=coords.map(p=>p[i])
    return [Math.min(...values),Math.max(...values)]
  })
  const size=150/(2+Math.max(...bounds.map(([l,r])=>r-l)))
  const side=Math.sign(b)
  for(const {x,y,z,color} of voxels){
    function face(points,light){
      const rgb=color.match(/../g).map(c=>Math.round(parseInt(c,16)*light))
      ctx.fillStyle=ctx.strokeStyle='rgb('+rgb.join(',')+')'
      ctx.beginPath()
      for(const [i,j,k] of points){
        const [u,v]=project(x+i/2,y+j/2,z+k/2).map((n,t)=>80+size*(n-(bounds[t][0]+bounds[t][1])/2))
        ctx.lineTo(u,v)
      }
      ctx.closePath()
      ctx.stroke()
      ctx.fill()
    }
    const s=side
    if(!cells.has([x+s,y,z].join()))face([[s,-1,-1],[s,1,-1],[s,1,1],[s,-1,1]],.67)
    if(!cells.has([x,y+1,z].join()))face([[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]],1)
    if(!cells.has([x,y,z+1].join()))face([[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],1.19)
  }
  return canvas.toDataURL().split(',')[1]
}
