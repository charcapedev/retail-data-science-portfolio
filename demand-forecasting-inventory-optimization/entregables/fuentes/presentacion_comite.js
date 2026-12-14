// Presentación para el Comité Directivo: 3 expositores × 3 láminas, más portada.
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");
const SKILL = "C:/Users/charcapeasm/.claude/skills/synced/4d81de8e-09c3-4aa9-9827-e985c0ba4c63_8b76bb76-9626-49ca-aeed-d16d668d77c4/pptx/scripts/apply_theme.js";
const { applyTheme } = require(SKILL);
const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));

const SALIDA = process.argv[2];
const datos = JSON.parse(fs.readFileSync(path.join(__dirname, "presentacion_comite_datos.json"), "utf8"));

const THEME = {
  name: "Reposicion con datos",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "22211F", lt1: "FFFFFF", dk2: "14213D", lt2: "EEF3FA",
    accent1: "2A78D6", accent2: "EB6834", accent3: "1BAF7A", accent4: "8B8A84",
    accent5: "F2B134", accent6: "5B5A56", hlink: "2A78D6", folHlink: "5B5A56",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";            // 13.333 × 7.5 in
pres.title = "Pronóstico de demanda y reposición";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

// ---------- Layouts ----------
const PIE = "Pronóstico de demanda y reposición · Comité Directivo";
pres.defineSlideMaster({
  title: "PORTADA",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "tag", type: "body", x: 0.7, y: 0.9, w: 11.9, h: 0.45, fontSize: 14, bold: true, color: C.accent5, charSpacing: 1 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.7, y: 1.45, w: 11.9, h: 1.9, fontSize: 40, bold: true, color: C.background1, fontFace: THEME.headFontFace, align: "left", valign: "top" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.7, y: 3.4, w: 11.9, h: 0.6, fontSize: 18, color: C.background2 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENIDO",
  background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: "tag", type: "body", x: 0.6, y: 0.35, w: 8, h: 0.35, fontSize: 12, bold: true, color: C.accent1, charSpacing: 1, margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.72, w: 12.1, h: 1.0, fontSize: 30, bold: true, color: C.text2, fontFace: THEME.headFontFace, align: "left", valign: "top", margin: 0 }, text: "" } },
    { text: { text: PIE, options: { x: 0.6, y: 7.0, w: 9, h: 0.3, fontSize: 10, color: C.accent6, margin: 0 } } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.accent6, align: "right" },
});
pres.defineSlideMaster({
  title: "CIERRE",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "tag", type: "body", x: 0.6, y: 0.35, w: 8, h: 0.35, fontSize: 12, bold: true, color: C.accent5, charSpacing: 1, margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.72, w: 12.1, h: 1.0, fontSize: 30, bold: true, color: C.background1, fontFace: THEME.headFontFace, align: "left", valign: "top", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.background2, align: "right" },
});

// ---------- Ayudas ----------
const transiciones = [];   // una por lámina, en orden
const secciones = new Set();
function lamina(master, seccion, tag, titulo, transicion) {
  if (!secciones.has(seccion)) { pres.addSection({ title: seccion }); secciones.add(seccion); }
  const s = pres.addSlide({ masterName: master, sectionTitle: seccion });
  s.addText(tag, { placeholder: "tag" });
  s.addText(titulo, { placeholder: "title" });
  transiciones.push(transicion);
  return s;
}
function tarjeta(s, x, y, w, h, nombre, fill = C.background2) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { type: "none" }, objectName: nombre });
}
function circulo(s, x, y, num, color = C.accent1, nombre = "Número") {
  s.addShape(pres.shapes.OVAL, { x, y, w: 0.55, h: 0.55, fill: { color }, line: { type: "none" }, objectName: nombre });
  s.addText(String(num), { x, y, w: 0.55, h: 0.55, fontSize: 18, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: nombre + " texto" });
}
function cifra(s, x, y, w, valor, etiqueta, color = C.accent1, tam = 44) {
  s.addText(valor, { x, y, w, h: 0.85, fontSize: tam, bold: true, color, margin: 0, fontFace: THEME.headFontFace, isTextBox: true, objectName: "Cifra " + valor });
  s.addText(etiqueta, { x, y: y + 0.85, w, h: 0.7, fontSize: 15, color: C.text1, margin: 0, valign: "top", isTextBox: true, objectName: "Etiqueta " + valor });
}
const ejes = {
  catAxisLabelColor: HEX.accent6, valAxisLabelColor: HEX.accent6, catAxisLabelFontSize: 13, valAxisLabelFontSize: 12,
  catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", legendFontFace: "+mn-lt",
  valGridLine: { color: "E3E2DE", size: 0.75 }, catGridLine: { style: "none" },
  catAxisLineShow: false, valAxisLineShow: false, dataLabelFontSize: 13, dataLabelColor: HEX.dk1,
};

