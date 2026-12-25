from base import *
T='Planner Imprimible 30 Días'
P=[cover('Planner<br>30 Días','Organiza tu reto: calendario, checklist diario y lista de compras para imprimir','30','días para marcar','Calendario <i>•</i> Checklist diario <i>•</i> Lista de compras')]
P.append(page(T,2,'''<span class="kick">Cómo usarlo</span><h2>Tu reto, en papel</h2>
<p>Este planner acompaña el <b>Reto 30 Días en Casa</b>. Imprímelo (A4, blanco y negro también sirve) y déjalo en un lugar visible: la puerta del refrigerador, el espejo o junto a tu colchoneta.</p>
<h3>Lo que encontrarás</h3><ul><li><b>Calendario de 30 días:</b> marca cada día que completes.</li><li><b>Checklist semanal:</b> entrenamiento, agua, sueño y cómo te sentiste.</li><li><b>Lista de compras base:</b> una guía para tener a mano comida simple durante la semana.</li><li><b>Hoja de progreso:</b> tus pruebas del día 1 y del día 30.</li><li><b>Notas:</b> para escribir qué te funcionó.</li></ul>
<div class="box"><b>Consejo:</b> si un día no pudiste entrenar, no lo tachas como fallido. Sigues desde donde quedaste. La constancia se construye volviendo, no siendo perfecta.</div>
<div class="warn">'''+DISC+'</div>'))
days=''.join(f'<div class="day"><b>{i}</b><br>{["Entreno A","Entreno B","Descanso activo","Entreno C","Descanso"][(i-1)%5] if i<30 else "Test final"}<br><span class="chk"></span></div>' for i in range(1,31))
P.append(page(T,3,f'<span class="kick">Calendario</span><h2>30 días, un día a la vez</h2><p>Marca el cuadrito al terminar. Las palabras siguen el calendario del reto.</p><div class="grid" style="grid-template-columns:repeat(5,1fr)">{days}</div>'))
def semana(n):
    rows=''.join(f'<tr><td><b>{d}</b></td><td><span class="chk"></span></td><td>💧 '+'<span class="chk"></span> '*8+'</td><td>___ h</td><td>😞 😐 🙂 😄</td></tr>' for d in ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'])
    return page(T,3+n,f'<span class="kick">Semana {n}</span><h2>Checklist de la semana {n}</h2><table><tr><th>Día</th><th>Entreno</th><th>Vasos de agua</th><th>Sueño</th><th>¿Cómo me sentí?</th></tr>{rows}</table><h3>Lo que funcionó esta semana</h3><div class="line"></div><div class="line"></div><h3>Lo que voy a ajustar</h3><div class="line"></div><div class="line"></div>')
for n in range(1,5): P.append(semana(n))
groups={'Proteínas':['Huevos','Pollo o pavo','Atún o sardinas en lata','Frijoles, lentejas o garbanzos','Yogur natural o queso fresco'],'Verduras y frutas':['Verduras de hoja (lechuga, espinaca)','Tomate, zanahoria, pepino','Brócoli o calabacita','Plátano, manzana o naranja','Fruta de temporada'],'Carbohidratos':['Arroz','Avena','Tortillas o arepas','Papa o camote','Pan integral'],'Básicos':['Aceite de oliva o de tu preferencia','Ajo, cebolla, limón','Especias y hierbas','Agua (¡botella a mano!)','Frutos secos o semillas']}
lst=''.join(f'<div class="card"><h3 style="margin-top:0">{g}</h3>'+''.join(f'<div><span class="chk"></span> {x}</div>' for x in it)+'<div><span class="chk"></span> ____________</div></div>' for g,it in groups.items())
P.append(page(T,8,f'<span class="kick">Lista de compras</span><h2>Lista base de la semana</h2><p>Una guía para tener comida simple en casa. Ajusta a tu gusto, tu presupuesto y lo que encuentras en tu país.</p><div class="two">{lst}</div>'))
P.append(page(T,9,'''<span class="kick">Progreso</span><h2>Tu día 1 y tu día 30</h2><p>Haz las pruebas del reto con buena técnica, sin forzar. Compara solo para conocer tu cuerpo.</p>
<table><tr><th>Prueba</th><th>Día 1</th><th>Día 30</th></tr><tr><td>Flexiones de tu nivel sin parar</td><td></td><td></td></tr><tr><td>Sentadillas en 1 minuto</td><td></td><td></td></tr><tr><td>Plancha alta (segundos)</td><td></td><td></td></tr><tr><td>¿Cómo me siento al despertar? (1 a 5)</td><td></td><td></td></tr></table>
<h3>Notas</h3>'''+'<div class="line"></div>'*10))
render('planner-imprimible-30-dias',T,P)
