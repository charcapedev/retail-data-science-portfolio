# Pronóstico de demanda y reposición de inventario

¿Un mejor pronóstico de demanda reduce a la vez los quiebres de stock y la merma? ¿Cuánto vale eso en soles? Este proyecto lleva el pronóstico hasta la decisión que mejora, que es cuánto reponer de cada familia en cada tienda cada semana, y de ahí al valor económico. Responde el caso **Alimentos Horizonte** del curso *Data Strategy & Business Value Creation*, en el que un fabricante pierde S/ 8 MM al año por quiebres y S/ 2 MM por merma, con el sell-out público de una cadena de supermercados como evidencia.

**Notebook principal:** [nb_01_pronostico_reposicion.ipynb](nb_01_pronostico_reposicion.ipynb)
**Pitch para el Comité Directivo:** [entregables/presentacion.pdf](entregables/presentacion.pdf)

## Resultado

**El pronóstico.** Un modelo LightGBM global para las 1,782 series (tienda × familia), entrenado solo con información disponible el día del pedido, comparado contra las reglas que usaría un planificador. La prueba final son las últimas 8 semanas, que no se usaron para construir nada.

| Método | WAPE semanal | WAPE diario | Sesgo |
|---|---|---|---|
| **Elegido:** LightGBM, valores por defecto | **8.5 %** | 12.8 % | +1.6 % |
| Campeón: media de los últimos 28 días | 9.4 % | 23.1 % | +1.9 % |

El modelo tiene 9.1 % menos error semanal que el campeón (IC 95 % de la diferencia: −1.10 a −0.61 puntos). La mejora está en los no perecibles (10.9 % → 9.7 %). En perecibles la regla ya es buena (6.2 % → 6.1 %).

**Del pronóstico al inventario.** Simulación de reposición semanal en las 8 semanas finales, con el campeón operando a un 95 % de servicio (z = 1.65) y el modelo en el punto equivalente de su curva:

| Grupo | Cómo se cobra la mejora | Resultado (IC 95 %) |
|---|---|---|
| No perecibles | Mismo inventario, menos venta perdida | **−15.1 %** de venta perdida (−8.6 % a −23.0 %) |
| No perecibles | Alternativa: mismo servicio, menos inventario | −12.5 % de inventario (−7.2 % a −18.0 %) |
| Perecibles | Mismo servicio, menos merma | −3.0 % de merma (+5.6 % a −9.6 %) |

**Valor anual con los montos del caso** (margen 30 %, adopción 70 %, costo S/ 300 mil):

| | Supuesto del caso | Medido con el sell-out |
|---|---|---|
| Reducción de la merma | 20 % | 3.0 % |
| Recuperación de ventas perdidas | 15 % | 14.3 % |
| Beneficio bruto | S/ 532 mil | S/ 282 mil |
| **Valor neto anual** | **+S/ 232 mil** | **−S/ 18 mil** (IC −S/ 173 mil a +S/ 140 mil) |

![Merma, inventario y venta perdida según el método de pronóstico](img/frontera_inventario.png)

![Valor neto anual con las reducciones medidas](img/captura_valor.png)

## Qué se concluye

- **El pronóstico mejora y la mejora es real.** 9.1 % menos error semanal, con un intervalo que excluye el cero. El modelo combina el patrón del mismo día de la semana con el nivel de la última semana conocida.
- **Las ventas recuperadas confirman el caso.** Con el mismo inventario, la venta perdida baja 14.3 %, frente al 15 % que supone el caso.
- **La merma no.** El caso supone 20 % y lo medido es 3 %, que no se distingue de cero. A nivel de familia, los perecibles ya se pronostican bien con una regla simple.
- **A escala completa, el proyecto está en su punto de equilibrio.** El beneficio medido (S/ 282 mil) casi iguala al costo (S/ 300 mil). La adopción mínima para cubrirlo es 74 %.
- **El ajuste fino no ayudó.** Ninguna de las 8 configuraciones probadas superó a los valores por defecto de LightGBM en el desarrollo.
- **Comparar con el mismo stock de seguridad engaña.** Con el mismo z, el modelo parece perder valor (−S/ 319 mil), porque mezcla dos formas de cobrar la mejora: menos stock o más servicio.

**Recomendación al Comité Directivo: PILOTEAR.** Primero datos confiables (el Data Product de Demand & Sell-out) y el pronóstico en piloto; las promociones inteligentes, después, sobre la misma base. El piloto dura 8 semanas en familias no perecibles, con tiendas de control asignadas al azar dentro de cada cluster, y cuesta unos S/ 46 mil (8 semanas del costo anual del caso, un supuesto). Escalar solo si el piloto muestra una recuperación de la venta perdida de al menos 15.4 % con una adopción de al menos 74 %, o si el costo anual baja de S/ 282 mil. La merma necesita otro proyecto: reposición diaria y gestión de vencimientos por producto.

## Metodología