// ================= Portada =================
{
  const s = lamina("PORTADA", "Portada", "COMITÉ DIRECTIVO · 14 DE DICIEMBRE DE 2026",
    "Reponer con datos: un pronóstico de demanda para recuperar ventas perdidas", "fade");
  s.addText("Caso Alimentos Horizonte · Data Strategy & Business Value Creation", { placeholder: "body" });
  const partes = [["1", "Problema", "Contexto y tensión"], ["2", "Solución", "Recomendación y evidencia"], ["3", "Impacto", "Impacto, viabilidad y decisión"]];
  partes.forEach(([n, t, d], i) => {
    const x = 0.7 + i * 4.05;
    circulo(s, x, 4.75, n, C.accent1, `Parte ${n}`);
    s.addText(t, { x: x + 0.75, y: 4.72, w: 3.1, h: 0.4, fontSize: 20, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: `Parte ${n} título` });
    s.addText(d, { x: x + 0.75, y: 5.12, w: 3.1, h: 0.7, fontSize: 14, color: C.background2, margin: 0, valign: "top", isTextBox: true, objectName: `Parte ${n} detalle` });
  });
  s.addNotes("Portada (expositor 1, 10 segundos). Presentamos en tres partes de dos minutos: el problema, la solución y el impacto. Al final mostramos que la iniciativa pasa las tres preguntas del CDO: es estratégica, coherente y viable.");
}

