from base import *
T='Recetario 30 Días'
R=[('Desayuno','Avena cremosa con plátano y canela','1 porción · 10 min',['½ taza de avena','1 taza de leche o bebida vegetal','½ plátano en rodajas','Canela al gusto','1 cdita de semillas (opcional)'],['Cocina la avena con la leche a fuego bajo 5 min, moviendo.','Agrega la canela y el plátano.','Sirve con las semillas por encima.']),
('Desayuno','Huevos revueltos con tomate y cebolla','1 porción · 10 min',['2 huevos','½ tomate picado','2 cdas de cebolla picada','1 cdita de aceite','Sal y pimienta'],['Sofríe cebolla y tomate en el aceite 3 min.','Agrega los huevos batidos y mueve hasta que cuajen.','Acompaña con una tortilla o arepa.']),
('Desayuno','Yogur con fruta y avena tostada','1 porción · 5 min',['1 taza de yogur natural','½ taza de fruta picada','2 cdas de avena','1 cdita de miel (opcional)'],['Tuesta la avena en un sartén seco 2 min.','Sirve el yogur con la fruta.','Termina con la avena y la miel.']),
('Desayuno','Arepa o tortilla rellena de huevo y queso fresco','1 porción · 15 min',['1 arepa o 2 tortillas','1 huevo','30 g de queso fresco','Hojas de espinaca'],['Calienta la arepa o las tortillas.','Haz el huevo a tu gusto.','Rellena con huevo, queso y espinaca.']),
('Almuerzo','Pollo a la plancha con arroz y ensalada','2 porciones · 25 min',['2 filetes de pollo','1 taza de arroz cocido','Lechuga, tomate y pepino','Jugo de 1 limón','Ajo, sal y comino'],['Adoba el pollo con ajo, limón, sal y comino 10 min.','Cocina a la plancha 5–6 min por lado.','Sirve con arroz y la ensalada aliñada con limón.']),
('Almuerzo','Lentejas guisadas con verduras','4 porciones · 35 min',['1 taza de lentejas','1 zanahoria y 1 papa en cubos','½ cebolla, 1 diente de ajo','1 tomate rallado','Comino, sal, laurel'],['Sofríe cebolla, ajo y tomate.','Agrega lentejas, verduras, 4 tazas de agua y especias.','Cocina 25–30 min hasta que estén suaves.']),
('Almuerzo','Bowl de atún, arroz y aguacate','1 porción · 10 min',['1 lata de atún en agua','¾ taza de arroz cocido','½ aguacate','Maíz, tomate y cebolla morada','Limón y sal'],['Escurre el atún.','Arma el bowl con arroz, atún y verduras.','Termina con aguacate, limón y sal.']),
('Almuerzo','Tacos de pavo o pollo molido','2 porciones · 20 min',['250 g de pavo o pollo molido','4 tortillas','Lechuga y tomate','Pico de gallo','Comino, pimentón, sal'],['Cocina la carne con las especias 8–10 min.','Calienta las tortillas.','Arma con lechuga, tomate y pico de gallo.']),
('Almuerzo','Frijoles con arroz y huevo','2 porciones · 15 min',['1 taza de frijoles cocidos','1 taza de arroz cocido','2 huevos','Cebolla y cilantro'],['Calienta los frijoles con un poco de cebolla.','Haz los huevos a tu gusto.','Sirve todo junto con cilantro.']),
('Cena','Sopa de verduras con pollo desmenuzado','4 porciones · 30 min',['1 pechuga de pollo','Zanahoria, calabacita, apio','1 papa pequeña','Ajo, cebolla, sal','Cilantro'],['Cuece el pollo en 6 tazas de agua con ajo y cebolla 15 min.','Desmenuza el pollo y agrega las verduras picadas.','Cocina 10–15 min y sirve con cilantro.']),
('Cena','Tortilla de espinaca y queso','1 porción · 10 min',['2 huevos','1 taza de espinaca','30 g de queso fresco','Sal y pimienta'],['Saltea la espinaca 1 min.','Agrega los huevos batidos y el queso.','Cocina a fuego bajo hasta que cuaje y dobla.']),
('Cena','Pescado al horno con papa y brócoli','2 porciones · 30 min',['2 filetes de pescado blanco','2 papas pequeñas en rodajas','1 taza de brócoli','Aceite, ajo, limón, sal'],['Hornea las papas con aceite y sal 15 min a 200 °C.','Agrega el pescado y el brócoli con ajo y limón.','Hornea 12–15 min más.']),
('Cena','Quesadillas de pollo y verduras','2 porciones · 15 min',['2 tortillas','½ taza de pollo cocido desmenuzado','Pimiento y cebolla','40 g de queso'],['Saltea pimiento y cebolla.','Rellena las tortillas con pollo, verduras y queso.','Dora en sartén 2 min por lado.']),
('Snack','Garbanzos tostados con especias','4 porciones · 30 min',['1 lata de garbanzos','1 cda de aceite','Pimentón, sal, ajo en polvo'],['Escurre y seca bien los garbanzos.','Mezcla con aceite y especias.','Hornea 25 min a 200 °C, moviendo a la mitad.']),
('Snack','Licuado de fruta y avena','1 porción · 5 min',['1 taza de leche o bebida vegetal','1 fruta (plátano, fresas o mango)','2 cdas de avena','Hielo'],['Licúa todo 1 minuto.','Sirve frío.'])]
P=[cover('Recetario<br>30 Días','Recetas simples y rápidas, con ingredientes fáciles de encontrar, para acompañar tu reto','15','recetas fáciles','Desayunos <i>•</i> Almuerzos <i>•</i> Cenas <i>•</i> Snacks')]
P.append(page(T,2,'''<span class="kick">Antes de cocinar</span><h2>Comida simple, sin complicarte</h2>
<p>Estas recetas son ideas prácticas para comer bien durante el reto, con ingredientes que encuentras en cualquier mercado de Latinoamérica. No son una dieta ni un plan para bajar de peso: son comidas caseras para incluir en tu rutina.</p>
<h3>Cómo usar este recetario</h3><ul><li>Elige 2 o 3 recetas por semana y repítelas: cocinar menos variedad ahorra tiempo.</li><li>Las porciones son orientativas. Ajusta según tu hambre y tu día.</li><li>Cambia ingredientes por los de tu país (arepa, tortilla, pan, yuca, plátano).</li><li>Cocina doble cantidad de arroz, lentejas o pollo y guarda para otro día.</li></ul>
<div class="warn">Si tienes alguna condición de salud, alergia o indicación médica sobre tu alimentación, sigue la orientación de tu médico o nutricionista. '''+DISC+'</div>'))
cards=[]
for c,(cat,name,meta,ing,steps) in enumerate(R):
    cards.append(f'<div class="card"><span class="tag">{cat}</span><span class="tag">{meta}</span><h3 style="margin-top:1mm">{c+1}. {name}</h3><div class="two"><div><b>Ingredientes</b><ul>'+''.join(f'<li>{i}</li>' for i in ing)+'</ul></div><div><b>Preparación</b><ol style="margin-left:5mm">'+''.join(f'<li>{s}</li>' for s in steps)+'</ol></div></div></div>')
