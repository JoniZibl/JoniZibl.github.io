import math,sys
def P(a,r):a=math.radians(a);return 512+r*math.sin(a),512-r*math.cos(a)
R=306
A0,A1,AB=20,282,306          # Anfang, Beginn der Weitung, Ansatz der Spitze (Grad im Uhrzeigersinn)
W0,W1=17,33                  # der Ring startet schmal und wächst zur Spitze
HB,HL=92,196                # halbe Breite und Länge der Spitze
hw=lambda a:W0+(W1-W0)*((a-A0)/(A1-A0))**.8
N=[A0+(A1-A0)*i/300 for i in range(301)]
o=[P(a,R+hw(a)) for a in N];i=[P(a,R-hw(a)) for a in N][::-1]
def F(a):                    # Laufrichtung und Richtung nach außen
    q=math.radians(a);return (math.cos(q),math.sin(q)),(math.sin(q),-math.cos(q))
def add(p,*v):
    x,y=p
    for (dx,dy),k in v:x+=dx*k;y+=dy*k
    return x,y
t1,n1=F(A1);tb,nb=F(AB);M=P(AB,R)
bo=add(M,(nb,HB),(tb,-6));bi=add(M,(nb,-HB),(tb,-6));tip=add(M,(tb,HL),(nb,-72))
f=lambda p:'%.1f %.1f'%p
d='M'+' L'.join(f(p) for p in o)
d+=' C%s %s %s'%(f(add(o[-1],(t1,62))),f(add(bo,(nb,-44),(tb,-4))),f(bo))
d+=' Q%s %s'%(f(add(M,(tb,HL*.55),(nb,HB*.42))),f(tip))
d+=' Q%s %s'%(f(add(M,(tb,HL*.42),(nb,-HB*.74))),f(bi))
d+=' C%s %s %s'%(f(add(bi,(nb,42),(tb,-4))),f(add(i[0],(t1,58))),f(i[0]))
d+=' L'+' L'.join(f(p) for p in i[1:])+' A%d %d 0 0 1 %s Z'%(W0,W0,f(o[0]))
C=dict(bg='#282828',ink='#EBDBB2',dark='#141414',acc='#FE8019',lt='#FFC38A')
art=f'''  <!-- Schallwellen-Ring -->
  <circle cx="512" cy="512" r="436" fill="none" stroke="{C['acc']}" stroke-width="16" opacity=".32"/>
  <!-- Schleife mit Pfeilspitze: eine einzige Form, die sich weich zur Spitze weitet (erzeugt mit icon.py) -->
  <path d="{d}" transform="translate(20,24)" fill="{C['dark']}" stroke="{C['dark']}" stroke-width="30" stroke-linejoin="round"/>
  <path d="{d}" fill="{C['ink']}" stroke="{C['ink']}" stroke-width="16" stroke-linejoin="round"/>
  <!-- Play-Knopf -->
  <circle cx="530" cy="534" r="152" fill="{C['dark']}"/>
  <circle cx="512" cy="512" r="152" fill="{C['acc']}"/>
  <path d="M470 432 L608 512 L470 592 Z" fill="{C['bg']}" stroke="{C['bg']}" stroke-width="26" stroke-linejoin="round"/>
  <path d="M418 446 A116 116 0 0 1 466 406" fill="none" stroke="{C['lt']}" stroke-width="15" stroke-linecap="round"/>
'''
head='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">\n'
open(sys.argv[1]+'/icon.svg','w',encoding='utf-8').write(head+f'  <rect width="1024" height="1024" fill="{C["bg"]}"/>\n'+art+'</svg>\n')
open(sys.argv[1]+'/vorn.svg','w',encoding='utf-8').write(head+art+'</svg>\n')