// ================= Parte 1 · Problema =================
{
  const s = lamina("CONTENIDO", "1 · Problema", "1 · PROBLEMA · CONTEXTO", "Alimentos Horizonte: vender más, inmovilizar menos", "fade");
  tarjeta(s, 0.6, 1.95, 5.9, 3.65, "La empresa");
  s.addText("LA EMPRESA", { x: 0.9, y: 2.15, w: 5.3, h: 0.35, fontSize: 13, bold: true, color: C.accent1, charSpacing: 1, margin: 0, isTextBox: true, objectName: "Empresa etiqueta" });
  s.addText("Fabricante de alimentos envasados", { x: 0.9, y: 2.55, w: 5.3, h: 0.5, fontSize: 22, bold: true, color: C.text2, margin: 0, isTextBox: true, objectName: "Empresa giro" });
  s.addText("Vende a", { x: 0.9, y: 3.2, w: 5.3, h: 0.3, fontSize: 14, color: C.accent6, margin: 0, isTextBox: true, objectName: "Canales etiqueta" });
  [["Supermercados", 1.75], ["Mayoristas", 1.45], ["Canal tradicional", 1.9]].reduce((x, [c, w]) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 3.55, w, h: 0.45, rectRadius: 0.22, fill: { color: C.background1 }, line: { color: C.accent1, width: 1 }, objectName: "Canal " + c });
    s.addText(c, { x, y: 3.55, w, h: 0.45, fontSize: 14, bold: true, color: C.accent1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "Canal " + c + " texto" });
    return x + w + 0.15;
  }, 0.9);
  s.addText([{ text: "Estrategia: ", options: { bold: true, color: C.text2 } }, { text: "margen y disponibilidad", options: { color: C.text1 } }],
    { x: 0.9, y: 4.25, w: 5.3, h: 0.4, fontSize: 17, margin: 0, isTextBox: true, objectName: "Estrategia" });
  s.addText([{ text: "Sell-out: ", options: { bold: true, color: C.accent2 } }, { text: "información incompleta y desigual por canal", options: { color: C.text1 } }],
    { x: 0.9, y: 4.75, w: 5.3, h: 0.65, fontSize: 17, margin: 0, valign: "top", isTextBox: true, objectName: "Sell-out" });

  s.addText("TRES PROYECTOS COMPITEN POR LOS MISMOS RECURSOS", { x: 6.9, y: 1.95, w: 5.8, h: 0.35, fontSize: 13, bold: true, color: C.accent1, charSpacing: 1, margin: 0, isTextBox: true, objectName: "Proyectos etiqueta" });
  const proyectos = [["Demand & Sell-out", "Base de decisiones: integra sell-in, sell-out, inventario y promociones"], ["Forecasting + reposición", "Optimización operativa: quiebres, merma y rotación"], ["Promociones inteligentes", "Crecimiento rentable: uplift y margen incremental"]];
  proyectos.forEach(([t, d], i) => {
    const y = 2.45 + i * 1.07;
    circulo(s, 6.9, y + 0.12, i + 1, C.accent1, "Proyecto " + (i + 1));
    s.addText([{ text: t, options: { bold: true, color: C.text2, fontSize: 18, breakLine: true } }, { text: d, options: { color: C.text1, fontSize: 14 } }],
      { x: 7.65, y, w: 5.05, h: 0.95, valign: "top", margin: 0, paraSpaceAfter: 2, isTextBox: true, objectName: "Proyecto " + t });
  });

  tarjeta(s, 0.6, 5.85, 12.1, 0.85, "Dilema", C.text2);
  s.addText([{ text: "DILEMA  ", options: { bold: true, color: C.accent5, charSpacing: 1 } }, { text: "¿Invertir primero en datos confiables, predicción de demanda u optimización comercial?", options: { color: C.background1 } }],
    { x: 0.9, y: 5.85, w: 11.6, h: 0.85, fontSize: 19, valign: "middle", margin: 0, isTextBox: true, objectName: "Dilema texto" });
  s.addNotes("Expositor 1 (30 s). Alimentos Horizonte fabrica alimentos envasados y vende a supermercados, mayoristas y canal tradicional. Su estrategia es margen y disponibilidad: vender más sin inmovilizar inventario. Pero el sell-out, lo que realmente compra el consumidor, llega incompleto y desigual por canal. Hoy tres proyectos compiten por los mismos recursos: un Data Product de Demand & Sell-out, forecasting con reposición y promociones inteligentes. El dilema es cuál financiar primero.");
}
{
  const s = lamina("CONTENIDO", "1 · Problema", "1 · PROBLEMA · CONTEXTO", "Perdemos S/ 10 MM al año por reponer a ciegas", "push");
  const items = [["S/ 8 MM", "en ventas perdidas por quiebres de stock", C.accent2], ["S/ 2 MM", "en merma y productos vencidos", C.accent2], ["9.4 %", "de error semanal del método actual de reposición", C.accent1]];
  items.forEach(([v, e, col], i) => {
    const x = 0.6 + i * 4.1;
    tarjeta(s, x, 2.3, 3.8, 3.2, "Tarjeta " + v);
    cifra(s, x + 0.35, 3.1, 3.1, v, e, col, 54);
  });
  s.addText("Ventas y merma: caso Alimentos Horizonte. Error: medido con sell-out real de 54 tiendas.", { x: 0.6, y: 6.1, w: 12, h: 0.4, fontSize: 12, color: C.accent6, margin: 0, isTextBox: true, objectName: "Fuente" });
  s.addNotes("Expositor 1 (30 s). Cada año perdemos 8 millones de soles en ventas porque la góndola está vacía cuando el cliente llega, y 2 millones en productos que vencen sin venderse. Los dos problemas vienen de la misma decisión: cuánto reponer. Y el método actual se equivoca en 9.4 % de lo que vendemos cada semana.");
}
{
  const s = lamina("CONTENIDO", "1 · Problema", "1 · PROBLEMA · TENSIÓN", "Tres áreas sufren el mismo problema desde ángulos distintos", "push");
  const areas = [["Comercial", "Pierde ventas por quiebres y pide más promociones"], ["Supply Chain", "Repone con promedios, sin ver lo que el cliente compra"], ["Finanzas", "Ve inventario inmovilizado y cuestiona el retorno"]];
  areas.forEach(([a, d], i) => {
    const x = 0.6 + i * 4.1;
    tarjeta(s, x, 2.2, 3.8, 2.6, "Área " + a);
    circulo(s, x + 0.35, 2.5, i + 1, C.accent1, "Área " + a + " número");
    s.addText(a, { x: x + 0.35, y: 3.2, w: 3.2, h: 0.45, fontSize: 22, bold: true, color: C.text2, margin: 0, isTextBox: true, objectName: "Área " + a + " nombre" });
    s.addText(d, { x: x + 0.35, y: 3.7, w: 3.2, h: 0.9, fontSize: 16, color: C.text1, margin: 0, valign: "top", isTextBox: true, objectName: "Área " + a + " dolor" });
  });
  tarjeta(s, 0.6, 5.2, 12.1, 1.1, "Decisión que falla", C.text2);
  s.addText([{ text: "La decisión que falla: ", options: { bold: true, color: C.accent5 } }, { text: "cuánto reponer de cada familia, en cada tienda, cada semana", options: { color: C.background1 } }],
    { x: 0.95, y: 5.2, w: 11.4, h: 1.1, fontSize: 20, valign: "middle", margin: 0, isTextBox: true, objectName: "Decisión texto" });
  s.addNotes("Expositor 1 (30 s). Comercial pierde ventas y pide más promociones. Supply Chain repone con promedios sin ver el sell-out. Finanzas ve stock inmovilizado. Cada área optimiza lo suyo y perjudica a las demás. El problema común es una sola decisión: cuánto reponer de cada familia en cada tienda, cada semana.");
}
{
  const s = lamina("CONTENIDO", "1 · Problema", "1 · PROBLEMA · TENSIÓN", "Reponemos con un promedio que ignora cómo compra la gente", "push");
  const dias = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const dev = datos.dow.map((v) => Math.round((v - 1) * 100));
  s.addChart(pres.charts.BAR, [
    { name: "Lunes a viernes", labels: dias, values: dev.map((v, i) => (i < 5 ? v : 0)) },
    { name: "Fin de semana", labels: dias, values: dev.map((v, i) => (i >= 5 ? v : 0)) },
  ], {
    x: 0.6, y: 2.0, w: 7.4, h: 4.6, barDir: "col", barGrouping: "stacked", chartColors: [HEX.accent4, HEX.accent1],
    showValue: true, dataLabelPosition: "inEnd", dataLabelFormatCode: '+0"%";-0"%";;', dataLabelColor: "FFFFFF",
    valAxisHidden: true, showLegend: false, showTitle: true, title: "Venta frente al promedio de la semana", titleFontSize: 14, titleColor: HEX.dk1, titleFontFace: "+mn-lt",
    ...ejes, dataLabelColor: "FFFFFF", objectName: "Gráfico día de la semana",
  });
  cifra(s, 8.6, 2.1, 4.1, "+38 %", "de venta en un feriado nacional", C.accent1, 40);
  cifra(s, 8.6, 3.75, 4.1, "+14 %", "el último día del mes, día de pago", C.accent1, 40);
  cifra(s, 8.6, 5.4, 4.1, "−15 %", "los jueves", C.accent4, 40);
  s.addNotes("Expositor 1 (30 s). Con dos años de sell-out real de 54 supermercados vemos que la demanda tiene patrones claros: el fin de semana se vende casi 25 % más, el jueves 15 % menos, los días de pago y los feriados también suben. Un promedio del último mes no ve nada de eso. Ese es el problema que la solución resuelve. Le paso la palabra a mi compañero.");
}

