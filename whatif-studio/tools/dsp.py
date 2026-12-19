"""Herramientas de audio rápidas, solo con numpy (sin scipy), para tools/sfx.py y tools/score.py.
Los filtros se hacen en frecuencia (FFT: se pasa la señal a «cuánto tiene de cada tono», se multiplica por una curva
y se regresa), así que tardan lo mismo para 1 s que para 3 min de audio.
"""
import numpy as np

SR = 44100


def nxt(n):
    return 1 << int(np.ceil(np.log2(max(2, n))))


def band(x, lo=None, hi=None, order=2):
    """Filtro pasa-banda suave (curva tipo Butterworth): deja pasar de lo a hi Hz y atenúa lo demás."""
    n = len(x)
    X = np.fft.rfft(x, nxt(n))
    f = np.fft.rfftfreq(nxt(n), 1 / SR)
    g = np.ones_like(f)
    if hi:
        g /= np.sqrt(1 + (f / hi) ** (2 * order))
    if lo:
        g /= np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(X * g)[:n]


def peak(x, fc, q=4.0, gain=1.0):
    """Resonancia (formante) en fc Hz: suma una campana estrecha. Sirve para voces de animales y madera."""
    n = len(x)
    X = np.fft.rfft(x, nxt(n))
    f = np.fft.rfftfreq(nxt(n), 1 / SR)
    bw = fc / q
    return np.fft.irfft(X * gain * np.exp(-0.5 * ((f - fc) / bw) ** 2))[:n]


def conv(x, h):
    """Convolución por FFT (eco, reverberación)."""
    m = len(x) + len(h) - 1
    N = nxt(m)
    return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(h, N))[:m]


def reverb(x, sec=2.2, wet=0.28, bright=5000, seed=3):
    """Reverberación de sala: respuesta de ruido que se apaga en `sec` segundos (−60 dB), algo opaca."""
    r = np.random.default_rng(seed)
    n = int(sec * SR)
    t = np.arange(n) / SR
    h = r.standard_normal(n) * np.exp(-t * 6.9 / sec)
    h = band(h, 120, bright)
    h[: int(0.012 * SR)] = 0                              # pequeño retraso antes del eco (pre-delay)
    h /= np.sqrt(np.sum(h ** 2)) + 1e-9
    y = conv(x, h)[: len(x)]
    return (1 - wet) * x + wet * y * 2.2


def noise(n, seed=0, color='white'):
    r = np.random.default_rng(seed)
    x = r.standard_normal(n)
    if color == 'white':
        return x
    X = np.fft.rfft(x, nxt(n))
    f = np.maximum(np.fft.rfftfreq(nxt(n), 1 / SR), 20)
    k = {'pink': 0.5, 'brown': 1.0}[color]
    y = np.fft.irfft(X / f ** k)[:n]
    return y / (np.std(y) + 1e-9)


def smooth_env(n, rate, seed=0, lo=0.0, hi=1.0, sharp=1.0):
    """Curva aleatoria lenta (rate = cambios por segundo) entre lo y hi: para oleaje, ráfagas, murmullo."""
    r = np.random.default_rng(seed)
    k = max(2, int(n / SR * rate) + 3)
    pts = r.random(k)
    xs = np.linspace(0, n, k)
    e = np.interp(np.arange(n), xs, pts)
    # suavizado con coseno entre puntos (sin esquinas)
    e = band(e - e.mean(), None, max(rate, 0.05) * 1.5, 1) + e.mean()
    e = (e - e.min()) / (e.max() - e.min() + 1e-9)
    return lo + (hi - lo) * e ** sharp


def fades(x, a=0.8, b=1.2):
    n = len(x)
    ia, ib = min(n, int(a * SR)), min(n, int(b * SR))
    x = x.copy()
    if ia:
        x[:ia] *= np.linspace(0, 1, ia) ** 1.5
    if ib:
        x[-ib:] *= np.linspace(1, 0, ib) ** 1.5
    return x


def norm(x, peak_=1.0):
    return x / (np.max(np.abs(x)) + 1e-9) * peak_
