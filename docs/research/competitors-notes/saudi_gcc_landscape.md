# Saudi Arabia / GCC Landscape for AI-Driven Network Operations and Proactive CX (Qablak's home market)

Research date: 2026-12-07. About 19 tool calls (web search plus a few page fetches). Most findings come from search-result summaries. The pages actually opened and read are the stc-hosted copy of the CST user-rights regulation and the TelecomTV Zain KSA interview. CST pages (cst.gov.sa) refused connections from this environment (ECONNREFUSED), so CST figures are taken from search snippets and are marked as such. Treat anything marked "(snippet)" as needing a check of the primary page.

## Q1. What have Saudi operators and GCC peers announced on autonomous networks, AIOps, proactive care, agentic AI (2023–2026), and with which vendors?

### Takeaway
Every Saudi MNO now has a public AI or autonomous-network programme, each tied to a big vendor. stc works with Huawei: ICNMaster/FaultSpirit core-network O&M targeting AN L4, plus service-driven RAN optimisation. Mobily works with Ericsson: LEAP 2025 and LEAP 2026 MoUs targeting L4 "in key scenarios", plus in-house fault agents. Zain KSA launched an AI CoE in 2026, and its commercial chief says the goal is to avoid customer care altogether. Most of this work is network-domain (NOC/core/RAN) and vendor-locked. None of it publicly closes the loop from subscriber-level detection to auto-compensation to proactive customer messaging, which is the gap Qablak would fill. GCC peers (e&, Ooredoo, Zain Kuwait, Omantel) are further along on agentic AI, with vendors such as Amdocs, Google Cloud and Huawei.

