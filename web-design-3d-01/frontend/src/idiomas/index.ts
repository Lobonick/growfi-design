// Idioma activo y textos de la interfaz (ES, EN, PT, ZH, JA).
// Los textos de cada espacio del recorrido vienen del backend (/api/espacios?idioma=).
import { computed, ref, watch } from 'vue'
import es from '@/assets/banderas/es.svg'
import en from '@/assets/banderas/en.svg'
import pt from '@/assets/banderas/pt.svg'
import zh from '@/assets/banderas/zh.svg'
import ja from '@/assets/banderas/ja.svg'
import type { CodigoIdioma } from '@/datos/espacios'

export interface Idioma { codigo: CodigoIdioma; nombre: string; bandera: string; lang: string }

export const IDIOMAS: Idioma[] = [
  { codigo: 'es', nombre: 'Español', bandera: es, lang: 'es' },
  { codigo: 'en', nombre: 'English', bandera: en, lang: 'en' },
  { codigo: 'pt', nombre: 'Português', bandera: pt, lang: 'pt-BR' },
  { codigo: 'zh', nombre: '中文（简体）', bandera: zh, lang: 'zh-CN' },
  { codigo: 'ja', nombre: '日本語', bandera: ja, lang: 'ja' },
]

const CLAVE = 'growfi-living-idioma'
function inicial(): CodigoIdioma {
  const guardado = localStorage.getItem(CLAVE)
  if (IDIOMAS.some((i) => i.codigo === guardado)) return guardado as CodigoIdioma
  const nav = navigator.language.slice(0, 2)
  return (IDIOMAS.find((i) => i.codigo === nav)?.codigo ?? 'es')
}

export const idioma = ref<CodigoIdioma>(inicial())
export const idiomaActivo = computed(() => IDIOMAS.find((i) => i.codigo === idioma.value) ?? IDIOMAS[0])

watch(idioma, (v) => {
  localStorage.setItem(CLAVE, v)
  document.documentElement.lang = idiomaActivo.value.lang
}, { immediate: true })

type Hs = Record<'cornisa' | 'chimenea' | 'tv' | 'pantalla' | 'altavoz' | 'techo' | 'panel' | 'rack' | 'piscina' | 'lounge', [string, string]>

export interface Textos {
  nav: [string, string, string, string]
  agendar: string; saltar: string; salaReal: string; cargando: string; sinWebGL: string
  siguiente: string; continuar: string; verServicios: string
  desplaza: string; flechas: string
  domotica: { titulo: string; escena: string; dia: string; atardecer: string; noche: string; luces: string; chimeneas: string; proyeccion: string; musica: string; nota: string }
  hotspots: Hs
  acciones: { chimenea: string; cine: string; musica: string; luces: string }
  tec: { etiqueta: string; titulo: string; cursiva: string; intro: string; ver: string; tarjetas: [string, string][] }
  contacto: { etiqueta: string; titulo: string; cursiva: string; intro: string; nombre: string; correo: string; mensaje: string; enviar: string; enviando: string; gracias: string }
  pie: { derechos: string; credito: string }
  idioma: string
  lema: string
}

