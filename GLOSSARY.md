# SaffronChain

A traceability, inventory and marketplace network for Kashmiri saffron. This demo explains the idea and simulates it entirely in the browser.

## Participants

**Persona**:
A demo identity a visitor adopts to see one participant's dashboard. Personas are not accounts.
_Avoid_: User login, account

**Participant**:
A business or person that records, confirms or receives saffron in the supply chain (farmer, collector, processor, wholesaler, retailer, buyer, reviewer).
_Avoid_: Actor, member

**Custodian**:
The participant currently recorded as holding a batch or package.
_Avoid_: Owner, holder

## Traceability

**Batch**:
A quantity of saffron registered once by its grower, with one origin and harvest. It is the root of every lineage.
_Avoid_: Lot, consignment

**Package**:
A sealed, individually identified unit created from a batch (or from another package) by splitting it. It always references its parent.
_Avoid_: Item, unit, product

**Lineage**:
The parent–child chain that links a package back to its source batch.
_Avoid_: Ancestry, provenance tree

**Event**:
An attributable record of something that happened to a batch or package: registration, review, transfer, processing, split, listing or sale.
_Avoid_: Log entry, activity

**Custody transfer**:
An event that moves a batch or package from one custodian to another and becomes complete once the receiver confirms the quantity.
_Avoid_: Shipment, handover

**Declared grade**:
The grade the seller or processor claims. It is shown as unverified until a reviewer accepts the evidence for it.
_Avoid_: Grade (unqualified), certified grade

## Ledger

**Simulated ledger**:
An in-browser chain of blocks where each block's hash covers the previous hash and an event's payload. It is tamper-evident, but it has no network or consensus.
_Avoid_: Blockchain (unqualified), on-chain

**Ledger anchor**:
The link between an event and the block that records its hash.
_Avoid_: Transaction (unqualified)

**Verification page**:
The public view a QR code opens, showing a package's lineage, events and anchor status.
_Avoid_: Product page

## Marketplace

**Listing**:
A seller's offer of a package they hold. Its quantity can never exceed that package's available stock.
_Avoid_: Product, ad

**Order**:
A simulated purchase of a listing. It draws down the stock and records an agreed price.
_Avoid_: Sale, purchase

**Enquiry**:
A buyer's question or quote request about a listing. It does not draw down stock.
_Avoid_: Lead, message

**Reference price**:
A per-gram benchmark for a grade, source and date that comes from a stated method.
_Avoid_: Market price, official price

**Asking price**:
The per-gram price a seller sets on a listing.
_Avoid_: List price

**Agreed price**:
The per-gram price recorded on a confirmed order. It is confidential to the parties and admins.
_Avoid_: Sale price, final price
