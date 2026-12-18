// Contenido editorial de cada espacio del recorrido, en los cinco idiomas.
// El frontend posee la geometría y la cámara (ids iguales); aquí vive el texto,
// para poder cambiarlo sin recompilar la escena 3D.
// Copia sincronizada de backend/src/datos/espacios.ts (respaldo si la API no responde).

export type CodigoIdioma = 'es' | 'en' | 'pt' | 'zh' | 'ja';
export const CODIGOS_IDIOMA: CodigoIdioma[] = ['es', 'en', 'pt', 'zh', 'ja'];

export interface Espacio {
  id: string;
  numero: string;
  etiqueta: string;
  titulo: string;
  tituloCursiva: string;
  texto: string;
  enlace: string;
}

type Textos = [etiqueta: string, titulo: string, cursiva: string, texto: string];

const IDS = ['llegada', 'sala', 'cine', 'sonido', 'iluminacion', 'detalles', 'exterior', 'final'];

const TEXTOS: Record<CodigoIdioma, { enlace: string; enlaceFinal: string; espacios: Textos[] }> = {
  es: {
    enlace: 'Explorar este espacio', enlaceFinal: 'Agendar una visita',
    espacios: [
      ['Llegada', 'Una cálida bienvenida.', 'Un mundo de posibilidades.', 'Llega a casa con una luz pensada para ti y la tranquila promesa de que todo funciona en armonía.'],
      ['Sala', 'Bello de ver.', 'Fácil de disfrutar.', 'Pantalla, chimenea y sonido integrados en la arquitectura. El entretenimiento, diseñado a tu alrededor.'],
      ['Cine', 'La sala de cine,', 'a unos pasos.', 'Proyección a gran escala, butacas reclinables y una luz que se atenúa sola cuando empieza la película.'],
      ['Sonido', 'Sonido que se siente.', 'Altavoces que no se ven.', 'Audio envolvente oculto en el techo, calibrado para cada asiento de la sala.'],
      ['Iluminación', 'La luz correcta.', 'En el momento justo.', 'Escenas que acompañan el día: del despertar suave a la cena cálida, con un solo toque.'],
      ['Detalles', 'Detrás de la experiencia.', 'Todo conectado.', 'Equipos organizados e integración cuidadosa: un sistema complejo que se vuelve simple de usar y mantener.'],
      ['Exterior', 'Abre las puertas.', 'Extiende la experiencia.', 'Una terraza amueblada con imagen y sonido que ya se sienten parte de la arquitectura.'],
      ['Tu hogar', 'Toda la casa,', 'en una sola mirada.', 'Iluminación, clima, seguridad y entretenimiento trabajando juntos, de día y de noche.'],
    ],
  },
  en: {
    enlace: 'Explore this space', enlaceFinal: 'Book a visit',
    espacios: [
      ['Arrival', 'A warm welcome.', 'A world of possibility.', 'Come home to light designed around you and the quiet promise that everything works in harmony.'],
      ['Living', 'Beautiful to see.', 'Effortless to enjoy.', 'Screen, fireplace and sound built into the architecture. Entertainment, designed around you.'],
      ['Cinema', 'The screening room,', 'just steps away.', 'Large-scale projection, reclining seats and lighting that dims itself when the film begins.'],
      ['Sound', 'Sound you can feel.', "Speakers you can't see.", 'Surround audio hidden in the ceiling, calibrated for every seat in the room.'],
      ['Lighting', 'The right light.', 'At the right moment.', 'Scenes that follow your day, from a gentle wake-up to a warm dinner, with a single touch.'],
      ['Details', 'Behind the experience.', 'Thoughtfully connected.', 'Organized equipment and careful integration turn a complex system into one that is simple to use and maintain.'],
      ['Outdoor', 'Open the doors.', 'Extend the experience.', 'A furnished terrace with picture and sound that already feel part of the architecture.'],
      ['Your home', 'The whole house,', 'at a single glance.', 'Lighting, climate, security and entertainment working together, day and night.'],
    ],
  },
  pt: {
    enlace: 'Explorar este espaço', enlaceFinal: 'Agendar uma visita',
    espacios: [
      ['Chegada', 'Uma recepção calorosa.', 'Um mundo de possibilidades.', 'Chegue em casa com uma luz pensada para você e a tranquila promessa de que tudo funciona em harmonia.'],
      ['Sala', 'Belo de ver.', 'Fácil de aproveitar.', 'Tela, lareira e som integrados à arquitetura. O entretenimento, projetado ao seu redor.'],
      ['Cinema', 'A sala de cinema,', 'a poucos passos.', 'Projeção em grande escala, poltronas reclináveis e uma luz que se atenua sozinha quando o filme começa.'],
      ['Som', 'Um som que se sente.', 'Caixas que não se veem.', 'Áudio envolvente oculto no teto, calibrado para cada assento da sala.'],
      ['Iluminação', 'A luz certa.', 'No momento certo.', 'Cenas que acompanham o dia, do despertar suave ao jantar acolhedor, com um só toque.'],
      ['Detalhes', 'Por trás da experiência.', 'Tudo conectado.', 'Equipamentos organizados e integração cuidadosa: um sistema complexo que se torna simples de usar e manter.'],
      ['Exterior', 'Abra as portas.', 'Amplie a experiência.', 'Um terraço mobiliado com imagem e som que já parecem parte da arquitetura.'],
      ['Seu lar', 'A casa inteira,', 'em um só olhar.', 'Iluminação, clima, segurança e entretenimento trabalhando juntos, de dia e de noite.'],
    ],
  },
  zh: {
    enlace: '探索这个空间', enlaceFinal: '预约参观',
    espacios: [
      ['抵达', '温暖的迎接。', '无限的可能。', '回到家，迎接为你而设计的灯光，以及一切和谐运转的安心承诺。'],
      ['客厅', '赏心悦目。', '轻松享受。', '屏幕、壁炉与音响融入建筑之中，娱乐围绕你而设计。'],
      ['影院', '私人影院，', '近在咫尺。', '大尺寸投影、可躺式座椅，电影开始时灯光自动调暗。'],
      ['音响', '感受得到的声音。', '看不见的扬声器。', '隐藏在天花板中的环绕声，为每个座位精心校准。'],
      ['照明', '恰当的光，', '恰当的时刻。', '随一天变化的灯光场景，从柔和唤醒到温馨晚餐，一键切换。'],
      ['细节', '体验的背后，', '一切互联。', '设备井然有序、集成细致入微，让复杂的系统变得易用、易维护。'],
      ['户外', '打开门，', '延伸体验。', '配备家具的露台，影音系统已与建筑融为一体。'],
      ['你的家', '整个家，', '尽收眼底。', '照明、温控、安防与娱乐协同运作，无论白天还是夜晚。'],
    ],
  },
  ja: {
    enlace: 'この空間を見る', enlaceFinal: '見学を予約する',
    espacios: [
      ['エントランス', 'あたたかな出迎え。', '広がる可能性。', 'あなたのために設計された光と、すべてが調和して動くという静かな約束が、帰宅を迎えます。'],
      ['リビング', '見て美しく。', '気軽に楽しめる。', 'スクリーン、暖炉、音響を建築に統合。エンターテインメントを、あなた中心に。'],
      ['シアター', '映画館は、', 'すぐそこに。', '大画面プロジェクション、リクライニングシート、上映が始まると自動で落ちる照明。'],
      ['サウンド', '感じる音。', '見えないスピーカー。', '天井に隠したサラウンド音響を、すべての席に合わせて調整。'],
      ['照明', 'ふさわしい光を、', 'ふさわしい瞬間に。', 'やさしい目覚めから温かな夕食まで、一日に寄り添うシーンをワンタッチで。'],
      ['ディテール', '体験の裏側に、', 'すべてのつながり。', '整然とした機器と丁寧な統合で、複雑なシステムを使いやすく保守しやすく。'],
      ['アウトドア', '扉を開けて、', '体験を外へ。', '家具をしつらえたテラス。映像と音響がすでに建築の一部に。'],
      ['あなたの家', '家のすべてを、', 'ひと目で。', '照明、空調、セキュリティ、エンターテインメントが、昼も夜も連携します。'],
    ],
  },
};

export function espaciosEn(idioma: CodigoIdioma): Espacio[] {
  const t = TEXTOS[idioma] ?? TEXTOS.es;
  return t.espacios.map(([etiqueta, titulo, tituloCursiva, texto], i) => ({
    id: IDS[i],
    numero: String(i + 1).padStart(2, '0'),
    etiqueta, titulo, tituloCursiva, texto,
    enlace: IDS[i] === 'final' ? t.enlaceFinal : t.enlace,
  }));
}

export const ESPACIOS: Espacio[] = espaciosEn('es');
