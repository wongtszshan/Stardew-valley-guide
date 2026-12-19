// Render the farm once per viewport or season change, at integer pixel coordinates.
const scenery = new Image()
scenery.src = new URL('../assets/farm.png', import.meta.url).href
let current = 0
scenery.onload = draw
window.addEventListener('resize', draw)

export function landscape(s) {
  current = s
  document.body.dataset.season = s
  draw()
}

function draw() {
  if (!scenery.naturalWidth) return
  const canvas = document.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const mobile = canvas.clientWidth <= 680
  const scale = mobile ? 1.5 : 2
  const w = canvas.width = Math.ceil(canvas.clientWidth / scale)
  canvas.height = Math.ceil(canvas.clientHeight / scale)
  ctx.imageSmoothingEnabled = false
  const [sky, light, field, bright, shadow, petal] = [
    ['#429bfa','#a4ebff','#87c843','#b7e950','#559433','#fff4d5'],
    ['#257fef','#93efff','#60b748','#a8de39','#388b48','#fce454'],
    ['#6c9ded','#ffdc9c','#dc9637','#ffc853','#b76a31','#ffec86'],
    ['#558edb','#d9f3ff','#d4edff','#fbffff','#99c5eb','#ffffff']
  ][current]
  function box(x,y,width,height,color) {
    ctx.fillStyle = color
    ctx.fillRect(Math.floor(x),Math.floor(y),width,height)
  }
  const ground = mobile ? 130 : 122
  const fill = ctx.createLinearGradient(0,0,0,ground)
  fill.addColorStop(0,sky)
  fill.addColorStop(1,light)
  box(0,0,w,canvas.height,fill)
  let seed = 13
  const rnd = n => (seed = seed*16807%2147483647) % n
  function tile(x,y,width,height,dx,dy,k=1) {
    ctx.drawImage(scenery,x,y,width,height,Math.round(dx),Math.round(dy),Math.round(width*k),Math.round(height*k))
  }
  for(let i=-50;i<w;i+=114) tile(180,94,82,26,i+rnd(34),22+rnd(35),.8+rnd(4)*.1)
  const house = Math.round(w/2 + Math.min(144,w*.242))
  ctx.save()
  ctx.globalAlpha = .73
  ctx.filter = ['none','hue-rotate(18deg)','hue-rotate(-66deg)','saturate(.38) hue-rotate(95deg) brightness(1.45)'][current]
  for (let x=0;x<w;x+=352) tile(0,144,352,86,x,ground-62)
  ctx.restore()
  box(0,ground,w,50,field)
  for(let i=0;i<w*2;i++) box(rnd(w),ground+rnd(32),rnd(4)+1,1,i%2?bright:shadow)
  function tree(x,k) {
    const size=Math.round(88*k)
    tile(144+48*current,0,48,88,x-24*k,ground+7-size,k)
  }
  for(let x=0;x<w;x+=26) {
    if (Math.abs(x-house)>62) tree(x,.40+rnd(27)/100)
  }
  for(let x=0;x<w;x+=17) {
    if(Math.abs(x-house)<56) continue
    for(let y of [ground-6,ground-1]) {
      box(x,y,17,4,'#763722')
      box(x,y,17,2,'#e98e3b')
      box(x,y,17,1,'#ffcb6e')
    }
    box(x,ground-10,5,16,'#65272a')
    box(x+1,ground-9,3,14,'#da7e2a')
    box(x+1,ground-9,3,3,'#ffcf7b')
  }
  const k=mobile?.57:.70
  tree(house+52,.96)
  tree(house-48,.79)
  tile(0,0,144,144,house-72*k,ground+10-144*k,k)
  tree(house+84,1.23)
  for(let x=0;x<w;x++) {
    if(rnd(8)===0) {
      const y=ground+7+rnd(12)
      box(x,y,1,4,shadow)
      box(x-1,y,3,2,rnd(2)?petal:'#ff944a')
    }
  }
  tile(144,92,16,16,house-65,ground-5,1.15)
  tile(160,92,16,16,house+26,ground-6,1.15)
}
