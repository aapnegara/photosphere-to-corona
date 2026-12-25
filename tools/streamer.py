# Helmet streamer: 2D Laplace solution for the flux function A.
# Half plane x >= 0, current sheet at x = 0, y >= q (A = Aq), symmetric below the cusp.
# Run from the repository root: python tools/streamer.py  (needs numpy and scipy)
import numpy as np, json
L,D,q=4.6,1.3,6.4; dx=.2; nx,ny=111,131
x=np.arange(nx)*dx; y=np.arange(ny)*dx
As=lambda x,y:np.arctan((x+L)/(y+D))-np.arctan((x-L)/(y+D))
jq=int(round(q/dx)); A0=As(x[:,None],y[None,:])
def solve(Aq):
    A=np.minimum(A0,1e9).copy(); A[0,jq:]=Aq
    m=np.add.outer(np.arange(nx),np.arange(ny))%2
    for it in range(1500):
        for c in (0,1):
            E=np.pad(A,((1,1),(0,1)),mode='edge'); E[0,:-1]=A[1]          # symmetry at x = 0
            N=np.empty_like(A)
            N[:,1:]=.25*(E[:-2,1:ny]+E[2:,1:ny]+E[1:-1,0:ny-1]+E[1:-1,2:])
            w=1.9; k=(m==c); k[:,0]=False; k[0,jq:]=False
            A[k]+=w*(N[k]-A[k])
        A[:,0]=A0[:,0]; A[0,jq:]=Aq
    return A
lo,hi=.2,1.6
for _ in range(9):   # cusp: B -> 0 just below q
    Aq=(lo+hi)/2; A=solve(Aq); g=(A[0,jq-3]-Aq)
    if g>.03: lo=Aq
    else: hi=Aq
print('Aq',Aq,'axis',A[0,::6][:8])
from scipy.interpolate import RegularGridInterpolator as RI
Ax,Ay=np.gradient(A,dx); fx=RI((x,y),Ax,bounds_error=False,fill_value=None); fy=RI((x,y),Ay,bounds_error=False,fill_value=None)
from scipy.optimize import brentq
out=[]
for f in [1.6,1.35,1.2,1.1,1.03,.97,.92,.85,.76,.66]:
    c=Aq*f
    if c>=A0[0,0]: continue
    x0=brentq(lambda s:As(s,0)-c,0,21.5); P=[[x0,0.]]; p=np.array([x0,0.])
    for k in range(700):
        def B(p): v=np.array([fy(p)[0],-fx(p)[0]]); n=np.hypot(*v) or 1; return v/n
        s=1 if k==0 and B(p)[1]>0 else (-1 if k==0 else s)
        b=s*B(p); p=p+.06*s*B(p+.03*b)
        if p[0]<=0 and f>1: P.append([0,float(p[1])]); break
        P.append([max(0.02,float(p[0])),float(p[1])])
        if p[1]>19 or p[0]>21 or p[1]<0: break
    P=np.array(P); d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; t=np.linspace(0,d[-1],60)
    out.append([int(f>1)]+[round(float(v),2) for xy in zip(np.interp(t,d,P[:,0]),np.interp(t,d,P[:,1])) for v in xy]); print(f,'foot',round(x0,2),'end',P[-1].round(2))
json.dump(out,open('src/streamer.json','w'),separators=(',',':'))
