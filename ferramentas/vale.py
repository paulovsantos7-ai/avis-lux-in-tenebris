# Vale e coníferas da edição de Natal. Foto: Marita Kavelashvili (Licença Unsplash), via Linux Mint. Árvores desenhadas aqui, com a paleta medida na foto.
import math,random
from PIL import Image,ImageDraw,ImageFilter
Image.open('/usr/share/backgrounds/linuxmint-uma/mkavelashvili_georgia.jpg').convert('RGB').resize((2048,1360),Image.LANCZOS).save('natalis/vale.webp',quality=74,method=6)
random.seed(7);E=2;T=512*E;A=Image.new('RGBA',(T*4,T),(20,52,38,0));mix=lambda a,b,k:tuple(int(x+(y-x)*k) for x,y in zip(a,b))
ESC,MED,CLA=(3,20,13),(17,58,42),(62,104,78)
def conifera(larg,niveis,falha):
    im=Image.new('RGBA',(T,T),(17,50,37,0));d=ImageDraw.Draw(im);c=T/2;topo=T*.03;base=T*.985
    d.polygon([(c-1.5*E,topo+20*E),(c+1.5*E,topo+20*E),(c+6*E,base),(c-6*E,base)],fill=(24,34,26,255));d.line([(c,topo),(c,topo+40*E)],fill=MED+(255,),width=2*E)
    for n in range(niveis):
        k=(n/niveis)**.92;y=topo+6*E+k*(base-topo)*.93;R=T*larg*(.03+k)*random.uniform(.8,1.12)
        for q in range(int(9+k*15)):
            s=random.uniform(-1,1);r=R*abs(s)**.6*(1 if s>0 else -1);cai=abs(r)*random.uniform(.2,.42)
            if random.random()<falha: continue
            luz=max(0,min(1,.32+.5*abs(r)/max(1,R)-k*.12+random.uniform(-.2,.2)+(.1 if r<0 else -.05)));cor=mix(ESC,MED,luz*2) if luz<.5 else mix(MED,CLA,luz*2-1)
            P=[(c+r*t,y+cai*t*t+random.uniform(-1,1)*E) for t in [i/12 for i in range(13)]]
            for i,(x,v) in enumerate(P[1:],1):
                g=(1-i/15)*(5+k*13)*E
                for _ in range(4): a=random.uniform(.25,2.9);d.line([(x,v),(x+math.cos(a)*g*.8,v+math.sin(a)*g)],fill=mix(cor,ESC,random.random()*.5)+(255,),width=max(1,int(1.3*E)))
    return im
for i,a in enumerate(((.17,74,.05),(.225,66,.12),(.13,84,.02))): A.paste(conifera(*a),(i*T,0))
A=A.resize((2048,512),Image.LANCZOS)
m=Image.open('assets/mata.webp').convert('RGBA').crop((512,0,1024,512));r,g,b,al=m.split();L=m.convert('L');v=Image.merge('RGBA',(L.point(lambda x:min(255,int(x*.72))),L.point(lambda x:min(255,int(x*1.22))),L.point(lambda x:min(255,int(x*.78))),al));A.paste(v,(1536,0))
A.save('natalis/coniferas.webp',quality=82,alpha_quality=88,method=6)
