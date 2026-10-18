### SaffronChain: Complete Roadmap for the Demo Website and the Final Website

You will build two separate websites for two different purposes.

Website 1: The interactive demo website. This is the one-page scrolling website you will use during your presentation. It explains the problem, introduces the solution, demonstrates how a saffron batch moves through the supply chain, reveals the technical architecture and database, and shows how package traceability works. It should feel like an interactive product experience, not a PowerPoint presentation.

Website 2: The final SaffronChain platform. This is the actual product you intend to develop. It will have a public website, login and registration, an admin panel, role-specific dashboards, inventory management, batch and package traceability, a marketplace, pricing records and eventually real blockchain integration.

The demo explains and simulates the complete idea. The final website implements the business workflows.

### Part I — Roadmap for the interactive demo website

### 1\. Define the demo's purpose

The demo must answer these questions, in this order:

* What problem exists in the Kashmiri saffron supply chain?

* What is SaffronChain, and how does it address that problem?

* Who participates in the system?

* What happens when a saffron batch is registered?

* How does it move between farmers, collectors, processors, wholesalers and retailers?

* What does blockchain contribute, and what remains in the database?

* How can one batch become multiple packages without losing its source history?

* How can a customer inspect a package's recorded history?

* How does the marketplace connect product traceability with commercial transactions?

* What is the difference between the demo and the actual platform?

Every section of the page should answer one of these questions.

### 2\. Plan the single scrolling page

The demo should have a fixed or sticky navigation bar, smooth section transitions, a scroll progress indicator and a consistent visual identity. All sections should live on one page, with interactive panels inside it.

Section 1 — Hero and project introduction

Purpose: introduce the idea in the first few seconds.

Include the SaffronChain name, a strong headline, Kashmiri saffron imagery, a brief explanation, and a button that scrolls to the problem. A suitable headline is “Every batch has a story. Make it traceable.”

Section 2 — The problem

Purpose: explain why the platform is needed.

Show the difficulties that can arise when records are fragmented: uncertain origin claims, inconsistent documentation, limited visibility across intermediaries, and difficulty connecting sellers with buyers. Present these as problems to investigate, not as statistics you have already proven.

Section 3 — The solution

Purpose: explain the platform's three main capabilities.

Show traceability, inventory and marketplace functionality as connected parts of one ecosystem. Explain how participants can share records and discover products without claiming that the platform itself guarantees physical authenticity.

Section 4 — Supply-chain journey

Purpose: show who uses the platform.

Animate the flow: Farmer → Collector → Processor → Wholesaler → Retailer → Customer. Explain what each participant records, confirms or receives.

Section 5 — Interactive batch simulation

Purpose: demonstrate the actual workflow through interactions.

Let the audience see a batch being registered, reviewed, transferred, processed and split into packages. Display its changing status, quantity, current custodian and event history.

Section 6 — Technical architecture

Purpose: explain how the system works internally.

Reveal the frontend, backend API, database and proposed blockchain ledger. Show how a request moves through the system and how a traceability event is validated, stored and, if implemented, submitted to a ledger.

Section 7 — Package lineage and QR verification

Purpose: demonstrate what the customer gains.

Split a source batch into two packages, assign unique package IDs and show how each package links back to the source batch. Open a verification view displaying its recorded history and available evidence.

Section 8 — Database and price transparency

Purpose: demonstrate the data behind the product.

Show example records for users, batches, packages, transfers, grades, quality documents, inventory and prices. Distinguish reference prices, seller asking prices and completed transaction prices.

Section 9 — Marketplace demonstration

Purpose: connect traceability with the business model.

Show several clearly labelled sample listings, seller details, declared grade, weight, asking price, available stock and a buyer enquiry. Each listing should link to its associated batch or package.

Section 10 — Closing and transition

Purpose: conclude the story and introduce the real platform.

Summarise the proposed benefits, state the limitations and next steps, and provide a button that opens your actual SaffronChain website.

### 3\. Design and visual style of the demo

The demo should look like a modern technology product, not a conventional academic presentation.

Visual identity

* Deep burgundy for the Kashmiri saffron identity.

* Saffron gold for highlights, active states and important events.

* Warm ivory for readable editorial sections.

* Dark graphite for technical panels and database views.

* High-quality saffron, cultivation and packaging imagery.

* Clean typography, generous spacing and restrained animations.

Interaction design

