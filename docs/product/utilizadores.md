# Utilizadores e identidade

Papéis no código: `MEMBER_ROLES` em `@pww/shared` (`member`, `explorer`, `field_researcher`, `organization`,
`partner`, `operations`).

## Tipos de utilizador

### Member

Criar conta · construir perfil · explorar descobertas públicas · consultar oportunidades · submeter descobertas ·
participar na comunidade · usar o assistente de IA · consultar histórico.

### Explorer

Membro activo em pesquisas e missões: candidatar-se a missões · executar pesquisas · recolher evidências · submeter
resultados · acompanhar pagamentos · construir reputação · receber reconhecimento.

### Field Researcher

Explorador com credenciais/competências específicas para missões que exigem investigação presencial, entrevistas,
verificação documental, recolha estruturada de dados ou representação autorizada em eventos.

### Business / Organization

Perfil institucional · publicar e financiar missões · acompanhar resultados · receber relatórios · consultar descobertas
autorizadas · contactar membros pelos mecanismos permitidos · criar parcerias.

### Partner

Parceiros estratégicos, académicos, institucionais, tecnológicos ou operacionais: programas de investigação, eventos,
formação, mobilização de comunidades, financiamento, expansão territorial.

### Administrator / Operations

Gestão de utilizadores, missões e parceiros · aprovação de descobertas · verificação de evidências · pagamentos ·
disputas · moderação · auditoria e segurança.

## Member Identity

Formato do identificador: **`PWW-ANG-000128`** — `ANG` identifica o país de registo (Angola); o sistema suporta outros
países (`MEMBER_COUNTRY_CODE`). Implementado em `formatMemberRef`/`parseMemberRef` (`@pww/shared`) com contador
atómico em `core.counters`.

Cada membro pode ter: identificador único · nome · fotografia · QR Code · perfil público configurável · categoria de
participação · estado da conta (`pending`, `active`, `suspended`, `revoked`) · histórico de contribuições ·
competências · credenciais e qualificações confirmadas.

### Cartão digital

O QR Code abre uma **página pública de verificação** que mostra apenas informação autorizada: identificador, nome ou
nome público, fotografia (se autorizada), estado de membro e credenciais activas.
**Nunca** dados privados, contactos pessoais ou histórico confidencial.

### Credenciais de missão

Ser membro **não** significa estar autorizado a representar a organização. Para missões e eventos há credenciais
temporárias com: missão · papel · entidade organizadora · validade · autorizações específicas. Têm de poder ser
suspensas ou revogadas.

### Welcome Kit

Cartão físico · credencial de explorador · caderno · t-shirt · autocolantes · guia de participação · carta de
boas-vindas. Oferecido a membros seleccionados, exploradores activos, representantes e participantes de programas
especiais. **Nunca** exigir a compra do kit para entrar ou participar.
