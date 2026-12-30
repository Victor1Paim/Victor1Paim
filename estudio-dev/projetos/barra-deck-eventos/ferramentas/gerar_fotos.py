"""Fotos ilustrativas dos cardápios de eventos que ainda não têm foto real. Uso: python3 ferramentas/gerar_fotos.py [id...]"""
import base64, io, json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
SAIDA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets/img/cardapios')
ESTILO = (' Photorealistic professional food photography for a premium Brazilian restaurant buffet. 45-degree angle, food filling most of the frame, '
          'warm evening light, shallow depth of field, rich appetizing detail, dark wooden table, brown and copper tones. Realistic buffet portions, not overly styled. '
          'No text, no labels, no logos, no hands, no people.')
PRATOS = {
 'cafe': 'Brazilian breakfast buffet: sliced watermelon, pineapple and bananas, pão de queijo, French bread rolls, a simple cake, cheese and ham slices, coffee with milk.',
 'almoco1': 'Beef escalopes in glossy madeira wine sauce with sliced mushrooms in a ceramic serving dish, white rice and broccoli rice beside it.',
 'grelhados': 'Grilled filet mignon medallions with golden garlic slivers and grilled flank steak with herb sauce and small round noisette potatoes, grilled vegetables on the side.',
 'especial': 'Brazilian picadinho de carne (diced beef stew) with a fried egg and breaded fried banana, beside a dish of slow-cooked beef ribs with buttered cassava.',
 'feijoada': 'Brazilian feijoada in a black clay pot, with white rice, sautéed collard greens, farofa, orange slices and crispy pork rinds in small bowls around it.',
 'churrasco': 'Brazilian barbecue on a wooden board: sliced medium-rare picanha with fat cap, sausages, chicken drumettes, pork ribs, garlic bread, bowl of vinaigrette salsa and farofa.',
 'boteco': 'Brazilian bar snacks: small glasses of black bean soup with crispy pork rind and chives, small fried pastéis, salt cod fritters, tapioca cheese cubes with molasses, lime wedges.',
}
def um(k):
    corpo = json.dumps({'model': 'gpt-image-2', 'prompt': PRATOS[k] + ESTILO, 'size': '1536x1024', 'quality': 'medium'}).encode()
    r = urllib.request.Request('https://api.openai.com/v1/images/generations', corpo, {'Content-Type': 'application/json', 'Authorization': 'Bearer ' + os.environ.get('OPENAI_API_KEY', 'proxy')})
    try:
        d = json.load(urllib.request.urlopen(r, timeout=200))
        im = Image.open(io.BytesIO(base64.b64decode(d['data'][0]['b64_json']))).convert('RGB').resize((960, 640))
        im.save(f'{SAIDA}/{k}.webp', quality=80); return k, 'ok'
    except Exception as e: return k, repr(e)[:200]
ids = sys.argv[1:] or [k for k in PRATOS if not os.path.exists(f'{SAIDA}/{k}.webp')]
with ThreadPoolExecutor(7) as ex: print(list(ex.map(um, ids)))
