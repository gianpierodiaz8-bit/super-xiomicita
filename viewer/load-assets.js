/* Standard Phaser 3 integration. Paths are relative to the project root. */
function loadMakiAssets(scene, catalog, embedded) {
  for (const [key, texture] of Object.entries(catalog.textures)) {
    const url = embedded ? embedded.images[key] : texture.url;
    if (texture.type === "sheet") {
      scene.load.spritesheet(key, url, {frameWidth:texture.frameWidth, frameHeight:texture.frameHeight, endFrame:texture.count-1});
    } else if (texture.type === "atlas") {
      scene.load.atlas(key, url, embedded ? embedded.atlases[key] : texture.atlas);
    } else if (texture.type === "font" && !embedded) {
      scene.load.bitmapFont(key, url, texture.xml);
    } else {
      scene.load.image(key, url);
    }
  }
}
function installMakiAnimations(scene, catalog, embedded) {
  if (embedded) {
    const xml = new DOMParser().parseFromString(embedded.font, "application/xml");
    const font = scene.textures.get("maki-font");
    const data = Phaser.GameObjects.BitmapText.ParseXMLBitmapFont(xml,font.get(),0,0,font);
    scene.cache.bitmapFont.add("maki-font",{data,texture:"maki-font",frame:null});
  }
  for (const [key, a] of Object.entries(catalog.animations)) {
    if (!scene.anims.exists(key)) {
      scene.anims.create({key, frames:a.frames.map(frame=>({key:a.texture,frame})), frameRate:a.fps, repeat:a.repeat});
    }
  }
}

