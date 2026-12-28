# Lojas de exemplo da Vitrine

As páginas em `public/exemplos` são feitas pelo próprio sistema da Vitrine, com seis lojas inventadas (`lojas.mjs`). O site da SaleFast abre as mesmas páginas.

Para refazer depois de mudar uma loja ou o visual da Vitrine:

1. Na pasta `inftec.vitrine`, rode `npm install` e `npm run build`.
2. Nesta pasta do site, rode `VITRINE=../inftec.vitrine node scripts/exemplos/gerar.mjs`.

`exemplo.js`, `exemplo.css` e `fotos` são feitos à mão; o resto é refeito pelo comando.

## Busca e filtros

As páginas não têm servidor, então a busca roda no navegador (`busca.js`), com as mesmas peças de tela da Vitrine.

- `lojas.mjs`: os produtos, com os campos do cadastro. Um filtro só aparece quando algum produto tem o campo preenchido.
- `catalogo.mjs`: a busca e os filtros de cada tipo de negócio. Repete as regras do `inftec-core` (`FilterDefinitions.cs` e `SiteCatalog.cs`); mudou lá, mude aqui.
- `enderecos.mjs`: troca os endereços da Vitrine pelos das páginas paradas, e os botões de contato e a "Área restrita" por um aviso.
- `navegador.js`: liga tudo isso na página.

Para as marcas não baterem com as fotos, as dos carros e das motos são inventadas.

## Fotos

Gratuitas para uso comercial, pela [licença do Unsplash](https://unsplash.com/license), conferida na página de cada uma em 26 e 28/12/2026. Marcas e placas foram apagadas. As telas de software são desenhos nossos.

- `casa-piscina`: [Frames For Your Heart](https://unsplash.com/photos/mR1CIDduGLc)
- `casa-piscina-2`: [Frames For Your Heart](https://unsplash.com/photos/2d4lAQAlbDA)
- `apto-branco`: [Pierre Châtel-Innocenti](https://unsplash.com/photos/gxyeia7Syuk)
- `apto-branco-2`: [Patrick Perkins](https://unsplash.com/photos/3wylDrjxH-E)
- `sobrado`: [Ярослав Алексеенко](https://unsplash.com/photos/_TPTXZd9mOo)
- `studio`: [deborah cortelazzi](https://unsplash.com/photos/gREquCUXQLI)
- `apto-vista`: [Michal GADEK](https://unsplash.com/photos/Noq6-wTyiv8)
- `terreno`: [Danil Zakhvatkin](https://unsplash.com/photos/btymU4qcgug)
- `hatch-vermelho`: [Adam Stefanca](https://unsplash.com/photos/hdMSxGizchk)
- `suv`: [Hyundai Motor Group](https://unsplash.com/photos/8kcsgLDAETg)
- `sedan`: [Dextar Studio](https://unsplash.com/photos/eHtx6vo-Pwc)
- `hatch-preto`: [Robert Haverly](https://unsplash.com/photos/ZhEnFcHO0es)
- `picape`: [Evan Middleton](https://unsplash.com/photos/HVoco6yUXCU)
- `moto-custom`: [nick mercer](https://unsplash.com/photos/v0smCPnCisc)
- `moto-street`: [Gijs Coolen](https://unsplash.com/photos/-5rcxih1e44)
- `scooter-laranja`: [Claudio Schwarz](https://unsplash.com/photos/EDY1KzDP0a4)
- `scooter-azul`: [Ruslan Bardash](https://unsplash.com/photos/xRdZIt66FSE)
- `moto-naked`: [lucas Favre](https://unsplash.com/photos/WN1VT_5Ww1E)
- `consultorio`: [Benyamin Bohlouli](https://unsplash.com/photos/e7MJLM5VGjY)
- `alinhador`: [Harold Hisona](https://unsplash.com/photos/uTUsnv_UCSQ)
- `implante`: [Katarzyna Zygnerska](https://unsplash.com/photos/eHwRLpfHSKY)
- `limpeza`: [Harold Hisona](https://unsplash.com/photos/VCC5Vc0X2F8)
- `recepcao`: [Martha Dominguez de Gouveia](https://unsplash.com/photos/nMyM7fxpokE)
- `estetoscopio`: [Hush Naidoo Jade](https://unsplash.com/photos/yo01Z-9HQAw)
- `sala-exame`: [charlesdeluvio](https://unsplash.com/photos/S5meg_j_W1U)
- `checkup`: [National Cancer Institute](https://unsplash.com/photos/NFvdKIhxYlU)
- `cupe`: [Grahame Jenkins](https://unsplash.com/photos/p7tai9P7H-s)
- `scooter-vermelha`: [Anastasiia Tarasova](https://unsplash.com/photos/wlQDgb79UAk)
