"""Gera os sons do fim do descanso (RN-SAU-EXECUCAO-013), 4,0 s cada: três pulsos de aviso, em 0, 1 e 2 s, e um
sinal longo de descanso completo em 3 s.

- rest-countdown.wav ("Clássico", o padrão): pulsos de 160 ms em 880 Hz, o som da r01, e o sinal final em 880 Hz.
- rest-countdown-grave.wav ("Grave"): pulsos de 150 ms em 523 Hz (dó 5) e o sinal final em 659 Hz (mi 5).

Uso: python3 -I gerar_rest_countdown.py [pasta]
"""
import math
import os
import struct
import sys
import wave

RATE = 44100
LENGTH = 4.0
FINAL_S = 0.90
SONS = {
    'rest-countdown.wav': (880.0, 0.16, 880.0),
    'rest-countdown-grave.wav': (523.25, 0.15, 659.26),
}


def tone(t: float, hz: float) -> float:
    w = 2 * math.pi * hz * t
    return math.sin(w) + 0.25 * math.sin(2 * w)


def pulse(t: float, hz: float, dur: float) -> float:
    if t < 0 or t >= dur:
        return 0.0
    env = min(1.0, t / 0.008) * (1.0 if t < dur - 0.06 else (dur - t) / 0.06)
    return env * tone(t, hz)


def final(t: float, hz: float) -> float:
    if t < 0 or t >= FINAL_S:
        return 0.0
    env = min(1.0, t / 0.010) * math.exp(-2.2 * t / FINAL_S) * min(1.0, (FINAL_S - t) / 0.05)
    return env * tone(t, hz)


def gerar(out: str, pulse_hz: float, pulse_s: float, final_hz: float) -> None:
    frames = bytearray()
    for i in range(int(RATE * LENGTH)):
        t = i / RATE
        v = sum(pulse(t - k, pulse_hz, pulse_s) for k in (0.0, 1.0, 2.0)) + final(t - 3.0, final_hz)
        frames += struct.pack('<h', int(max(-1.0, min(1.0, 0.55 * v / 1.25)) * 32767))
    with wave.open(out, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(bytes(frames))


if __name__ == '__main__':
    pasta = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    for nome, (ph, ps, fh) in SONS.items():
        gerar(os.path.join(pasta, nome), ph, ps, fh)
