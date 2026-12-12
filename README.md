# Novena de Nadal: els nou dies

Aquest paquet conté les nou pàgines de la novena, amb el text complet dels punts 3 (lectura i reflexió) i 4 (peticions). El disseny, les imatges i els textos corresponen a les versions publicades el 13 d'octubre de 2026.

## Contingut

A l'arrel hi ha `index.html` (`https://garriga-ia.github.io/novena-nadal/`). Del 16 al 24 de desembre porta sol al dia que toca; la resta de dies mostra una presentació (compte enrere, els nou temes i com funciona) sense enllaços, pensada per compartir al grup abans del 16. Les pàgines dels dies no enllacen entre elles, perquè cadascú només vegi el dia que ha rebut.


Cada carpeta `dia-1` fins a `dia-9` conté:

- `index.html`: la pàgina del dia, amb les imatges incrustades i les etiquetes de previsualització perquè l'enllaç surti amb imatge i títol al WhatsApp.
- `dia-N.html`: redirigeix a `index.html` (es manté perquè continuïn funcionant els enllaços antics).
- `preview.jpg`: imatge de 1200×630 que mostra el WhatsApp en compartir l'enllaç.
- Sis arxius `audio-dia-N-1.mp3` fins a `audio-dia-N-6.mp3`.
- `.nojekyll`: evita el processament de Jekyll quan aquesta carpeta és l'arrel publicada.

Els botons "Escoltar" reprodueixen els MP3 de la mateixa carpeta. No necessiten cap servei de veu extern.

## Pujar-ho a GitHub Pages

1. Descomprimiu `novena-completa-v2.zip` a l'ordinador.
2. Obriu el repositori del vostre web a GitHub.
3. A la carpeta que publica GitHub Pages, feu servir **Add file > Upload files**. Si Pages publica des de `/docs`, pugeu-ho dins de `docs`; si publica des de l'arrel, pugeu-ho a l'arrel.
4. Arrossegueu les nou carpetes completes, mantenint-ne els noms i tots els fitxers interiors. No pugeu el ZIP sense descomprimir. Si ja hi ha versions anteriors, substituïu-ne els fitxers.
5. Comproveu que els fitxers ocults `.nojekyll` també s'han pujat. Per desactivar Jekyll a tot el web, podeu afegir un `.nojekyll` buit a l'arrel que publica Pages.
6. Feu **Commit changes**. Si encara no està activat, aneu a **Settings > Pages**, trieu **Deploy from a branch** i seleccioneu la branca i la carpeta correctes.
7. Quan GitHub indiqui que el desplegament ha acabat, obriu l'adreça del vostre web seguida de `/dia-1/`, `/dia-2/`, etc. L'enllaç que cal compartir és el de la carpeta, per exemple `https://garriga-ia.github.io/novena-nadal/dia-1/`.
8. Reviseu cada dia i proveu els botons "Escoltar" des del mòbil.

## Substituir els àudios

Els MP3 inclosos són àudios sintètics provisionals. Aquesta nota només és al README, no a les pàgines.

Quan tingueu les gravacions definitives, substituïu cada MP3 mantenint exactament el mateix nom i la mateixa carpeta. No cal editar l'HTML.

Els números corresponen a:

1. Senyal de la creu
2. Pregària inicial
3. Lectura i reflexió del dia
4. Peticions
5. Parenostre, avemaria i glòria
6. Pregària final

Per exemple, la lectura del dia 3 ha de continuar dient-se `dia-3/audio-dia-3-3.mp3`. Feu un nou commit i espereu el desplegament de Pages. Si el navegador encara reprodueix l'àudio antic, actualitzeu la pàgina o buideu-ne la memòria cau.

## Prova a l'ordinador

Podeu obrir `dia-N/index.html` directament al navegador des de la carpeta descomprimida. Manteniu els sis MP3 al costat de l'HTML.

Recordeu que en un repositori públic i a GitHub Pages els arxius poden ser accessibles a qualsevol persona amb l'enllaç. Publiqueu només els àudios que vulgueu compartir.