* Sticky navigation with links to the page sections.

* Smooth scrolling between sections.

* Animations triggered as each section enters view.

* Animated supply-chain connections.

* Expandable batch events and technical data.

* Interactive buttons that change actual demo state.

* A progress indicator showing how far through the page you have travelled.

* Responsive layouts for the laptop and projector you will use.

Do not animate everything. Use motion to explain data flow, transfers, package relationships and changes in status.

### 4\. Build one complete batch simulation

This is the centrepiece of the demo. Every relevant section should use the same fictional batch.

Start with:

* Batch ID: `SC-DEMO-001`

* Origin: Pampore, Kashmir

* Initial quantity: 1,000 g

* Grade: declared grade, clearly labelled as unverified unless supporting evidence exists

* Status: Demo record

Then implement this sequence:

* Registration: a farmer submits the batch information.

* Review: an admin or reviewer approves or rejects the submission.

* Transfer: the farmer transfers custody to a collector.

* Processing: the processor records grading, packaging or other events.

* Splitting: the batch becomes two 500 g package records.

* Marketplace: a seller lists an available package.

* Verification: the customer opens a package's QR page.

* Inspection: the audience expands an event and views its associated data.

The key is that the same record powers the batch overview, inventory, event timeline, package history and marketplace listing. If you change a status or quantity in one place, every relevant view should update.

Use a shared state model in the demo. Browser storage can preserve the simulation between reloads, but it is not a production database or a secure multi-user system.

### 5\. Add the technical layer

Your demo should explain these components:

* Frontend: the visual interface and user interactions.

* Backend API: validation, permissions, batch operations and business rules.

* Database: structured records for users, batches, packages, events, inventory and listings.

* Document storage: quality reports, supporting documents and images.

* Blockchain ledger: a proposed shared, tamper-evident record of selected events.

* QR verification: a public-facing way to retrieve a specific package record.

Include an expandable event inspector that shows fields such as event type, batch ID, actor, timestamp, quantity and transaction reference.

Label generated hashes and simulated ledger entries as simulated. A real blockchain integration requires an actual network, transaction submission, confirmation and verification.

### 6\. Add the database and price demonstration

The database explorer should show examples of:

* User and business records.

* Batch registration.

* Custody transfers.

* Package parent-child relationships.

* Inventory movements.

* Quality and grading evidence.

* Marketplace listings.

* Enquiries and transaction records.

* Ledger references and audit logs.

For pricing, display three distinct values:

* Reference price for a defined grade, unit, source and date.

* Seller's asking price.

* Actual agreed transaction price, when a transaction occurs.

The purpose is to demonstrate price transparency, not claim that blockchain can force every seller to charge the same amount. Public visitors should not automatically see confidential wholesale transaction prices.

### 7\. Demo development roadmap

Build in this order:

| Phase | Work                                              | Completion condition                                    |
| ----- | ------------------------------------------------- | ------------------------------------------------------- |
| D1    | Plan page structure, narrative and visual system  | All ten sections are defined                            |
| D2    | Build navigation, hero and scrolling layout       | The page scrolls correctly and looks consistent         |
| D3    | Add the supply-chain flow and explanatory content | The audience can understand the journey                 |
| D4    | Implement the shared batch simulation             | Registration, approval and transfers change the data    |
| D5    | Implement splitting and package lineage           | Child packages link correctly to the parent             |
| D6    | Add QR verification and event inspection          | The correct package history opens                       |
| D7    | Add architecture and database explorer            | The internal workflow is explained clearly              |
| D8    | Add marketplace and pricing examples              | Listings connect to the simulated inventory             |
| D9    | Add final website link and demo reset             | You can repeat the full demonstration                   |
| D10   | Test and rehearse                                 | The entire demo works reliably within the allotted time |

Demo acceptance criteria

* All interactions work without relying on a live blockchain.

* The same batch is shown consistently across sections.

* Quantities reconcile when a batch is split.

* Sample records are labelled as demo data.

* The website is responsive and works in the presentation browser.

* You have a recording or screenshots as a fallback.

### Part II — Roadmap for the final SaffronChain website

The final website is the actual platform. It must support real accounts, data persistence, inventory operations, business workflows, marketplace listings and traceability.

The demo can simulate all of these, but the final platform must enforce permissions and business rules on the server and database.

### 8\. Public website

Build these pages before developing advanced administrative features.

