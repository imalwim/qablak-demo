# Proactive Customer Care in Telecom: Precedents, Vendors, Evidence and Compensation Rules (benchmark for Qablak)

Research date: 2026-12-07. About 20 searches and fetches. Several primary pages (Ofcom, telecoms.com, McKinsey) returned 403 errors or timed out. Where that happened, figures come from search-result extracts of those pages and are marked as such. Anything marked "UNVERIFIED" comes from background knowledge and was not confirmed in this session.

## Q1. Operator case studies: what operators automated and what results they got

### Takeaway
Many operators now give outage credits and send outage alerts. AT&T, Verizon, Virgin Mobile UAE and Telia Finland are the clearest cases. Almost all of them are reactive, apply to a whole outage, and pay a flat amount. Telia's notification system is triggered by the network and targets customers by location, but it does not compensate. I found no operator that publicly detects degradation for one subscriber, fixes it, compensates automatically and sends a personal SMS. That gap is where Qablak fits. Elisa is the strongest evidence that autonomous, closed-loop operations work at operator scale.

### Cited Findings
- **AT&T Guarantee (launched Jan 2025; terms updated through Apr 2026):**
  - Wireless: a credit for an outage of 60 consecutive minutes or more caused by a single incident affecting a threshold number of towers. The threshold was 10 towers at launch (Jan 2025). AT&T small-business pages and a support article updated 2026-04-03 say 8 towers.
  - Fiber: residential AT&T Fiber outages of 20 minutes or more earn a credit for a full day of service.
  - Exclusions: weather, natural disasters and third-party causes.
  - Credits are capped at the customer's monthly wireless rate.
  - AT&T generally notifies eligible customers proactively. Credits it does not apply proactively can be claimed by phone or in store.
  - Sources: [AT&T Guarantee](https://www.att.com/why-att/guarantee/); [AT&T support article on qualifying outages](https://www.att.com/support/smallbusiness/article/smb-my-account/000107635); [AT&T Business Guarantee](https://www.business.att.com/about/business-guarantee); [MacRumors, 2025-01-08](https://www.macrumors.com/2025/01/08/att-outage-guarantee-compensation/); [AT&T press release via Nasdaq](https://www.nasdaq.com/press-release/att-unveils-first-only-customer-first-promise-across-both-wireless-fiber-networks)
  - Background: AT&T's Feb 2024 nationwide outage drew a one-off credit, widely reported as $5 per account. I could not verify the $5 figure in this session (UNVERIFIED).
- **Verizon (outage on 2026-01-14):**
  - Verizon announced a $20 credit per account (not per line) on 2026-01-15.
  - Customers claim it through the myVerizon app. Later, customers were texted a redemption link, and claims could also be made by phone or chat.
  - Business customers were contacted directly.
  - Verizon's apology line: "This credit isn't meant to make up for what happened. No credit really can."
  - Reported scale varies by outlet: Fortune cited about 1.5M customers, and Entrepreneur reported about 175k Downdetector reports at peak.
  - Sources: [Fortune, 2026-01-15](https://fortune.com/2026/01/15/verizon-outage-how-to-get-20-dollar-credit-customers-myverizonapp/); [Verizon newsroom](https://www.verizon.com/about/news/feed/update-network-outage); [TechRadar](https://www.techradar.com/phones/this-credit-isnt-meant-to-make-up-for-what-happened-no-credit-really-can-verizon-is-offering-a-usd20-credit-after-its-major-outage-but-will-it-be-enough); [Entrepreneur](https://www.entrepreneur.com/business-news/verizon-giving-customers-20-for-outage-how-to-get-it/501944)
  - Lesson for Qablak: a claim-based credit (the customer opens the app and claims) caused friction and drew backlash. Qablak applies credits automatically.
- **Virgin Mobile UAE (operated by du):**
  - Gave 5 GB of free data to customers affected by a service disruption, which is the same mechanism Qablak proposes.
  - The URL timestamp suggests July 2024; I did not confirm the date in the article.
  - Source: [Gulf News](https://gulfnews.com/technology/media/virgin-mobile-offers-5gb-free-data-to-customers-affected-by-service-disruption-1.1721197215268)
- **du (UAE):**
  - Said it planned to compensate mobile users after a 6-hour outage; the form of compensation was not decided at the time.
  - The article is undated, probably from the 2010s (old).
  - Source: [Gulf News](https://gulfnews.com/technology/du-eyes-compensation-for-customers-affected-by-network-outage-1.1997507)
- **Telia Finland, "Säilä" disturbance notifications:**
  - Built on Enghouse Proactive Care. The system automatically matches planned and unplanned outages to customer locations and sends targeted notifications.
  - Enghouse reports fewer outage-related calls and complaints but publishes no percentage. This is a vendor claim.
  - Sources: [Enghouse success story](https://www.enghousenetworks.com/enghouse-resources/success-stories/lowering-costs-reducing-complaints-and-increasing-customer-satisfaction-with-automated-disturbance-notifications/); [Enghouse Proactive Care overview](https://www.enghousenetworks.com/enghouse-resources/product-overview/proactive-care-product-overview/)
- **Elisa (Finland), autonomous operations:**
  - AI automation cut customer-impacting network incidents by more than 80%, and preventive actions rose to 99% (RCR Wireless, July 2026).
  - Elisa runs a network digital twin and agentic AI that works with engineers to troubleshoot and predict incidents.
  - Network opex stayed flat over the same period, and Elisa showed a Level-4 autonomous network at MWC26.
  - Sources: [RCR Wireless, 2026-07-07](https://rcrwireless.com/20260707/5g/elisa-ai-automation); [Fierce Network](https://www.fierce-network.com/wireless/telcos-are-rolling-their-own-autonomy-code); [GSMA Elisa Automate case study](https://www.gsma.com/solutions-and-impact/technologies/networks/gsma_resources/case-study-elisa-automate/)
- **US fiber operators (smaller):**
  - MidSouth uses GLDS with Calix. In a test outage affecting 99 subscribers, only 4% of those with SMS alerts enabled called support. This is a vendor blog and a small test. [Calix blog, Nov 2024](https://www.calix.com/blog/2024/11/transform-network-outage-management.html)
  - TEC uses Adtran with GOCare OutageIQ. Inbound tickets fell after proactive outage messages; no percentage was published. [Adtran press release, 2026-08-11](https://www.adtran.com/en/newsroom/press-releases/20260811-tec-reduces-pressure-on-support-teams-with-proactive-outage-communications)
- **Unnamed "large US telecom provider" (Kore.ai):** outbound outage notifications reduce unnecessary inbound calls; the effect is not quantified. [Kore.ai customer story](https://www.kore.ai/customer-stories/large-u-s-telecommunications-provider)
- **McKinsey, European telco:**
  - A proactive "wow moment" approach reportedly halved the operator's churn rate.
  - In another Western European telco, customers who needed two or more calls to fix a connectivity problem were almost twice as likely to leave at contract end.
  - Both figures come from search extracts of McKinsey pages; the full page timed out.
  - Source: [McKinsey, "Winning in telecom CX"](https://www.mckinsey.com/industries/technology-media-and-telecommunications/our-insights/winning-in-telecom-cx)

### Inferences
- The market pattern is "big outage, then flat credit (US$5–20 or 1 day of service), then claim or auto-apply." Per-subscriber, experience-based compensation for chronic or local degradation (rather than headline outages) appears untaken among public operator programmes.
- Telia Säilä plus Elisa show the parts already exist: location-correlated alerting and closed-loop automation. Qablak's novelty is combining them with automatic compensation and personal messaging.
- AT&T's tower-count thresholds and exclusions (weather, third parties) are a ready template for Qablak's eligibility guardrails.

### Gaps
- I did not search, or found nothing, on T-Mobile, Telstra, Vodafone TOBi, Orange, Telefónica, BT/EE, Deutsche Telekom, Singtel, Globe/Smart, Turkcell, Jio or Airtel proactive programmes. No figures for these are included.
- I found no public source on stc, Mobily, Zain or e& running AI proactive outage alerts or automatic compensation. The opportunity looks open, but that is unconfirmed.
- I could not verify the AT&T Feb 2024 $5 credit.

## Q2. CX and AI vendors and startups for proactive engagement or churn

### Takeaway
Vendors that send proactive outage notifications triggered by the network include Enghouse Networks (Proactive Care), Calix/GLDS, Adtran/GOCare and Pushwoosh. They mostly serve fixed broadband or ISP outage messaging. I found no vendor that publicly combines per-subscriber network-experience detection with automatic compensation. Conversational-AI vendors such as Kore.ai handle the messaging layer, not the network detection.

### Cited Findings
- **Enghouse Networks Proactive Care:** location-based service-impact correlation, automated disturbance notifications, deployed at Telia Finland. [Enghouse](https://www.enghousenetworks.com/enghouse-resources/product-overview/proactive-care-product-overview/); [Enghouse location-based impact correlation](https://www.enghousenetworks.com/?p=24742)
- **Calix and GLDS:** webhook-triggered outage SMS for broadband subscribers. [Calix](https://www.calix.com/blog/2024/11/transform-network-outage-management.html)
- **Adtran with GOCare OutageIQ:** an outage notification API used for proactive messages; TEC is a customer (2026). [Adtran](https://www.adtran.com/en/newsroom/press-releases/20260811-tec-reduces-pressure-on-support-teams-with-proactive-outage-communications)
- **Pushwoosh:** markets a "network outage communications for telcos" product (push and in-app). [Pushwoosh](https://www.pushwoosh.com/products/network-outage-communications/)
- **Kore.ai:** voice automation for a large US telco, including outbound outage notifications. [Kore.ai](https://www.kore.ai/customer-stories/large-u-s-telecommunications-provider)
- **NICE:** has a telecommunications CX page; I did not verify network-triggered capability. [NICE telecom](https://www.nice.com/telecommunications)
- **Lynx Analytics with a Hong Kong telecom:** a "Predicting Silent Network Complainers" whitepaper on network-experience-based churn prediction. [Mobile World Live](https://www.mobileworldlive.com/?p=227789)
- **Academic and patent work:** network-experience churn models exist.
  - An arXiv 2026 paper argues that QoE indicators are stronger churn signals than aggregated network counters. [arXiv 2606.04838](https://arxiv.org/pdf/2606.04838)
  - A USPTO patent describes a churn propensity score built from QoE, reliability and latency. [USPTO 12132797](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12132797)

### Inferences
- Competitors split into two groups:
  - Network/OSS vendors that do outage notification (Enghouse, Adtran, Calix). None of them compensate.
  - BSS/marketing vendors that do churn offers (Tecnotree, Flytxt, Pelatro, Optimove; their telecom positioning is from background knowledge and UNVERIFIED in this session).
- Qablak's pitch could be that it is the missing loop between those two groups: network detection, then fix, then compensation, then message.
- Big network vendors (Ericsson, Nokia, Huawei) offer autonomous-network and "experience-centric" assurance. These are likely incumbent competitors or partners, but I did not research them here.

### Gaps
- I did not verify Cuein, Tecnotree, Evolving Systems, Flytxt, Pelatro, ASAPP, Cognigy, Sprinklr, Genesys, Uniphore or Ushur for telecom network-triggered use.
- I did not research churn products from Ookla/Opensignal/Tutela or Umlaut.
- "Hyperproof" is a compliance tool and almost certainly not relevant (UNVERIFIED).

## Q3. Evidence and statistics: business value

### Takeaway
The strongest numbers:
- Proactive SMS alerts cut outage calls to about 4% of alerted subscribers (small vendor test).
- Elisa saw more than 80% fewer customer-impacting incidents.
- McKinsey reports up to 30% lower early-life churn and halved churn in one case.
- A Hong Kong study found 99.6% of churners never filed a network complaint.
- An assisted contact costs about $13.50 versus $1.84 for self-service (Gartner).
Most of these numbers are vendor-sourced or come from extracts.

### Cited Findings
- **Silent churn:**
  - Up to 99.6% of mobile subscribers who churn filed no network complaint in the 3 months before churning. This comes from a Hong Kong telecom whitepaper with Lynx Analytics, is vendor-partnered, and the date is not confirmed. [Mobile World Live](https://www.mobileworldlive.com/?p=227789)
  - Secondary sources cite Forrester for "up to 20 silent churners per complainer" and a figure of 4% voicing complaints. These are secondhand and not verified at source. [CMSWire](https://www.cmswire.com/customer-experience/the-next-voc-model-tracks-behavior-not-feedback/)
  - Academic support for the idea of silent churn: [Marketing Science (INFORMS), "Some Customers Would Rather Leave Without Saying Goodbye"](https://pubsonline.informs.org/doi/fpi/10.1287/mksc.2017.1057)
- **McKinsey (from search extracts; pages not fully loaded):**
  - AI-enabled proactive service can raise customer satisfaction 10–20% and cut early-life churn by up to 30%. [McKinsey, "Why AI-enabled customer service is key to scaling telco personalization"](https://www.mckinsey.com/industries/technology-media-and-telecommunications/our-insights/why-ai-enabled-customer-service-is-key-to-scaling-telco-personalization)
  - Comprehensive churn analytics can reduce churn by up to 15% (older piece). [McKinsey](https://www.mckinsey.com/dk/our-insights/reducing-churn-in-telecom-through-advanced-analytics)
  - In one case, an operator averaged 0.6 calls per customer per month, well above the industry average. [McKinsey, "Winning in telecom CX"](https://www.mckinsey.com/industries/technology-media-and-telecommunications/our-insights/winning-in-telecom-cx)
- **Cost per contact (Gartner):**
  - 2019 poll: live channels cost $8.01 per contact versus $0.10 for self-service (old). [Gartner press release, 2019-09-25](https://www.gartner.com/en/newsroom/press-releases/2019-09-25-gartner-says-only-9--of-customers-report-solving-thei)
  - Newer abstract: median $13.50 for an assisted contact versus $1.84 for self-service. The year is not shown in the abstract, and the full report is paywalled. [Gartner document 5164231](https://www.gartner.com/en/documents/5164231)
- **Call reduction from proactive alerts:**
  - MidSouth: 4% of alerted subscribers called during the test outage. [Calix](https://www.calix.com/blog/2024/11/transform-network-outage-management.html)
  - Utility analog: 57% lower contact-centre volume during power shutoffs with proactive messages. [Convey](https://www.goconvey.com/how-proactive-communication-reduced-call-center-volume-by-57-during-public-safety-power-shutoffs/)
  - Unnamed carrier: 67% fewer calls than the equivalent prior-year event. The source is a blog and the carrier is unnamed (UNVERIFIED). [Knowmax](https://knowmax.ai/feeds/blog/proactive-conversational-ai-telecoms-customer-service)
- **Network operations:** Elisa reports more than 80% fewer customer-impacting incidents and 99% of actions now preventive (2026). [RCR Wireless](https://rcrwireless.com/20260707/5g/elisa-ai-automation)

### Inferences
- Illustrative business-case maths, not a sourced figure: if an outage hits 10,000 subscribers and 20–30% of them would normally call, proactive SMS could avoid most of those 2,000–3,000 calls. At about $13.50 per assisted contact (Gartner), that is roughly $27k–40k avoided per event, before any churn effect.
- The 99.6% silent-churn figure is the core pitch argument: complaint data misses almost all at-risk customers, while network data does not.

### Gaps
- I did not retrieve Ericsson ConsumerLab, Bain, J.D. Power or Forrester primary figures.
- I found no Saudi or GCC cost-per-call benchmark.
- No source isolates the NPS effect of proactive compensation specifically.

## Q4. Automatic compensation norms and regulation

### Takeaway
The UK has a mature automatic-compensation scheme (since 2019), the US has a pending bill, and several countries (Kenya, Nigeria, Cayman) are moving toward mandated outage credits. Saudi CST user-protection rules already require several things (listed below). I did not find a fixed Saudi hours-based compensation formula.

### Cited Findings
- **UK, Ofcom automatic compensation (voluntary scheme, effective 2019-04-01):**
  - Rates from 2026-04-01, from search extracts of the Ofcom page (which returned 403):
    - £10.34 per calendar day of loss of service once the fault is not fixed after 2 full working days.
    - £32.31 for a missed engineer appointment.
    - £6.46 per day for a delayed new-service start.
  - Rates rise each April with CPI. An older Ofcom feature page still shows £9.33 per day.
  - The scheme paid £63m in 2024 (about 1M payments), down from £67m and 1.2M payments in 2023.
  - In H2 2019 the first five signatories paid £20.7m, against about £8m from all providers in a comparable period before the scheme.
  - Signatories listed: BT, EE, Hyperoptic, Plusnet (the list may be out of date). Coverage is fixed line and broadband only, not mobile.
  - Sources: [Ofcom, automatic compensation](https://www.ofcom.org.uk/phones-and-broadband/service-quality/automatic-compensation-need-know/); [ISPreview, April 2026](https://www.ispreview.co.uk/index.php/2026/04/ofcom-raise-uk-consumer-compensation-payments-for-broadband-isp-woes.html); [Ofcom review, Aug 2020](https://www.ofcom.org.uk/__data/assets/pdf_file/0012/201540/auto-comp-review-aug-2020.pdf); [Ofcom 2017 statement](https://www.ofcom.org.uk/__data/assets/pdf_file/0026/107693/Statement-automatic-compensation.pdf)
- **US:**
  - The FCC has no outage-credit rule. Its Sept 2025 notice of proposed rulemaking, "Resilient Networks; Disruptions to Communications," reviews outage reporting; I did not confirm that it covers refunds. [Federal Register, 2025-09-02](https://www.govinfo.gov/content/pkg/FR-2025-09-02/pdf/2025-16737.pdf)
  - Sen. Luján's Outage Refund bill (May 2026) would require cable, DBS, internet and telephone providers to credit 1/30 of the monthly bill for each outage period of 4 hours or more. It is a proposal only, and I do not know its status. [Luján press release](https://www.lujan.senate.gov/newsroom/press-releases/lujan-introduces-legislation-to-refund-customers-for-network-outages); [Broadband Breakfast](https://broadbandbreakfast.com/lujan-introduces-bill-requiring-automatic-refunds-for-service-outages/)
  - I did not research state rules (for example NY or CA).
- **Australia, ACMA:** rules require telcos to keep customers and the public informed during major and significant local outages, and ACMA has published communication guidance. [ACMA rules](https://acma.gov.au/telco-industry-rules-major-outages); [ACMA guidance](https://www.acma.gov.au/communicating-customers-during-major-and-significant-local-outages-guidance-and-faqs-industry)
- **Kenya (2026 Consumer Protection Regulations):** licensees must set up a system to compensate subscribers for interruptions not caused by the subscriber, described as automatic outage refunds. [Kenya ICT Ministry draft](https://www.ict.go.ke/sites/default/files/2026-05/27-04-26%20Consumer%20Protection%20Regulations%202026.pdf); [People of Internet](https://peopleofinternet.com/articles/kenya-s-ict-consumer-regulations-mandate-automatic-outage-re.html)
- **Nigeria (NCC):** operators must promptly notify customers of significant disruptions and compensate (for example, by extending validity) when an outage exceeds 24 hours. This is from a search extract; I did not confirm the date. Source listed in search results: [SAMENA daily news](https://www.samenacouncil.org/samena_daily_news?news=105833)
- **Zambia:** ZICTA fined Airtel ZMK828k (about $35.6k) and ordered ZMK5.2M (about $223.6k) in customer compensation over a June outage. [Developing Telecoms](https://developingtelecoms.com/telecom-business/telecom-regulation/18778-zicta-fines-airtel-and-orders-customer-compensation-over-june-outage.html.md)
- **Cayman Islands (OfReg draft, Dec 2025):** automatic service credits for unplanned outages over 24 hours, excluding force majeure and customer fault. [OfReg](https://www.ofreg.ky/viewPDF/documents/2025-12-05-13-05-24-2025-12-05ICT-2025---2---Consultation-on-the-Draft-DeterminationICT-CPR-Final.pdf)
- **Canada:** CRTC proceeding 2025-227 on consumer protections during outages. [Reply comments, Dec 2025](https://canadatelecoms.ca/wp-content/uploads/2026/01/2025.12.15-Reply-CRTC-2025-227-Consumer-protections-during-outages-or-disruptions.pdf)
- **Saudi Arabia, CST "Regulations on the Protection of Rights of ICT Services' Users and on the Terms of ICT Service Provision":**
  - Text as reproduced on stc's site. stc's terms refer to the version of the "User Protection Rules" dated February 2024.
  - Providers must repair service failures as soon as they are discovered by the provider or reported by the user, whichever comes first.
  - Providers must not charge fees during the period of interruption and faults.
  - After a fault report, the provider must send an SMS with: the report number, the expected repair time, the visit date and time, a verification number for closing the request, any settlement amount for the fault period, and a notice when the repair is complete.
  - Providers must tell users in advance about maintenance or upgrade works that may disrupt service.
  - "Settlement" covers amounts deducted or reimbursed when a provider fails its obligations, including failing to meet CST-approved quality standards. Service contracts must include the settlement mechanism.
  - Refunds are due within 10 days to a bank account, or 5 days to an existing account with the same provider.
  - Users must get an SMS at 80% of their credit limit and at 80% of their data package.
  - Providers must track contact-centre performance and satisfaction indicators.
  - Sources: [stc, regulations page](https://www.stc.com.sa/en/business/support/complaints/regulations-protection-rights.html); [CST user awareness](https://www.cst.gov.sa/en/knowledge-center/user-awareness/Telecommunication-user-awareness); [CST Telecom Bylaw](https://www.cst.gov.sa/en/regulations-and-licenses/acts-and-bylaws/bylaws/telecommunications-and-information-technology-bylaw); [CST news on the user-protection document](https://www.cst.gov.sa/en/media-center/news/CITC-Issues-a-Document-to-Protect-Users)

### Inferences
- Saudi rules already require the building blocks of Qablak's SMS: fault reports by SMS with expected repair time, settlement amount and completion notice, and no charges during faults. Qablak can be pitched as an automated way to comply proactively. The difference is that it sends the message before the customer files a fault report, which goes beyond the current requirement.
- A data credit such as +5 GB sits differently from the regulatory "settlement" concept, which is monetary (deduction or reimbursement). Operators may need to check with CST whether data bonuses satisfy settlement duties. This is my interpretation, not confirmed.
- The global regulatory trend (UK, Kenya, Cayman, Nigeria, the US bill) is toward automatic, not claim-based, compensation. That is a tailwind for Qablak.

### Gaps
- I did not retrieve the remaining 24k characters of the stc and CST page; complaint-response timelines may be there.
- I did not find CST QoS KPI thresholds, fault-repair time obligations in hours, or any published CST outage-compensation formula. The next places to look are cst.gov.sa QoS regulations and the "Terms of Mobile/Data Service" PDFs.
- I did not research EU rules (EECC) or US state outage-credit rules (for example the NY PSC).

## Q5. Features worth copying

### Takeaway
The proven features are:
- location-targeted outage alerts covering both planned and unplanned events
- fault SMS with ETA and a completion notice (already required in Saudi Arabia)
- credits applied automatically rather than claimed
- clear eligibility thresholds and exclusions
- per-account credit caps
- an honest apology tone

### Cited Findings
- **Location-targeted alerts:** Telia's Säilä sends alerts by location for planned and unplanned events. [Enghouse](https://www.enghousenetworks.com/enghouse-resources/success-stories/lowering-costs-reducing-complaints-and-increasing-customer-satisfaction-with-automated-disturbance-notifications/)
- **Opt-in SMS alerts:** MidSouth requires opt-in, and only 4% of alerted subscribers called. [Calix](https://www.calix.com/blog/2024/11/transform-network-outage-management.html)
- **Eligibility guardrails:**
  - AT&T uses duration, tower-count and cause exclusions, caps credits at the monthly rate, and applies credits proactively where possible. [AT&T](https://www.att.com/why-att/guarantee/)
  - Ofcom's scheme has a 2-working-day threshold and indexes payments to CPI. [Ofcom](https://www.ofcom.org.uk/phones-and-broadband/service-quality/automatic-compensation-need-know/)
- **Apology tone:** Verizon admitted "no credit really can" make up for it, which shows the tone matters. Its claim-via-app credit drew complaints about friction. [TechRadar](https://www.techradar.com/phones/this-credit-isnt-meant-to-make-up-for-what-happened-no-credit-really-can-verizon-is-offering-a-usd20-credit-after-its-major-outage-but-will-it-be-enough)
- **Data compensation precedent:** Virgin Mobile UAE gave 5 GB. [Gulf News](https://gulfnews.com/technology/media/virgin-mobile-offers-5gb-free-data-to-customers-affected-by-service-disruption-1.1721197215268)
- **Fault SMS contents:** the Saudi rules require report number, ETA, settlement and completion notice. [stc/CST regulations](https://www.stc.com.sa/en/business/support/complaints/regulations-protection-rights.html)

### Inferences
- Qablak should add:
  - a follow-up satisfaction check (CSAT) after the fix
  - per-subscriber caps over a rolling period to limit abuse, for example the 10 GB cap plus a frequency cap
  - exclusions for force majeure and customer-side causes (AT&T, Cayman)
  - a channel ladder: SMS by default, plus app push and WhatsApp for opted-in customers
  - an outage status page with ETA

### Gaps
- I found no sourced fraud or abuse controls for automatic telecom compensation.
- I found no evidence comparing data credits with money credits on satisfaction.
- I found no published data on WhatsApp channel use for outage alerts by GCC operators.
