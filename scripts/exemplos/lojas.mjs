/**
 * As seis lojas de exemplo da Vitrine. Empresas, pessoas, marcas de veículos, telefones e registros são inventados.
 * `campos` usa os mesmos campos do cadastro de produtos do SaleFast: é deles que saem os filtros e os dados de cada página.
 */
const produto = (code, name, category, priceAmount, fotos, campos, highlight = null, priceNote = null) => ({
  code, name, category, priceAmount, fotos, campos, highlight, priceNote,
})

/** O nome de cada campo no cadastro, na ordem em que ele aparece. */
const IMOVEL = {
  rooms: 'Quartos, suítes e vagas', area: 'Área construída', neighborhood: 'Bairro', city: 'Cidade', state: 'Estado', deal: 'Finalidade',
  bathrooms: 'Banheiros', amenities: 'Características', condo_fee: 'Condomínio', financing: 'Aceita financiamento', street: 'Rua',
}
const CARRO = {
  model: 'Marca, modelo e versão', year_mileage: 'Ano e quilometragem', drivetrain: 'Câmbio, combustível e cor', options: 'Opcionais', trade_in: 'Aceita troca',
}
const MOTO = { model: 'Marca, modelo e cilindrada', year_mileage: 'Ano e quilometragem', brakes: 'Partida e freios', trade_in: 'Aceita troca' }
const DENTISTA = { purpose: 'Para que serve', duration: 'Duração da consulta', professional: 'Dentista responsável e registro', insurance: 'Convênios' }
const CLINICA = { specialty: 'Especialidade', professional: 'Médico responsável e registro', duration: 'Duração', insurance: 'Convênios' }
const SOFTWARE = { audience: 'Para quem é', features: 'Recursos incluídos', trial: 'Teste grátis', setup_time: 'Prazo de implantação' }

const [HELENA, CAIO] = ['Dra. Helena Prado, CRO-SP 00000', 'Dr. Caio Mendes, CRO-SP 00001']
const [RENATO, LIVIA, OTAVIO] = ['Dr. Renato Lima, CRM-SP 000000', 'Dra. Lívia Rocha, CRM-SP 000001', 'Dr. Otávio Reis, CRM-SP 000002']

