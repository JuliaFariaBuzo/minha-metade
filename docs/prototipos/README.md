# Minha Metade — Gerador de protótipo Figma

## Instalação (Windows, Figma Desktop)

1. Extraia o ZIP. Abra o Figma Desktop e crie um arquivo Figma Design novo, com uma única página vazia. Não use FigJam.
2. Menu Figma > Plugins > Development > New plugin. Escolha Figma Design, nomeie `Minha Metade — Gerador UI` e salve em uma pasta local. Se houver opção de plugin sem interface / Run once, escolha-a; caso contrário, Custom UI também serve.
3. Abra a pasta que o Figma criou no VS Code. Copie o `code.js` deste ZIP para lá, substituindo o arquivo de mesmo nome (ou criando-o).
4. Abra o `manifest.json` criado pelo Figma. Copie seu ID. Use o conteúdo de `manifest-modelo.json` como base do `manifest.json`, substituindo o valor de `id` pelo ID real que você copiou. Não use o texto de exemplo como ID. Salve. Não precisa de `npm install` nem de compilar TypeScript.
5. Volte ao Figma. Menu Plugins > Development > Minha Metade — Gerador UI. Se o plugin não aparecer, use Plugins > Development > Import plugin from manifest e selecione o manifest.json que você acabou de salvar.
6. O plugin cria as três páginas automaticamente. Para visualizar o protótipo, selecione a tela Página inicial ou Você foi convidado! e clique em Present/Play. As interações são simulações de navegação.

## Conteúdo

- 01 — Identidade e Design System: marca vetorial provisória, seis estilos de cor, quatro estilos tipográficos, onze componentes nativos e três wireframes de exemplo.
- 02 — Público e Administrador: 4 telas públicas e 12 telas de administração desktop (1440 × 1024).
- 03 — Participante Mobile: 6 telas (390 × 844).

São 22 telas de alta fidelidade, mais três painéis de identidade, componentes e wireframes. O limite de três páginas evita a restrição do plano Starter em arquivos de equipe. O layout usa formas e textos nativos editáveis, botões com Auto Layout e componentes principais no design system. As telas usam elementos independentes editáveis; não há vinculação universal a instâncias ou estilos. A versão mobile administrativa, os wireframes restantes, os grids e as variantes detalhadas devem ser refinados manualmente.

## Limites e segurança

O plugin não acessa a rede, MySQL, GitHub ou credenciais. Os nomes, frases, status, links e códigos são exemplos. Formulários, autenticação, sorteio, recuperação de senha, cópia e exclusão são representações visuais; apenas os botões de navegação com destino configurado têm interação. A recuperação de senha administrativa é uma proposta ainda não implementada. O plugin recusa arquivos não vazios e evita gerar novamente no mesmo arquivo concluído. Caso falhe parcialmente, execute em outro arquivo novo.

Validação: sintaxe JavaScript conferida com `node --check`; não executado dentro do Figma real. A disponibilidade de Poppins/Inter depende das fontes do editor; há alternativas automáticas. O contador final informa quantas conexões de protótipo foram criadas e quantas falharam.