// ================= Parte 2 · Solución =================
function casilla(s, x, y, marcada, nombre, lado = 0.32) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w: lado, h: lado, fill: { color: marcada ? C.accent1 : C.background1 }, line: { color: marcada ? C.accent1 : C.accent4, width: 1.25 }, objectName: "Casilla " + nombre });
  if (marcada) s.addText("✓", { x, y, w: lado, h: lado, fontSize: Math.round(lado * 50), bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "Marca " + nombre });
}
function etiqueta(s, x, y, w, texto, color = C.accent1) {
  s.addText(texto, { x, y, w, h: 0.35, fontSize: 13, bold: true, color, charSpacing: 1, margin: 0, isTextBox: true, objectName: "Etiqueta " + texto });
}
function sello(s, x, y, texto, w = 1.9) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.45, rectRadius: 0.22, fill: { color: C.accent5 }, line: { type: "none" }, objectName: "Sello " + texto });
  s.addText(texto, { x, y, w, h: 0.45, fontSize: 13, bold: true, color: C.text2, align: "center", valign: "middle", charSpacing: 1, margin: 0, isTextBox: true, objectName: "Sello " + texto + " texto" });
}
{
  const s = lamina("CONTENIDO", "2 · Solución", "2 · SOLUCIÓN · RECOMENDACIÓN", "Proponemos cambiar cómo se decide el pedido semanal", "fade");
  etiqueta(s, 0.6, 1.9, 6.6, "QUÉ CAMBIA");
  tarjeta(s, 0.6, 2.3, 3.0, 1.9, "Hoy", "F4F4F2");
  s.addText([{ text: "HOY", options: { bold: true, color: C.accent6, fontSize: 13, breakLine: true } }, { text: "Promedio del último mes, igual cada semana", options: { color: C.text1, fontSize: 17 } }],
    { x: 0.85, y: 2.5, w: 2.55, h: 1.55, valign: "top", margin: 0, paraSpaceAfter: 4, isTextBox: true, objectName: "Hoy texto" });
  s.addText("→", { x: 3.6, y: 2.95, w: 0.55, h: 0.6, fontSize: 26, color: C.accent6, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "Flecha cambio" });
  tarjeta(s, 4.15, 2.3, 3.05, 1.9, "Con el pronóstico");
  s.addText([{ text: "CON EL PRONÓSTICO", options: { bold: true, color: C.accent1, fontSize: 13, breakLine: true } }, { text: "Pronóstico + stock de seguridad según el error de cada serie", options: { color: C.text2, bold: true, fontSize: 17 } }],
    { x: 4.4, y: 2.5, w: 2.6, h: 1.55, valign: "top", margin: 0, paraSpaceAfter: 4, isTextBox: true, objectName: "Con el pronóstico texto" });

  etiqueta(s, 7.8, 1.9, 5, "ENFOQUE DE MONETIZACIÓN");
  const enf = [["Optimizar", true, "Más venta con el mismo inventario"], ["Robustecer", false, "No responde a un riesgo ni a una norma"], ["Innovar", false, "No crea un producto ni un ingreso nuevo"]];
  enf.forEach(([t, m, d], i) => {
    const y = 2.35 + i * 0.64;
    casilla(s, 7.8, y + 0.03, m, t);
    s.addText(t, { x: 8.3, y, w: 4.4, h: 0.36, fontSize: 18, bold: true, color: m ? C.text2 : C.accent4, margin: 0, valign: "middle", isTextBox: true, objectName: "Enfoque " + t });
    s.addText(d, { x: 8.3, y: y + 0.35, w: 4.4, h: 0.28, fontSize: 14, color: m ? C.text1 : C.accent4, margin: 0, valign: "top", isTextBox: true, objectName: "Enfoque " + t + " razón" });
  });

  etiqueta(s, 0.6, 4.6, 6, "QUIÉN RESPONDE");
  const roles = [["Supply Chain", "Dueño del pedido y del dato; el planificador valida cada pedido"], ["Comercial", "Carga las promociones antes de que se arme el pedido"], ["Finanzas", "Mide la venta recuperada y el inventario"]];
  roles.forEach(([t, d], i) => {
    const x = 0.6 + i * 4.1;
    tarjeta(s, x, 5.0, 3.8, 1.55, "Rol " + t);
    s.addText([{ text: t, options: { bold: true, color: C.text2, fontSize: 18, breakLine: true } }, { text: d, options: { color: C.text1, fontSize: 14 } }],
      { x: x + 0.3, y: 5.15, w: 3.25, h: 1.3, valign: "top", margin: 0, paraSpaceAfter: 4, isTextBox: true, objectName: "Rol " + t + " texto" });
  });
  s.addNotes("Expositor 2 (40 s). Nuestra recomendación es cambiar cómo se decide el pedido semanal. Hoy cada tienda repone con el promedio del último mes. Proponemos un pronóstico semanal por tienda y familia, más un stock de seguridad según cuánto se equivoca cada serie. En el formato de monetización es Optimizar: vender más con el mismo inventario. ¿Quién responde? Supply Chain es dueño del pedido y del dato, y el planificador valida cada pedido; Comercial carga sus promociones antes; Finanzas mide la venta recuperada y el inventario.");
}
{
  const s = lamina("CONTENIDO", "2 · Solución", "2 · SOLUCIÓN · ¿ES ESTRATÉGICA Y COHERENTE?", "Es estratégica y construye sobre lo que ya tenemos", "push");
  const columnas = [
    ["VALOR", "¿Es estratégica?", [
      ["¿Mejora una decisión crítica?", "Sí: cuánto reponer, la decisión detrás de S/ 10 MM de pérdida al año"],
      ["¿Genera impacto económico?", "S/ 241 mil al año, medidos en ventas recuperadas"],
      ["¿Es difícil de copiar?", "Usa el sell-out propio por tienda y un modelo entrenado con él"],
    ]],
    ["COHERENCIA", "¿Es coherente con el portafolio?", [
      ["¿Se alinea con la estrategia?", "Responde al dilema del caso: datos primero, luego predicción y promociones"],
      ["¿Construye capacidades reutilizables?", "El Data Product Demand & Sell-out alimenta después a promociones"],
      ["¿Escala a nivel empresa?", "De no perecibles a todos los clientes, a nivel de producto y a perecibles"],
    ]],
  ];
  columnas.forEach(([sel, pregunta, items], c) => {
    const x = 0.6 + c * 6.15;
    tarjeta(s, x, 2.0, 5.95, 4.6, "Columna " + sel);
    sello(s, x + 0.3, 2.25, sel);
    s.addText(pregunta, { x: x + 2.35, y: 2.2, w: 3.4, h: 0.55, fontSize: 18, bold: true, color: C.text2, valign: "middle", margin: 0, isTextBox: true, objectName: "Pregunta " + sel });
    items.forEach(([q, a], k) => {
      const y = 3.0 + k * 1.17;
      s.addText([{ text: q, options: { bold: true, color: C.accent1, fontSize: 14, breakLine: true } }, { text: a, options: { color: C.text1, fontSize: 15 } }],
        { x: x + 0.3, y, w: 5.35, h: 1.05, valign: "top", margin: 0, paraSpaceAfter: 2, isTextBox: true, objectName: sel + " " + (k + 1) });
    });
  });
  s.addNotes("Expositor 2 (40 s). Pasamos el filtro del CDO. ¿Es estratégica? Mejora la decisión que más dinero pierde, cuánto reponer; genera 241 mil soles al año medidos; y se apoya en el sell-out propio, que la competencia no tiene. ¿Es coherente con el portafolio? Responde al dilema del caso: primero datos, luego predicción y después promociones. El Data Product que construimos se reutiliza para promociones, y la solución escala a todos los clientes, a nivel de producto y a perecibles.");
}

