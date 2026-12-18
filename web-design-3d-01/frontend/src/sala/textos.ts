// Textos de la página "Sala real" en los 5 idiomas del sitio.
export type Codigo = 'es' | 'en' | 'pt' | 'zh' | 'ja'

export interface TextosSala {
  volver: string; cargando: string; sello: string; pista: string
  paradas: { eyebrow: string; titulo: string; cursiva: string; texto: string }[]
  creditos: string; licencia: string
}

export const TEXTOS: Record<Codigo, TextosSala> = {
  es: {
    volver: 'Volver al recorrido', cargando: 'Cargando modelos escaneados', sello: 'Modelos reales · Poly Haven CC0', pista: 'Desplaza para recorrer la sala',
    paradas: [
      { eyebrow: '01 · Comparativa', titulo: 'La misma idea,', cursiva: 'con muebles reales.', texto: 'Aquí el sofá, las sillas, las plantas y las lámparas no están hechos en código: son modelos escaneados de objetos reales, cargados en formato glTF.' },
      { eyebrow: '02 · Zona de estar', titulo: 'Texturas que', cursiva: 'se sienten.', texto: 'Cada mueble trae sus mapas de color, relieve y rugosidad. La tela, la madera y el metal responden a la luz como en la realidad.' },
      { eyebrow: '03 · Rincón de lectura', titulo: 'Luz de un', cursiva: 'jardín real.', texto: 'La luz y el paisaje de la ventana vienen de una foto HDRI de 360°. El sol entra por el ventanal y proyecta sombras sobre el parquet.' },
      { eyebrow: '04 · Detalle', titulo: 'Cerca, sigue', cursiva: 'siendo creíble.', texto: 'Con modelos de 1k la escena pesa unos 30 MB. Para producción se pueden usar versiones 2k o 4k y comprimirlas con Draco y KTX2.' },
      { eyebrow: '05 · Créditos', titulo: 'Recursos libres', cursiva: 'de Poly Haven.', texto: 'Todos los modelos, texturas y el HDRI tienen licencia CC0: se pueden usar en proyectos comerciales sin pedir permiso.' },
    ],
    creditos: 'Recursos usados', licencia: 'Licencia CC0 (dominio público)',
  },
  en: {
    volver: 'Back to the tour', cargando: 'Loading scanned models', sello: 'Real models · Poly Haven CC0', pista: 'Scroll to walk the room',
    paradas: [
      { eyebrow: '01 · Comparison', titulo: 'Same idea,', cursiva: 'real furniture.', texto: 'Here the sofa, chairs, plants and lamps are not built in code: they are scans of real objects, loaded as glTF.' },
      { eyebrow: '02 · Living area', titulo: 'Textures you', cursiva: 'can feel.', texto: 'Each piece ships with color, normal and roughness maps. Fabric, wood and metal react to light the way they do in real life.' },
      { eyebrow: '03 · Reading nook', titulo: 'Light from a', cursiva: 'real garden.', texto: 'The light and the view come from a 360° HDRI photo. The sun comes through the window and casts shadows on the parquet.' },
      { eyebrow: '04 · Detail', titulo: 'Up close, still', cursiva: 'believable.', texto: 'With 1k models the scene weighs about 30 MB. For production you can use 2k or 4k versions compressed with Draco and KTX2.' },
      { eyebrow: '05 · Credits', titulo: 'Free assets', cursiva: 'from Poly Haven.', texto: 'Every model, texture and the HDRI is CC0: free for commercial use with no permission needed.' },
    ],
    creditos: 'Assets used', licencia: 'CC0 license (public domain)',
  },
  pt: {
    volver: 'Voltar ao tour', cargando: 'Carregando modelos escaneados', sello: 'Modelos reais · Poly Haven CC0', pista: 'Role para percorrer a sala',
    paradas: [
      { eyebrow: '01 · Comparação', titulo: 'A mesma ideia,', cursiva: 'com móveis reais.', texto: 'Aqui o sofá, as cadeiras, as plantas e as luminárias não são feitos em código: são escaneamentos de objetos reais, em glTF.' },
      { eyebrow: '02 · Estar', titulo: 'Texturas que', cursiva: 'dá para sentir.', texto: 'Cada móvel traz mapas de cor, relevo e rugosidade. Tecido, madeira e metal reagem à luz como na vida real.' },
      { eyebrow: '03 · Canto de leitura', titulo: 'Luz de um', cursiva: 'jardim real.', texto: 'A luz e a paisagem da janela vêm de uma foto HDRI 360°. O sol entra pela janela e projeta sombras no parquet.' },
      { eyebrow: '04 · Detalhe', titulo: 'De perto, continua', cursiva: 'crível.', texto: 'Com modelos 1k a cena pesa cerca de 30 MB. Em produção dá para usar 2k ou 4k comprimidos com Draco e KTX2.' },
      { eyebrow: '05 · Créditos', titulo: 'Recursos livres', cursiva: 'da Poly Haven.', texto: 'Todos os modelos, texturas e o HDRI são CC0: uso comercial livre, sem pedir permissão.' },
    ],
    creditos: 'Recursos usados', licencia: 'Licença CC0 (domínio público)',
  },
  zh: {
    volver: '返回导览', cargando: '正在加载扫描模型', sello: '真实模型 · Poly Haven CC0', pista: '滚动浏览客厅',
    paradas: [
      { eyebrow: '01 · 对比', titulo: '同样的构想，', cursiva: '真实的家具。', texto: '这里的沙发、椅子、植物和灯具不是用代码搭建的，而是真实物体的扫描模型，以 glTF 格式加载。' },
      { eyebrow: '02 · 起居区', titulo: '看得见的', cursiva: '质感。', texto: '每件家具都带有颜色、法线和粗糙度贴图。布料、木材和金属对光线的反应与现实一致。' },
      { eyebrow: '03 · 阅读角', titulo: '来自真实', cursiva: '花园的光。', texto: '光线和窗外景色来自一张 360° HDRI 照片。阳光穿过窗户，在拼花地板上投下阴影。' },
      { eyebrow: '04 · 细节', titulo: '近看依然', cursiva: '逼真。', texto: '使用 1k 模型时场景约 30 MB。正式上线可用 2k 或 4k 版本，并以 Draco 和 KTX2 压缩。' },
      { eyebrow: '05 · 致谢', titulo: '来自 Poly Haven', cursiva: '的免费资源。', texto: '所有模型、贴图和 HDRI 均为 CC0 许可，可免费商用，无需授权。' },
    ],
    creditos: '使用的资源', licencia: 'CC0 许可（公共领域）',
  },
  ja: {
    volver: 'ツアーに戻る', cargando: 'スキャンモデルを読み込み中', sello: '実物モデル · Poly Haven CC0', pista: 'スクロールしてリビングを歩く',
    paradas: [
      { eyebrow: '01 · 比較', titulo: '同じ構想を、', cursiva: '本物の家具で。', texto: 'ソファ、椅子、植物、照明はコードで作ったものではなく、実物をスキャンしたモデルを glTF で読み込んでいます。' },
      { eyebrow: '02 · リビング', titulo: '手触りが', cursiva: '伝わる質感。', texto: '家具ごとにカラー、法線、ラフネスのマップを持ち、布・木・金属が現実と同じように光に反応します。' },
      { eyebrow: '03 · 読書コーナー', titulo: '本物の庭の', cursiva: '光。', texto: '光と窓の景色は 360° の HDRI 写真から。窓から差し込む日差しが寄木の床に影を落とします。' },
      { eyebrow: '04 · ディテール', titulo: '近づいても', cursiva: 'リアル。', texto: '1k モデルならシーンは約 30 MB。本番では 2k・4k 版を Draco と KTX2 で圧縮して使えます。' },
      { eyebrow: '05 · クレジット', titulo: 'Poly Haven の', cursiva: '無料素材。', texto: 'モデル、テクスチャ、HDRI はすべて CC0。許可なしで商用利用できます。' },
    ],
    creditos: '使用素材', licencia: 'CC0 ライセンス（パブリックドメイン）',
  },
}

