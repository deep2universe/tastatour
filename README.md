# TASTATOUR

[Read this in English](README.en.md)

[![Startseite von TASTATOUR: links die Wiese mit Flauschtieren, rechts ein Schwarzes Loch](assets/bilder/vorschau.jpg)](https://deep2universe.github.io/tastatour/)

TASTATOUR bringt dir das Zehnfingersystem bei. Kinder tippen auf einer Wiese voller Flauschtiere, Erwachsene reisen durch die Galaxis und treffen dort auf ein Bauamt. Das Spiel läuft direkt im Browser, du brauchst nur eine Tastatur.

**Spielen: <https://deep2universe.github.io/tastatour/>**

> **Audio wurde mit KI generiert.** Das gilt für alle 1.052 Sprachaufnahmen im Spiel (77 Minuten, 57 MB), die 30 Vorschläge im Audio-Explorer und die Stimmen im Rundgang.

## ⚠️ Warnung für Menschen mit Epilepsie

**Das Spiel zeigt an einigen Stellen schnelle Lichtblitze, Farbwechsel und bewegte Muster. Bei Menschen mit lichtempfindlicher (photosensibler) Epilepsie können sie einen Anfall auslösen, auch wenn vorher noch nie einer aufgetreten ist.**

| Stelle im Spiel | Was dort passiert | Gemessene Blitze je Sekunde |
|---|---|---|
| Unwahrscheinlichkeitsflug | Leuchtringe rasen bildfüllend vorbei | bis zu 12,5 |
| Tastentakt | ein helles Gitter zieht schnell durchs Bild | bis zu 7 |
| Ende von Übungen und Spielen | dichtes Konfetti, hüpfende Tiere | bis zu 7 |
| Überraschungsei | heller Blitz über das ganze Bild, danach Konfetti | bis zu 6 |
| Wolkenhüpfer, Wortgarten, Dichterduell, Abenteuer | schnelle Bildwechsel und Konfetti | bis zu 5 |
| Spiele mit Leben | das Bild leuchtet kurz rot auf, wenn ein Leben verloren geht | einzelne Blitze |

Als bedenklich gelten nach der Richtlinie [WCAG 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) mehr als drei Blitze je Sekunde auf einer größeren Fläche. Die Werte stammen aus einem eigenen, angenäherten Messlauf und sind keine geprüfte Freigabe. Auch andere Stellen können auf empfindliche Menschen wirken.

- Wer Epilepsie hat oder schon einmal einen Anfall hatte, auch in der Familie, sollte vor dem Spielen ärztlich nachfragen.
- **Sofort aufhören und ärztlichen Rat holen** bei Schwindel, verändertem Sehen, Zucken von Augen oder Muskeln, Verwirrtheit, Bewusstseinsstörungen oder Krämpfen. Eltern achten bei Kindern auf diese Anzeichen.
- Am besten in einem hellen Raum spielen, mit Abstand zum Bildschirm, ausgeruht und mit Pausen.
- `Esc` hält jedes laufende Spiel sofort an. Die Einstellung „Wenig Bewegung“ schaltet das Wackeln ab, aber nicht die Lichtblitze.

Das Spiel zeigt diese Warnung einmal, wenn jemand sein Profil anlegt. Nachlesen lässt sie sich unter Einstellungen, Profil. Die beiden stärksten Spiele tragen in der Spielauswahl ein Warnschild.

## Die drei Seiten

| Seite | Was du dort machst |
|---|---|
| [Spiel](https://deep2universe.github.io/tastatour/) | Tippen lernen, mit Lektionen, Spielen und Statistik |
| [Audio-Explorer](https://deep2universe.github.io/tastatour/audio-explorer/) | Alle Texte des Spiels anhören, durchsuchen, prüfen und melden |
| [Desktop und Web](https://deep2universe.github.io/tastatour/vergleich/) | 28 Szenen der Desktop- und der Webfassung vergleichen, mit Schieberegler, Differenzbild und Messwerten |

Ein vertonter Rundgang von 80 Sekunden stellt alles vor. Er startet beim ersten Besuch des Audio-Explorers, lässt sich überspringen und ist über „Rundgang ansehen“ jederzeit abrufbar.

## Einen Text melden

Der Audio-Explorer ist ein Werkzeug für die Entwicklung. So kommt ein Hinweis bei der richtigen Zeile an:

1. Text suchen und anhören.
2. „Entfernen“ ankreuzen oder eine Notiz schreiben, zum Beispiel einen besseren Wortlaut.
3. Unten rechts auf „Exportieren“ klicken.
4. Die Datei speichern oder „Bei GitHub melden“ wählen. Das öffnet ein vorausgefülltes Issue in diesem Repository.

Was du markierst, bleibt in deinem Browser, bis du es selbst weitergibst.

## Lokal ausprobieren

Die Seite braucht einen kleinen Webserver, ein Doppelklick auf `index.html` genügt nicht. Mit Python 3:

```bash
./starten.sh        # Linux und macOS
starten.bat         # Windows
```

Danach <http://localhost:8000> öffnen.

## So schnell startet das Spiel

- Zum Start lädt der Browser rund 1,4 MB: Programm, Shader, Schriften und Texte. Danach kannst du spielen.
- Sprachaufnahmen kommen einzeln nach. Das Spiel weiß, welcher Satz als Nächstes dran sein kann, und lädt ihn vorher.
- Ist gerade nichts dringend, lädt es die übrigen Aufnahmen nebenbei. Das lässt sich auf der Startseite abschalten.
- Eine Stimme beginnt erst, wenn ihre Datei vollständig da ist. Der Untertitel wartet mit.
- Einmal geladene Aufnahmen bleiben im Browser gespeichert.

## Voraussetzungen

Ein aktueller Browser mit WebGL 2 und WebAssembly, eine Tastatur mit deutscher Belegung und möglichst eine eigene Grafikkarte. Auf schwächeren Geräten senkt das Spiel die Bildqualität von selbst. Der Spielstand liegt im Speicher des Browsers und wird nirgendwohin gesendet.

## Was wo liegt

| Ort | Inhalt |
|---|---|
| `index.html`, `spiel/` | Startseite und Spiel (WebAssembly, Daten, Ladelogik) |
| `audio/` | Sprachaufnahmen als MP3, Vorschläge in `audio/neu/` |
| `audio-explorer/` | Texte anhören, prüfen, melden |
| `vergleich/` | Aufnahmen und Messwerte beider Fassungen |
| `intro/` | Rundgang mit Tonspur |
| `assets/` | Schriften und Bilder der Seiten |

Dieses Repository enthält die fertig gebaute Webfassung. Der C++-Quellcode des Spiels liegt nicht hier.

## Rechte

Schriften und Bibliotheken anderer stehen mit ihren Lizenzen in [DRITTANBIETER.md](DRITTANBIETER.md).