{
  const s = lamina("CONTENIDO", "2 · Solución", "2 · SOLUCIÓN · EVIDENCIA", "El pronóstico se equivoca 9 % menos, y no es azar", "push");
  s.addChart(pres.charts.BAR, [
    { name: "Método actual", labels: ["Total", "No perecibles", "Perecibles"], values: [9.4, 10.9, 6.2] },
    { name: "Pronóstico", labels: ["Total", "No perecibles", "Perecibles"], values: [8.5, 9.7, 6.1] },
  ], {
    x: 0.6, y: 2.0, w: 7.6, h: 4.6, barDir: "col", barGrouping: "clustered", barGapWidthPct: 60, chartColors: [HEX.accent4, HEX.accent1],
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0.0"%"', valAxisHidden: true,
    showLegend: true, legendPos: "t", legendFontSize: 13, legendColor: HEX.dk1,
    showTitle: true, title: "Error semanal (WAPE), 8 semanas que el modelo no vio", titleFontSize: 14, titleColor: HEX.dk1, titleFontFace: "+mn-lt",
    ...ejes, objectName: "Gráfico error semanal",
  });
  cifra(s, 8.8, 2.2, 3.9, "−9 %", "de error semanal; con 95 % de confianza, entre −6.5 % y −11.7 %", C.accent1, 44);
  cifra(s, 8.8, 4.2, 3.9, "Incertidumbre", "en perecibles no mejora: el método actual ya acierta", C.text2, 28);
  s.addNotes("Expositor 2 (40 s). Probamos el modelo en las últimas ocho semanas de datos, que nunca vio durante su construcción. El error semanal baja de 9.4 % a 8.5 %: nueve por ciento menos, y con 95 % de confianza la mejora está entre 6.5 % y 11.7 %: no es azar. La mejora está en los no perecibles. En perecibles el método actual ya acierta bastante. Ahora mi compañero explica cuánto vale esto.");
}

