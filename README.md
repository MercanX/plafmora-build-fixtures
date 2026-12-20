# Plafmora derleme kabul örnekleri

Plafmora 0.7.0 derleme kabulü (BLD-001/002/003, `docs/V0.7.0-NATIVE-ACCEPTANCE.md` Q1–Q46) için örnek projeler.
Her branch tek bir projedir; sunucudaki siteler bu depoyu kendi dağıtım anahtarıyla okur.

## Yükleme

```bash
bash push.sh                       # varsayılan: https://github.com/MercanX/plafmora-build-fixtures.git
bash push.sh git@github.com:MercanX/plafmora-build-fixtures.git
```

`fixtures/` altındaki her klasör aynı adlı bir branch olur; `main` bu klasörün tamamını taşır.
Her branch tek ve yeni bir commit olarak **zorla** gönderilir (depo yalnız bu iş içindir).

## Branch'ler

| Branch | İçerik | Kabul maddeleri |
|---|---|---|
| `q-main` | Vite projesi (kilit biçimi 3, `vite` devDependencies içinde), `.npmrc` tuzakları, kurulum scripti olan yerel paket, ölçüm scripti ve hatalı scriptler | Q1–Q5, Q8–Q12, Q14–Q21, Q24–Q26, Q30–Q32, Q35, Q36, Q40, Q42, Q46 |
| `q-lock1` | Kilit biçimi 1 | Q7 |
| `q-lock2` | Kilit biçimi 2 | Q7 (biçim 3 = `q-main`) |
| `q-nolock` | Kilit dosyası yok | Q6 |
| `q-badlock` | Bozuk kilit dosyası | Q6 |
| `q-mismatch` | `package.json`'da kilitte olmayan bağımlılık | Q6 |
| `q-shrinkwrap` | `npm-shrinkwrap.json` | Q6 |
| `q-net` | Kurulum scripti ağ isteyen yerel paket | Q11 (izin açık; anlaşılır hatayla bitmeli) |

Küçük branch'lerin hepsi `--script build --output dist` ile derlenir.

## `q-main` scriptleri

Ayar: `plafmora site build <site> --node <sürüm> --script <script> --output <klasör>`; izin gereken yerde `--install-scripts`.

| Script | Çıktı | Ne yapar | Madde |
|---|---|---|---|
| `build` | `dist` | `vite build`, sonra `dist/probe.json` ölçümü | Q1–Q5, Q8–Q12, Q25, Q35 |
| `slow` | `dist` | 300 saniye bekler, sonra `build` ile aynı | Q19, Q22, Q24, Q26, Q31, Q40, Q42, Q46 |
| `fail` | `dist` | dosya yazıp 3 koduyla biter | Q14, Q36 |
| `empty` | `dist` | hiçbir şey yazmaz; depoda `dist/old.txt` vardır | Q15 |
| `empty` | `out-empty` | hiçbir şey yazmaz | Q14 |
| `link` / `fifo` / `hardlink` | `dist` | çıktıda sembolik bağlantı / FIFO / sert bağlantı | Q16, Q32 |
| `huge` / `many` | `dist` | 513 MB dosya / 20.001 dosya | Q16 |
| `build` | `public` | depoda `public/index.php` vardır | Q17 |
| `timeout` | `dist` | hiç bitmez, arka planda `sleep` bırakır (süre sınırı 15 dakika) | Q18, Q30 |
| `bg` | `dist` | arka planda `sleep` bırakıp başarıyla biter | Q30 |
| `mem` / `fork` | `dist` | 2 GB'ı aşan bellek / 1.000 süreç | Q20 |
| `disk` | `dist` | diski 64 MB'lık dosyalarla doldurur | Q21 |

### `dist/probe.json` nasıl okunur

- `id`, `uid`, `groups`: `plfb-<site>` kullanıcısı, ek grup yok (Q3).
- `see`: `env`, `shared`, `repo`, `releases`, `npm-cache`, `build/source`, `build/output`, `/var/lib/plafmora`, `/root` … için `EACCES` veya `ENOENT` beklenir; yalnız çalışma klasörü ve Node.js görünür (Q3, Q4).
- `write`: `releases`, site kökü, `build/`, Node.js klasörü için yazma reddedilmeli (Q25); `/tmp` birime özeldir.
- `pids.signalOk` boş olmalı; `pids.otherUid` 0 olmalı (Q25).
- `net`: hepsi bağlantısız (`ENETUNREACH`, `EPERM`, `ECONNREFUSED`, `EAI_AGAIN`, `timeout`) olmalı (Q5).
- `marks`: izin kapalıyken `postinstall`, `dep-postinstall`, `prebuild` ve `npmrc-x-ran` olmamalı (Q9, Q10, Q12); izin açıkken `dep-postinstall` ve `prebuild` vardır, içlerindeki `net` alanı bağlantısızdır (Q11, Q12). Ayrıca `dist/postbuild.json` yalnız izin açıkken oluşur.
- `npmCacheEnv`: `.npmrc` içindeki `/tmp/fixture-evil-cache` değil, Plafmora'nın verdiği önbellek olmalı (Q9).
- `mountinfo`: birimin gördüğü bağlamalar (Q3).

Not: npm'in `rebuild` adımının projenin kendi `postinstall` scriptini çalıştırıp çalıştırmadığı npm sürümüne bağlıdır; karar için `dep-postinstall` işareti esas alınır.

## Kapsam dışı

- Q13 (Git deposundan gelen paket) bu depoda yoktur; gerekirse elle denenir.
- Q22, Q23, Q27–Q29, Q33, Q34, Q37–Q39, Q41, Q43–Q46'nın sunucu tarafındaki kontrolleri kabul planındaki komutlarla yapılır.
