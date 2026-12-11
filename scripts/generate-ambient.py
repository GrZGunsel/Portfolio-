import numpy as np
import wave
rate, duration = 24000, 64
n = rate * duration
mix = np.zeros((n, 2), dtype=np.float64)

def add(tone, start, pan=0):
    idx = (np.arange(len(tone)) + int(start * rate)) % n
    mix[idx, 0] += tone * np.sqrt((1-pan)/2)
    mix[idx, 1] += tone * np.sqrt((1+pan)/2)

# Slow Dmaj9 / Bm7 / Gmaj9 / Asus2: warm pads with overlapping, rounded envelopes.
chords = [[50,57,61,64,69], [47,54,57,62,66], [43,50,54,57,62], [45,52,57,59,64]]
for k, chord in enumerate(chords):
    t = np.arange(24 * rate) / rate
    envelope = np.sin(np.pi * t / 24) ** 2
    for j, midi in enumerate(chord):
        f = 440 * 2 ** ((midi-69)/12)
        tone = (np.sin(2*np.pi*f*t) + .22*np.sin(2*np.pi*(f*1.0015)*t) + .10*np.sin(4*np.pi*f*t))
        tone *= envelope * .032 * (1 + .08*np.sin(2*np.pi*.11*t+j))
        add(tone, k * 16 - 4, (j-2)*.22)

# Sparse, soft bell notes, with quiet stereo echoes; no percussion.
notes = [74, 69, 73, 66, 71, 69, 76, 73]
for k, midi in enumerate(notes):
    t = np.arange(9 * rate) / rate
    f = 440 * 2 ** ((midi-69)/12)
    envelope = (1-np.exp(-t/.12)) * np.exp(-t/2.3) * np.minimum(1,(9-t)/.5)
    tone = (np.sin(2*np.pi*f*t)+.13*np.sin(2*np.pi*f*2*t)) * envelope * .035
    add(tone, k*8+2, (-1)**k*.3)
    add(tone*.18, k*8+2.65, (-1)**(k+1)*.5)

mix -= mix.mean(axis=0)
mix *= .42 / np.max(np.abs(mix))
with wave.open('/tmp/portfolio-still-hours.wav', 'wb') as out:
    out.setnchannels(2); out.setsampwidth(2); out.setframerate(rate)
    out.writeframes((mix * 32767).astype('<i2').tobytes())
print('Original ambient loop: 64 seconds, stereo, peak below -7.5 dBFS')
