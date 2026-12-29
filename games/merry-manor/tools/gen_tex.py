# Paints the tileable surface pictures for Merry Manor (colour + relief for each material). Produced by Jack Orville Rose Jr
import numpy as np
from PIL import Image
N = 1024; OUT = '/home/claude/manor/tex/'
def sm(t): return t*t*(3-2*t)
def vnoise(cx, cy, seed, n=N):
    g = np.random.default_rng(seed).random((cy, cx))
    xs = np.arange(n)*cx/n; ys = np.arange(n)*cy/n
    xi = xs.astype(int); yi = ys.astype(int); u = sm(xs-xi)[None,:]; v = sm(ys-yi)[:,None]
    x0 = xi % cx; x1 = (xi+1) % cx; y0 = yi % cy; y1 = (yi+1) % cy
    return (g[np.ix_(y0,x0)]*(1-u)+g[np.ix_(y0,x1)]*u)*(1-v)+(g[np.ix_(y1,x0)]*(1-u)+g[np.ix_(y1,x1)]*u)*v
def fbm(cx, cy, seed, octs=5, pers=.5):
    t = 0; a = 1; s = 0
    for o in range(octs):
        t = t + vnoise(min(cx*2**o, N), min(cy*2**o, N), seed+o*17)*a; s += a; a *= pers
    return t/s
def worley(cells, seed):
    rng = np.random.default_rng(seed); px = rng.random((cells,cells)); py = rng.random((cells,cells)); tone = rng.random((cells,cells))
    ys, xs = np.mgrid[0:N,0:N]/N*cells; ci = xs.astype(int); cj = ys.astype(int)
    f1 = np.full((N,N), 9.); f2 = np.full((N,N), 9.); t1 = np.zeros((N,N))
    for dj in (-1,0,1):
        for di in (-1,0,1):
            ii = (ci+di) % cells; jj = (cj+dj) % cells
            d = np.hypot(ci+di+px[jj,ii]-xs, cj+dj+py[jj,ii]-ys)
            nearer = d < f1; f2 = np.where(nearer, f1, np.minimum(f2, d)); t1 = np.where(nearer, tone[jj,ii], t1); f1 = np.where(nearer, d, f1)
    return f1, f2, t1
def save(name, rgb, q=86): Image.fromarray(np.clip(rgb*255, 0, 255).astype(np.uint8)).save(OUT+name+'.jpg', quality=q, optimize=True)
def col(h, a, b):                                    # blend two colours by a 0..1 map
    a = np.array(a)/255; b = np.array(b)/255; return a[None,None,:]*(1-h[...,None]) + b[None,None,:]*h[...,None]
def nrm(h, s):
    dx = (np.roll(h,-1,1)-np.roll(h,1,1))*s; dy = (np.roll(h,-1,0)-np.roll(h,1,0))*s; l = np.sqrt(dx*dx+dy*dy+1)
    return np.dstack([-dx/l*.5+.5, dy/l*.5+.5, 1/l*.5+.5])
def out(name, albedo, height, strength): save('a_'+name, albedo); save('n_'+name, nrm(height, strength), 90)
Y, X = np.mgrid[0:N,0:N]/N

# --- wood: planks running up the picture ---
def planks(name, count, c0, c1, seed, gap=.012, strength=5):
    rng = np.random.default_rng(seed); k = np.minimum((X*count).astype(int), count-1); fx = X*count-k
    off = rng.random(count)[k]; tone = rng.random(count)[k]
    warp = fbm(3, 6, seed+1, 4)*.5
    grain = np.sin((fx*9 + warp*7 + off*20 + fbm(8, 2, seed+2, 4)*2.2)*6.283)*.5+.5
    fine = fbm(160, 6, seed+3, 3)
    yy = (Y + off) % 1; joint = (np.abs(((yy*2.3 + off*5) % 1) - .5) > .492)
    h = .55 + grain*.12 + fine*.22; g = (fx < gap) | (fx > 1-gap) | joint; h = np.where(g, .08, h)
    a = col(np.clip(grain*.55 + fine*.5 + tone*.35 - .2, 0, 1), c0, c1) * (0.86 + fbm(4, 4, seed+5, 3)[...,None]*.28); a = np.where(g[...,None], a*.35, a)
    out(name, a, h, strength)
planks('wood_floor', 8, (92,58,32), (158,108,62), 11)
planks('wood_dark', 8, (44,26,15), (92,56,32), 23)
planks('wood_barn', 6, (84,26,20), (150,52,38), 37, .018, 6)
planks('wood_stage', 10, (120,84,48), (188,144,92), 51, .008, 3.5)

# --- brick ---
rows, cols = 16, 8; r = np.minimum((Y*rows).astype(int), rows-1); xo = (X + (r % 2)*.5/cols) % 1; c = (xo*cols).astype(int); fy = Y*rows-r; fx = xo*cols-c
tone = np.random.default_rng(5).random((rows, cols))[r, c]; mort = (fy < .09) | (fy > .93) | (fx < .035) | (fx > .972)
pit = fbm(40, 40, 6, 4); big = fbm(5, 5, 7, 4)
h = np.where(mort, .25 + pit*.12, .62 + pit*.22 + tone*.08)
a = col(np.clip(tone*.8 + pit*.35 - .1, 0, 1), (112,44,32), (176,84,58)) * (.8 + big[...,None]*.4); a = np.where(mort[...,None], col(pit, (118,112,104), (160,154,146)), a)
out('brick', a, h, 6)