### A. Homepage

Include:

* SaffronChain branding and a clear value proposition.

* An explanation of the traceability problem.

* How the platform works.

* The supply-chain participants it serves.

* A preview of the marketplace.

* A traceability lookup or QR verification entry point.

* Calls to action for joining the network and browsing products.

* Contact information and a footer with privacy, terms and relevant disclosures.

The homepage should make it clear that SaffronChain is a traceability and business-network platform with a marketplace, rather than just a saffron shop.

### B. Marketplace

Include:

* Search by product, seller or batch.

* Filters for grade, weight, price and availability.

* Product cards with images and seller information.

* Declared grade and quality verification status.

* Price per gram or kilogram, with a clearly specified unit.

* Available quantity and minimum order quantity.

* Product detail pages.

* Associated batch or package traceability.

* Buyer enquiries and quotation requests.

Each listing must be linked to the seller's available inventory. Do not allow a seller to list more stock than is available.

### C. Traceability and verification

Include:

* Search by batch ID or package ID.

* QR code scanning or direct QR links.

* Source batch and package relationships.

* Origin, harvest and packaging details.

* Recorded custody transfers.

* Available quality documents.

* A clear distinction between declared, reviewed and independently verified information.

* A record status and a way to report discrepancies.

A public visitor should be able to inspect the approved public record without creating an account.

### D. Join the network

Provide registration options for:

* Farmers and growers.

* Collectors and aggregators.

* Processors and graders.

* Wholesalers and distributors.

* Retailers.

* Business buyers.

* Quality reviewers, where applicable.

Collect only the information needed for the account and business workflow. Business verification documents should be private and visible only to authorised reviewers.

### E. Authentication and account settings

Include:

* Signup and login.

* Password recovery.

* Secure sessions.

* Role-based permissions.

* Business profile management.

* Account status and verification status.

* Notifications and security settings.

Never rely on hiding buttons in the frontend as the only permission check. The backend must enforce access rules.

### 9\. User dashboards

The platform should have one application with different dashboards based on user roles. Users should see only the functions appropriate to their permissions.

### Farmer / grower dashboard

Include:

* Register a new saffron batch.

* Record origin, harvest date, quantity and declared grade.

* Attach supporting documents.

* View submission and review status.

* Manage available inventory.

* View incoming and outgoing transfer requests.

* See the batch's recorded history.

* Publish permitted marketplace listings.

### Collector / aggregator dashboard

Include:

* View incoming batches and transfer requests.

* Confirm receipt and actual received quantity.

* Maintain inventory from multiple source batches.

* Record onward transfers.

* Manage documented quantity discrepancies.

* Preserve source relationships when combining batches.

If stock from different source batches is combined, the system must retain links to every source rather than replacing them with a single untraceable origin.

### Processor / grader dashboard

Include:

* Receive and process batches.

* Record declared grades and grading methods.

* Attach laboratory reports where available.

* Record processing dates and packaging events.

* Document samples, wastage and losses.

* Create package records linked to source batches.

* Manage package inventory.

### Wholesaler / retailer dashboard

Include:

* Receive stock and confirm quantities.

* View batch and package history.

* Manage inventory.

* Create and update listings.

* Set asking prices and minimum order quantities.

* Respond to enquiries and quotations.

* Track orders once order management is implemented.

### Buyer dashboard

Include:

* Browse and compare products.

* Filter by grade, quantity, price and seller.

* View product and traceability details.

* Send enquiries and request quotations.

* Save products or sellers.

* Track enquiry and order status.

* View the public verification record.

### Admin / reviewer dashboard

Include:

* Review account registrations.

* Approve, reject or suspend accounts.

* Review batch submissions and supporting evidence.

* Manage product listings and reports.

* Review quality-document status.

* Inspect inventory and traceability records.

* Handle disputes and discrepancies.

* View administrative audit logs.

* Manage roles, permissions and platform settings.

An administrator should not silently rewrite a traceability event. Corrections should create attributable audit records.

### 10\. The inventory and traceability engine

This is the most important functional component of the final platform.

### Batch management

Every batch should have:

* A unique batch ID.

* Source and origin information.

* Harvest details.

* Initial weight and unit.

* Declared grade and grading method.

* Supporting documents.

* Current recorded status.

* Recorded custody history.

* Associated package records.

### Transfer management

A transfer should capture:

* Sending participant.