1. **Calidad de datos.** Unicidad, fechas ausentes, tiendas cerradas o todavía no abiertas (una sola regla: si la tienda completa vende cero, estaba cerrada) y el terremoto de abril de 2016, cuya semana anómala se identifica con la media previa más dos desviaciones.
2. **Diseño de la decisión.** Pedido semanal (R = 7) con lead time de 2 días (L = 2), ambos supuestos de negocio. Con ellos, ninguna variable puede usar ventas de los 8 días previos al día pronosticado.
3. **Muestras.** Las 8 semanas finales son la prueba, elegidas por la precisión del WAPE semanal. Las 12 semanas anteriores son el desarrollo, elegidas por la precisión del error típico de cada serie. El entrenamiento empieza cuando abre la última tienda anterior al desarrollo.
4. **Variables sin fuga.** 24 variables de serie, calendario, días de pago, feriados nacionales, regionales y locales, promociones planificadas e historia rezagada, con una prueba que altera las ventas recientes y verifica que las variables no cambien.
5. **Análisis exploratorio.** Patrón semanal, días de pago, feriados, promociones y clasificación de perecibles.
6. **Campeón, retadores y ajuste fino.** Tres reglas de planificador, LightGBM con pérdida Tweedie y 8 configuraciones al azar, con una regla de elección fijada antes de ver los resultados.
7. **Prueba final.** WAPE diario y semanal, sesgo, resultados por grupo y por familia, y bootstrap pareado por serie.
8. **Simulación de inventario.** Política de nivel objetivo con stock de seguridad según el error de cada método. Curvas completas de venta perdida frente a merma e inventario, y comparación en puntos equivalentes.
9. **Captura de valor.** Las reducciones medidas reemplazan los supuestos del caso. Incluye el intervalo del valor neto y las condiciones de equilibrio.
10. **Sensibilidad.** Punto de operación, adopción y margen.
11. **Piloto.** Diseño con grupo de control, indicadores por área y regla para escalar.

## Datos

Se usan los datos de la competencia [Store Sales - Time Series Forecasting](https://www.kaggle.com/competitions/store-sales-time-series-forecasting/data) de Kaggle: las ventas diarias de 33 familias de productos en 54 tiendas de Corporación Favorita (Ecuador), del 1 de enero de 2013 al 15 de agosto de 2017, con promociones, datos de tiendas y feriados. El notebook usa `train.csv`, `stores.csv` y `holidays_events.csv`. `oil.csv` y `transactions.csv` se excluyen porque no se conocen al hacer el pedido.

Los datos no se incluyen en este repositorio. Para ejecutar el notebook, descarga los CSV desde Kaggle y cópialos a la carpeta `data/` de este proyecto.

Los montos en soles (ventas perdidas, merma, margen, adopción y costo) vienen del caso Alimentos Horizonte, no de los datos.

## Cómo ejecutarlo

Probado con Python 3.14. Dentro de `demand-forecasting-inventory-optimization`:

```powershell
python -m venv venv-demand-forecasting-inventory-optimization
.\venv-demand-forecasting-inventory-optimization\Scripts\python.exe -m pip install -r requirements_demand-forecasting-inventory-optimization.txt
```

Abre el notebook, selecciona ese entorno como kernel y ejecuta todas las celdas. La ejecución completa toma menos de dos minutos. Con `SEMILLA = 42` se reproducen los resultados de este documento.

## Estructura

```
demand-forecasting-inventory-optimization/
├── nb_01_pronostico_reposicion.ipynb                         Análisis completo
├── requirements_demand-forecasting-inventory-optimization.txt Dependencias con versiones exactas (Python 3.14)
├── img/                                                      Gráficos de este documento
├── entregables/                                              Pitch en PDF y guion de la sustentación
└── data/                                                     Coloca aquí los CSV de Kaggle (no se versiona)
```

## Tecnologías

Python, pandas, NumPy, LightGBM y Matplotlib.

## Limitaciones

- **Los montos vienen del caso, no de los datos.** Favorita no tiene precios, costos ni merma. Las reducciones se miden en unidades y se aplican a los montos del caso.
- **Un retailer en lugar de un fabricante.** El fabricante del caso tiene un sell-out incompleto por canal, así que su pronóstico será menos preciso.
- **Familia y no producto.** Sumar los productos de una familia suaviza la demanda: los niveles de error, quiebre y merma son menores que los reales, y la mejora por producto puede ser distinta.
- **La demanda es la venta registrada.** Los quiebres que ya hubo en los datos ocultan demanda, para ambos métodos.
- **Supuestos de operación.** El pedido semanal, el lead time de 2 días, la semana de vida de los perecibles y el z = 1.65 del campeón no vienen de los datos.
- **La forma de comparar el inventario se definió después de ver un resultado.** La primera versión comparaba ambos métodos con el mismo z. La comparación por punto equivalente se adoptó después, y el notebook muestra las curvas completas para revisar cualquier otro punto.
- **Sin efecto causal.** El valor sale de una simulación con datos históricos. Solo el piloto controlado lo mide.
