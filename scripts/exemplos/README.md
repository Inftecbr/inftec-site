# Lojas de exemplo da Vitrine

As páginas em `public/exemplos` são feitas pelo próprio sistema da Vitrine, com 21 lojas inventadas (`lojas.mjs`): três modelos para cada tipo de negócio. O site da SaleFast abre as mesmas páginas.

Para refazer depois de mudar uma loja ou o visual da Vitrine:

1. Na pasta `inftec.vitrine`, rode `npm install` e `npm run build`.
2. Nesta pasta do site, rode `VITRINE=../inftec.vitrine node scripts/exemplos/gerar.mjs`.

O comando também refaz a lista de modelos usada pela página da Vitrine (`src/features/vitrine/modelos.json`).

`exemplo.js`, `exemplo.css`, `fotos` e `telas` são feitos à mão; o resto é refeito pelo comando. Em `telas` fica o alto de cada loja em 910 por 560 pontos, fotografado com o navegador em 1300 por 800, sem a barra de exemplo. A SaleFast tem uma cópia delas e da lista de modelos: mudou aqui, copie para lá.

## Busca e filtros

As páginas não têm servidor, então a busca roda no navegador (`busca.js`), com as mesmas peças de tela da Vitrine.

- `lojas.mjs`: os produtos, com os campos do cadastro. Um filtro só aparece quando algum produto tem o campo preenchido.
- `catalogo.mjs`: a busca e os filtros de cada tipo de negócio. Repete as regras do `inftec-core` (`FilterDefinitions.cs` e `SiteCatalog.cs`); mudou lá, mude aqui.
- `enderecos.mjs`: troca os endereços da Vitrine pelos das páginas paradas, e os botões de contato e a "Área restrita" por um aviso.
- `navegador.js`: liga tudo isso na página.

Para as marcas não baterem com as fotos, as dos carros e das motos são inventadas.

## Fotos

