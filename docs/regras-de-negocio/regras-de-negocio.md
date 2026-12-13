# Regras de negócio — Minha Metade

**Versão:** 0.1 — consolidação para revisão

## 1. Regras consolidadas

| ID | Regra de negócio |
|---|---|
| RN01 | Um administrador pode criar e gerenciar vários eventos; cada evento pertence a um administrador. |
| RN02 | Cada evento deve possuir uma senha de acesso. |
| RN03 | A quantidade prevista de participantes deve ser positiva e par. |
| RN04 | Cada par disponibilizado para seleção deve possuir exatamente duas frases complementares. |
| RN05 | Antes da abertura, o total de frases do evento deve ser igual à quantidade prevista de participantes. |
| RN06 | Cada inscrição pode receber somente uma frase no evento. |
| RN07 | Uma frase incorporada a um evento não pode ser atribuída a mais de uma inscrição naquele evento. |
| RN08 | Uma mesma frase da biblioteca pode ser reutilizada em eventos diferentes. |
| RN09 | Novos sorteios só podem ocorrer em eventos abertos. |
| RN10 | O administrador não pode consultar resultados individuais pelo painel ou pela API administrativa. |
| RN11 | O participante só pode consultar a própria frase mediante token individual válido. |
| RN12 | Pares e frases incorporados ao evento não podem ser alterados ou removidos após a abertura do sorteio. |
| RN13 | A seleção deve incorporar pares completos, nunca apenas uma das metades. |
| RN14 | A atribuição do sorteio deve ocorrer em uma transação no banco de dados. |
| RN15 | Pares públicos podem ser utilizados por todos os administradores. |
| RN16 | Administradores podem criar seus próprios pares personalizados. |
| RN17 | Pares personalizados são privados por padrão. |
| RN18 | Somente o proprietário pode consultar, editar ou solicitar a exclusão de seus pares privados na biblioteca. Isso não impede o participante autorizado de receber uma frase incorporada a seu evento. |
| RN19 | Um evento pode combinar pares públicos e privados de seu administrador. |
| RN20 | Um mesmo par da biblioteca pode ser reutilizado em diferentes eventos. |
| RN21 | Adicionar um par ao evento deve incorporar automaticamente suas duas frases, sem duplicar o mesmo par no evento. |
| RN22 | Alterações na biblioteca não devem modificar o texto das frases já incorporadas aos eventos. |
| RN23 | Somente o responsável pela plataforma pode manter a biblioteca pública; inicialmente por script controlado. |

## 2. Regras complementares propostas

| ID | Regra de negócio |
|---|---|
| RN24 | O código de compartilhamento de cada evento deve ser único. |
| RN25 | Uma inscrição não exige conta, e-mail ou senha pessoal; exige nome, autorização de acesso ao evento e token individual para operações privadas. |
| RN26 | O número de inscrições não deve superar a quantidade prevista de participantes; a verificação deve ser segura em acessos simultâneos. |
| RN27 | Ao atribuir a última frase, o evento deve passar para CONCLUIDO. |
| RN28 | Novas inscrições só são aceitas quando o evento estiver ABERTO e possuir capacidade. |
| RN29 | A frase atribuída deve pertencer ao mesmo evento da inscrição e ao par selecionado nesse evento. |
| RN30 | Repetir a solicitação de sorteio com o mesmo token deve retornar a atribuição existente, sem consumir nova frase. |
| RN31 | A exclusão de recursos não deve deixar registros órfãos nem comprometer a integridade de eventos históricos. A política definitiva de exclusão permanece pendente. |
| RN32 | O token individual permite consultar um resultado existente após a conclusão ou encerramento, enquanto o evento e a inscrição estiverem disponíveis. |
| RN33 | Um evento encerrado não poderá receber novas inscrições nem novos sorteios. |

## 3. Estados do evento

| Estado | Significado | Transições previstas |
|---|---|---|
| RASCUNHO | Evento em configuração. | ABERTO, após validação. |
| ABERTO | Inscrições e sorteios autorizados. | CONCLUIDO ao esgotar frases; ENCERRADO por ação administrativa. |
| CONCLUIDO | Todas as frases atribuídas. | ENCERRADO por ação administrativa. |
| ENCERRADO | Evento finalizado, sem novos sorteios. | Nenhuma reabertura prevista no MVP. |

## 4. Limitações e decisões pendentes

- Um sorteio por inscrição não garante um sorteio por pessoa real. Nome e senha coletiva não comprovam identidade. Códigos individuais de convite poderão ser uma melhoria futura.
- O proprietário da infraestrutura pode consultar o banco; o sigilo definido aplica-se à interface e à API administrativa.
- Definir política de exclusão de contas e eventos, arquivamento de pares e retenção de dados.
- Definir como o participante recebe e guarda seu token e o comportamento em caso de perda.
- As regras complementares RN24–RN33 e as transições detalhadas são propostas para validação antes da implementação.