n=3
for i in range(0,len(cards),3):
    P.append(page(T,n,''.join(cards[i:i+3]))); n+=1
P.append(page(T,n,'''<span class="kick">Semana tipo</span><h2>Ejemplo de semana</h2><table><tr><th>Día</th><th>Desayuno</th><th>Almuerzo</th><th>Cena</th></tr>
<tr><td>Lun</td><td>Avena con plátano</td><td>Pollo con arroz y ensalada</td><td>Sopa de verduras con pollo</td></tr>
<tr><td>Mar</td><td>Huevos con tomate</td><td>Lentejas guisadas</td><td>Tortilla de espinaca</td></tr>
<tr><td>Mié</td><td>Yogur con fruta</td><td>Bowl de atún</td><td>Quesadillas de pollo</td></tr>
<tr><td>Jue</td><td>Arepa con huevo</td><td>Lentejas (sobras)</td><td>Pescado al horno</td></tr>
<tr><td>Vie</td><td>Avena con plátano</td><td>Tacos de pavo</td><td>Sopa (sobras)</td></tr>
<tr><td>Sáb</td><td>Licuado de fruta</td><td>Frijoles con arroz y huevo</td><td>Libre</td></tr>
<tr><td>Dom</td><td>Huevos con tomate</td><td>Libre</td><td>Tortilla de espinaca</td></tr></table>
<div class="box">Usa la <b>lista de compras</b> del Planner para comprar todo de una vez el fin de semana.</div>'''))
render('recetario-30-dias',T,P)