Gratuitas para uso comercial, pela [licença do Unsplash](https://unsplash.com/license), conferida na página de cada uma em 26 e 28/12/2026. Marcas e placas foram apagadas.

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
- `casa-noturna`: [Arthur BAUDRY](https://unsplash.com/photos/4vioYQ9Nn9Y)
- `casa-gramado`: [Salman Saqib](https://unsplash.com/photos/WaC-JFfF21M)
- `casa-patio`: [Salvo Media LLC](https://unsplash.com/photos/ylzGfY-xzBY)
- `apto-madeira`: [arquivo no Unsplash](https://images.unsplash.com/photo-1758448511322-8bfc73daf606)
- `casa-vista`: [arquivo no Unsplash](https://images.unsplash.com/photo-1758565811176-ccd94357a844)
- `apto-claro`: [arquivo no Unsplash](https://images.unsplash.com/photo-1759691555285-74005fcf3ddf)
- `casa-lago`: [Avi Werde](https://unsplash.com/photos/hHz4yrvxwlA)
- `sobrado-branco`: [Felix](https://unsplash.com/photos/P21wf6KAykw)
- `apto-sol`: [Danilo Rios](https://unsplash.com/photos/AgK_XAqSbfk)
- `apto-sacada`: [Huy Nguyen](https://unsplash.com/photos/QGxBeUDkeWk)
- `studio-verde`: [Minh Pham](https://unsplash.com/photos/OtXADkUh3-I)
- `apto-sofa`: [Collov Home Design](https://unsplash.com/photos/SrioT6tdWII)
- `suv-cinza`: [Hyundai Motor Group](https://unsplash.com/photos/h8MDN-Rhi_Y)
- `suv-praia`: [Hyundai Motor Group](https://unsplash.com/photos/bUTvtouPmSU)
- `suv-grafite`: [Hyundai Motor Group](https://unsplash.com/photos/37-uFwiQLwY)
- `suv-azul`: [Michail Dementiev](https://unsplash.com/photos/2Mg29ahUawo)
- `suv-verde`: [Hyundai Motor Group](https://unsplash.com/photos/WSqivhqBjeo)
- `jipe-preto`: [Quilia](https://unsplash.com/photos/yDekvyZ52dU)
- `classico-creme`: [Wesley Tingey](https://unsplash.com/photos/2fBqe0w7bx8)
- `esportivo-branco`: [Erik Mclean](https://unsplash.com/photos/ZRns2R5azu0)
- `sedan-prata`: [Luke Marcelo](https://unsplash.com/photos/_uzxVd_DOm4)
- `cupe-prata`: [Josh Berquist](https://unsplash.com/photos/_4sWbzH5fp8)
- `cupe-branco`: [Peter Broomfield](https://unsplash.com/photos/m3m-lnR90uM)
- `esportivo-laranja`: [Robin LE MEE](https://unsplash.com/photos/TuIHNAFRRTY)
- `cafe-verde`: [Volkan Olmez](https://unsplash.com/photos/SvMlXH_eW6o)
- `cafe-creme`: [Gijs Coolen](https://unsplash.com/photos/Ka2rq2tQgzY)
- `cafe-farol`: [luke mehlhorn](https://unsplash.com/photos/uIcTqWa2DiI)
- `cafe-branca`: [Leon Seierlein](https://unsplash.com/photos/VcBMbn7KXHQ)
- `cafe-couro`: [Devon Beard](https://unsplash.com/photos/sS-7I28I0Gc)
- `cafe-preta`: [Rohan Krishnan](https://unsplash.com/photos/4BdKONZyg7I)
- `esportiva-amarela`: [Max Itin](https://unsplash.com/photos/7GeprSfVqLQ)
- `esportiva-preta`: [arquivo no Unsplash](https://images.unsplash.com/photo-1763244737839-220b4cd0259e)
- `esportiva-vermelha`: [Kirill Petropavlov](https://unsplash.com/photos/f_gCjlNcVWo)
- `eletrica-laranja`: [Harley-Davidson](https://unsplash.com/photos/eeTJKC_wz34)
- `esportiva-azul`: [Zac Wolff](https://unsplash.com/photos/Ptx8G07I6xI)
- `moto-serra`: [Duncan Adler](https://unsplash.com/photos/uIFtaLA0URU)
- `cadeira-laranja`: [Atikah Akhtar](https://unsplash.com/photos/XJptUS8nbhs)
- `instrumentos`: [Katarzyna Zygnerska](https://unsplash.com/photos/98eodnv1abo)
- `radiografia`: [Jonathan Borba](https://unsplash.com/photos/v_2FRXEba94)
- `modelo-dente`: [Jonathan Borba](https://unsplash.com/photos/W9YEY6G8LVM)
- `consultorio-vista`: [Sam Moghadam](https://unsplash.com/photos/I-kDEBUMAaQ)
- `sorriso`: [Kamal Hoseinianzade](https://unsplash.com/photos/RCQnbyQsnUg)
- `dentista-explica`: [Caroline LM](https://unsplash.com/photos/m-4tYmtLlI)
- `sala-espera`: [Amy Vosters](https://unsplash.com/photos/pxOQ-P97sA8)
- `recepcao-verde`: [Petr](https://unsplash.com/photos/HuWm7malJ18)
- `medica`: [Alexandr Podvalny](https://unsplash.com/photos/tE7_jvK-_YU)
- `ultrassom`: [Elen Sher](https://unsplash.com/photos/ZL-xUYvkaKM)
- `estetoscopio-roxo`: [anita shirmohamadi](https://unsplash.com/photos/XBX9DepYQYQ)
- `ultrassom-painel`: [Elen Sher](https://unsplash.com/photos/nbU4xF3YUbw)
- `ultrassom-sala`: [Elen Sher](https://unsplash.com/photos/UjaXMJbDNM4)
- `ultrassom-imagem`: [Elen Sher](https://unsplash.com/photos/oY30DsKnP38)
- `estetoscopio-mesa`: [Markus Frieauff](https://unsplash.com/photos/IJ0KiXl4uys)
- `fisio-sala`: [Nightingale Home nurse](https://unsplash.com/photos/4e017fuMeXE)
- `fisio-elastico`: [Sincerely Media](https://unsplash.com/photos/mvHuY-t4QII)
- `fisio-halter`: [Sincerely Media](https://unsplash.com/photos/inoZpsBQRqk)
- `fisio-ombro`: [Sincerely Media](https://unsplash.com/photos/wGFibXDQlBI)
- `fisio-aparelho`: [Nightingale Home nurse](https://unsplash.com/photos/qMQ1gvgMrd0)
- `fisio-bastao`: [Sincerely Media](https://unsplash.com/photos/LYn0koTX-oo)
- `fisio-mao`: Sincerely Media, [arquivo no Unsplash](https://images.unsplash.com/photo-1645005512788-71110dc23393)
- `fisio-braco`: [Sincerely Media](https://unsplash.com/photos/CexT3n-04iw)
- `pilates-estudio`: [Maverick Frame](https://unsplash.com/photos/GQuXJnv4t60)
- `pilates-parede`: [Caroline Badran](https://unsplash.com/photos/m56-PAdMhM0)
- `pilates-halter`: [Juls P](https://unsplash.com/photos/lB6lbkbe1XA)
- `fisio-costas`: [Toa Heftiba](https://unsplash.com/photos/a9pFSC8dTlo)
- `sistema-mesa`: [arquivo no Unsplash](https://images.unsplash.com/photo-1664575602276-acd073f104c1)
- `sistema-grafico`: [Lukas Blazek](https://unsplash.com/photos/mcSDtbWXUZU)
- `sistema-painel`: [Carlos Muza](https://unsplash.com/photos/hpjSkU2UYSU)
- `caixa-balcao`: [SumUp](https://unsplash.com/photos/X9ONq8pARiU)
- `caixa-tablet`: [SumUp](https://unsplash.com/photos/PtK80l2KTzQ)
- `caixa-toque`: [Simon Kadula](https://unsplash.com/photos/-gkndM1GvSA)
- `agenda-balcao`: [arquivo no Unsplash](https://images.unsplash.com/photo-1758556549027-879615701c61)
- `agenda-tablet`: [Blake Wisz](https://unsplash.com/photos/Xn5FbEM9564)
- `agenda-pagamento`: [Clay Banks](https://unsplash.com/photos/qW_k6x5OfRc)
