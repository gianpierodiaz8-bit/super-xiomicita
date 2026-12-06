export const motion = Object.freeze({
  run: 155, turbo: 203, acceleration: 1180, air: 820, brake: 1480,
  gravity: 910, jump: 400, cut: 175, fall: 485, grace: 100, buffer: 110, climb: 94
});
export function actor(scene, x, y, key) {
  const t = scene.cache.json.get('catalog').textures[key];
  const sprite = scene.physics.add.sprite(x, y, key).setOrigin(...t.origin);
  const [u,v,w,h] = t.hitbox;
  sprite.body.setSize(w,h,false).setOffset(u,v);
  return sprite;
}
export function background(scene,theme) {
  return ['far','near'].map((layer,i)=>scene.add.tileSprite(0,0,480,270,theme+'-'+layer)
    .setOrigin(0).setScrollFactor(0).setDepth(-10+i));
}
export function label(scene,x,y,value,size=10,color=0xfff0d5) {
  // Canvas BitmapText ignores vertex tint. Cache small colored copies of the original glyphs.
  const key='maki-font-'+color.toString(16);
  if(!scene.cache.bitmapFont.exists(key)){
    const base=scene.cache.bitmapFont.get('maki-font');
    const source=scene.textures.get('maki-font').getSourceImage();
    const tex=scene.textures.createCanvas(key,source.width,source.height);
    const ctx=tex.getContext();ctx.drawImage(source,0,0);ctx.globalCompositeOperation='source-in';
    ctx.fillStyle='#'+color.toString(16).padStart(6,'0');ctx.fillRect(0,0,source.width,source.height);tex.refresh();
    scene.cache.bitmapFont.add(key,{...base,texture:key});
  }
  return scene.add.bitmapText(x,y,key,value,size).setOrigin(.5).setCenterAlign();
}
