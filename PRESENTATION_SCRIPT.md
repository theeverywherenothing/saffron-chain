# SaffronChain: presentation script

About 15 minutes. **Do** = what you click. **Say** = what you say, in your own words. Don't read it word for word.

---

## Before you start (the night before and 10 minutes before)

1. In the project folder, run `npm run dev` and open the link it prints (usually `http://localhost:5173`).
2. Click **Reset demo** in the top bar so everything starts fresh.
3. Use Chrome, full screen (F11), zoom at 100%.
4. Scroll once through the whole page and back up, so everything is loaded.
5. Backup: take screenshots of every section tonight, in case the laptop misbehaves.

---

## 1. Opening (hero): 1 minute

**Do:** Stay at the top. Let the flower animation finish.

**Say:**
> "This is SaffronChain. Kashmiri saffron is one of the most valuable spices in the world, but once it leaves the farm, it's very hard to know where it really came from.
>
> The flower here is the saffron crocus. Those three red threads are the saffron. Watch how they turn into a chain: from the farmer, through every hand, to the customer. That's the idea of this project.
>
> Our line is: *Every batch has a story. Make it traceable.*"

**Do:** Click **See the problem**.

---

## 2. The problem: 1 minute

**Do:** Scroll slowly. The gaps between the papers open up.

**Say:**
> "Today, every person in the chain keeps their own records. The farmer has a note, the collector has a ledger book, the processor has a grading sheet, the trader has an invoice.
>
> They don't match, and nobody can see the full picture. So four problems come up: origin is hard to check, documents change at every step, people in the middle can't see each other, and honest sellers struggle to reach buyers.
>
> These are problems we want to investigate. We're not claiming numbers here."

---

## 3. The solution: 30 seconds

**Say:**
> "SaffronChain is one shared record that does three jobs: **traceability** (where did it come from), **inventory** (how much is where), and a **marketplace** (who can buy it).
>
> One important point: the platform records claims and evidence. It doesn't magically prove the saffron is real. That still needs testing and checking."

---

## 4. The journey: 1 minute

**Do:** Scroll slowly. The red dot moves along the graph from Farmer to Customer.

**Say:**
> "Six people touch the saffron: Farmer, Collector, Processor, Wholesaler, Retailer, and finally the Customer.
>
> As the dot moves, you can see what each one **records**, **confirms**, and **receives**. The key rule is that each person only adds what they personally know."

---

## 5. Live simulation: 3 minutes (the most important part)

**Do:** Stop here. Point at the right panel ("No record yet").

**Say:**
> "Now let's run one real batch through the whole system. Its ID is SC-DEMO-001: 1,000 grams from Pampore."

**Do:** Click the big button once per step. After each click, say one line:

| Button | What you say |
|---|---|
| **Register the batch** | "The farmer, Kamran Gulzar, registers 1,000 g. It's *pending*, not on the blockchain yet." |
| **Review and approve** | "Our reviewer, Yasir Rashid, checks the documents and approves. Now it goes on the blockchain." |
| **Hand over to the collector** | "Custody moves to the collector. Notice the marker move along the route." |
| **Send to the processor** | "Same again. The receiver confirms the weight, so nobody can quietly change it." |
| **Grade the stigmas** | "The processor grades it Mongra. The grade changes from *declared* to *reviewed*." |
| **Split into two packages** | "Now 1,000 g becomes two packages of 500 g. Both still point back to the same batch." |
| **Ship a package to the retailer** | "Package A goes to a shop in Delhi. Package B stays behind." |
| **List it on the marketplace** | "The shop lists it for sale." |
| **A buyer orders 20 g** | "A buyer orders 20 g. Stock drops to 480 g automatically." |

**Do:** Click one event in the history list to expand it.

**Say:**
> "Every step is saved as an event. You can open it to see who did it, when, how much, and its blockchain block number."

---

## 6. How the blockchain works: 2 minutes

**Do:** Scroll slowly through the dark section. Four stages appear.

**Say:**
> "So what does the blockchain actually do? Four simple steps:
> 1. An event is recorded.
> 2. It gets a **fingerprint**, called a hash. Change even one letter and the fingerprint changes completely.
> 3. That fingerprint is sealed into a **block**, along with the previous block's fingerprint.
> 4. So the blocks form a **chain**."

**Do:** Scroll down to the live chain. Click **Tamper with block #…**