// ================= Parte 3 · Impacto =================
{
  const s = lamina("CONTENIDO", "3 · Impacto", "3 · IMPACTO · EVIDENCIA", "Recuperamos 15 % de la venta perdida sin más inventario", "fade");
  // Curvas interpoladas a una rejilla común de días de inventario (no perecibles)
  const interp = (pts, x) => { const p = [...pts].sort((a, b) => a[1] - b[1]); for (let i = 1; i < p.length; i++) if (x <= p[i][1]) { const [y0, x0] = p[i - 1], [y1, x1] = p[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return null; };
  const xs = []; for (let x = 0.7; x <= 2.21; x += 0.1) xs.push(Math.round(x * 10) / 10);
  s.addChart(pres.charts.LINE, [
    { name: "Método actual", labels: xs.map((x) => x.toFixed(1)), values: xs.map((x) => +interp(datos.regla, x).toFixed(2)) },
    { name: "Pronóstico", labels: xs.map((x) => x.toFixed(1)), values: xs.map((x) => +interp(datos.modelo, x).toFixed(2)) },
  ], {
    x: 0.6, y: 2.0, w: 7.6, h: 4.6, chartColors: [HEX.accent4, HEX.accent1], lineSize: 3, lineDataSymbol: "none",
    showLegend: true, legendPos: "t", legendFontSize: 13, legendColor: HEX.dk1,
    showTitle: true, title: "No perecibles: venta perdida (%) según días de inventario", titleFontSize: 14, titleColor: HEX.dk1, titleFontFace: "+mn-lt",
    valAxisLabelFormatCode: '0.0"%"', catAxisLabelFrequency: 2, showCatAxisTitle: true, catAxisTitle: "Días de inventario", catAxisTitleFontSize: 12, catAxisTitleColor: HEX.accent6,
    ...ejes, objectName: "Gráfico inventario frente a venta perdida",
  });
  cifra(s, 8.8, 2.0, 3.9, "−15 %", "de venta perdida en no perecibles con el mismo inventario (IC 95 %: 9 % a 23 %)", C.accent3, 44);
  cifra(s, 8.8, 3.65, 3.9, "−12.5 %", "de inventario, si preferimos mantener el servicio", C.accent1, 36);
  cifra(s, 8.8, 5.2, 3.9, "−3 %", "de merma en perecibles: no significativo", C.accent2, 36);
  s.addNotes("Expositor 3 (40 s). Simulamos la reposición semanal con ambos métodos. La curva del pronóstico está siempre por debajo: con el mismo inventario se pierde menos venta. En no perecibles, que concentran el 95 % de la venta perdida, recuperamos 15 %. Si Finanzas prefiere, la misma mejora permite tener 12.5 % menos inventario. Pero en perecibles la merma solo baja 3 %, y eso no es significativo.");
}
{
  const s = lamina("CONTENIDO", "3 · Impacto", "3 · IMPACTO · IMPACTO ESPERADO", "Si no actuamos, perdemos S/ 20 mil de margen cada mes", "push");
  s.addChart(pres.charts.BAR, [
    { name: "Supuesto del caso", labels: ["Ventas recuperadas", "Menor merma", "Valor neto"], values: [252, 280, 232] },
    { name: "Medido con datos", labels: ["Ventas recuperadas", "Menor merma", "Valor neto"], values: [241, 41, -18] },
  ], {
    x: 0.6, y: 2.0, w: 7.6, h: 4.6, barDir: "col", barGrouping: "clustered", barGapWidthPct: 60, chartColors: ["B9B7B0", HEX.accent1],
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0;-0', valAxisHidden: true,
    showLegend: true, legendPos: "t", legendFontSize: 13, legendColor: HEX.dk1,
    showTitle: true, title: "Valor anual, miles de S/ (costo de S/ 300 mil incluido en el neto)", titleFontSize: 14, titleColor: HEX.dk1, titleFontFace: "+mn-lt",
    ...ejes, objectName: "Gráfico valor caso frente a medido",
  });
  cifra(s, 8.8, 2.0, 3.9, "S/ 241 mil", "de margen al año por ventas recuperadas: el caso suponía 252", C.accent3, 36);
  cifra(s, 8.8, 3.65, 3.9, "≈ S/ 0", "de valor neto: la merma no aporta lo que suponía el caso", C.accent2, 36);
  cifra(s, 8.8, 5.2, 3.9, "S/ 46 mil", "cuesta resolver esa duda en 8 semanas de piloto", C.text2, 36);
  s.addNotes("Expositor 3 (40 s). ¿Qué valor genera? Las ventas recuperadas valen 241 mil soles de margen al año, casi lo que el caso suponía. La merma aporta 41 mil y no 280 mil, así que el valor neto queda cerca de cero frente a los 300 mil de costo anual. ¿Y si no actuamos? Seguimos perdiendo 8 millones al año en quiebres y dejamos de recuperar unos 20 mil soles de margen cada mes. Resolver la duda cuesta 46 mil soles y ocho semanas.");
}
{
  const s = lamina("CIERRE", "3 · Impacto", "3 · IMPACTO · ¿ES VIABLE AHORA?", "Es viable hoy: PILOTEAR 8 semanas por S/ 46 mil", "fade");
  const cols = [
    ["Datos", "Sell-out e inventario por tienda ya existen. Faltan SKU y vencimientos solo para la merma"],
    ["Tecnología", "Modelo probado: corre en minutos y entrega el pedido sugerido al ERP"],
    ["Ownership", "Supply Chain es dueño; Comercial carga promociones; Finanzas mide"],
    ["Capacidad", "Los planificadores actuales validan: el piloto no cambia el equipo"],
  ];
  cols.forEach(([t, d], i) => {
    const x = 0.6 + i * 3.1;
    tarjeta(s, x, 2.0, 2.85, 2.75, "Viable " + t, "1F2E52");
    circulo(s, x + 0.25, 2.2, "✓", C.accent3, "Viable " + t + " marca");
    s.addText(t, { x: x + 0.95, y: 2.2, w: 1.8, h: 0.55, fontSize: 19, bold: true, color: C.background1, valign: "middle", margin: 0, isTextBox: true, objectName: "Viable " + t + " título" });
    s.addText(d, { x: x + 0.25, y: 2.95, w: 2.4, h: 1.7, fontSize: 14, color: C.background2, valign: "top", margin: 0, isTextBox: true, objectName: "Viable " + t + " detalle" });
  });
  s.addText([{ text: "Escalamos si ", options: { bold: true, color: C.accent5 } }, { text: "el piloto recupera al menos 15.4 % de la venta perdida y la adopción llega a 74 %.", options: { color: C.background1 } }],
    { x: 0.6, y: 5.0, w: 12.1, h: 0.6, fontSize: 18, margin: 0, valign: "middle", isTextBox: true, objectName: "Condición de escala" });
  s.addText([{ text: "Hoy pedimos: ", options: { bold: true, color: C.accent5 } }, { text: "aprobar el piloto y nombrar un responsable de Supply Chain.", options: { color: C.background1, bold: true } }],
    { x: 0.6, y: 5.75, w: 12.1, h: 0.7, fontSize: 22, margin: 0, valign: "middle", isTextBox: true, objectName: "Pedido al Comité" });
  s.addText("Costo del piloto: 8 semanas del costo anual del caso (S/ 300 mil × 8 / 52), un supuesto.", { x: 0.6, y: 6.95, w: 10, h: 0.35, fontSize: 10, color: C.background2, margin: 0, isTextBox: true, objectName: "Nota costo" });
  s.addNotes("Expositor 3 (40 s). ¿Es viable ahora? Sí. Los datos de sell-out e inventario por tienda ya existen; el modelo está probado y entrega el pedido sugerido al sistema; Supply Chain es dueño, Comercial carga promociones y Finanzas mide; y los planificadores actuales lo operan. Recomendamos pilotear ocho semanas en no perecibles, con tiendas de control al azar, por unos 46 mil soles. Escalamos si recupera al menos 15.4 % de la venta perdida con 74 % de adopción. La merma va en otro proyecto, por producto. Hoy pedimos aprobar el piloto y nombrar un responsable de Supply Chain. Gracias.");
}

// ================= Cierre: filtro del CDO =================
{
  const s = lamina("CONTENIDO", "Cierre", "CIERRE · EL FILTRO DEL CDO", "La iniciativa pasa las tres preguntas del CDO", "fade");
  const filas = [
    ["VALOR", "¿Es estratégica?", "Mejora la decisión que más pierde (S/ 8 MM), recupera S/ 241 mil al año y usa sell-out propio, difícil de copiar"],
    ["COHERENCIA", "¿Es coherente con el portafolio?", "Datos primero: el Data Product sirve después a promociones, y escala a todos los clientes y a nivel de producto"],
    ["VIABILIDAD", "¿Es viable ahora?", "Datos, tecnología, dueños y equipo listos: 8 semanas y S/ 46 mil para confirmar el valor antes de escalar"],
  ];
  filas.forEach(([sel, q, a], i) => {
    const y = 2.0 + i * 1.6;
    tarjeta(s, 0.6, y, 12.1, 1.4, "Filtro " + sel);
    s.addShape(pres.shapes.CHEVRON, { x: 0.85, y: y + 0.4, w: 2.4, h: 0.6, fill: { color: C.accent5 }, line: { type: "none" }, objectName: "Filtro " + sel + " flecha" });
    s.addText(sel, { x: 0.85, y: y + 0.4, w: 2.4, h: 0.6, fontSize: 15, bold: true, color: C.text2, align: "center", valign: "middle", charSpacing: 1, margin: 0, isTextBox: true, objectName: "Filtro " + sel + " texto" });
    s.addText([{ text: q, options: { bold: true, color: C.text2, fontSize: 19, breakLine: true } }, { text: a, options: { color: C.text1, fontSize: 15 } }],
      { x: 3.6, y: y + 0.15, w: 8.3, h: 1.1, valign: "middle", margin: 0, paraSpaceAfter: 2, isTextBox: true, objectName: "Filtro " + sel + " respuesta" });
    circulo(s, 12.0, y + 0.43, "✓", C.accent3, "Filtro " + sel + " marca");
  });
  s.addNotes("Lámina de cierre para las preguntas (no suma tiempo). Resume la respuesta a las tres preguntas del CDO: valor, coherencia y viabilidad.");
}


// ================= Resumen en el formato =================
{
  const s = lamina("CONTENIDO", "Anexo", "ANEXO · ¿CÓMO MONETIZA NUESTRO CASO?", "Nuestro caso en el formato de monetización", "fade");
  const celdas = [
    ["Caso de uso", "Pronóstico semanal por tienda y familia, sobre el Data Product Demand & Sell-out, que sugiere el pedido con stock de seguridad"],
    ["Enfoque de monetización", null],
    ["Impacto operativo", "El pedido pasa del promedio mensual a pronóstico + stock de seguridad. El planificador valida; Comercial carga promociones antes"],
    ["Activos de datos", "Internos: sell-in, inventario, promociones, maestros. Externos: sell-out, feriados, días de pago. Faltan: SKU y vencimientos"],
    ["KPI de valor", "Venta perdida recuperada ≥ 15.4 %, adopción ≥ 74 %, error semanal de 9.4 % a 8.5 % y valor neto frente a S/ 300 mil"],
    ["Riesgos y escala", "Baja adopción, sell-out incompleto, promociones nuevas. Escala tras el piloto con control, dueño del dato e integración al ERP"],
  ];
  celdas.forEach(([t, d], i) => {
    const x = 0.6 + (i % 3) * 4.1, y = 1.95 + Math.floor(i / 3) * 2.5;
    tarjeta(s, x, y, 3.8, 2.3, "Formato " + t);
    s.addText(t.toUpperCase(), { x: x + 0.3, y: y + 0.2, w: 3.3, h: 0.32, fontSize: 13, bold: true, color: C.accent1, charSpacing: 1, margin: 0, isTextBox: true, objectName: "Formato " + t + " etiqueta" });
    if (d) {
      s.addText(d, { x: x + 0.3, y: y + 0.6, w: 3.3, h: 1.6, fontSize: 14, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: "Formato " + t + " texto" });
    } else {
      [["Optimizar", true], ["Robustecer", false], ["Innovar", false]].forEach(([e, m], k) => {
        const yy = y + 0.65 + k * 0.42;
        casilla(s, x + 0.3, yy + 0.04, m, "formato " + e, 0.28);
        s.addText(e, { x: x + 0.75, y: yy, w: 2.8, h: 0.36, fontSize: 16, bold: m, color: m ? C.text2 : C.accent4, valign: "middle", margin: 0, isTextBox: true, objectName: "Formato enfoque " + e });
      });
    }
  });
  s.addNotes("Lámina de apoyo para las preguntas (no suma tiempo). Resume el caso en los seis ítems del formato: caso de uso, enfoque Optimizar, impacto operativo, activos de datos, KPI de valor, y riesgos y escala.");
}

// ---------- Escribir, tema y transiciones ----------
(async () => {
  await pres.writeFile({ fileName: SALIDA });
  await applyTheme(SALIDA, THEME);
  const zip = await JSZip.loadAsync(fs.readFileSync(SALIDA));
  for (let i = 0; i < transiciones.length; i++) {
    const f = `ppt/slides/slide${i + 1}.xml`;
    let xml = await zip.file(f).async("string");
    const efecto = transiciones[i] === "push" ? '<p:push dir="u"/>' : "<p:fade/>";
    const t = `<p:transition spd="med">${efecto}</p:transition>`;
    xml = xml.includes("<p:timing") ? xml.replace("<p:timing", t + "<p:timing") : xml.replace("</p:sld>", t + "</p:sld>");
    zip.file(f, xml);
  }
  const limpio = new JSZip();
  for (const [nombre, f] of Object.entries(zip.files)) if (!f.dir) limpio.file(nombre, await f.async("nodebuffer"), { createFolders: false });
  fs.writeFileSync(SALIDA, await limpio.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  console.log("ok", SALIDA, transiciones.length, "láminas");
})();
