QR Adventure — teljes Windows csomag
====================================

Ezt a ZIP-et csomagolva kapta. A mappa neve: qr_advenure

ELSŐ LÉPÉSEK (Windows 10/11)
----------------------------
1. Csomagolja ki a ZIP-et (pl. Dokumentumok mappába).
2. Nyissa meg:  qr_advenure\README.hu.md  (részletes magyar útmutató)

HA A CSOMAGBAN BENNE VAN A node_modules (teljes környezet):
   • Indítsa:  qr_advenure\install\run-player.bat
   • Böngésző: http://localhost:5173
   • Bemutató kaland: http://localhost:5173/?install=black_tower

HA A node_modules HIÁNYZIK, vagy a játék nem indul:
   • Egyszer futtassa:  qr_advenure\install\setup-machine.bat
   • (Internet kell az első npm letöltéshez.)

STUDIO (szerkesztő, opcionális):
   qr_advenure\install\run-studio.bat  →  http://localhost:5174

A csomag tartalmazza:
   • Beépített Node.js: install\redist\win-x64\  (külön nodejs.org telepítés NEM kell)
   • Kalandok: adventures\  és apps\web\public\adventures\
   • Telepítő scriptek: install\

További részletek: INSTALL.md, install\MACHINE-SETUP.txt