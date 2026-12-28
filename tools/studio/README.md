# Picture studio

Makes the realistic dessert and strawberry pictures for the site. Every shape is built in code and lit
like a photograph on this computer's graphics card. Nothing is downloaded and nothing needs a licence.
It is not part of the website and visitors never load it.

Needs Microsoft Edge, a good graphics card and ffmpeg. From this folder in Git Bash:

    node shoot.mjs '{"name":"cone-milk.png","width":1000,"height":1800,"samples":900,"chocolate":"milk","seed":7,"fine":true}'
    node shoot.mjs '{"subject":"berry","name":"berry.png","width":1200,"height":1350,"samples":420,"turn":[0.16,0.5,-0.16],"eye":[0,0.9,16],"target":[0,0.02,0],"fov":11.6,"lens":0}'
    DO=wrap node shoot.mjs '{"name":"wrap.png","width":2048,"height":1280,"samples":260}'
    bash pictures.sh

`chocolate` is milk, dark, white, double or triple. Fewer `samples` is quicker and grainier. Pictures land in
`out`, and `pictures.sh` turns them into the small files the page uses.

`share.mjs` is separate: it takes the ten pictures shown when a link is shared, see its first lines.

- `cone.js` the cone, `fruit.js` cut strawberries, `berry.js` the whole strawberry, `drips.js` the chocolate edges
- `pt.js` follows the light, `studio.js` sets the scene, `geo.js` shared shape tools, `logo.js` the sleeve print
- The strawberry's shape and the lamps are shared with the live one: `src/components/opening/fruit`
