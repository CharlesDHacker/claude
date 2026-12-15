import os, time, sys
from PIL import Image
src, dst, log = sys.argv[1:4]
while True:
    done = 'RENDERDONE' in open(log).read()
    now = time.time()
    for f in sorted(os.listdir(src)):
        p = os.path.join(src, f)
        if f.endswith('.png') and (done or now - os.path.getmtime(p) > 8):
            try: Image.open(p).convert('RGB').save(os.path.join(dst, f[:-4] + '.jpg'), quality=94, subsampling=0); os.remove(p)
            except Exception as e: print('skip', f, e, flush=True)
    if done and not any(f.endswith('.png') for f in os.listdir(src)): break
    time.sleep(4)
print('WATCHDONE', flush=True)
