#!/usr/bin/env python3
"""Trace a creator frame into clean character regions, to calibrate our shapes against theirs (user: "The head shape is off
the body is off the hands it all feels rigid"). Guessing shapes by eye kept missing; this measures them.

  python3 tools/crtrace.py FRAME.png OUT_DIR  x0,y0,x1,y1   (sword line in frame pixels, top to bottom; removed from the masks)

Colour-segments the frame (hat white, skin, coat navy, shirt yellow, darks), keeps the character's regions, bridges the gap
the sword leaves, fills caption-text holes, and writes: regions.npz (masks at 3x frame size), trace.json (face centre, the
unit = half the face width, tilt), and debug.png. tools/crcard.py `traced()` repaints these regions in our clean drawing.
This is a calibration tool: it shows exactly how their head, body and hands are shaped and posed (tilt, lean, asymmetry)."""
import cv2, json, os, sys
import numpy as np

S = 3


def comps(m, min_area=150):
    n, lab, st, cen = cv2.connectedComponentsWithStats((m > 0).astype(np.uint8), 8)
    return [(i, st[i, cv2.CC_STAT_AREA], cen[i], st[i]) for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= min_area], lab
def close(m, k): return cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
def opn(m, k): return cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
def dil(m, k): return cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
def fill(m):
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); o = np.zeros_like(m); cv2.drawContours(o, cs, -1, 255, -1); return o
def pick(m, test, min_area=150):
    cl, lab = comps(m, min_area); o = np.zeros_like(m)
    for i, a, c, st in cl:
        if test(a, c, st): o[lab == i] = 255
    return o


