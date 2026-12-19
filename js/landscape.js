export function landscape(s){
 const ctx=document.querySelector('canvas').getContext('2d')
 let seed=193
 function rnd(n){seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
 function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),w,h)}
 function blob(x,y,w,h,c){for(let i=-h;i<=h;i++){let k=Math.round(w*Math.sqrt(1-i*i/h/h));box(x-k,y+i,2*k+1,1,c)}}
 let [sky,hill,far,grass,light,dark,leaves,top]=[
 ['#a6daef','#8cbb90','#81b5bc','#abcd68','#dbe785','#498257','#83b951','#b9d961'],
 ['#80cfef','#69b496','#74a8bb','#8ec951','#cbdf63','#286950','#54a04c','#9bcd52'],
 ['#ffdaae','#cca873','#bca0a1','#e8b85d','#fce290','#98532e','#df7137','#ffb540'],
 ['#b8d6ed','#c5dfee','#9ab9d0','#edf6ff','#ffffff','#47717a','#63999e','#f3ffff']][s]
 box(0,0,480,96,sky);blob(351,21,11,11,'#fff6c3')
 for(let i=0;i<11;i++){let x=rnd(480),y=6+rnd(30);for(let j=0;j<6;j++)blob(x+rnd(29),y-rnd(4),4+rnd(8),2+rnd(4),'#fffdf0')}
 for(let x=0;x<480;x++){
 let y=42+Math.sin(x/19)*9+Math.sin(x/9)*3
 box(x,y,1,55,far);box(x,51+Math.cos(x/26)*6,1,44,hill)
 }
 for(let x=0;x<480;x+=4){let y=60-rnd(7);blob(x,y,5,5,dark);blob(x,y-2,4,3,leaves)}
 box(0,62,480,34,grass)
 for(let i=0;i<600;i++)box(rnd(480),62+rnd(34),1+rnd(4),1,i%2?light:hill)
 for(let y=0;y<30;y++)box(391-y*1.6,69+y,12+y,1,'#edca88')
 function tree(x,y,h){
 blob(x,y,12,2,hill);box(x-2,y-h,5,h,'#754a34');box(x-1,y-h,2,h,'#b47744')
 for(let i=0;i<15;i++){let a=x+rnd(22)-11,b=y-h+7-rnd(19);blob(a,b,9,9,dark);blob(a,b-3,9,8,leaves);blob(a-3,b-7,5,4,top)}
 }
 tree(450,67,29);tree(326,66,21)
 const wood='#733f32',cream='#ffe9b0'
 box(368,45,58,27,wood);box(370,46,54,24,'#ce6042')
 for(let x=371;x<424;x+=4)box(x,47,1,23,'#ab4933')
 box(409,23,7,15,wood);box(408,23,9,3,'#a75540')
 for(let i=0;i<23;i++){box(361+i,48-i,71-2*i,1,wood);if(i>2)box(363+i,48-i,67-2*i,1,i%4?'#bf4935':'#f17c49');box(367+i,48-i,44-2*i,1,cream);if(i<20)box(370+i,48-i,38-2*i,1,'#db7144')}
 box(384,37,10,10,cream);box(386,39,6,6,wood)
 for(let x of [369,406,423])box(x,49,2,22,cream)
 box(379,51,20,21,cream);box(381,53,16,19,wood)
 for(let i=0;i<16;i++){box(381+i,54+i,1,2,cream);box(396-i,54+i,1,2,cream)}
 box(412,53,8,10,cream);box(413,54,6,7,'#538187');box(415,54,1,7,cream)
 for(let x of [268,418]){for(let y of [72,77]){box(x,y,95,3,wood);box(x,y,95,1,cream)}for(let j=0;j<94;j+=12){box(x+j,69,4,13,wood);box(x+j,69,3,11,'#dda863');box(x+j,69,4,2,cream)}}
 tree(302,80,30);tree(477,84,31)
 for(let j=0;j<65;j++){let x=285+rnd(195),y=82+rnd(14);if(x>353&&x<422)continue;box(x,y,1,4,dark);box(x-1,y,3,2,['#fff9d8','#ff9873','#fff285'][j%3])}
}
