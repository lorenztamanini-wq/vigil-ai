---
title: "Checklist Conformità AI Act: 40 Punti Prima del 2 Agosto 2026"
slug: checklist-conformita-ai-act
primary_keyword: checklist conformità AI Act
secondary_keywords: [AI Act scadenza, come conformarsi AI Act, checklist AI Act, regolamento UE 1689]
meta_description: "Checklist operativa di 40 punti per la conformità al Regolamento UE 2024/1689 (AI Act), suddivisa per ruolo (DPO, CTO, Responsabile Compliance). Gratuita, pronta per il 2 agosto 2026."
author: Vigil AI Research Team
date: 2026-05-06
target_word_count: 2000
canonical_url: https://vigilaiact.com/it/blog/checklist-conformita-ai-act
lang: it
---

# Checklist Conformità AI Act: 40 Punti Prima del 2 Agosto 2026

Hai **103 giorni** (ad aprile 2026) prima che le obbligazioni principali del Regolamento UE 2024/1689 (AI Act) si applichino ai sistemi di intelligenza artificiale ad alto rischio. Questa **checklist conformità AI Act** fornisce 40 azioni concrete, suddivise per ruolo, così sai cosa compete al DPO, cosa all'ingegneria, cosa alla compliance. Nessun legalese, nessun riempitivo.