### Cited Findings
**stc (Saudi Arabia)**
- stc group and Huawei launched an O&M solution to move stc's core network toward Autonomous Networks Level 4. It centres on ICNMaster, an O&M orchestration platform built on 3GPP MDAF standards, with real-time topology, cross-domain correlation, anomaly detection and closed-loop automation. — [Zawya press release](https://www.zawya.com/en/press-release/companies-news/stc-group-launch-advanced-o-and-m-solution-to-enhance-network-automation-and-operational-efficiency-p9uzxyrk). A TechAfrica News page dates the launch 17 June 2026, but its dating looks inconsistent, so the exact date is unverified: [TechAfrica News](https://techafricanews.com/2026/06/17/stc-group-and-huawei-launch-ai-powered-autonomous-network-l4-operations-platform/)
- ICNMaster includes "FaultSpirit", which supports faster alarm diagnosis *and complaint resolution* using a knowledge base and reasoning, and "NOCMate", a knowledge platform for standards and vendor documentation. (snippet) — [TechAfrica News](https://techafricanews.com/?p=80510)
- stc and Huawei launched a "service-driven network intelligent optimization platform" in the Central Region. It automates optimisation of voice and data services by targeting customer experience on the mobile network (date not confirmed from snippet). — [Saudi Gazette](https://saudigazette.com.sa/article/655271/BUSINESS/stc-Huawei-launch-first-service-driven-network-intelligent-optimization-platform-in-central-region)
- At LEAP 2025 (Feb 2025) stc unveiled "stc.AI", the group's AI platform, plus "AI-powered agentic solutions" for the Saudi market, which are enterprise-facing. — [TradeArabia](https://www.tradearabia.com/News/293261/stc-unveils-AI-powered-agentic-solutions-for-Saudi-market); [Arab News](https://www.arabnews.com/node/2590754/amp)
- stc partnered with Shaffra, an AI-employees startup in the stc InspireU Advanced accelerator, to bring "AI Employees" to Saudi enterprises. — [Intelligent CIO](https://intelligentcio.com/me/?p=112593)
- stc and HUMAIN: center3 (stc's data-centre/infrastructure subsidiary) signed a connectivity framework with HUMAIN (Oct 2025). It then signed an MoU for an AI data-centre JV, HUMAIN 51% and stc 49% (Dec 2025), which was extended six months from 18 June 2026. LEAP 2026 announcements focused on data centres, connectivity and go-to-market. Nothing about network or CX agents. — [Zawya](https://www.zawya.com/en/press-release/companies-news/humain-and-center3-sign-framework-agreement-to-connect-the-kingdoms-ai-ambitions-e4neaggn); [Argaam](https://www.argaam.com/en/article/articledetail/id/1866924); [Mubasher](https://english.mubasher.info/news/4628815/stc-extends-MoU-agreement-with-HUMAIN-for-AI-joint-venture/); [Zawya LEAP 2026](https://www.zawya.com/en/press-release/companies-news/stc-group-concludes-leap-2026-participation-with-strategic-partnerships-478054)

**Mobily**
- Ericsson and Mobily signed an MoU at LEAP 2025 (Feb 2025) to explore intent-driven autonomous networks using AI and automation. — [Arab News](https://www.arabnews.pk/node/2589785); [Zawya](https://www.zawya.com/en/business/technology-and-telecom/ericsson-mobily-pen-agreement-at-leap-2025-to-drive-digital-ecosystem-vlsgyuty)
- At LEAP 2026 (Feb 2026) Ericsson and Mobily signed a further MoU "supporting Mobily's ambition to reach Level 4 network autonomy in key scenarios". Use cases are operations automation, self-healing, optimisation and energy management across Mobily's **multi-vendor** network. — [Zawya](https://www.zawya.com/en/press-release/ericsson-and-mobily-sign-mou-at-leap-2026-to-advance-autonomous-networks-operations-473821); [Ericsson press release](https://www.ericsson.com/en/press-releases/5/2026/mobily-advances-autonomous-networks-with-ai); [Developing Telecoms (AI-RAN + L4)](https://developingtelecoms.com/telecom-business/operator-news/20759-mobily-taps-ericsson-for-ai-rans-and-level-4-network-autonomy.html)
- Counterpoint lists Mobily among Ericsson's AN L4 operator engagements, alongside KDDI, Telstra and DNB. — [Counterpoint](https://counterpointresearch.com/en/reports/autonomous-network-level-4-from-operational-automation-to-commercial-intelligence)
- Mobily has internal AI tools reported as an "MBB Fault Agent" and "FBB AI KASHIF" (fixed broadband). The article could not be opened (403), so details are unverified. — [telecoms.com](https://www.telecoms.com/automation/mobily-s-ai-driven-journey-to-autonomous-networks)

**Zain KSA**
- Zain KSA launched an AI Center of Excellence (June 2026) to embed AI across operations, tied to Saudi Arabia's "Year of AI" 2026 and an "AI-first operating model". — [Zain KSA](https://sa.zain.com/en/all-news/zain-ksa-launches-ai-center-excellence-line-%E2%80%98year-ai%E2%80%99)
- Zain KSA and Cisco signed an MoU (Jul 2025) on AI infrastructure and GPU-as-a-Service. This is not network operations. — [RCR Wireless](https://rcrwireless.com/20250718/ai-infrastructure/zain-cisco-ai-ifra)
- TelecomTV interview, 9 Jul 2026, with CCO Tiago Rocha da Silva. Zain KSA wants AI to predict faults and churn and act before customers reach out. His stated goal is "avoiding customer care altogether". Customers not affected by an issue may not need to be told. Problems are detected in near-real-time and fixed automatically or routed to staff. No vendors named. Illustrative example: care resolution cut from about 3 minutes to 20 seconds (not a reported result). — [TelecomTV](https://www.telecomtv.com/content/ai/how-zain-ksa-is-becoming-an-ai-native-telco-55842)

**Salam, MVNOs**
- Etihad Salam signed an MoU with Quality Business Solutions (QBS) to co-develop "Salam CX", described as an Arabic-first AI customer-experience platform (date not confirmed from snippet). — [Zawya](https://www.zawya.com/en/press-release/companies-news/etihad-salam-and-quality-business-solutions-sign-strategic-mou-to-co-develop-arabic-first-ai-cx-platform-salam-cx-fzdgv31j)
- Lebara KSA (MVNO on Mobily) is repositioning beyond its expat base. Lebara was named a CST Customer Experience Award 2025 winner alongside stc (snippet, announced May 2026). — [Mobile World Live](https://www.mobileworldlive.com/lebara-ksa-pivots-to-redefine-role-as-mvno/); [CST news](https://www.cst.gov.sa/en/media-center/news/N2026050601)
- Virgin Mobile KSA and Friendi are owned by Beyond ONE, which was named "Best MVNO in the Middle East" (Telecom Review). — [Saudi Gazette](https://saudigazette.com.sa/article/666082/business/beyond-one-ksa-named-best-mvno-in-the-middle-east-at-the-telecom-review-excellence-awards)
- No AI/network-ops announcements were found for Red Sea Mobile, Virgin or Lebara.

**GCC peers**
- e& UAE and TM Forum published a blueprint (22 Jun 2026, DTW Ignite) targeting AN L4 by 2030 and L5 beyond 2030. Its pillars include cross-domain intelligence, AI-native vendor-agnostic operations, agentic/open-source enablement, and closed-loop automation. — [e& news](https://www.eand.com/en/news/22-06-26-eand-tm-strategic-blueprint.html); [PDF](https://www.eand.com/content/dam/eand/assets/docs/general/blueprint-for-network-transformation-in-the-ai-era.pdf)
- e& UAE has reportedly deployed Amdocs AI agents across customer care, retail and network operations (monitoring, fault management), reported Jul 2026. A secondary report says subscriber agents act on billing, usage and network telemetry to resolve issues; its ARPU figures look like projections. — [Computer Weekly](https://www.computerweekly.com/news/366636180/UAEs-e-enterprise-brings-Amdocs-and-Nvidia-AI-into-live-telco-operations); [Renascence](https://www.renascence.io/news/6427/e-and-uae-deploys-amdocs-ai-agents-across-care-retail-and-network-ops); [Daily AI World, lower reliability](https://dailyaiworld.com/blogs/uae-embeds-agentic-ai-mobile-broadband-carrier-grade-agent)
- e& presented a "human-centred AI" CX vision at GITEX (17 Oct 2025). — [e&](https://www.eand.com/en/news/17-oct-25-eand-unveils-a-human-centred-aI-vision-shaping-the-customer-experience.html)
- Ooredoo Qatar renewed its Google Cloud deal to bring agentic AI (Gemini Enterprise) into operations. Ooredoo Kuwait has deployed AN L4 use cases in RAN fault management and energy optimisation. Ooredoo Oman is a champion of TM Forum catalyst C26.0.973 (agentic AI, packet-core fault management at L4). (snippets) — [Gulf Business](https://gulfbusiness.com/en/2026/telecoms/a-new-digital-powerhouse-how-ai-could-transform-telecom-networks-across-the-middle-east/); [TM Forum](https://inform.tmforum.org/research-and-analysis/proofs-of-concept/level-4-autonomy-starts-with-showing-the-value/)
- Zain Kuwait received TM Forum autonomous-network validations and deployed a Huawei "RAN Agent". Zain Bahrain's OneCX launched voice AI agents with Voysera. (snippets) — [Mobile World Live](https://www.mobileworldlive.com/?p=517782); [News of Bahrain](https://www.newsofbahrain.com/business/132896.html)
- Omantel has an "AgenticOps" governance-first approach (TM Forum piece) and a TM Forum "NeuroNOC" catalyst (C25.0.814) using AI agents and closed-loop automation for troubleshooting. — [TM Forum Inform](https://inform.tmforum.org/features-and-opinion/telecoms-operators-need-a-governance-first-approach-to-agenticops); [NeuroNOC PDF](https://info.tmforum.org/rs/021-WLD-815/images/4517.Open%20Innovation-NeuroNOC%20C25.0.814.pdf?version=0)
- Beyon, du, Ooredoo and Zain are among operators in a cross-industry initiative on AI for network operations (telco datasets, open models, shared evaluation). (snippet; the initiative's name is not confirmed, possibly GSMA Open Telco AI) — [SAMENA](https://www.samenacouncil.org/samena_daily_news?news=113477)
- Industry context: a TM Forum survey found only 6% of CSPs report L4. ABI says most networks will not reach L4 by 2027. — [TM Forum](https://inform.tmforum.org/research-and-analysis/proofs-of-concept/level-4-autonomy-starts-with-showing-the-value/); [ABI Research](https://www.abiresearch.com/blog/reaching-level-4-autonomy-mobile-network)

### Inferences
- Vendor map: stc leans Huawei (core/RAN O&M) and Mobily leans Ericsson (intent/L4). Zain KSA's network-AI vendor was not found, though Zain group uses Huawei in Kuwait. Qablak would sit *above* these vendor-specific stacks as a cross-domain, subscriber-centric layer. Mobily's explicit "multi-vendor" framing suggests it would be the most receptive to a vendor-neutral layer.
- stc's FaultSpirit already claims "complaint resolution". Qablak must show it goes further: per-subscriber root cause, approval-guarded fix, auto-compensation and proactive Arabic message. A pitch built only on fault diagnosis would compete with Huawei.
- Zain KSA's CCO language ("avoid care altogether", predict faults before customers reach out) matches Qablak's thesis almost exactly. That makes Zain KSA a strong first design partner (inference).
- Smaller players (Salam, Lebara, Virgin/Friendi, Red Sea) lack big-vendor AN programmes, and MVNOs have limited network visibility. For MVNOs Qablak would mainly work from xDR/CRM data supplied by the host MNO. This is a possible simpler entry point, but data access depends on the host MNO.

### Gaps
- No explicit TM Forum AN-level *certification* found for stc, Mobily or Zain KSA, only targets ("toward L4").
- No public NWDAF deployment announcement found for any Saudi operator. Not searched in depth.
- No Nokia, ZTE or Amdocs deals found for Saudi operators specifically. du's and Batelco's AI network-ops vendors were not confirmed.
- The exact dates of stc's ICNMaster and Central Region platforms were not verified.

## Q2. stc units and Saudi AI players doing telco network/CX AI, and Saudi/GCC startups building agents for telcos

### Takeaway
No Saudi startup was found that publicly sells a network-aware, proactive-care AI agent to operators. Qablak's niche appears unoccupied locally. The local "neighbours" are Arabic voice/CX bots: Maqsam, Sawt, Unifonic, Shaffra and the Salam–QBS platform. They sit in the contact centre, not the network. Large national AI players (HUMAIN, center3) are focused on compute and data-centre infrastructure, not telco network ops. The real competitors are global vendors: Huawei, Ericsson, Amdocs, NiCE.

### Cited Findings
- center3 (stc's data-centre subsidiary) is HUMAIN's connectivity and JV partner (infrastructure only). — [Zawya](https://www.zawya.com/en/press-release/companies-news/humain-and-center3-sign-framework-agreement-to-connect-the-kingdoms-ai-ambitions-e4neaggn)
- HUMAIN's agent work is an enterprise "AI Agent Marketplace" on HUMAIN ONE with Turing. No telco network-ops angle found. — [Zawya](https://www.zawya.com/en/press-release/companies-news/humain-and-turing-announce-strategic-partnership-353605)
- InspireU (stc's ICT/digital startup incubator) partnered with Unifonic (CPaaS/messaging) in 2023 to support early-stage startups. — [Unifonic](https://www.unifonic.com/en/news/unifonic-partners-with-inspireu-to-empower-the-startup-ecosystem-in-saudi-arabia)
- Shaffra (AI Employees) is in the InspireU Advanced accelerator and partnered with stc. — [Intelligent CIO](https://intelligentcio.com/me/?p=112593)
- Maqsam (Saudi-based) launched an AI phone bot handling customer-service calls fully in Arabic and English. — [Arab News](https://www.arabnews.com/node/2589697/%7B%7B)
- Sawt (Saudi voice AI) raised a $1M pre-seed led by T2 and STV (Wamda, Jul 2025). — [Wamda](https://www.wamda.com/ar/2025/07/sawt-raises-1-million-transform-voice-based-customer-service)
- Salam is building "Salam CX" with QBS (Arabic-first AI CX). — [Zawya](https://www.zawya.com/en/press-release/companies-news/etihad-salam-and-quality-business-solutions-sign-strategic-mou-to-co-develop-arabic-first-ai-cx-platform-salam-cx-fzdgv31j)
- Global vendors market "proactive AI agents" in Arabic to the region, e.g. NiCE's proactive AI agent page (not telco-network-aware). — [NiCE AR](https://www.nice.com/ar/products/proactive-ai-agent)
- An Arabic search ("وكيل ذكاء اصطناعي شركات الاتصالات السعودية تجربة العميل الاستباقية") returned only vendor marketing pages (NiCE, IBM). No Saudi telco or startup case was found. — [NiCE AR](https://www.nice.com/ar/products/ai-agents-for-proactive-engagement)

### Inferences
- Positioning: Qablak should frame itself as the network-to-customer bridge that the contact-centre bots (Maqsam, Sawt, Salam CX) do not have. It could partner with them as the messaging and voice channel rather than compete. Unifonic, stc's InspireU partner, is a natural channel for proactive SMS/WhatsApp.
- Arabic-first, Saudi-dialect customer messaging and on-shore deployment are differentiators against global vendors.

### Gaps
- Not covered: Mozn, Lucidya, Elm, Thiqah and Takamol telco work; stc's solutions (enterprise) and channels; Tawal (towers) AI-ops. No evidence was found either way, so these are unverified.
- MAGNiTT deal data for telco-AI startups was not retrieved.

## Q3. Regulation: CST QoS, fault repair, compensation, notification; PDPL and SDAIA; sandbox

### Takeaway
**The site's claim is verified:** CST's user-rights regulation requires repair "as soon as [faults] are discovered by the service provider or are communicated" to it, whichever is first. The same regulation bans charging during interruptions. It requires an SMS on each fault report with the expected repair time and any settlement (compensation) amount, a notice when the fault is repaired, and advance notice of disruptive maintenance. Qablak's detect, notify, compensate loop maps directly onto these obligations, so it can be sold as a compliance tool. PDPL is moving toward a storage-in-Kingdom baseline (draft, Oct 2026), which favours on-prem or in-Kingdom deployment. CST runs a regulatory sandbox open to startups and SMEs.

### Cited Findings
- **Regulations on the Protection of Rights of ICT Services' Users** (CST, version referenced by stc as "Feb 2024"), stc-hosted copy:
  - Repair faults "as soon as they are discovered by the service provider or are communicated" to it, whichever comes first. No fixed hour count in the extracted text.
  - "No fees/charges are charged to the user during the period of interruption and faults."
  - On a fault report, the provider must SMS the report number, expected repair time, any visit date and time, a verification number, and "the settlement amount for the monetary compensation during the fault period – if any". It must also notify the user once the fault is repaired.
  - "Settlement" means an amount deducted or refunded for failure to meet obligations, initiated by the provider, by a user complaint, or by a CST decision. Contracts must describe the settlement mechanism when CST-approved or contractual quality parameters are missed.
  - Advance notice of maintenance likely to disrupt service. Refunds within 10 days (bank) or 5 days (provider account), counted from the user's request *or the provider's discovery*.
  - All user data is confidential, and communications may not be viewed or recorded except as legally justified. Telemarketing needs prior consent.
  - Source: [stc copy of CST regulation](https://www.stc.com.sa/en/business/support/complaints/regulations-protection-rights.html); stc contract referencing "Regulations of user Protection rules Feb 2024": [stc T&Cs](https://www.stc.com.sa/en/business/static/terms-and-conditions.html)
- Users can escalate a complaint to CST if the provider closes it unresolved or it is unresolved after 5 days. — [CST complaints service](https://www.cst.gov.sa/en/Services/complaints/Pages/default.aspx)
- CST publishes quarterly QoS KPIs with CST target values per operator. — [CST QoS indicators](https://cst.gov.sa/en/indicators/Pages/Quality_of_Service_indicators.aspx); stc's own QoS disclosure: [stc QoS 2025 Q2 PDF](https://www.stc.com/content/dam/groupsites/common/generic/QoS2025-Q2.pdf)
- The older CITC disaster-recovery framework requires providers to notify the regulator of outages and give status updates until service is restored. It may be superseded. — [CST PDF](https://www.cst.gov.sa/en/RulesandSystems/RegulatoryDocuments/OtherRegulatoryDocuments/Documents/PL-PM-013-E-Regulatory%20Framework%20for%20Disaster%20Recovery%20Planning%20for%20the%20ICT%20Industry.pdf)
- **PDPL:** The 2023 amendments (Royal Decree M/148) relaxed the transfer ban. The Transfer Regulation was updated on 1 Sep 2024 with Standard Contractual Clauses and Binding Common Rules, and a risk assessment is needed for safeguarded or large-scale sensitive transfers. — [Baker McKenzie](https://insightplus.bakermckenzie.com/bm/data-technology/saudi-arabia-updates-data-transfer-regulations-and-introduces-the-first-set-of-standard-contractual-clauses); [Clyde & Co 2023](https://www.clydeco.com/en/insights/2023/04/saudi-arabia-confirms-updates-to-pdpl)
- **Draft (consultation opened 6 Oct 2026):** SDAIA's proposed amendments to the PDPL Implementing Regulations would expressly require controllers to store personal data in the Kingdom, with lawful transfer still possible. They would also extend register obligations to controllers transferring abroad. Draft only. — [Clyde & Co, Oct 2026](https://www.clydeco.com/en/insights/2026/10/sdaia-publishes-draft-amendments-to-the-pdpl); [Akin Gump](https://www.akingump.com/en/insights/alerts/saudi-data-and-ai-authority-proposes-amendments-to-implementing-regulations-of-the-pdpl-10-key-proposed-changes); [Reed Smith](https://www.reedsmith.com/our-insights/blogs/viewpoints/102o5at/sdaia-consults-on-extensive-amendments-to-the-saudi-pdpl-implementing-regulation/)
- **CST Regulatory Sandbox:** It is open to startups, SMEs and others. The 2021 pilot started with stc, Mobily and Zain. The second cohort had 21 companies (IoT, cloud, blockchain, space), and 15 products were completed by LEAP25. Third-cohort registration ran 3 Jul to 3 Oct 2025. Applicants must show customer value. — [CST sandbox](https://www.cst.gov.sa/en/about/program-and-initiatives/Communications-Space-Technology-Regulatory-Sandbox); [Guideline PDF](https://www.cst.gov.sa/en/services/Documents/CST_Emerging_Technology_Regulatory_Sandbox_Guideline.pdf); [3rd cohort news](https://www.cst.gov.sa/en/media-center/news/N2025070300)

### Inferences
- Feature idea: a "CST compliance pack". It would timestamp detection (the regulatory clock starts at whichever of detection or report comes first, so earlier detection exposes operators unless repair starts too). It would auto-generate the required fault SMS fields (ticket number, expected repair time, settlement amount), auto-apply the "no charge during interruption" credit, and send the repair-completion notice. This turns Qablak from a nice-to-have into regulatory-risk reduction.
- The rule that repair starts from the provider's own detection is a double-edged sword. Better detection creates more regulated obligations, so the pitch must pair detection with automated remediation and evidence logs.
- Qablak's data principle (use a customer's data only to fix that customer's service; cross-customer patterns aggregated and anonymous) fits the PDPL purpose-limitation logic and the CST confidentiality clause. In-Kingdom or on-prem deployment (or a HUMAIN/center3 sovereign cloud) should be the default given the Oct 2026 draft.

### Gaps
- CST's numeric repair-time targets (hours) and any fixed compensation amounts or formulae were not found in the extracted text. Check the full CST PDF (the remaining 24k characters of the stc page were not read).
- SDAIA AI Ethics Principles and any generative-AI guidelines were not retrieved in this pass.
- A CST rule requiring proactive *customer* notification of unplanned outages (beyond planned maintenance) was not found.

## Q4. Market numbers

### Takeaway
Saudi Arabia is a large, high-penetration market: about 68.2M mobile subscriptions in 2024, mobile penetration around 212% of population per the ITU IDI context, and an ICT market of SAR 199B at end-2025. CST publicly ranks operators on escalated complaints per 100,000 subscriptions and gives CX awards. Operator-level 2025 complaint figures were not retrievable.

### Cited Findings
- 68.2M mobile subscriptions with 7% annual growth (2024 figure, ICT Indicators Forum, May 2025); ICT market SAR 180B in 2024 with a 7.5% five-year CAGR; median mobile speed 129 Mbps in 2024. (snippet) — [CST news](https://www.cst.gov.sa/en/media-center/news/N2025051201); [Argaam](https://www.argaam.com/en/article/articledetail/id/1812663)
- ICT market SAR 199B at end-2025. Saudi Arabia ranked 1st in the ITU ICT Development Index 2026 (second year running). Mobile subscriptions about 212% of population. (snippet) — [CST](https://www.cst.gov.sa/N2026070101-en)
- Median mobile download speed 216 Mbps in 2025, up from 203 Mbps (Saudi Internet Report 2025, Jul 2026). Note the 129 Mbps figure above uses a different methodology. — [Arab News](https://www.arabnews.pk/node/2652325/saudi-arabia); [CST report](https://www.cst.gov.sa/en/knowledge-center/reports/saudi-internet-25)
- CST's CX Index 2025 report (Jul 2026) ranks operators, including on complaints escalated to CST per 100,000 subscriptions. Values could not be mapped to operators from the snippet. — [CST CX Index 2025](https://www.cst.gov.sa/en/media-center/news/N2026071201)
- 2025 CX Award winners include stc and Lebara (May 2026). — [CST](https://www.cst.gov.sa/en/media-center/news/N2026050601)
- Historical: in Q3 2021 Zain KSA had 10 mobile complaints per 100k, the highest among MNOs. — [Argaam](https://www.argaam.com/en/article/articledetail/id/1522270?amp)
- MNP: revised fixed and mobile number portability regulations were a 2025 development (Omdia). Volumes were not found. — [Omdia](https://omdia.tech.informa.com/om138322/saudi-arabia-country-regulation-overview--2025)

### Inferences
- The public complaints-per-100k ranking and CX awards give operators a reputational incentive. Qablak can promise to reduce CST-escalated complaints, a KPI that management already tracks.

### Gaps
- Operator-level subscriber counts for 2025/26, churn rates, MNP volumes, fixed broadband totals and the CX Index operator values were not retrieved (cst.gov.sa was unreachable).

## Q5. Go-to-market routes

### Takeaway
The clearest routes are stc InspireU (incubator/accelerator, already producing AI startup partners such as Shaffra), the CST Regulatory Sandbox (startups eligible, MNOs historically participate), and Zain KSA's AI CoE as an internal sponsor. Mobily's multi-vendor L4 ambition is a technical opening. No Mobily or Zain accelerator, Monsha'at, MCIT or local-content specifics were verified in this pass.

### Cited Findings
- InspireU from stc incubates ICT/digital startups. Its Advanced accelerator alumni (Shaffra) have gone on to commercial partnerships with stc. — [Zawya](https://www.zawya.com/en/press-release/companies-news/unifonic-partners-with-inspireu-from-stc-to-empower-the-startup-ecosystem-in-saudi-arabia-hhheum2f); [Intelligent CIO](https://intelligentcio.com/me/?p=112593)
- CST sandbox eligibility and cohorts: see Q3. — [CST](https://www.cst.gov.sa/en/about/program-and-initiatives/Communications-Space-Technology-Regulatory-Sandbox)
- Zain KSA AI CoE acts as an internal orchestrator of use cases across consumer, enterprise and back-office. — [TelecomTV](https://www.telecomtv.com/content/ai/how-zain-ksa-is-becoming-an-ai-native-telco-55842)
- LEAP (Feb, Riyadh) is where Saudi operator AI and vendor MoUs are announced (Mobily–Ericsson 2025 and 2026; stc–HUMAIN 2026). — [Zawya](https://www.zawya.com/en/press-release/ericsson-and-mobily-sign-mou-at-leap-2026-to-advance-autonomous-networks-operations-473821)

### Inferences
- A suggested sequence: a Zain KSA or Lebara/Salam design partner pilot (smaller, CX-motivated), applying in parallel to a CST sandbox cohort and stc InspireU, then targeting LEAP 2027 for an MoU announcement. A shadow-mode "read-only plus recommend" pilot inside the operator's environment reduces PDPL and vendor-lock friction.
- Possible differentiators: an Arabic/Saudi-dialect proactive messaging library; CST-compliant fault SMS and settlement automation; a vendor-neutral layer on top of Huawei, Ericsson and Nokia OSS; in-Kingdom deployment; reporting tied to the CST complaints-per-100k KPI.

### Gaps
- Not verified: Mobily and Zain accelerator programmes, Monsha'at and MCIT programmes, LCGPA local-content and SME preference rules for operator procurement, and Tawal or stc's solutions procurement norms.
