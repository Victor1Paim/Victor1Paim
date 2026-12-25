from base import *
T='Rutina Express 10 min'
P=[cover('Rutina<br>Express','Versión de 10 minutos del Reto 30 Días para los días con poco tiempo','10','minutos · 3 niveles','3 rutinas express <i>•</i> Rutina de 5 min <i>•</i> Sin equipos')]
P.append(page(T,2,'''<span class="kick">Cómo usarla</span><h2>Cuando el día se complica</h2>
<p>Hay días en que no tienes 20 o 30 minutos. En vez de saltarte el día, haz la versión express: <b>10 minutos</b> con los mismos ejercicios del reto, en tu nivel.</p>
<h3>Reglas simples</h3><ul><li>Úsala en lugar del entrenamiento del día (A, B o C), no además de él.</li><li>Formato: 4 ejercicios × <b>40 segundos</b> de trabajo y 20 segundos de pausa. Haz <b>2 vueltas</b> (8 minutos) + 2 minutos de calentamiento.</li><li>Usa la versión de tu nivel. Si la técnica empeora, baja un nivel.</li><li>Termina con 1 minuto de estiramiento si puedes.</li></ul>
<h3>Calentamiento de 2 minutos (siempre)</h3><ul><li>Marcha en el lugar moviendo los brazos: 40 s</li><li>Círculos de hombros y de cadera: 40 s</li><li>10 sentadillas lentas sin peso: 40 s</li></ul>
<div class="warn">'''+DISC+'</div>'))
def rut(letra,nome,ex,n):
    rows=''.join(f'<tr><td><b>{i+1}</b></td><td>{e[0]}</td><td>{e[1]}</td><td>{e[2]}</td><td>{e[3]}</td></tr>' for i,e in enumerate(ex))
    return page(T,n,f'<span class="kick">Express {letra}</span><h2>{nome}</h2><p>2 vueltas · 40 s de trabajo · 20 s de pausa entre ejercicios · 60 s entre vueltas.</p><table><tr><th>#</th><th>Estación</th><th>Nivel 1</th><th>Nivel 2</th><th>Nivel 3</th></tr>{rows}</table><div class="box"><b>Técnica:</b> movimientos controlados, 2 segundos para ir y 2 para volver. Suelta el aire en el esfuerzo. Nunca contengas la respiración.</div>')
P.append(rut('A','Parte de arriba y abdomen',[('Empujar','Flexión inclinada en silla','Flexión con rodillas apoyadas','Flexión de brazos'),('Brazos y hombros','Fondos en silla','Fondos en silla','Flexión pike'),('Espalda','Superman','Superman','Superman'),('Abdomen','Bicho muerto','Bicho muerto','Plancha alta')],3))
P.append(rut('B','Piernas y abdomen',[('Piernas','Sentadilla libre','Zancada hacia atrás','Sentadilla búlgara'),('Glúteos','Puente de glúteos','Puente a una pierna','Puente a una pierna'),('Lateral','Plancha lateral (rodillas)','Plancha lateral','Plancha lateral'),('Abdomen','Bicho muerto','Bicho muerto','Bicho muerto')],4))
P.append(rut('C','Cuerpo completo',[('Cardio','Jumping jacks sin salto (paso lateral)','Escalador lento','Burpee sin salto'),('Empujar','Flexión inclinada en silla','Flexión con rodillas apoyadas','Flexión de brazos'),('Piernas','Sentadilla libre','Sentadilla libre','Sentadilla búlgara'),('Core','Plancha alta (rodillas)','Plancha alta','Plancha alta')],5))
P.append(page(T,6,'''<span class="kick">Plan B del plan B</span><h2>Rutina de 5 minutos</h2>
<p>¿Ni 10 minutos? Haz esto y cuenta el día. Moverte un poco es mejor que no moverte.</p>
<table><tr><th>Minuto</th><th>Qué hacer</th></tr><tr><td>1</td><td>Marcha en el lugar + círculos de hombros</td></tr><tr><td>2</td><td>Sentadillas a tu ritmo (versión de tu nivel)</td></tr><tr><td>3</td><td>Flexiones de tu nivel, con pausas si las necesitas</td></tr><tr><td>4</td><td>Puente de glúteos</td></tr><tr><td>5</td><td>Plancha 20 s + estiramiento de piernas y pecho</td></tr></table>
<h3>¿Cuándo usar cada una?</h3><table><tr><th>Tienes</th><th>Haz</th></tr><tr><td>20–30 min</td><td>El entrenamiento normal del día del reto</td></tr><tr><td>10 min</td><td>La Express de la misma letra (A, B o C)</td></tr><tr><td>5 min</td><td>La rutina de 5 minutos</td></tr><tr><td>Día de descanso</td><td>Descansa o camina 20 minutos</td></tr></table>
<div class="box">Si usas la Express más de 2 veces por semana, revisa tu horario: tal vez entrenar temprano o dividir en dos bloques de 10 minutos te funcione mejor.</div>'''))
render('rutina-express-10-min',T,P)