export const LOJAS = [
  {
    slug: 'imobiliaria', nome: 'Imobiliária', segment: 'real_estate', style: 'classic', item: ['imóvel', 'imóveis'], campos: IMOVEL,
    empresa: 'Vila Sol Imóveis', titulo: 'A casa certa começa por uma boa conversa',
    texto: 'Casas, apartamentos e terrenos escolhidos de perto pela nossa equipe.', contato: 'Quero visitar',
    cores: ['#006b4f', '#c9f26b', '#eaf5ef'],
    buscas: ['Casa com piscina até 900 mil', 'Apartamento para alugar em Campinas', 'Studio mobiliado'],
    produtos: [
      produto('IM-0142', 'Casa com piscina e jardim', 'Casa', 890000, ['casa-piscina', 'casa-piscina-2'],
        { rooms: '3 quartos, 1 suíte e 2 vagas', area: '180 m²', neighborhood: 'Taquaral', city: 'Campinas', state: 'SP', deal: 'Venda', bathrooms: '3', amenities: 'Piscina, Churrasqueira, Quintal', financing: 'Sim', street: 'Rua das Acácias' },
        'O jardim fica ao lado da piscina, a duas quadras da escola.'),
      produto('IM-0139', 'Apartamento com sacada no Cambuí', 'Apartamento', 420000, ['apto-branco'],
        { rooms: '2 quartos e 1 vaga', area: '68 m²', neighborhood: 'Cambuí', city: 'Campinas', state: 'SP', deal: 'Venda', bathrooms: '1', amenities: 'Varanda, Elevador, Aceita animais', condo_fee: 'R$ 620 por mês', financing: 'Sim', street: 'Rua Holanda' }),
      produto('IM-0135', 'Sobrado com piscina', 'Casa', 1150000, ['sobrado'],
        { rooms: '4 quartos, 2 suítes e 3 vagas', area: '240 m²', neighborhood: 'Santa Mônica', city: 'Uberlândia', state: 'MG', deal: 'Venda', bathrooms: '4', amenities: 'Piscina, Varanda, Churrasqueira', financing: 'Sim' }),
      produto('IM-0141', 'Apartamento com sala iluminada', 'Apartamento', 2400, ['apto-branco-2'],
        { rooms: '2 quartos e 1 vaga', area: '74 m²', neighborhood: 'Cambuí', city: 'Campinas', state: 'SP', deal: 'Aluguel', bathrooms: '2', amenities: 'Mobiliado, Elevador, Aceita animais', condo_fee: 'R$ 540 por mês' }, null, 'por mês'),
      produto('IM-0137', 'Studio mobiliado', 'Studio', 1650, ['studio'],
        { rooms: '1 quarto e 1 vaga', area: '32 m²', neighborhood: 'Centro', city: 'Campinas', state: 'SP', deal: 'Aluguel', bathrooms: '1', amenities: 'Mobiliado, Ar-condicionado', condo_fee: 'R$ 380 por mês' }, null, 'por mês'),
      produto('IM-0128', 'Apartamento perto do parque', 'Apartamento', 610000, ['apto-vista'],
        { rooms: '3 quartos, 1 suíte e 2 vagas', area: '96 m²', neighborhood: 'Campolim', city: 'Sorocaba', state: 'SP', deal: 'Venda', bathrooms: '2', amenities: 'Varanda, Elevador, Academia', condo_fee: 'R$ 890 por mês', financing: 'Sim' }),
      produto('IM-0133', 'Terreno em área aberta', 'Terreno', 310000, ['terreno'],
        { area: '360 m²', neighborhood: 'Tibery', city: 'Uberlândia', state: 'MG', deal: 'Venda' }),
    ],
  },
  {
    slug: 'carros', nome: 'Loja de carros', segment: 'automobile_sales', style: 'modern', item: ['carro', 'carros'], campos: CARRO,
    empresa: 'Rota 9 Seminovos', titulo: 'Seminovos com história conferida',
    texto: 'Todos os carros passam por laudo antes de entrar no nosso pátio.', contato: 'Agendar test drive',
    cores: ['#17191d', '#ff7f1f', '#f5f3f0'],
    buscas: ['Hatch até 80 mil', 'Automático com teto solar', 'Carro a partir de 2020'],
    produtos: [
      produto('CR-0218', 'Aurora Lince 1.6 turbo 2021', 'Hatch', 107900, ['hatch-vermelho'],
        { model: 'Aurora Lince 1.6 turbo', year_mileage: '2021, 42.000 km', drivetrain: 'Automático, flex, vermelho', options: 'Bancos de couro, Câmera de ré', trade_in: 'Sim, com avaliação na loja' }, 'As revisões estão em dia, e os pneus são novos.'),
      produto('CR-0215', 'Boreal Duna de sete lugares 2022', 'SUV', 189900, ['suv'],
        { model: 'Boreal Duna 3.8', year_mileage: '2022, 31.000 km', drivetrain: 'Automático, gasolina, preto', options: 'Sete lugares, Teto solar, Câmera de ré', trade_in: 'Sim, com avaliação na loja' }),
      produto('CR-0211', 'Vértice Prime executivo 2021', 'Sedã', 136900, ['sedan'],
        { model: 'Vértice Prime 2.0', year_mileage: '2021, 38.000 km', drivetrain: 'Automático, flex, cinza', options: 'Teto solar, Bancos de couro' }),
      produto('CR-0209', 'Aurora Puma 2.0 com teto solar 2015', 'Hatch', 77900, ['hatch-preto'],
        { model: 'Aurora Puma 2.0', year_mileage: '2015, 88.000 km', drivetrain: 'Manual, gasolina, preto', options: 'Teto solar', trade_in: 'Sim, com avaliação na loja' }),
      produto('CR-0220', 'Boreal Serra clássica 1995', 'Picape', 98900, ['picape'],
        { model: 'Boreal Serra 4.9', year_mileage: '1995, 146.000 km', drivetrain: 'Manual, gasolina, vermelho' }),
      produto('CR-0206', 'Vértice Coupé esportivo 2016', 'Cupê', 139900, ['cupe'],
        { model: 'Vértice Coupé 3.0', year_mileage: '2016, 64.000 km', drivetrain: 'Automático, gasolina, azul', options: 'Bancos de couro, Câmera de ré', trade_in: 'Sim, com avaliação na loja' }),
    ],
  },
  {
    slug: 'motos', nome: 'Loja de motos', segment: 'motorcycle_sales', style: 'modern', item: ['moto', 'motos'], campos: MOTO,
    empresa: 'Duas Rodas Garage', titulo: 'Sua próxima moto já está pronta para rodar',
    texto: 'Revisadas, com documentação em dia e garantia da loja.', contato: 'Conhecer a moto',
    cores: ['#151517', '#ff4433', '#f4f2f1'],
    buscas: ['Scooter até 20 mil', 'Moto com freios ABS', 'Street até 30 mil'],
    produtos: [
      produto('MT-0087', 'Corisco Classic com pintura refeita', 'Custom', 43900, ['moto-custom'],
        { model: 'Corisco Classic, 750 cc', year_mileage: '2017, 21.000 km', brakes: 'Partida elétrica', trade_in: 'Sim, moto ou carro' }, 'A pintura e o banco foram refeitos neste ano.'),
      produto('MT-0085', 'Trovão Naked 2022 com ABS', 'Street', 49900, ['moto-street'],
        { model: 'Trovão Naked, 799 cc', year_mileage: '2022, 15.000 km', brakes: 'Partida elétrica, Freios ABS', trade_in: 'Sim, moto ou carro' }),
      produto('MT-0082', 'Veleta City com baú', 'Scooter', 18500, ['scooter-laranja'],
        { model: 'Veleta City, 155 cc', year_mileage: '2021, 8.000 km', brakes: 'Partida elétrica, Freios ABS' }),
      produto('MT-0080', 'Trovão Road para a estrada', 'Street', 28900, ['moto-naked'],
        { model: 'Trovão Road, 649 cc', year_mileage: '2019, 24.000 km', brakes: 'Partida elétrica, Freios ABS' }),
      produto('MT-0079', 'Veleta Retrô azul', 'Scooter', 15900, ['scooter-azul'],
        { model: 'Veleta Retrô, 149 cc', year_mileage: '2018, 12.000 km', brakes: 'Partida elétrica e a pedal', trade_in: 'Sim, moto ou carro' }),
      produto('MT-0076', 'Veleta Retrô vermelha', 'Scooter', 13900, ['scooter-vermelha'],
        { model: 'Veleta Retrô, 125 cc', year_mileage: '2016, 18.000 km', brakes: 'Partida elétrica e a pedal' }),
    ],
  },
  {
    slug: 'dentista', nome: 'Dentista', segment: 'dental_clinic', style: 'elegant', item: ['tratamento', 'tratamentos'], campos: DENTISTA,
    empresa: 'Clínica Prado', titulo: 'Cuidar do sorriso pode ser tranquilo',
    texto: 'Tratamentos explicados com calma, do primeiro contato ao retorno.', contato: 'Marcar avaliação',
    cores: ['#0a5563', '#ffb79f', '#e8f3f4'], semPreco: 'Valor na avaliação',
    buscas: ['Clareamento', 'Ortodontia pelo Dental Mais'], responsavel: HELENA,
    produtos: [
      produto('OD-0031', 'Clareamento dental', 'Estética', null, ['consultorio'],
        { purpose: 'Clareia os dentes com acompanhamento', duration: 'Sessões de 60 minutos', professional: HELENA, insurance: 'Particular' }, 'Antes do clareamento, a dentista avalia a sensibilidade e a saúde da gengiva.'),
      produto('OD-0028', 'Aparelho e alinhadores', 'Ortodontia', null, ['alinhador'],
        { purpose: 'Corrige a posição dos dentes', duration: 'Avaliação de 40 minutos', professional: CAIO, insurance: 'Dental Mais, Sorriso Saúde, Particular' }),
      produto('OD-0024', 'Implante', 'Implante', null, ['implante'],
        { purpose: 'Repõe um dente perdido', duration: 'Primeira consulta de 50 minutos', professional: CAIO, insurance: 'Particular' }),
      produto('OD-0019', 'Limpeza e prevenção', 'Prevenção', null, ['limpeza'],
        { purpose: 'Remove o tártaro e orienta o cuidado em casa', duration: '45 minutos', professional: HELENA, insurance: 'Dental Mais, Sorriso Saúde, Particular' }),
    ],
  },
  {
    slug: 'clinica', nome: 'Clínica', segment: 'clinic', style: 'elegant', item: ['atendimento', 'atendimentos'], campos: CLINICA,
    empresa: 'Vitalis Saúde', titulo: 'Atendimento médico com tempo para ouvir',
    texto: 'Consultas e exames no mesmo lugar, com horário marcado.', contato: 'Marcar consulta',
    cores: ['#bd4420', '#ffc9a3', '#fbf0e8'], semPreco: 'Valor com a equipe',
    buscas: ['Consulta de cardiologia', 'Exame pelo Vida Mais'], responsavel: RENATO,
    produtos: [
      produto('CL-0012', 'Consulta de cardiologia', 'Consulta', null, ['recepcao'],
        { specialty: 'Cardiologia', professional: RENATO, duration: '40 minutos', insurance: 'Vida Mais, Bem Cuidar, Particular' }, 'Traga exames anteriores e a lista de remédios em uso.'),
      produto('CL-0015', 'Eletrocardiograma', 'Exame', null, ['estetoscopio'],
        { specialty: 'Cardiologia', professional: RENATO, duration: '20 minutos', insurance: 'Vida Mais, Bem Cuidar, Particular' }),
      produto('CL-0009', 'Consulta de dermatologia', 'Consulta', null, ['sala-exame'],
        { specialty: 'Dermatologia', professional: LIVIA, duration: '30 minutos', insurance: 'Bem Cuidar, Particular' }),
      produto('CL-0004', 'Check-up', 'Consulta', null, ['checkup'],
        { specialty: 'Clínica geral', professional: OTAVIO, duration: '50 minutos', insurance: 'Particular' }),
    ],
  },
  {
    slug: 'software', nome: 'Software', segment: 'saas', style: 'classic', item: ['plano', 'planos'], campos: SOFTWARE,
    empresa: 'Balcão Sistemas', titulo: 'A loja inteira em um sistema só',
    texto: 'Estoque, vendas e nota fiscal para quem não tem tempo a perder.', contato: 'Pedir demonstração',
    cores: ['#2443e6', '#ffd34e', '#eef1ff'],
    buscas: ['Plano com financeiro', 'Teste grátis até 200 reais'],
    produtos: [
      produto('SW-0001', 'Plano Essencial', 'Assinatura', 147, ['tela-azul'],
        { audience: 'Empresas com até 3 usuários', features: 'Vendas, Estoque, Nota fiscal', trial: '14 dias', setup_time: '5 dias úteis' }, 'O cadastro de produtos pode ser importado de uma planilha.', 'por mês'),
      produto('SW-0002', 'Plano Gestão', 'Assinatura', 297, ['tela-verde'],
        { audience: 'Empresas com até 10 usuários', features: 'Vendas, Estoque, Nota fiscal, Financeiro, Relatórios', trial: '14 dias', setup_time: '10 dias úteis' }, null, 'por mês'),
      produto('SW-0003', 'Plano Rede', 'Assinatura', 797, ['tela-roxa'],
        { audience: 'Redes com até 50 usuários', features: 'Vendas, Estoque, Nota fiscal, Financeiro, Relatórios, Integração com bancos', setup_time: '20 dias úteis' }, null, 'por mês'),
    ],
  },
]
