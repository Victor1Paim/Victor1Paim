// Cardápios de eventos. Fonte: propostas do Barra Deck (preços confirmados pelo cliente em 30/12/2026, válidos para eventos no clube).
window.MINIMO = 30;
const ACOMP = ['Arroz branco'];
const BELLE = 'Creme Belle Rouge: creme de baunilha com geleia caseira de frutas vermelhas';
const BASE = ['Água com e sem gás', 'Sucos', 'Refrigerante normal e zero'];
const EQ = ['Garçons', 'Cozinheiro', 'Copeiro'];
window.CARDAPIOS = [
  { id: 'cafe', grupo: 'manha', nome: 'Café da Manhã', frase: 'Frutas, pães, salgados e bolo para começar o dia.', preco: { sem: 50 }, equipe: EQ,
    bebidas: ['Água com e sem gás', 'Sucos de caju e manga', 'Refrigerante normal e zero', 'Mate', 'Nescau', 'Iogurte', 'Café com leite'], alcool: null,
    partes: [['Cardápio', ['Banana, melancia e abacaxi', 'Salada de frutas', '3 tipos de salgados fritos', '2 tipos de salgados assados', 'Mini sanduíche', 'Pão de queijo', 'Pão francês e pão de forma', 'Queijo e presunto', 'Bolo', 'Cuscuz de tapioca com leite condensado']]] },
  { id: 'coquetel', grupo: 'festa', nome: 'Coquetel', frase: 'Canapés, salgados e mini empratados servidos em volante.', preco: { sem: 139, com: 159, open: 194 }, equipe: EQ, bebidas: BASE, alcool: 'Chopp',
    partes: [['Entrada', ['Mix de frios: salaminho, queijo muçarela temperado e azeitona', 'Mini ceviche']],
      ['Antepastos', ['Canapé Atlântico: salmão, cream cheese, limão siciliano e sal rosa', 'Canapé do Porto: bacalhau desfiado no azeite', 'Canapé Provençal: creme de alho-poró com parmesão']],
      ['Salgados fritos', ['Empanado de camarão com molho bechamel', 'Croquete do Alemão com mostarda e mel', 'Bolinho de bacalhau com azeite e alho marinado', 'Quibe com molho de hortelã e iogurte', 'Coxinha com molho barbecue']],
      ['Salgados assados', ['Folhado de bacon com ameixa', 'Meia-lua de damasco']],
      ['Mini empratados', ['Risoto de funghi com filé mignon', 'Bacalhau à portuguesa', 'Cremoso do Mar: creme de baroa com camarão']], ['Sobremesa', [BELLE]]] },
  { id: 'boteco', grupo: 'festa', nome: 'Boteco', frase: 'Petiscos, fritos e mini empratados com cara de bar carioca.', preco: { sem: 119, com: 139, open: 174 }, equipe: EQ, bebidas: BASE, alcool: 'Cerveja Original e cachacinha no barril',
    partes: [['Entrada e petiscos', ['Caldinho de feijão com torresmo e cebolinha', 'Pastelzinho de carne e queijo', 'Linguicinha artesanal acebolada', 'Isca de frango', 'Bolinho de feijoada com pimenta caseira']],
      ['Clássicos fritos', ['Bolinho de bacalhau', 'Torresmo Barra Deck', 'Croquete do Alemão com mostarda amarela', 'Coxinha de costela com barbecue', 'Dadinho de tapioca com melaço']],
      ['Sobremesa', ['Pudim de leite', 'Brigadeiro gourmet na tacinha']]],
    escolhas: [
      { id: 'mini', nome: 'Mini empratados', max: 3, itens: ['Mini escondidinho de carne-seca com queijo coalho', 'Arroz de costelinha com couve', 'Bobó de camarão', 'Feijão tropeiro especial Barra Deck'] },
      { id: 'esp', nome: 'Especial de boteco', max: 2, itens: ['Espetinho de carne com molho à campanha e farofinha', 'Espetinho misto com molho à campanha e farofinha', 'Mini sanduíche de pernil com cebola roxa e barbecue', 'Mini pão de alho com calabresa acebolada'] }] },
  { id: 'churrasco', grupo: 'almoco', nome: 'Churrasco Barra Deck', frase: 'Nove cortes na brasa, com churrasqueiro no evento.', preco: { sem: 129, com: 149, open: 184 }, equipe: ['Churrasqueiro', ...EQ], bebidas: BASE, alcool: 'Chopp',
    partes: [['Entrada', ['Pão de alho', 'Linguicinha toscana fatiada com limão', 'Coxinha', 'Croquete do Alemão', 'Kibe', 'Mix de frios: azeitona, queijo temperado e salaminho']],
      ['Na brasa', ['Picanha', 'Ancho', 'Maminha', 'Fraldinha grill', 'Miolo da alcatra', 'Costelinha suína', 'Toscana', 'Drumet', 'Coração']],
      ['Acompanhamentos', [...ACOMP, 'Feijão tropeiro com torresmo', 'Salada de maionese', 'Mix de folhas nobres', 'Molho à campanha', 'Farofa']], ['Sobremesa', ['Doce de banana com sorvete']]] },
  { id: 'feijoada', grupo: 'almoco', nome: 'Feijoada Barra Deck', frase: 'Completa, com petiscos de entrada e laranja.', preco: { sem: 109, com: 129, open: 164 }, equipe: EQ, bebidas: BASE, alcool: 'Cerveja Original e cachacinha no barril',
    partes: [['Petiscos de entrada', ['Caldinho de feijão', 'Anel de cebola', 'Torresmo', 'Linguicinha frita acebolada', 'Isca de frango']],
      ['Principais', ['Feijoada', 'Torresmo', ...ACOMP, 'Molho à campanha', 'Couve à mineira', 'Salada', 'Farofa', 'Laranja']], ['Sobremesa', ['Creme Clássico Barra Deck: creme de baunilha com chocolate e raspas de meio amargo']]] },
  { id: 'almoco1', grupo: 'almoco', nome: 'Almoço 1', frase: 'Frango, peixe e escalopinho ao molho madeira.', preco: { sem: 105, com: 125, open: 160 }, equipe: EQ, bebidas: BASE, alcool: 'Cerveja Original',
    partes: [['Entrada', ['Mix de salgadinhos: 3 tipos fritos e 1 assado', 'Canapés (1 tipo)']],
      ['Principais', ['Frango em cubinhos acebolado com teriyaki', 'Peixe empanado com parmesão ralado', 'Escalopinho ao molho madeira com champignon']],
      ['Acompanhamentos', [...ACOMP, 'Arroz com brócolis', 'Salada tropical', 'Salada de legumes no azeite', 'Salada de maionese']], ['Sobremesa', ['Pudim']]] },
  { id: 'almoco2', grupo: 'almoco', nome: 'Almoço 2', frase: 'Quatro principais, com bacalhau à portuguesa.', preco: { sem: 119, com: 139, open: 174 }, equipe: EQ, bebidas: BASE, alcool: 'Cerveja Original',
    partes: [['Entrada', ['Mix de salgadinhos: 3 tipos fritos e 1 assado', 'Canapés (1 tipo)']],
      ['Principais', ['Frango grelhado com molho de ervas finas', 'Peixe grelhado com molho de alcaparras e camarão', 'Escalopinho ao molho madeira com champignon', 'Bacalhau à portuguesa']],
      ['Acompanhamentos', [...ACOMP, 'Arroz com brócolis', 'Arroz à piamontese', 'Purê de mandioquinha', 'Salada de aipo', 'Cuscuz marroquino', 'Salada de legumes no azeite', 'Salada tropical']], ['Sobremesa', [BELLE]]] },
  { id: 'mar', grupo: 'almoco', nome: 'Almoço do Mar', frase: 'Paella, arroz de polvo, peixe e bacalhau.', preco: { sem: 134, com: 154, open: 189 }, equipe: EQ, bebidas: BASE, alcool: 'Cerveja Original',
    partes: [['Entrada', ['Croquete de camarão', 'Croquete de bacalhau', 'Empanado de camarão', 'Bolinho de bacalhau', 'Mini ceviche']],
      ['Principais', ['Paella', 'Peixe grelhado com molho de alcaparras e camarão', 'Arroz de polvo', 'Bacalhau à portuguesa']],
      ['Acompanhamentos', [...ACOMP, 'Purê de mandioquinha', 'Salada de aipo', 'Salada de legumes no azeite']], ['Sobremesa', [BELLE]]] },
  { id: 'especial', grupo: 'almoco', nome: 'Almoço Especial Barra Deck', frase: 'Picadinho, rabada e costela gaúcha.', preco: { sem: 124, com: 144, open: 179 }, equipe: EQ, bebidas: BASE, alcool: 'Cerveja Original',
    partes: [['Entrada', ['Coxinha', 'Croquete do Alemão', 'Empanado de camarão', 'Bolinho de bacalhau', 'Panelinha de filezinho mignon acebolado com anel de cebola e teriyaki']],
      ['Principais', ['Grelhado de sobrecoxa desossada com molho de laranja', 'Picadinho de carne com ovo e banana empanada', 'Rabada com batata e agrião', 'Costela gaúcha com molho de ervas e aipim na manteiga']],
      ['Acompanhamentos', [...ACOMP, 'Arroz biro-biro', 'Purê de mandioquinha', 'Mix de folhas nobres', 'Tabule leve com hortelã e limão siciliano', 'Salpicão de frango com batata palha artesanal']], ['Sobremesa', [BELLE]]] },
  { id: 'grelhados', grupo: 'almoco', nome: 'Grelhados Barra Deck', frase: 'Filé mignon, fraldinha, peixe e frango na grelha.', preco: { sem: 129, com: 149, open: 184 }, equipe: EQ, bebidas: BASE, alcool: 'Cerveja Original',
    partes: [['Entrada', ['Coxinha', 'Croquete do Alemão', 'Empanado de camarão', 'Bolinho de bacalhau', 'Panelinha de filezinho mignon acebolado com anel de cebola e teriyaki']],
      ['Principais', ['Sobrecoxa desossada com molho de laranja', 'Peixe à la belle meunière', 'Filé mignon com lascas de alho', 'Fraldinha grill com molho de ervas e batata noisette']],
      ['Acompanhamentos', [...ACOMP, 'Arroz biro-biro', 'Purê de batata rústica com parmesão', 'Mix de legumes grelhados', 'Mix de folhas nobres', 'Salpicão de frango com batata palha artesanal']], ['Sobremesa', [BELLE]]] },
];
// Ordem na página: os 4 primeiros ficam maiores no computador
const ORDEM = ['coquetel', 'churrasco', 'boteco', 'feijoada', 'mar', 'grelhados', 'especial', 'almoco2', 'almoco1', 'cafe'];
window.CARDAPIOS.sort((a, b) => ORDEM.indexOf(a.id) - ORDEM.indexOf(b.id));
