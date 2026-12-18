import json,sys
ep=sys.argv[1]
d=json.load(open(f'episodes/{ep}/build/timing.json'))
t=0
for s in d:
    dd=max(2.0,s['dur']+0.22)
    print(f"{s['id']:12s} start {t:6.2f} dur {dd:5.2f} cues", [round(c[0],2) for c in s['cues']])
    t+=dd
print('total',round(t,2))
