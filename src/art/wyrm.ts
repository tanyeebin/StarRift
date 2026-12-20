import { Ink, gold, steel, white, black, dye, PI, cos, sin, type Dye } from './ink'
import {feathers} from './costume'
import type {Stance} from '../systems/performance'

const breeds=[0x439b58,0x6c85ff,0xde9226,0xac41ef,0x87c02d,0x8cdff7,0xa42b22,0x81d5ff,0x9239d7,0xf5e3b2,0xa82330].map(dye)
const sparks=[0xffc335,0x8feeff,0xff5035,0xff9bff,0xcaff45,0x46eaff,0xff6a16,0xcaffff,0xdf92ff,0xffca4e,0xff3819].map(dye)
function wing(p:Ink,c:Dye,g:Dye,x:number,y:number,r:number,up:number,fold:number){
 const X=x-r,Y=y-up
 const tx=x-r*.36,ty=Y-6
 for(let j=4;j>=0;j--){
 const a=j*.23, dx=X+r*.58*a,dy=Y+(12+up*.47)*a+fold*a
 const nx=dx+r*.14,ny=dy+4+fold*.2
 p.poly(c[0],tx,ty,dx,dy,dx+5,dy-1,nx,ny,x,y+2,x+3,y-6)
 p.poly(c[1],tx,ty,dx+1,dy-2,nx,ny-5,x,y)
 p.poly(c[2],tx,ty,dx+1,dy-2,dx+4,dy-5)
 p.tuft(tx,ty,dx+5,dy-9,dx,dy,1.7,c)
 p.line(tx-1,ty+2,dx+3,dy-5,g[2])
 }
 p.stroke(x,y,tx,ty,3.8,2.6,c)
 p.stroke(tx,ty,X,Y,2.3,.2,c)
 p.tuft(tx,ty,tx+1,ty-4,tx+4,ty-6,2,g)
 p.jewel(tx,ty,1,g)
}
function skull(p:Ink,x:number,y:number,c:Dye,g:Dye,open:number,crest:number){
 const base=x-10
 for(let i=0;i<4;i++){
  p.tuft(base+4,y-3+i,base-2-i,y-4+i,base-6-i,y-10+3*i,2.8,i%2?c:g)
 }
 p.oval(base+2,y-2,5,5,c[1])
 p.poly(black,base,y-2,x+1,y-1,x,y+open,base+2,y+3)
 p.stroke(base+1,y+1,x-.4,y+open,1.9,.7,c)
 p.line(base+1,y+2,x-1,y+open+1,g[2])
 p.poly(c[2],base-2,y-4,base+4,y-5,x,y-2,x+1,y,base+4,y-1,base,y+1)
 p.line(base+2,y-5,x,y-2,c[3])
 p.line(x-2,y-2,x,y-1,g[3])
 p.dot(x-2,y-1,black)
 for(let j=1;j<6;j+=2){
  p.line(x-j,y-1,x-j,y+(j===5?1:0),white)
  if(open>2)p.dot(x-j,y+open-1-j*.4,white)
 }
 p.line(base,y-3,base+4,y-3,black)
 p.line(base+1,y-3,base+3,y-2,g[3])
 p.dot(base+2,y-3,white)
 p.tuft(base+4,y-4,base-3,y-6,base-5,y-10-crest,2.5,g)
 p.dot(base+3,y-3,black)
}
export function dragon(p:Ink,k:number,s:Stance,t:number,hit:number,jaw?:{x:number,y:number}){
 const c=breeds[k],g=sparks[k],w=t*PI*2
 const x=-3+s.lean*.31,y=8-s.rise*.72+sin(w)*1.6
 const lift=18+8*sin(w-.5)+s.mantle*.23, spread=24+7*cos(w+.4)
 const flying=k===0||k===1||k===4||k===8
 const down=4*sin(w*2-1)
 // far pinion, toes, tail; each scale follows the spine at its own delayed time
 if(k!==2)wing(p,c,g,x+3,y-2,-spread*.7,Math.max(8,lift-4),down)
 for(let i=26;i>=0;i--){
 const a=i/26,phase=2.45*PI*a
 const X=x-17*sin(phase*.7)-10*a+5*sin(w-3*a)*a,Y=y+7+11*sin(phase*.74-1)+a*5*cos(w-4*a),r=6-5*a
 p.oval(X,Y,r,r,c[0])
 p.oval(X,Y-1,r*.84,r*.8,c[1])
 p.line(X-r*.6,Y-2,X,Y-r,c[3])
 p.dot(X+1,Y-r,g[3])
 if(!(i%3))p.tuft(X,Y-r+1,X-2,Y-r-3,X-4,Y-r-4+a*2,1.7,g)
 }
 if(k===0||k===9)feathers(p,x-2,y-4,-1,lift,spread,g)
 else if(k!==2)wing(p,c,g,x-3,y-3,spread,lift,down)
 p.oval(x,y,11,8,c[0]);p.oval(x,y-2,10,7,c[1])
 for(let j=0;j<4;j++)p.stroke(x-8+j*4,y-7,x-6+j*4,y+2,3,2,c)
 if(!flying&&k!==2)for(const side of [-1,1]){
 const A=x+side*7,B=20+s.stride*.16*side
 p.stroke(A,y,A-side*2,B-4,5,3,c);p.stroke(A-side*2,B-4,A+side*3,B+2,3,2.6,c)
 for(let j=0;j<3;j++)p.tuft(A+side*3+j,B,A+side*3+j+3,B,A+side*3+j+4,B+3,1.5,g)
 }
 const X=jaw?jaw.x:19+s.lean*.4+5*hit,Y=jaw?jaw.y: -6+5*cos(w)-s.rise*.6+3*hit
 const open=1+hit*5
 for(let i=0;i<=12;i++){
 const a=i/12,v=1-a
 const xx=v*x+a*(X-10)-sin(a*PI)*(k===2?7:4), yy=v*y+a*(Y-1)-sin(a*PI)*(k===2?13:6)
 const r=6-a*3
 p.oval(xx,yy,r,r,c[0])
 p.oval(xx,yy,r-1,r-1,c[2])
 p.stroke(xx+1,yy+r*.7,xx+r,yy,1.25,1,k===1||k===7?steel:gold)
 if(i%2===0)p.tuft(xx-r+2,yy,xx-r,yy-3,xx-r-3,yy-6,1.8,i%4?c:g)
 }
 if(k===2){
 for(const side of [-1,1])for(let n=0;n<6;n++)p.tuft(X-10,Y+n,X-10+side*16,Y-8+n,X-9+side*7,Y+11+n,3,gold)
 }
 if(k===10)for(let side of [-1,1]){
 const xx=x+side*12+3*cos(w), yy=y-13+side*5*sin(w)
 p.stroke(x,y,xx-6,yy,4,2,c);skull(p,xx,yy,c,g,open*.65,1)
 }
 if(k===3||k===7)for(let i=0;i<5;i++)p.jewel(x-8+i*3,y-6+sin(i)*3,2,g)
 skull(p,X,Y-open*.33,c,g,open,k===8?4:1)
 if(k===4)for(let i=0;i<2;i++)p.tuft(X-3,Y,X+4,Y+6,X+4+i*3,Y-4+down,1.2,g)
 if(k===9)p.jewel(X-9,Y-11,3,gold)
}