* Receiving participant.

* Batch or package being transferred.

* Quantity and unit.

* Transfer date and time.

* Confirmation status.

* Supporting evidence, where required.

The system should prevent invalid transfers, duplicate processing and quantities exceeding available stock.

### Package management

Every package should have:

* A unique package ID.

* A parent batch or parent package reference.

* Net saffron weight.

* Packaging date and type.

* Current recorded custodian.

* QR verification reference.

* Associated quality evidence.

* Event history.

The system should preserve parent-child lineage through splitting and, if supported, merging.

### Inventory reconciliation

For every movement, the platform should reconcile stock:

`Opening quantity + additions − removals − documented losses = closing quantity`

The precise rules depend on the type of operation. Samples, processing losses, rejected stock and adjustments should be recorded as explicit movements rather than hidden changes to a quantity field.

### 11\. Marketplace and price management

Treat the marketplace as a business workflow, not simply a catalogue.

### Product listings

Each listing should include:

* Seller and business profile.

* Product name and photographs.

* Declared grade and grading method.

* Net weight or available quantity.

* Asking price and currency.

* Minimum order quantity.

* Available inventory.

* Linked batch or package record.

* Listing status.

### Pricing records

Keep these separate:

* Reference price.

* Seller asking price.

* Quoted price.

* Agreed transaction price.

* Platform fee, if applicable.

Record the unit, date, currency and applicable quantity for each price. Access to confidential transaction prices should be controlled by permissions.

A reference price can improve transparency, but it should come from a defined, reliable methodology. It should not be presented as an official or market-wide price without evidence.

### Enquiries and orders

Start with enquiries and quotations. Add order creation, acceptance, cancellation, fulfilment and payment status as later milestones.

Payments, refunds, shipping integrations and automated payouts should come only after the core inventory and transaction workflow is reliable.

### Part III — Technical architecture and database

### 12\. Recommended technology stack

Your previously considered stack is a reasonable starting point.

| Layer          | Recommended technology                         | Responsibility                                               |
| -------------- | ---------------------------------------------- | ------------------------------------------------------------ |
| Frontend       | Next.js, React, Tailwind CSS                   | Public pages, dashboards, marketplace and QR pages           |
| Backend        | Node.js and Express                            | API, authentication, validation and business logic           |
| Database       | PostgreSQL                                     | Users, batches, inventory, events, packages and listings     |
| File storage   | Cloudflare R2                                  | Product images and supporting documents                      |
| Authentication | Secure sessions or a trusted identity provider | Login and access control                                     |
| Blockchain     | Evaluate Hyperledger Fabric                    | Selected traceability events between authorised participants |
| Optional later | Redis                                          | Caching, queues or performance improvements where needed     |

You do not need Redis or a blockchain network to finish the initial platform. Build the business workflows first, then introduce the additional infrastructure when its purpose and requirements are clear.

### 13\. Database tables to plan for

Design the database around the relationships between participants, batches, packages, transactions and events.

| Table               | Main purpose                                                      |
| ------------------- | ----------------------------------------------------------------- |
| users               | User identities and account status                                |
| businesses          | Business profiles and verification                                |
| memberships         | User-to-business relationships and roles                          |
| batches             | Origin, harvest details, initial quantity and status              |
| batch_events        | Registration, review, transfer, processing and correction history |
| custody_transfers   | Sender, receiver, quantity and receipt confirmation               |
| packages            | Package IDs, parent relationships, weight and QR references       |
| inventory_movements | Stock changes, splits, losses and adjustments                     |
| quality_records     | Grade, method, test results and verification status               |
| documents           | References to supporting reports and certificates                 |
| listings            | Seller, product, price, quantity and listing status               |
| enquiries           | Buyer requests, quotations and responses                          |
| orders              | Commercial orders, when order management is implemented           |
| price_records       | Reference, asking, quoted and actual transaction prices           |
| ledger_anchors      | Event hashes and confirmed ledger transaction references          |
| audit_logs          | Administrative actions and security events                        |

You do not need to create every table at once. Start with users, businesses, batches, events, packages and inventory movements. Add marketplace tables after the traceability workflow works.

### How the records connect

A batch can have many events and many packages. Each package links to its parent batch or package. Listings reference available inventory. Ledger references are linked to the corresponding events.

For production, the backend must handle concurrent transfers, duplicate requests, database failures and blockchain confirmation delays. Store personal information and confidential business records off-chain.