def trace(frame, out, sword):
    im = cv2.imread(frame); im = cv2.resize(im, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC); im = cv2.bilateralFilter(im, 9, 40, 9); Hh, Ww = im.shape[:2]
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32); H, Sa, V = hsv[..., 0] * 2, hsv[..., 1] / 255, hsv[..., 2] / 255
    u8 = lambda b: (b * 255).astype(np.uint8)
    white, skin = u8((Sa < .22) & (V > .72)), u8((H > 12) & (H < 45) & (Sa > .16) & (Sa < .6) & (V > .68))
    navy, yellow, dark = u8((H > 212) & (H < 250) & (Sa > .5) & (V < .52) & (V > .12)), u8((H > 35) & (H < 60) & (Sa > .7) & (V > .6)), u8(V < .2)
    gold = u8((H > 36) & (H < 58) & (Sa > .55) & (V > .55)); grey = u8((Sa < .3) & (V > .35) & (V < .72))
    # the sword: a band along its line, removed from every mask (it is a separate 3D object in our scene)
    sx0, sy0, sx1, sy1 = [v * S for v in sword]; band = np.zeros((Hh, Ww), np.uint8); cv2.line(band, (int(sx0), int(sy0)), (int(sx1), int(sy1)), 255, 30)
    # face: the biggest skin region in the upper middle
    face = pick(opn(skin, 5), lambda a, c, st: a > 20000 and c[1] < Hh * .62); face = fill(close(face, 41))
    ys, xs = np.where(face > 0); fcx, fcy = xs.mean(), ys.mean(); unit = (xs.max() - xs.min()) / 2
    # hat: the white regions over the face (dome + fur beads), not the caption, label, raised hand or sword tuft
    hat_zone = lambda a, c, st: (fcx - 2.1 * unit < c[0] < fcx + 1.75 * unit) and (fcy - 2.6 * unit < c[1] < fcy - .15 * unit) and st[cv2.CC_STAT_LEFT] > fcx - 1.72 * unit
    hatw = pick(cv2.bitwise_and(white, cv2.bitwise_not(band)), hat_zone, 60); hat = fill(close(hatw, 61)); hat = opn(hat, 31)
    spots = pick(cv2.bitwise_and(dark, cv2.erode(hat, np.ones((9, 9), np.uint8))), lambda a, c, st: a > 900 and c[1] < fcy - .75 * unit)
    beads = pick(cv2.bitwise_and(hatw, cv2.bitwise_not(dil(spots, 5))), lambda a, c, st: 250 < a < 14000 and c[1] > fcy - 1.25 * unit, 60)
    # hair: the darks hugging the head
    headz = dil(cv2.bitwise_or(face, hat), int(unit * .42)); hair = cv2.bitwise_and(dark, headz); hair[band > 0] = 0
    hair[int(fcy + 1.12 * unit):, :] = 0; hair = cv2.bitwise_and(hair, cv2.bitwise_not(cv2.erode(face, np.ones((15, 15), np.uint8))))
    hair = pick(close(hair, 15), lambda a, c, st: a > 1500); head = fill(close(cv2.bitwise_or(cv2.bitwise_or(face, hat), hair), 31))
    # features: the darks and the grey irises inside the face
    inface = cv2.erode(face, np.ones((11, 11), np.uint8)); feats = pick(cv2.bitwise_and(dark, inface), lambda a, c, st: a > 60, 40)
    iris = pick(cv2.bitwise_and(grey, inface), lambda a, c, st: 80 < a < 4000 and c[1] < fcy + .2 * unit, 60)
    # body: coat (navy), shirt (yellow), darks between them, legs and fist (skin below the head)
    below = np.zeros((Hh, Ww), np.uint8); below[int(fcy + .55 * unit):, :] = 255
    coat = pick(cv2.bitwise_and(navy, cv2.bitwise_not(band)), lambda a, c, st: a > 3000 and abs(c[0] - fcx) < 4.2 * unit and c[1] > fcy - 1.5 * unit); coat = fill(close(coat, 45))
    shirt = fill(close(pick(yellow, lambda a, c, st: a > 4000), 45))
    lowskin = pick(cv2.bitwise_and(opn(skin, 5), below), lambda a, c, st: a > 2500 and c[1] > fcy + 1.6 * unit)
    fist = pick(lowskin, lambda a, c, st: c[0] < fcx - .55 * unit and c[1] < fcy + 5.3 * unit); fist = fill(close(cv2.bitwise_or(fist, cv2.bitwise_and(band, dil(fist, 25))), 25))
    legs = cv2.bitwise_and(lowskin, cv2.bitwise_not(dil(fist, 9))); legs = fill(close(legs, 21))
    body = fill(close(cv2.bitwise_or(cv2.bitwise_or(coat, shirt), cv2.bitwise_or(legs, fist)), 61)); body[:int(fcy + .5 * unit), :] = cv2.bitwise_and(body, coat)[:int(fcy + .5 * unit), :]
    # the raised hand: pale regions up to the right of the head
    hand = pick(cv2.bitwise_or(white, skin), lambda a, c, st: c[0] > fcx + 1.75 * unit and fcy - 2.4 * unit < c[1] < fcy + .4 * unit and a > 150, 100); hand = close(hand, 9)
    rings = pick(gold, lambda a, c, st: 120 < a < 5000 and abs(c[1] - fcy) < 1.0 * unit and .7 * unit < abs(c[0] - fcx) < 1.6 * unit, 80)
    R = dict(face=face, hat=hat, spots=spots, beads=beads, hair=hair, head=head, feats=feats, iris=iris, coat=coat, shirt=shirt, legs=legs, fist=fist, body=body, hand=hand, rings=rings)
    os.makedirs(out, exist_ok=True); np.savez_compressed(os.path.join(out, 'regions.npz'), **R)
    # tilt of the head: the angle of the line through the two eye wings
    ecl, _ = comps(cv2.bitwise_and(feats, feats), 40); eyes = sorted([c for i, a, c, st in ecl if c[1] < fcy + .25 * unit and a > 300], key=lambda c: c[0])
    tilt = float(np.degrees(np.arctan2(eyes[-1][1] - eyes[0][1], eyes[-1][0] - eyes[0][0]))) if len(eyes) >= 2 else 0.0
    json.dump(dict(scale=S, w=Ww, h=Hh, face=[float(fcx), float(fcy)], unit=float(unit), tilt=tilt, sword=[sx0, sy0, sx1, sy1]), open(os.path.join(out, 'trace.json'), 'w'))
    vis = im.copy() // 3
    for k, col in (('body', (90, 50, 20)), ('coat', (170, 70, 30)), ('shirt', (0, 200, 255)), ('legs', (150, 200, 255)), ('fist', (120, 180, 255)), ('hair', (70, 60, 70)), ('face', (170, 215, 250)),
                   ('hat', (250, 250, 250)), ('beads', (255, 220, 220)), ('spots', (40, 30, 40)), ('feats', (0, 0, 255)), ('iris', (255, 160, 160)), ('hand', (255, 255, 200)), ('rings', (0, 255, 255))):
        vis[R[k] > 0] = col
    cv2.imwrite(os.path.join(out, 'debug.png'), cv2.resize(np.hstack([im, vis]), None, fx=.5, fy=.5)); print('unit %.1f px, face centre (%.0f, %.0f), head tilt %.1f deg' % (unit, fcx, fcy, tilt))


if __name__ == '__main__':
    trace(sys.argv[1], sys.argv[2], [float(v) for v in sys.argv[3].split(',')])
