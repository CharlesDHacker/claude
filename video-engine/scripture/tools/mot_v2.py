# builds build/mot_v2.timed.json: the OP05 pyramid segment re-acted the way the reference animators act
# (every phrase acted out on its words, repeated actions, entrances, turns, camera holding still with cuts instead of whip pans)
import json, copy
E = json.load(open('build/mot_before.timed.json'))
E['lively'] = True
S = E['shots']
def actor(i, c): return next(a for a in S[i]['o']['actors'] if a['c'] == c)
def acts(i, c, *A):
    a = actor(i, c); a['acts'] = [list(x) for x in A]; a.pop('poses', None)
def hold_cam(i):  # camera holds still while they act; keep the end framing
    C = S[i]['cam3']; C['p'] = [C['p'][-1], C['p'][-1]]; C['l'] = [C['l'][-1], C['l'][-1]]
# 0 "At the top:" Kaido drops onto the summit as the word lands
acts(0, 'kaido', [0.05, 'drop', {'h': 4}])
for c, d in (('king', .25), ('queen', .3), ('jack', .2)): acts(0, c, [d + .1, 'look', {'yaw': 0, 'len': .6, 'expr': 'shock'}])
# 1 "Kaido himself." close: pop into a flex on his name, strain lines
acts(1, 'kaido', ['@kaido', 'flex', {'len': 1.2, 'wide': 1}])
# 2 "A man who turns": stomp on "man", whips round on "turns"
acts(2, 'kaido', ['@man', 'stomp'], ['@turns', 'look', {'yaw': 1.3, 'len': .5, 'expr': 'shout'}])
# 4 "and cannot die.": takes a hit on "cannot", laughs it off on "die"
acts(4, 'kaido', ['@cannot', 'hit'], ['@die', 'laugh', {'len': .65}])
# 5 "Under him,": the three squint up at him then square up
for c in ('king', 'queen', 'jack'): acts(5, c, [0.15, 'look', {'yaw': 0, 'len': .7, 'expr': 'determined'}])
# 6 "the All-Stars.": all three snap into poses
acts(6, 'king', [0, 'cross', {'expr': 'determined'}]); acts(6, 'jack', [0, 'stomp']); acts(6, 'queen', [0, 'shrug', {'expr': 'smug'}])
# 7 "King.": flies in, lands with a ring
for i in (7, 8, 9): S[i].pop('tr', None); hold_cam(i)
acts(7, 'king', [0, 'drop', {'h': 2.5}])
# 8 "Queen.": belly-bounce jump and a laugh
acts(8, 'queen', ['@queen', 'jump', {'h': .4, 'expr': 'laugh'}])
# 9 "Jack.": double stomp, then flex
acts(9, 'jack', ['@jack', 'stomp', {'n': 2}], [1.3, 'flex', {'len': .55, 'wide': 1}])
# 10 "Each worth a billion berries or more.": everyone moving
acts(10, 'jack', ['@each', 'flex', {'len': 1.0, 'wide': 1}]); acts(10, 'queen', ['@billion', 'cheer'])
acts(10, 'king', [0.2, 'punch', {'n': 3}]); acts(10, 'kaido', ['@more', 'laugh', {'len': 1.2}])
json.dump(E, open('build/mot_v2.timed.json', 'w'))
print('ok', len(S))