# --- painted clapboard siding (laps run across) ---
laps = 8; fy = (Y*laps) % 1; streak = fbm(90, 3, 9, 4); grain = fbm(4, 120, 10, 3)
h = .3 + (1-fy)*.5 + grain*.06; h = np.where(fy > .93, .05, h)
a = col(np.clip(.5 + (streak-.5)*.7 + (grain-.5)*.3, 0, 1), (60,70,84), (98,110,126)) * (.78 + (1-fy)[...,None]*.3); a = np.where((fy > .93)[...,None], a*.4, a)
out('siding', a, h, 5)

# --- stone path: fitted flagstones ---
f1, f2, t1 = worley(7, 13); edge = np.clip((f2-f1)/.07, 0, 1); rough = fbm(30, 30, 14, 5)
h = edge*.7 + rough*.2 + t1*.1
a = col(np.clip(t1*.7 + rough*.5 - .1, 0, 1), (66,70,78), (126,128,132)) * (.45 + edge[...,None]*.6)
out('stone', a, h, 7)
# --- platform concrete with joints ---
cr = fbm(24, 24, 31, 5); f1, f2, t1 = worley(4, 32); crack = np.clip((f2-f1)/.012, 0, 1); joint = ((X*2 % 1) < .006) | ((Y*2 % 1) < .006)
h = .5 + cr*.25; h = np.where(joint, .1, h*(.7+.3*crack))
a = col(cr, (104,104,106), (150,150,148)) * (.75 + .25*crack[...,None]); a = np.where(joint[...,None], a*.4, a)
out('concrete', a, h, 4)

# --- snow: wind-packed drifts with fine grain ---
big = fbm(4, 4, 41, 5); fine = fbm(120, 120, 42, 3); rip = np.sin((Y*14 + big*5)*6.283)*.5+.5
h = big*.6 + rip*.1 + fine*.3
a = col(np.clip(big*.6 + fine*.4, 0, 1), (196,208,226), (236,241,250))
out('snow', a, h, 3.2)
# --- sand with wind ripples ---
big = fbm(3, 3, 45, 4); rip = np.sin((Y*40 + big*9 + fbm(8, 8, 46, 3)*3)*6.283)*.5+.5; fine = fbm(200, 200, 47, 2)
out('sand', col(np.clip(rip*.4 + fine*.5 + big*.3 - .1, 0, 1), (176,142,98), (232,204,154)), rip*.5 + fine*.3 + big*.2, 3)

# --- ice: clear sheet with cracks and frost ---
f1, f2, t1 = worley(5, 53); crack = 1-np.clip((f2-f1)/.018, 0, 1); frost = fbm(6, 6, 54, 5); hair = fbm(60, 60, 55, 3)
out('ice', col(np.clip(frost*.7 + crack*.6 + hair*.2, 0, 1), (16,48,78), (170,214,240)), frost*.5 - crack*.45 + hair*.1 + .4, 5)

# --- velvet curtain in folds ---
fold = np.sin((X*8 + fbm(2, 3, 61, 3)*.5)*6.283)*.5+.5; nap = fbm(300, 300, 62, 2)
out('velvet', col(np.clip(fold*.85 + nap*.2 - .05, 0, 1), (30,4,10), (150,22,36)), fold*.85 + nap*.08, 9)
# --- carpet ---
nap = fbm(260, 260, 65, 2); big = fbm(6, 6, 66, 3)
out('carpet', col(np.clip(nap*.7 + big*.4 - .05, 0, 1), (84,10,18), (150,26,36)), nap, 2.5)

# --- bark ---
ridge = 1-np.abs(fbm(26, 4, 71, 5)*2-1); fine = fbm(120, 30, 72, 3)
out('bark', col(np.clip(ridge*.8 + fine*.3 - .1, 0, 1), (30,22,16), (96,74,56)), ridge*.75 + fine*.25, 8)
# --- roof shingles ---
rows, cols = 12, 10; r = np.minimum((Y*rows).astype(int), rows-1); xo = (X + (r % 2)*.5/cols) % 1; c = (xo*cols).astype(int); fy = Y*rows-r; fx = xo*cols-c
tone = np.random.default_rng(81).random((rows, cols))[r, c]; grit = fbm(150, 150, 82, 2); gap = (fx < .03) | (fx > .97)
h = .35 + fy*.45 + grit*.15; h = np.where(gap, .1, h); h = np.where(fy < .06, .95, h)
a = col(np.clip(tone*.7 + grit*.45 - .1, 0, 1), (38,40,46), (86,84,82)); a = np.where(gap[...,None], a*.4, a) * (.7 + fy[...,None]*.4)
out('shingle', a, h, 6)
# --- straw / hay ---
fib = fbm(6, 240, 91, 3); fib2 = fbm(240, 6, 92, 3); big = fbm(5, 5, 93, 3)
out('straw', col(np.clip(fib*.6 + fib2*.45 + big*.25 - .15, 0, 1), (122,92,38), (224,190,104)), fib*.5 + fib2*.5, 5)
# --- nylon (relief only) and water (relief only) ---
weave = (np.sin(X*220*6.283)*.5+.5)*.5 + (np.sin(Y*220*6.283)*.5+.5)*.5; crease = fbm(5, 5, 95, 4); rip = (((X*14) % 1 < .04) | ((Y*14) % 1 < .04))
save('n_nylon', nrm(weave*.08 + crease*.9 + rip*.05, 6), 90)
w = fbm(6, 6, 97, 5); save('n_water', nrm(w, 9), 90)
# --- plaster wall ---
pl = fbm(10, 10, 99, 5); fine = fbm(150, 150, 100, 2)
out('plaster', col(np.clip(pl*.7 + fine*.3, 0, 1), (196,190,176), (236,232,220)), pl*.6 + fine*.4, 2.2)
print('done')