### 14\. Blockchain integration roadmap

Do not start by putting the entire database on a blockchain.

The proposed workflow is:

* A participant submits an operation through the website.

* The backend authenticates the user and validates the request.

* The database records the operation as pending or prepares the transaction.

* The backend submits the selected traceability event to the ledger.

* The system verifies transaction confirmation.

* The confirmed ledger reference is linked to the event.

* The verification page displays the record and its appropriate verification status.

You will also need to handle failed submissions, retries, duplicate operations, corrections and reconciliation between the database and ledger.

Blockchain provides tamper-evident records under its trust assumptions. It does not establish that the original weight, grade or physical saffron was genuine. That requires appropriate evidence and verification.

### Part IV — Development roadmap for the final platform

Build the final website in the following phases.

### 1

Public website and design system

Build the homepage, marketplace preview, traceability lookup, join-network page, responsive navigation and reusable components.

Milestone: visitors can navigate the site, browse sample listings and inspect a sample traceability record.

### 2

Authentication and roles

Implement signup, login, business profiles, secure sessions and backend-enforced permissions.

Milestone: farmers, buyers and admins can access the correct functions.

### 3

Batch and inventory management

Implement registration, review, custody transfers, event history, quantity reconciliation and package splitting.

Milestone: one batch can move through the entire core workflow without inconsistent quantities.

### 4

Marketplace

Implement inventory-linked listings, filters, prices, enquiries and quotations.

Milestone: different sellers can list traceable products and buyers can contact them.

### 5

Quality evidence and governance

Add document storage, reviewer workflows, audit logs, correction records and dispute handling.

Milestone: the platform distinguishes declared information from reviewed or independently supported claims.

### 6

Real blockchain integration

Select the network, define the event model, implement transaction submission and confirmation, and test recovery and reconciliation.

Milestone: real, independently verifiable ledger transactions correspond to actual application events.

### 7

Pilot and production readiness

Test the system with real participants, evaluate usability, secure the application, establish backups and recovery, and validate the commercial model.

Milestone: a small pilot demonstrates that the platform works reliably in real-world conditions.

These phases are milestones, not fixed deadlines. Complete and test the core workflow before expanding the platform.

### Part V — What to do first

### 15\. Your immediate build order

Because the demo and the final platform serve different purposes, don't attempt to build both completely at once.

First: finish the demo website.

* Create the one-page scrolling structure.

* Establish the visual identity and navigation.

* Build the shared batch simulation.

* Implement transfers, event history and package splitting.

* Add the QR verification view.

* Add the architecture and database explorer.

* Add the marketplace and pricing demonstration.

* Add the final link to the actual website.

* Test the complete journey and prepare a backup.

Then: build the actual platform.

* Create the public homepage and navigation.

* Build the marketplace and traceability lookup.

* Implement authentication and roles.

* Implement batch registration and inventory.

* Implement transfers, package lineage and audit history.

* Implement admin review and business verification.

* Add listings, enquiries, quotations and price records.

* Add quality-document workflows.

* Integrate a real blockchain only when the underlying workflow is reliable.

* Validate the platform with actual saffron businesses.

### 16\. What not to build initially

Defer mobile applications, payment gateways, shipping integrations, automatic payouts, advanced analytics, price prediction, complex blockchain governance and performance infrastructure that you have not yet demonstrated a need for.

These can all become future improvements. They should not delay the first working version.

### 17\. The definition of success for each website

| Interactive demo                                 | Final platform                                    |
| ------------------------------------------------ | ------------------------------------------------- |
| Explains the complete idea in one scrolling page | Supports real business workflows                  |
| Uses clearly labelled simulated data             | Uses persistent, access-controlled records        |
| Demonstrates the proposed architecture           | Implements and tests the architecture             |
| Shows one consistent batch journey               | Supports multiple batches and participants        |
| Demonstrates package lineage and QR lookup       | Generates and verifies real package records       |
| Shows example pricing and marketplace activity   | Maintains actual listings and transaction records |
| Ends by opening the actual website               | Becomes the product you continue to develop       |

The most important principle: build the demo to explain the complete system, but build the final platform around one reliable end-to-end workflow first: register a batch, review it, transfer it, split it into packages, list a package and verify its history.

Once that workflow is reliable, you can expand SaffronChain into the larger marketplace and business network you envision.