> **In sintesi:**
> - 40 punti in 5 fasi: inventario → classificazione → documentazione → controlli → monitoraggio
> - Suddivisi per ruolo: DPO, CTO / responsabile tecnico, Responsabile Compliance
> - Basati sul Regolamento (UE) 2024/1689 (AI Act)
> - Gratuiti, senza registrazione, senza telefonate commerciali
>
> Preferisci una prima scansione automatica? [Prova gratuitamente il nostro scanner →](https://vigilaiact.com/scanner?utm_source=blog&utm_medium=post&utm_campaign=checklist-it)

---

## Nota per il lettore in Svizzera e Ticino

L'AI Act è un regolamento dell'Unione Europea, ma la sua portata extraterritoriale (Articolo 2) si estende anche alle aziende svizzere e di altri paesi non-UE che:

- Immettono sistemi di IA sul mercato UE
- Mettono in servizio sistemi di IA nell'UE
- I cui output sono utilizzati nell'UE

In pratica: se la tua azienda ticinese vende a clienti tedeschi o italiani — o se un sistema che sviluppi produce risultati utilizzati in Italia — sei nel perimetro. Lo stesso principio di extraterritorialità che conosci dal GDPR.

---

## Date chiave — cosa si applica e quando

Fonti: Articoli 113 e 111 del Regolamento (UE) 2024/1689.

| Data | Cosa si applica |
|---|---|
| **1 ago 2024** | Entrata in vigore dell'AI Act |
| **2 feb 2025** | Pratiche di IA vietate (Articolo 5) |
| **2 ago 2025** | Obblighi per fornitori di modelli GPAI (Articoli 53-55) |
| **2 ago 2026** | **La maggior parte degli obblighi sui sistemi ad alto rischio** (questa è la tua scadenza) |
| **2 ago 2027** | Obblighi per IA ad alto rischio incorporata in prodotti coperti dalla legislazione armonizzata dell'Allegato I |

Se il tuo sistema è ad alto rischio e intendi immetterlo sul mercato UE o metterlo in servizio dopo il 2 agosto 2026, **si applica l'intero Capo III (Articoli 6-49)**: gestione del rischio, governance dei dati, documentazione tecnica (Allegato IV), registrazione, trasparenza, sorveglianza umana, accuratezza, robustezza, cibersicurezza.

---

## Come usare questa checklist

Tre modi:

1. **Copiala in Notion / Linear / Jira.** Assegna ogni punto a un ruolo. Monitora settimanalmente.
2. **Scorrila una volta e segna "N/A"** sui punti non applicabili, poi concentra l'attenzione sui "Sì, da fare".
3. **Usala come documento di briefing** per il consulente o per il legale interno — mostra esattamente dove sei e dove ti serve aiuto.

I punti sono raggruppati **per fase** (1-5) e **taggati per ruolo**:

- **[DPO]** — Data Protection Officer / Responsabile Privacy
- **[ENG]** — CTO / Responsabile Ingegneria / ML lead
- **[COMP]** — Responsabile Compliance / Chief Compliance Officer / Avvocato interno

---

## Fase 1 — Inventario (Settimana 1-2)

Non puoi essere conforme se non sai di cosa sei conforme. Parti da qui.

- [ ] **1. [COMP]** Elenca ogni strumento di IA di terze parti in uso in azienda (ChatGPT, Copilot, Claude, SaaS verticali con funzionalità IA, ecc.). Includi numero di licenze.
- [ ] **2. [COMP]** Elenca ogni sistema di IA sviluppato internamente (modelli addestrati, fine-tuned o integrati), compresi i prototipi in produzione.
- [ ] **3. [ENG]** Per ogni sistema interno documenta: scopo previsto, tipo di modello (o "rule-based"), fonte dei dati di addestramento, stato di deployment (prod, staging, prototipo).
- [ ] **4. [DPO]** Mappa quali sistemi di IA trattano dati personali. Incrocia con il tuo registro Art. 30 GDPR.
- [ ] **5. [COMP]** Identifica il "proprietario" interno di ogni sistema di IA — ogni sistema richiede una persona responsabile.
- [ ] **6. [ENG]** Classifica ogni sistema come: _fornitore_ (lo costruisci/modifichi e lo immetti sul mercato), _utilizzatore_ (usi un sistema di altri), o _entrambi_.
- [ ] **7. [COMP]** Segnala ogni sistema di IA che opera sul mercato UE o è destinato a esso. Anche sistemi non-UE possono rientrare per extraterritorialità (Art. 2).
- [ ] **8. [COMP]** Registra un'unica fonte di verità per l'inventario — formato tabellare, un solo proprietario, aggiornato settimanalmente.

**Scorciatoia:** lo [scanner gratuito di Vigil AI](https://vigilaiact.com/scanner?utm_campaign=checklist-fase1-it) copre inventario + classificazione per 3 sistemi in 5 minuti.

---

## Fase 2 — Classificazione (Settimana 2-3)

Per ogni sistema in inventario, rispondi: è vietato, ad alto rischio, a rischio limitato, o a rischio minimo?

- [ ] **9. [COMP]** Verifica ogni sistema rispetto all'Articolo 5 (pratiche vietate): punteggio sociale delle autorità pubbliche, identificazione biometrica in tempo reale in spazi pubblici per fini di contrasto, IA manipolativa che sfrutta vulnerabilità, riconoscimento delle emozioni in ambienti di lavoro/educativi, polizia predittiva basata solo su profilazione. Se un sistema ricade qui, **sospendine immediatamente l'uso**.
- [ ] **10. [COMP]** Applica il test del componente di sicurezza Art. 6(1): il sistema è un componente di sicurezza di un prodotto coperto dalla legislazione armonizzata dell'Allegato I (dispositivi medici, giocattoli, macchinari, automotive, ecc.)? Se sì → alto rischio.
- [ ] **11. [COMP]** Applica il test Allegato III Art. 6(2): il sistema ricade in uno degli 8 casi d'uso ad alto rischio (biometrica, infrastrutture critiche, istruzione, lavoro, servizi essenziali, contrasto, migrazione, giustizia)?
- [ ] **12. [COMP]** Applica l'esenzione Art. 6(3): un sistema Allegato III può non essere ad alto rischio se svolge compiti procedurali stretti, migliora un'attività umana già completata, rileva deviazioni da schemi decisionali, o svolge compiti preparatori. Documenta con cura — le autorità guarderanno.
- [ ] **13. [COMP]** Per i sistemi residui, verifica gli obblighi di trasparenza dell'Articolo 50 (rischio limitato: chatbot, deepfake, riconoscimento emozioni, categorizzazione biometrica, contenuti generati devono essere dichiarati).
- [ ] **14. [COMP]** Assegna a ogni sistema una classificazione finale.
- [ ] **15. [COMP]** Ottieni l'approvazione del legale prima di considerare le classificazioni definitive.

**Errore comune:** pensare che un sistema sia a rischio limitato perché "non stiamo facendo nulla di rischioso". Il test dell'Allegato III è basato sul caso d'uso, non sull'intento. Un sistema di screening dei CV è ad alto rischio anche se lo usi solo come filtro.

---

## Fase 3 — Documentazione (Settimana 3-8)

Per i sistemi ad alto rischio (ruolo fornitore), produci la documentazione tecnica Allegato IV. Per il ruolo utilizzatore si applicano obblighi diversi (più leggeri).

### Come fornitore di un sistema di IA ad alto rischio

- [ ] **16. [ENG + COMP]** Produci la documentazione tecnica Allegato IV in tutte le 10 sezioni richieste. Usa il nostro [template Allegato IV](https://vigilaiact.com/blog/annex-iv-documentation-template) come struttura di partenza.
- [ ] **17. [ENG]** Documenta il sistema di gestione del rischio (Articolo 9: processo iterativo continuo lungo tutto il ciclo di vita).
- [ ] **18. [ENG]** Documenta la governance dei dati (Articolo 10): provenienza dei dati di addestramento, criteri di qualità, esame del bias, disaggregazione demografica.
- [ ] **19. [ENG]** Documenta accuratezza, robustezza e cibersicurezza (Articolo 15).
- [ ] **20. [COMP]** Prepara la dichiarazione di conformità UE (Articolo 47) — pronta per firma dopo la revisione della documentazione.
- [ ] **21. [ENG]** Registra il sistema nella banca dati UE (Articolo 49, per i sistemi ad alto rischio dell'Allegato III).
- [ ] **22. [COMP]** Prepara le istruzioni per l'uso (Articolo 13) per l'utilizzatore.

### Come utilizzatore (deployer) di un sistema di IA ad alto rischio

- [ ] **23. [COMP]** Leggi le istruzioni per l'uso del fornitore. Definisci misure tecniche e di sorveglianza umana coerenti.
- [ ] **24. [ENG]** Assicurati che i dati di input siano rilevanti e rappresentativi (Art. 26(4)).
- [ ] **25. [DPO]** Se il deployment coinvolge dati personali, conduci una Data Protection Impact Assessment (DPIA) ex Art. 35 GDPR in aggiunta agli obblighi AI Act.
- [ ] **26. [COMP]** Conduci una Fundamental Rights Impact Assessment (Art. 27) se l'utilizzatore è un'autorità pubblica o fornisce servizi di interesse pubblico.
- [ ] **27. [ENG]** Abilita la registrazione automatica dei log (Art. 26(6)) e conservali almeno 6 mesi (o più secondo la normativa di settore).
- [ ] **28. [COMP]** Monitora il sistema in esercizio e sospendilo se presenta rischi per salute, sicurezza o diritti fondamentali (Art. 26(5)).
- [ ] **29. [COMP]** Informa le persone interessate quando sono soggette a decisioni che coinvolgono un sistema di IA ad alto rischio (Art. 26(11)).

### Lavoro GDPR parallelo

- [ ] **30. [DPO]** Aggiorna il registro Art. 30 GDPR per includere le attività di trattamento legate all'IA.
- [ ] **31. [DPO]** Aggiorna l'informativa privacy per rivelare le decisioni assistite da IA (Art. 13/14 GDPR + Art. 26(11) AI Act).
- [ ] **32. [DPO]** Rivedi separatamente le implicazioni dell'Art. 22 GDPR (decisione automatizzata) — l'AI Act non sostituisce il GDPR.

---

## Fase 4 — Controlli (Settimana 8-14)

Il Regolamento richiede misure tecniche e organizzative specifiche. Non sono opzionali.

- [ ] **33. [ENG]** Implementa misure di sorveglianza umana (Art. 14) — persone specifiche con autorità di override, pausa o reverse, formate nell'interpretare l'output.
- [ ] **34. [ENG]** Implementa logging ex Art. 12 — registrazioni automatiche degli eventi lungo il ciclo di vita, per identificare situazioni di rischio e facilitare il monitoraggio post-commercializzazione.
- [ ] **35. [ENG]** Implementa controlli di cibersicurezza ex Art. 15 — protezione contro alterazioni non autorizzate di input o output, attacchi avversariali, data poisoning.
- [ ] **36. [COMP]** Istituisci un sistema di gestione della qualità (Art. 17, solo fornitori) — politiche scritte su conformità regolatoria, progettazione, verifica, validazione, gestione dati, gestione rischi, monitoraggio post-market, segnalazione incidenti.
- [ ] **37. [COMP]** Nomina o conferma il **rappresentante autorizzato** se sei un fornitore non-UE che immette sistemi nell'UE (Art. 22). Rilevante per aziende svizzere.

---

## Fase 5 — Monitoraggio post-commercializzazione (continuo, dal deployment)

- [ ] **38. [ENG]** Implementa il piano di monitoraggio post-market ex Art. 72 — raccolta proattiva e analisi delle performance lungo tutta la vita del sistema.
- [ ] **39. [COMP]** Definisci il processo di segnalazione incidenti ex Art. 73 — gli incidenti gravi devono essere notificati alle autorità di vigilanza entro 15 giorni (tempi più stretti per fatalità).
- [ ] **40. [ENG + COMP]** Pianifica la revisione trimestrale di tutti i sistemi ad alto rischio: rivaluta il rischio, aggiorna la documentazione, registra le modifiche.

---

## Punteggio rapido — a che punto sei oggi?

Assegnati 1 punto per ogni item "fatto" o "confidentemente N/A":

- **0-10 punti:** non hai iniziato. Priorità: Fasi 1 e 2 questa settimana. Lo [scanner gratuito](https://vigilaiact.com/scanner?utm_campaign=checklist-basso-it) lo fa per te in 5 minuti.
- **11-20 punti:** hai l'inventario ma non la documentazione. Priorità: classifica i sistemi ad alto rischio e avvia la Fase 3.
- **21-30 punti:** sei a metà percorso. Priorità: completa l'Allegato IV e implementa la sorveglianza umana ex Art. 14.
- **31-40 punti:** stai bene. Priorità: consolida il monitoraggio Fase 5 e simula un audit interno prima di agosto.

---

## Costi e tempi reali

Sforzo atteso partendo oggi (aprile 2026) senza governance pregressa, per un'azienda con 5-10 sistemi di IA di cui 2-3 classificati ad alto rischio:

| Attività | Ore interne | Costo esterno (opzionale) |
|---|---|---|
| Fase 1 — Inventario + classificazione | 20-40 h | €0-€2k consulente |
| Fase 2 — Documentazione Allegato IV (per sistema ad alto rischio) | 40-100 h / sistema | €5k-€15k / sistema |
| Fase 3 — Allineamento GDPR + qualità | 20-40 h | €0-€3k |
| Fase 4 — Implementazione controlli | 30-80 h | €0-€10k |
| Fase 5 — Monitoraggio | 20-40 h | €0-€5k |
| **Totale** | **130-300 h** | **€5k-€35k per sistema ad alto rischio** |

La Valutazione Vigil AI da €199 copre le Fasi 1 e 2 (inventario, classificazione, bozza Allegato IV per fino a 10 sistemi) in circa 30 minuti del tuo tempo. Non sostituisce le Fasi 3-5, ma ti porta al 60-70% del percorso sulla parte più pesante.

---

## Domande frequenti

**L'AI Act si applica se siamo basati in Svizzera e non nell'UE?**

Sì se: (a) immetti sistemi di IA sul mercato UE, (b) l'output del tuo sistema è utilizzato nell'UE, o (c) sei un fornitore stabilito fuori UE il cui sistema produce risultati che interessano persone nell'UE (Art. 2). Fornitori non-UE devono nominare un rappresentante autorizzato (Art. 22). Per aziende ticinesi con clienti italiani o tedeschi, questo è praticamente sempre rilevante.

**Usare ChatGPT al lavoro fa scattare obblighi AI Act?**

Non automaticamente. Se usi ChatGPT per attività d'ufficio generali (scrittura, aiuto al codice, riassunti), sei un deployer di un sistema GPAI a basso rischio. Gli obblighi di trasparenza (Art. 50) possono applicarsi quando pubblichi contenuti generati dall'IA. OpenAI, come fornitore di GPT-4 / GPT-5, porta gli obblighi del fornitore ex Art. 53-55. Tuttavia, se costruisci un'applicazione ad alto rischio sopra ChatGPT (es. screening CV), la tua applicazione è un sistema ad alto rischio e ne diventi il fornitore.

**Quali sono le sanzioni?**

Tre livelli (Art. 99):
- Fino a **35M€ o 7% del fatturato annuo globale** — pratiche vietate (Art. 5)
- Fino a **15M€ o 3%** — gran parte degli altri obblighi
- Fino a **7,5M€ o 1%** — fornire informazioni errate alle autorità

PMI e startup beneficiano della proporzionalità (Art. 99(6)) — le sanzioni tengono conto di dimensione e sostenibilità economica.

**Serve un responsabile dedicato alla conformità IA?**

Il Regolamento non impone un titolo specifico, ma gli obblighi sono reali. Per aziende mid-market un assetto pratico: il DPO esistente copre GDPR + governance dati IA, il CTO o Responsabile Ingegneria copre la documentazione tecnica, il Responsabile Compliance (o frazionale) copre gestione qualità + reporting.

**Qual è il percorso conforme più economico per una PMI svizzera con 50 persone che usa ChatGPT + Copilot?**

Se entrambi sono usati per attività d'ufficio senza applicazioni ad alto rischio sopra:
1. Registrali nel tuo ROPA GDPR (30 min)
2. Aggiorna l'informativa privacy per rivelare l'uso dell'IA (30 min)
3. Aggiungi una policy aziendale sull'uso dell'IA per i dipendenti (2 h)
4. Conferma nessun caso d'uso ad alto rischio Allegato III (30 min — usa lo [scanner gratuito](https://vigilaiact.com/scanner?utm_campaign=checklist-economico-it))
5. Rivedi ogni 6 mesi

Totale: ~4 ore, €0. Gli obblighi pesanti scattano solo se costruisci o distribuisci qualcosa che si qualifica come ad alto rischio ex Allegato III.

**Vigil AI sostituisce un consulente di compliance?**

No. Vigil AI produce una prima bozza di classificazione e struttura Allegato IV. Per deployment nel settore pubblico, valutazione di conformità con organismi notificati, o programmi complessi di modelli interni, servono ancora consulenza legale e tecnica specialistica. Usa Vigil per il 70% che è uguale per tutti, poi spendi le ore del consulente sul 30% specifico per te.

---

**Prossimo passo:** [avvia la scansione gratuita](https://vigilaiact.com/scanner?utm_source=blog&utm_medium=post&utm_campaign=checklist-footer-it) — copre le Fasi 1 e 2 in 5 minuti. Se l'output è utile, la Valutazione da €199 genera la tua bozza Allegato IV.

_Tutti i riferimenti rimandano al [Regolamento (UE) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj). Contenuto educativo, non consulenza legale. Consulta un legale qualificato per decisioni regolatorie._