**Say:**
> "Watch what happens if someone secretly changes an old record, like increasing the weight. That block breaks, and every block after it breaks too. You can't change history without everyone noticing."

**Do:** Click **Restore the ledger**.

**Say (important, this shows honesty):**
> "But it can only prove the record wasn't changed. It can't prove the saffron itself was real. Also, in this demo the blockchain runs in the browser and is simulated. A real one would need a network."

---

## 7. Architecture: 1 minute

**Do:** Click **Register a batch**, then **Scan a QR code**. Watch the dot travel.

**Say:**
> "This is how the real system will be built. The website talks to a backend API, which checks permissions and rules. Data is stored in a PostgreSQL database, documents in file storage, and only important events go to the blockchain.
>
> Each box says what's working in this demo and what's planned."

---

## 8. Lineage and QR code: 1.5 minutes

**Do:** Scroll through the split animation, then down to the QR code and phone.

**Say:**
> "One batch can become many packages, and packages can split again into small retail tins. But every single package always points back to its original batch.
>
> Every package gets a QR code. A customer scans it and sees this page on their phone: where it was grown, who handled it, and whether the grade is declared, reviewed, or lab verified."

**Do (optional, good moment):** Open the QR link, or go to **`#/verify/PKG-DEMO-001-A`**, to show the real verification page for the batch you just ran. Then press Back.

---

## 9. Data and prices: 1 minute

**Do:** Click 2 or 3 tabs (Batches, Custody transfers, Ledger anchors). Then click **View as the public** / **View as a party to the trade**.

**Say:**
> "Behind everything is a proper database: users, batches, transfers, packages, stock movements, quality records, listings and orders.
>
> For prices we keep three things separate: the **reference** price for a grade, the seller's **asking** price, and the **agreed** price in an actual deal. The public can't see private deal prices. Only the buyer and seller can."

---

## 10. Marketplace: 30 seconds

**Say:**
> "Every listing is linked to a real package, so a buyer can check its full history before buying. A seller can never list more stock than they actually have."

**Do (optional):** Click **Send enquiry** to show the buyer messaging the seller.

---

## 11. Closing: 30 seconds, then go to the workspace

**Say:**
> "To summarise: SaffronChain gives saffron a traceable history, honest inventory, and a marketplace built on that trust.
>
> Being honest about limits: the blockchain here is simulated, there's no real login yet, and data is stored in the browser. Next we build the real backend, add proper login, connect real lab reports, and then test with real farmers."

**Do:** Click **Open the workspace**.

---

## 12. Workspace demo: 2 to 3 minutes

**Say:**
> "Apart from the story, here's the working platform. There's no login in the demo; you just pick a role."

**Do and say, one role at a time:**

1. **Yasir Rashid (Admin)**: "The admin sees what needs attention: new batches to approve and new businesses to verify." Click **Batch review** and approve one batch.
2. Use the dropdown at the top to switch to **Kamran Gulzar (Farmer)**: "The farmer sees their batches and can register a new harvest."
3. Switch to **Rohan Iyer (Buyer)**: click **Marketplace**, open a listing, add it to the cart, and check out. "No payment is taken; it's simulated. Stock goes down and a new block is added."
4. Click the **Ledger** button in the top bar: "Every action we just did shows up here as a new block."

**End with:**
> "So that's SaffronChain: from one saffron flower in Pampore, to a package anyone can verify with their phone. Thank you, I'm happy to take questions."

---

## Likely questions (short answers)

- **"Is this a real blockchain?"** No, it's simulated in the browser. The hashing is real SHA-256, but there's no network. The real version would use something like Hyperledger Fabric.
- **"Can't someone just enter false data at the start?"** Yes. That's why we separate *declared*, *reviewed* and *lab-verified*. The blockchain stops later changes; it doesn't check the first entry.
- **"Why not put everything on the blockchain?"** Personal details and private prices must stay private. We only store fingerprints of important events.
- **"How do you stop sellers overselling?"** Every listing is tied to a package's actual stock, and the system blocks orders above it.
- **"What about mixing batches?"** Not supported yet. Right now packages can only split. Merging is a planned next step.
- **"Is the data real?"** No, it's all demo data, labelled as such on screen.

---

## If something goes wrong

- Something looks stuck: click **Reset demo** and refresh the page.
- The simulation is already finished: **Reset demo**, then scroll back to the simulation.
- The laptop or projector fails: use your screenshots and talk through them using this same script.