export const RECURSOS: { id: string; nombre: string; tipo: 'models' | 'textures' | 'hdris' }[] = [
  { id: 'sofa_03', nombre: 'Sofa 03', tipo: 'models' },
  { id: 'modern_arm_chair_01', nombre: 'Modern Arm Chair 01', tipo: 'models' },
  { id: 'mid_century_lounge_chair', nombre: 'Mid Century Lounge Chair', tipo: 'models' },
  { id: 'modern_coffee_table_01', nombre: 'Modern Coffee Table 01', tipo: 'models' },
  { id: 'side_table_01', nombre: 'Side Table 01', tipo: 'models' },
  { id: 'wooden_display_shelves_01', nombre: 'Wooden Display Shelves 01', tipo: 'models' },
  { id: 'pachira_aquatica_01', nombre: 'Pachira Aquatica 01', tipo: 'models' },
  { id: 'potted_plant_02', nombre: 'Potted Plant 02', tipo: 'models' },
  { id: 'potted_plant_04', nombre: 'Potted Plant 04', tipo: 'models' },
  { id: 'modern_ceiling_lamp_01', nombre: 'Modern Ceiling Lamp 01', tipo: 'models' },
  { id: 'desk_lamp_arm_01', nombre: 'Desk Lamp Arm 01', tipo: 'models' },
  { id: 'ornate_mirror_01', nombre: 'Ornate Mirror 01', tipo: 'models' },
  { id: 'herringbone_parquet', nombre: 'Herringbone Parquet', tipo: 'textures' },
  { id: 'beige_wall_001', nombre: 'Beige Wall 001', tipo: 'textures' },
  { id: 'garden_nook', nombre: 'Garden Nook (HDRI)', tipo: 'hdris' },
]
