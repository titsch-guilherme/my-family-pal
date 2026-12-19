"""Gera rest-countdown.wav (RN-SAU-EXECUCAO-013): três pulsos de aviso e um sinal longo de descanso completo, 4,0 s.

Uso: python3 -I gerar_rest_countdown.py [saida.wav]
"""
import math
import struct
import sys
import wave

RATE = 44100
LENGTH = 4.0
PULSE_HZ, PULSE_S = 523.25, 0.15     # dó 5
FINAL_HZ, FINAL_S = 659.26, 0.90     # mi 5


def tone(t: float, hz: float) -> float:
    w = 2 * math.pi * hz * t
    return math.sin(w) + 0.25 * math.sin(2 * w)


def pulse(t: float) -> float:
    if t < 0 or t >= PULSE_S:
        return 0.0
    env = min(1.0, t / 0.008) * (1.0 if t < PULSE_S - 0.06 else (PULSE_S - t) / 0.06)
    return env * tone(t, PULSE_HZ)


def final(t: float) -> float:
    if t < 0 or t >= FINAL_S:
        return 0.0
    env = min(1.0, t / 0.010) * math.exp(-2.2 * t / FINAL_S) * min(1.0, (FINAL_S - t) / 0.05)
    return env * tone(t, FINAL_HZ)


def main(out: str) -> None:
    frames = bytearray()
    for i in range(int(RATE * LENGTH)):
        t = i / RATE
        v = pulse(t) + pulse(t - 1.0) + pulse(t - 2.0) + final(t - 3.0)
        frames += struct.pack('<h', int(max(-1.0, min(1.0, 0.55 * v / 1.25)) * 32767))
    with wave.open(out, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(bytes(frames))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'rest-countdown.wav')
