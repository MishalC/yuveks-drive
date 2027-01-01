# Yuvek’s Drive
Static site in docs. Use Node 22+, npm install and npm run build. npm test checks every compressed file, all 23 starts, cell handoffs and GLB geometry. Press F in game to see FPS, JavaScript frame work and cumulative compressed tile requests. The pause menu also exposes these stats. The garage shows Blender renders over an illustrative generated skyline.

## Streaming
city.py uses pyosmium and Shapely on the Geofabrik Sri Lanka .osm.pbf extract and writes ../greater.json. Run tiles.py and pack.py afterwards to build compressed 1 km sections and docs/atlas.json. The worker uses p-queue, fflate, quick-lru and RBush. A moving 5 by 5 set of 160 m regions limits the active detail. Indexed geometry is consumed incrementally. The player selects one GLB. Reused traffic geometry comes from Mr.doob’s slop-newyork under MIT. See docs/licenses.txt. Traffic and gates are simplified, bridges are flat, road heights and one-way driving rules are not simulated. This is a rectangular metro extract, with limited OSM service roads. The game is unsuitable for navigation.

## Vehicles
Run node export.mjs to export the two base models into the parent folder, then blender -b -P garage.py -- kia (or alto or bike). For the tuk run blender -b -P tuk.py followed by blender -b Tuk.blend -P garage.py -- tuk. These regenerate the editable .blend files. Renders expect the Poly Haven HDRI at ../sky.hdr. Trim generated PNGs and encode WebP using ImageMagick. Kia and Suzuki are stylized adaptations of generic vehicles and do not represent licensed manufacturer models or verified real vehicle performance.

## Photo look
The photo look is on by default. Add ?look=old to the address to see the earlier look. Its code is in photo/ and its files are in docs/photo. photo/assets.py rebuilds those files from the Poly Haven downloads listed in docs/licenses.txt. The fully detailed block is Marine Drive; other streets use the new light, sky, trees, traffic and people with the earlier buildings. The game draws at 55 to 100 percent of the screen size and adjusts by itself to hold 60 FPS.