const DICC: Record<CodigoIdioma, Textos> = {
  es: {
    nav: ['Inicio', 'Servicios', 'Enfoque', 'Proyectos'],
    agendar: 'Agendar visita', saltar: 'Saltar recorrido', salaReal: 'Sala con modelos reales', cargando: 'Construyendo la casa en tiempo real', sinWebGL: 'Tu navegador no soporta WebGL',
    siguiente: 'Siguiente espacio', continuar: 'Continuar', verServicios: 'Ver servicios',
    desplaza: 'Desplaza para explorar', flechas: 'o usa las flechas del teclado',
    domotica: { titulo: 'Control del hogar', escena: 'Escena', dia: 'Día', atardecer: 'Atardecer', noche: 'Noche', luces: 'Luces', chimeneas: 'Chimeneas', proyeccion: 'Proyección', musica: 'Música', nota: 'Todo ocurre en tiempo real sobre la escena 3D.' },
    hotspots: {
      cornisa: ['Luz de cornisa', 'Tiras LED ocultas que bañan la madera sin deslumbrar.'],
      chimenea: ['Chimenea lineal', 'Se enciende con la escena "Llegada". Tócala para probarla.'],
      tv: ['Pantalla 85"', 'Integrada en la piedra, sin cables a la vista.'],
      pantalla: ['Proyección 4K', 'Pantalla de 6,4 m. La sala se atenúa sola al empezar.'],
      altavoz: ['Altavoces ocultos', 'Audio envolvente 9.2.4 en el techo. Tócalo para verlo sonar.'],
      techo: ['Escenas de luz', 'Cada circuito se programa por hora y por estado de ánimo.'],
      panel: ['Panel táctil', 'Escenas, clima y seguridad desde la pared o el móvil.'],
      rack: ['Armario técnico', 'Red, audio y control centralizados y monitorizados.'],
      piscina: ['Piscina infinita', 'Iluminación subacuática sincronizada con la escena.'],
      lounge: ['Fuego exterior', 'Chimenea y pantalla exteriores, resistentes a la intemperie.'],
    },
    acciones: { chimenea: 'Acabas de encender o apagar las chimeneas', cine: 'Acabas de encender o apagar la proyección', musica: 'Música activada: mira las ondas del techo', luces: 'Escena de luz cambiada' },
    tec: {
      etiqueta: 'Lo que hacemos', titulo: 'Tecnología pensada.', cursiva: 'Para cada rincón del hogar.',
      intro: 'Diseñamos, instalamos y cuidamos sistemas que desaparecen en la arquitectura y aparecen cuando los necesitas.',
      ver: 'Ver en el recorrido →',
      tarjetas: [['Cine en casa', 'Proyección 4K y butacas reclinables.'], ['Sonido inmersivo', 'Audio envolvente oculto en el techo.'], ['Iluminación', 'Escenas que siguen el ritmo del día.'], ['Integración', 'Red, control y equipos en un solo lugar.'], ['Exterior', 'Imagen, sonido y fuego al aire libre.']],
    },
    contacto: { etiqueta: 'Agenda una visita', titulo: 'Vive la casa', cursiva: 'antes de construirla.', intro: 'Cuéntanos tu proyecto y preparamos un recorrido como este con tus planos.', nombre: 'Nombre', correo: 'Correo', mensaje: 'Mensaje', enviar: 'Solicitar visita', enviando: 'Enviando…', gracias: 'Gracias, {n}. Te escribiremos muy pronto.' },
    pie: { derechos: 'Todos los derechos reservados', credito: 'Diseño y desarrollo' },
    idioma: 'Idioma', lema: 'Hogar inteligente',
  },
  en: {
    nav: ['Home', 'Services', 'Approach', 'Projects'],
    agendar: 'Book a visit', salaReal: 'Real-model room', saltar: 'Skip tour', cargando: 'Building the house in real time', sinWebGL: 'Your browser does not support WebGL',
    siguiente: 'Next space', continuar: 'Continue', verServicios: 'See services',
    desplaza: 'Scroll to explore', flechas: 'or use the arrow keys',
    domotica: { titulo: 'Home control', escena: 'Scene', dia: 'Day', atardecer: 'Sunset', noche: 'Night', luces: 'Lights', chimeneas: 'Fireplaces', proyeccion: 'Projection', musica: 'Music', nota: 'Everything happens live in the 3D scene.' },
    hotspots: {
      cornisa: ['Cove lighting', 'Hidden LED strips that wash the wood without glare.'],
      chimenea: ['Linear fireplace', 'Turns on with the "Arrival" scene. Tap to try it.'],
      tv: ['85" screen', 'Set into the stone, with no visible cables.'],
      pantalla: ['4K projection', 'A 6.4 m screen. The room dims itself when it starts.'],
      altavoz: ['Hidden speakers', '9.2.4 surround audio in the ceiling. Tap to see it play.'],
      techo: ['Lighting scenes', 'Every circuit is programmed by time and by mood.'],
      panel: ['Touch panel', 'Scenes, climate and security from the wall or your phone.'],
      rack: ['Equipment rack', 'Network, audio and control, centralized and monitored.'],
      piscina: ['Infinity pool', 'Underwater lighting synced with the scene.'],
      lounge: ['Outdoor fire', 'Weather-resistant outdoor fireplace and screen.'],
    },
    acciones: { chimenea: 'You just switched the fireplaces', cine: 'You just switched the projection', musica: 'Music on: watch the waves on the ceiling', luces: 'Lighting scene changed' },
    tec: {
      etiqueta: 'What we do', titulo: 'Thoughtful technology.', cursiva: 'For every part of the home.',
      intro: 'We design, install and care for systems that disappear into the architecture and appear when you need them.',
      ver: 'See it in the tour →',
      tarjetas: [['Home cinema', '4K projection and reclining seats.'], ['Immersive sound', 'Surround audio hidden in the ceiling.'], ['Lighting', 'Scenes that follow the rhythm of the day.'], ['Integration', 'Network, control and equipment in one place.'], ['Outdoor', 'Picture, sound and fire in the open air.']],
    },
    contacto: { etiqueta: 'Book a visit', titulo: 'Live in the house', cursiva: 'before you build it.', intro: 'Tell us about your project and we will prepare a tour like this one from your plans.', nombre: 'Name', correo: 'Email', mensaje: 'Message', enviar: 'Request a visit', enviando: 'Sending…', gracias: 'Thank you, {n}. We will be in touch very soon.' },
    pie: { derechos: 'All rights reserved', credito: 'Design and development' },
    idioma: 'Language', lema: 'Smart home',
  },
  pt: {
    nav: ['Início', 'Serviços', 'Abordagem', 'Projetos'],
    agendar: 'Agendar visita', saltar: 'Pular tour', salaReal: 'Sala com modelos reais', cargando: 'Construindo a casa em tempo real', sinWebGL: 'Seu navegador não suporta WebGL',
    siguiente: 'Próximo espaço', continuar: 'Continuar', verServicios: 'Ver serviços',
    desplaza: 'Role para explorar', flechas: 'ou use as setas do teclado',
    domotica: { titulo: 'Controle da casa', escena: 'Cena', dia: 'Dia', atardecer: 'Pôr do sol', noche: 'Noite', luces: 'Luzes', chimeneas: 'Lareiras', proyeccion: 'Projeção', musica: 'Música', nota: 'Tudo acontece ao vivo na cena 3D.' },
    hotspots: {
      cornisa: ['Luz de sanca', 'Fitas de LED ocultas que banham a madeira sem ofuscar.'],
      chimenea: ['Lareira linear', 'Acende com a cena "Chegada". Toque para testar.'],
      tv: ['Tela de 85"', 'Integrada à pedra, sem cabos aparentes.'],
      pantalla: ['Projeção 4K', 'Tela de 6,4 m. A sala escurece sozinha ao começar.'],
      altavoz: ['Caixas ocultas', 'Áudio surround 9.2.4 no teto. Toque para vê-lo tocar.'],
      techo: ['Cenas de luz', 'Cada circuito é programado por horário e por clima.'],
      panel: ['Painel touch', 'Cenas, clima e segurança pela parede ou pelo celular.'],
      rack: ['Rack técnico', 'Rede, áudio e controle centralizados e monitorados.'],
      piscina: ['Piscina de borda infinita', 'Iluminação subaquática sincronizada com a cena.'],
      lounge: ['Fogo externo', 'Lareira e tela externas, resistentes ao tempo.'],
    },
    acciones: { chimenea: 'Você acabou de ligar ou desligar as lareiras', cine: 'Você acabou de ligar ou desligar a projeção', musica: 'Música ativada: veja as ondas no teto', luces: 'Cena de luz alterada' },
    tec: {
      etiqueta: 'O que fazemos', titulo: 'Tecnologia pensada.', cursiva: 'Para cada canto da casa.',
      intro: 'Projetamos, instalamos e cuidamos de sistemas que desaparecem na arquitetura e aparecem quando você precisa.',
      ver: 'Ver no tour →',
      tarjetas: [['Cinema em casa', 'Projeção 4K e poltronas reclináveis.'], ['Som imersivo', 'Áudio surround oculto no teto.'], ['Iluminação', 'Cenas que seguem o ritmo do dia.'], ['Integração', 'Rede, controle e equipamentos em um só lugar.'], ['Exterior', 'Imagem, som e fogo ao ar livre.']],
    },
    contacto: { etiqueta: 'Agende uma visita', titulo: 'Viva a casa', cursiva: 'antes de construí-la.', intro: 'Conte-nos sobre seu projeto e preparamos um tour como este com suas plantas.', nombre: 'Nome', correo: 'E-mail', mensaje: 'Mensagem', enviar: 'Solicitar visita', enviando: 'Enviando…', gracias: 'Obrigado, {n}. Entraremos em contato em breve.' },
    pie: { derechos: 'Todos os direitos reservados', credito: 'Design e desenvolvimento' },
    idioma: 'Idioma', lema: 'Casa inteligente',
  },
  zh: {
    nav: ['首页', '服务', '理念', '项目'],
    agendar: '预约参观', salaReal: '真实模型客厅', saltar: '跳过导览', cargando: '正在实时构建房屋', sinWebGL: '你的浏览器不支持 WebGL',
    siguiente: '下一个空间', continuar: '继续', verServicios: '查看服务',
    desplaza: '滚动以探索', flechas: '或使用键盘方向键',
    domotica: { titulo: '家居控制', escena: '场景', dia: '白天', atardecer: '黄昏', noche: '夜晚', luces: '灯光', chimeneas: '壁炉', proyeccion: '投影', musica: '音乐', nota: '一切都在 3D 场景中实时发生。' },
    hotspots: {
      cornisa: ['灯槽照明', '隐藏式 LED 灯带洗亮木饰面，不刺眼。'],
      chimenea: ['线性壁炉', '随“抵达”场景点亮。点击试试。'],
      tv: ['85 英寸屏幕', '嵌入石材之中，看不到线缆。'],
      pantalla: ['4K 投影', '6.4 米幕布，开场时灯光自动调暗。'],
      altavoz: ['隐藏式扬声器', '天花板内的 9.2.4 环绕声。点击看它发声。'],
      techo: ['灯光场景', '每条回路都可按时间与心情编程。'],
      panel: ['触控面板', '在墙上或手机上控制场景、温度与安防。'],
      rack: ['设备机柜', '网络、音频与控制集中管理并实时监控。'],
      piscina: ['无边泳池', '水下照明与场景同步。'],
      lounge: ['户外壁炉', '耐候的户外壁炉与屏幕。'],
    },
    acciones: { chimenea: '你刚刚开关了壁炉', cine: '你刚刚开关了投影', musica: '音乐已开启：看看天花板上的声波', luces: '灯光场景已切换' },
    tec: {
      etiqueta: '我们的工作', titulo: '用心的科技，', cursiva: '照顾家的每个角落。',
      intro: '我们设计、安装并维护系统：它们隐于建筑之中，在你需要时出现。',
      ver: '在导览中查看 →',
      tarjetas: [['家庭影院', '4K 投影与躺椅。'], ['沉浸式音响', '隐藏在天花板中的环绕声。'], ['照明', '随一天节奏变化的灯光场景。'], ['系统集成', '网络、控制与设备集中一处。'], ['户外', '露天的影像、声音与火焰。']],
    },
    contacto: { etiqueta: '预约参观', titulo: '在建造之前，', cursiva: '先住进这座房子。', intro: '告诉我们你的项目，我们会根据你的图纸准备这样的导览。', nombre: '姓名', correo: '邮箱', mensaje: '留言', enviar: '申请参观', enviando: '发送中…', gracias: '谢谢你，{n}。我们会尽快与你联系。' },
    pie: { derechos: '保留所有权利', credito: '设计与开发' },
    idioma: '语言', lema: '智能家居',
  },
  ja: {
    nav: ['ホーム', 'サービス', 'アプローチ', 'プロジェクト'],
    agendar: '見学を予約', salaReal: '実物モデルのリビング', saltar: 'ツアーをスキップ', cargando: '家をリアルタイムで構築中', sinWebGL: 'お使いのブラウザは WebGL に対応していません',
    siguiente: '次の空間', continuar: '続ける', verServicios: 'サービスを見る',
    desplaza: 'スクロールして探索', flechas: 'または矢印キーで操作',
    domotica: { titulo: 'ホームコントロール', escena: 'シーン', dia: '昼', atardecer: '夕暮れ', noche: '夜', luces: '照明', chimeneas: '暖炉', proyeccion: 'プロジェクター', musica: '音楽', nota: 'すべて 3D シーン上でリアルタイムに動きます。' },
    hotspots: {
      cornisa: ['コーブ照明', '隠したLEDテープが、まぶしさなく木を照らします。'],
      chimenea: ['リニア暖炉', '「エントランス」シーンで点灯。タップして試せます。'],
      tv: ['85インチ画面', '石に埋め込み、配線は見えません。'],
      pantalla: ['4K プロジェクション', '6.4 mのスクリーン。上映が始まると照明が自動で落ちます。'],
      altavoz: ['隠しスピーカー', '天井に 9.2.4 サラウンド。タップすると音が見えます。'],
      techo: ['照明シーン', '各回路を時間と気分に合わせてプログラム。'],
      panel: ['タッチパネル', '壁やスマホからシーン、空調、セキュリティを操作。'],
      rack: ['機器ラック', 'ネットワーク、オーディオ、制御を集中管理・監視。'],
      piscina: ['インフィニティプール', 'シーンと連動する水中照明。'],
      lounge: ['屋外の炎', '耐候性の屋外暖炉とスクリーン。'],
    },
    acciones: { chimenea: '暖炉を切り替えました', cine: 'プロジェクターを切り替えました', musica: '音楽オン：天井の音の波をご覧ください', luces: '照明シーンを変更しました' },
    tec: {
      etiqueta: '私たちの仕事', titulo: '考え抜かれたテクノロジーを、', cursiva: '家のすみずみに。',
      intro: '建築に溶け込み、必要なときに現れるシステムを、設計・施工・保守します。',
      ver: 'ツアーで見る →',
      tarjetas: [['ホームシアター', '4K プロジェクションとリクライニングシート。'], ['没入型サウンド', '天井に隠したサラウンド音響。'], ['照明', '一日のリズムに寄り添うシーン。'], ['インテグレーション', 'ネットワーク、制御、機器をひとつに。'], ['アウトドア', '屋外で楽しむ映像、音、炎。']],
    },
    contacto: { etiqueta: '見学を予約', titulo: '建てる前に、', cursiva: 'その家を体験する。', intro: 'プロジェクトについてお聞かせください。図面からこのようなツアーをご用意します。', nombre: 'お名前', correo: 'メール', mensaje: 'メッセージ', enviar: '見学を申し込む', enviando: '送信中…', gracias: '{n} 様、ありがとうございます。まもなくご連絡いたします。' },
    pie: { derechos: '無断転載を禁じます', credito: 'デザイン・開発' },
    idioma: '言語', lema: 'スマートホーム',
  },
}

export const T = computed(() => DICC[idioma.value])
