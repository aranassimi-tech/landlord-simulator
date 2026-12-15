# Landlord Simulator – Game Design

Dec 12, 2026 · @Ara

## Overview

Landlord Simulator is a browser game where you borrow money, buy buildings and fill them with tenants whose personalities you only discover over time. The core puzzle is choosing who lives next to whom.

Core loop:

1. Take a loan from the bank.
2. Buy a building.
3. Post a notice and choose tenants from their application letters.
4. Collect rent, fix what breaks, upgrade apartments and keep neighbours happy.
5. Learn tenants' hidden traits, earn XP and reputation, unlock perks.
6. Take new loans and grow into a portfolio.

Tone: realistic at heart, with a comedic streak in tenant drama and events.

Goals: an endless sandbox with achievements and challenges along the way (see Achievements and challenges). Bankruptcy is possible.

## Look, platform and time

- **Art style:** pixel art for the building and people; the interface around it is colourful, rounded and cosy, in the Nunito font, with icons instead of text wherever possible and soft animations. Pinch or the zoom buttons zoom into the building. Handled mail (closed applications, answered requests) disappears from the inbox automatically. Spare space on a floor becomes a lobby, laundry or storage room.
- **View:** the building seen from the side, like a dollhouse, with every apartment visible.
- **Inside the apartments:** tenants walk, sit and sleep; windows light up at night with a day/night cycle; problems are visible (smoke, leaks, music notes, angry bubbles); a small mood icon floats over each tenant.
- **Platform:** browser game for phone and computer.
- **Saving:** progress is saved between sessions.
- **Time:** hybrid. Days pass in real time with pause and speed buttons; speeds are pause, 1×, 2× and 4×; one day lasts about 10 seconds at 1×, so a month takes about 5 minutes. Each month ends with a rent-day summary screen. Big events (complaints, breakdowns, new applicants) pause the game automatically; small things appear as notifications.
- **Sound:** background music and sound effects (cash on rent day, barking, loud music), added after V1.

### Saves, help and layout

- **Save slots:** 3, so you can run different playthroughs side by side.
- **Phone layout:** the building fills the screen; Tenants, Money, Bank and other menus open as panels from a bottom bar.
- **Help:** an optional guided first month offered when a new game starts (first tenant through first rent day), hint pop-ups the first time something happens, and a help page in the menu.

### Key screens

**Rent-day summary** (end of every month):

- Money in and out: rent collected, loan payment, running costs, repairs, profit
- Who paid late, with quick action buttons
- Mood overview: each tenant's happiness and its change since last month
- The month's highlights: funny events, revealed traits, new friendships

**Tenant card** (tap a tenant):

- Basics: name, age, avatar, job, rent, lease end
- Traits: discovered traits shown, hidden ones shown as ???
- Relationships: who they like and dislike in the building
- History: late payments, complaints and events involving them

## Start of the game

Every player gets the same start; there is no difficulty setting.

1. **Main menu:** New game, Continue, Character creator, Settings.
2. **Choose a country (USA or Sweden) and create your landlord:** name, avatar and 2 landlord traits.
3. **Choose a loan:** the bank offers a few loan sizes. A bigger loan means bigger monthly payments and more risk.
4. **Buy a building:** any building the money covers. What is left over is your cash buffer for repairs, upgrades and empty apartments.

The loan and the building are separate choices. The game recommends the smallest loan and the cheapest building, but the player decides.

**Starting numbers** (first values to balance):

- Starting savings: $40,000
- First loan offers, 30-year term: $260,000 at 5.0% (about $1,400/month), $520,000 at 5.5% (about $2,950/month), $800,000 at 6.0% (about $4,800/month)

A bigger building is harder to start with for two reasons: the payments are bigger, and filling many empty apartments costs notice fees and lost rent.

## The landlord

The landlord is a character too, with 2 traits picked at creation.

**What landlord traits affect:**

- **Repairs:** you can only fix things yourself if a trait covers it, and you are still slower than a repair company.
- **Tenant relations:** for example, Charming makes complaints easier to settle.
- **Money:** for example, Negotiator gets better deals from companies.
- **Neighbour clashes:** if you live in your own building, your traits match or clash with your neighbours.

| Landlord trait | Effect |
| --- | --- |
| Handy | Fix wood, furniture and small things yourself |
| Plumbing know-how | Fix water problems yourself |
| Electrical know-how | Fix power and lighting yourself |
| Charming | Complaints and requests settle more easily |
| Negotiator | Cheaper contracts with insurers, utilities and repair companies |
| Strict | Tenants break fewer rules but like you less |
| Easygoing | Tenants like you more but push their luck |
| Night owl / Early bird / Dog owner | Lifestyle traits that matter if you live in the building |

**Where you live.** You can live in one of your own apartments. It saves your living cost but uses an apartment, and your neighbours affect you. If you live elsewhere, you pay a monthly living cost of about $600.

## Buildings

The property market shows 4–6 listings at a time, mixing building types and areas; listings change every few months. Any listing can be bought from the start. Apartments come in three sizes with a market rent each: studio $650, 1-bedroom $1,100, 2-bedroom $1,650 per month (suburbs; scaled by area). Prices and rents are first values to balance.

| Building | Units | Apartment mix | Price, suburbs (USD) | Full rent, suburbs (USD/month) | Character |
| --- | --- | --- | --- | --- | --- |
| Small house | 2 | 2 × 2-bedroom | 280,000 | 3,300 | Safe first building (recommended) |
| Old fixer-upper | 6 | 4 studios, 2 × 1-bedroom | 290,000 | 4,320 | Cheap, but things break constantly; repairs cost 50% more and rents are 10% lower. Hard but fair: a small profit if you keep up with repairs, a loss if you neglect it |
| Townhouse | 4 | 2 × 1-bedroom, 2 × 2-bedroom | 560,000 | 5,500 | Balanced |
| Apartment block | 8 | 2 studios, 4 × 1-bedroom, 2 × 2-bedroom | 800,000 | 9,000 | Most income and most drama |

In 5-year test runs (random tenant picks), a small house in the suburbs on the small loan earns about $700 a month, a townhouse about $900 and a block on the large loan about $1,800. Living in your own small house leads to bankruptcy in about 1 run in 8.

**Layouts.** Every apartment has its main room with a kitchen and a bathroom; a 1-bedroom adds one bedroom and a 2-bedroom adds two. Floors hold several apartments where there is space, joined to the stairwell by a corridor.

| Building | Floors, from the ground up | Stairs | Balconies |
| --- | --- | --- | --- |
| Small house | 2-bedroom / 2-bedroom | Outside staircase to the upper apartment | None |
| Old fixer-upper | 3 apartments / 3 apartments | Stairwell | One rickety balcony on the top floor that sometimes breaks |
| Townhouse | 2 × 1-bedroom / 2 × 2-bedroom | Stairwell | Both upper apartments |
| Apartment block | 3 / 3 / 2 (big flats on top) | Stairwell | Both top-floor flats |

**Balconies** give a small mood bonus, a bigger one to smokers and plant lovers. Adding balconies as an upgrade comes with upgrades in V2.

**Areas.** Every building type can be listed in one of three areas, which scale its price and market rent:

| Area | Price and rent | Character |
| --- | --- | --- |
| City centre | ×1.4 | Expensive, high rent, more young professionals |
| Suburbs | ×1.0 | Balanced, more working adults |
| Outskirts | ×0.75 | Cheap, lower rent, more students and retirees |

**Buying.** What you see is what you get: a building's condition is shown in full before you buy, with no hidden faults.

**Customising.** You can name each building and change its paint and decor (facade colour, door, window boxes). Upgrades such as a new kitchen or a balcony show in the pixel art.

## Bank and loans

The bank offers one kind of loan: a lump sum paid back monthly at a fixed interest rate.

- **Changing offers:** every couple of months the bank shows a new set of offers with different amounts and rates. Timing when you borrow matters.
- **What unlocks better offers:** credit score, the value of your buildings (used as security) and your landlord reputation. A weak profile gets small, expensive offers or none.
- **Credit score:** rises when you pay on time, drops when you pay late.
- **Extra loans:** you can take more loans later if the bank offers them, for example to buy another building.
- **Missed payments:** 1st miss = warning and fee. 2nd = credit score drop. 3rd = the bank seizes a building. Losing everything means bankruptcy: game over, with a summary of your landlord career, and you start a new game.
- **Building value** changes with upgrades, condition and tenants. Buildings can be sold. You can pay part of the loan back early at any time; the monthly payment is then recalculated and goes down.

## Running costs

Every building has monthly running costs, paid on rent day.

- **Utilities:** water, heating and electricity for shared areas.
- **Insurance:** covers big disasters such as fire or flooding.
- **Property tax:** based on the building's value.

Insurance and utilities come from different companies with different contracts, prices and coverage. You can switch provider, like in real life: a cheap insurer might pay out less after a flood.

## Tenants

Each apartment has one tenant. Each tenant has a name, an age, an avatar, one job and 3 traits: 1 fixed trait from the job plus 2 rolled traits based on job and age. Traits never change in V1.

### Tenant pool

Every new game generates a pool of about 150 people living in the city. All applicants come from this pool, so the same people can apply again, move between buildings and come back. Some people already know each other when the game starts: a few friendships and feuds exist from day one, and two friends might apply together for neighbouring apartments. Everyone's age goes up once a year; in V1 their job and traits stay the same.

- **Known traits stay known:** if you learned someone is a night owl, you still know it when they reapply.
- **They remember you:** an evicted tenant won't apply again; a happy ex-tenant prefers your buildings.
- **Rejected applicants** can reapply later, a little offended.
- **Relationships last:** friends and enemies stay that way after moving.
- **Ex-tenants** live elsewhere in the city and can return.
- **Moving between your buildings:** you can offer a tenant a move (for example to split up a feud), and tenants can ask to move, for example to a bigger apartment.

**Applications.** Each applicant sends a letter showing name, age, avatar and job. The letter is written in their own voice (a student writes casually, a lawyer formally), and small phrases hint at traits, such as "I work odd hours" or "I love having friends over". The avatar can hint too (headphones, tool belt). Unlocked perks add facts to the letter, such as references or a background check.

**Discovering traits:**

- **Events** reveal traits, for example a 2am noise complaint reveals a night owl.
- **Time** reveals about one trait every 2 months, so all traits are known after about 6 months unless events reveal them sooner.
- **Gossip** from neighbours reveals traits of other tenants.

**Relationships:**

- Every pair of tenants has a mood score (like or dislike).
- Next-door neighbours (above, below, beside) matter most.
- Pairs can become friends or start feuds.

**When a tenant is unhappy** they pay rent late, complain or cause trouble, and leave bad reviews that lower your reputation.

**Moving out.** Tenants give notice when they are very unhappy, or for life reasons such as a new job. You can end a tenancy in two ways:

- **With notice:** no penalty. The notice period depends on the lease: 1 month on a short lease, 3 months on a long one (1 month in V1, before contracts exist).
- **Kicked out on the spot:** the tenant leaves immediately, but you lose reputation.

Either way, neighbours react: the tenant's friends get upset and their enemies get happier.

### Happiness

Each tenant has a happiness score fed by four things:

- **Neighbours:** liked or disliked traits next door.
- **Apartment condition:** broken things and wear lower it.
- **Rent vs wage:** rent in the stretch zone causes stress.
- **Landlord response:** how fast you fix things and handle complaints.

### Rent and affordability

Each apartment has a suggested market rent, and you can set it higher or lower. Wages are hidden from the player: choosing tenants is a vibe check based on their letter and look, and the rules below run in the background. Each person's rent budget is about 35% of their wage. They only apply if the rent is at most 10% over their budget. Inside the budget they are relaxed; in the stretch zone they are stressed and pay late more often.

*Rent curve (14 Dec 2026):* there is no minimum or maximum rent any more. Market rent is neutral. Cheaper rent gives a mood bonus that grows exponentially (90% +2, 80% +4, 70% +6, 50% +16, max +25). From 105% of market the penalty grows exponentially (110% −1, 120% −6, 130% −12, 140% −24, 150% −42, max −60); thrifty tenants feel it 30% more, and rent over their budget adds −6. The rent stepper shows the mood effect as a chip, which turns red with a warning from 115%; tap it for a bubble.

### Leases and late rent

- **Lease length** is chosen when the contract is signed.
- **Negotiation (14 Dec 2026):** after you set the terms, the applicant may come back with up to 3 requests: a looser house rule they clash with ("Could I bring my dog?", which also reveals the trait), a stricter rule they'd like, lower rent (5–10%, more likely when the rent is high or they are thrifty), their preferred lease length, or a different notice period. You accept or refuse each one. Each yes is +2 mood; refusals cost mood and may make them walk away (about 12% per refused point, at most 70%; easygoing tenants half as likely).
- **Rent changes** only when a lease is renewed.
- **Late rent:** you choose a friendly reminder, a firm warning, or letting it slide this time. Repeated late rent is a valid reason for eviction.

### Finding tenants

- Posting a notice costs money, in three tiers: Basic ($50, 2–3 applicants), Standard ($150, 4–5 applicants), Premium ($400, 6–8 applicants).
- Letters arrive over a few days.
- An empty apartment earns no rent, so waiting for the perfect tenant has a price. Filling a big building is slower and more expensive than filling a small one.

When a tenant moves out, the apartment needs cleaning and repairs before the next tenant can move in. The cost depends on how worn it is.

### Requests, complaints and events

- **Requests:** "Can I get a dog?", "Can you lower my rent?", "Can I paint my bedroom?" You accept or decline.
- **Complaints with choices:** "Erik's music is too loud" – talk to Erik, warn him, or ignore it.
- **Random events,** often funny: a tenant locked out at 3am, a surprise party, a lost cat in the stairwell. Many events reveal traits.

Only events with a choice (complaints, requests, breakdowns, late rent, renewals) pause the game. Small news (a shared dinner, gossip, a cleaned stairwell, a tenant giving notice) arrives quietly as mail.

**How often events happen.** There is a small chance of an event every day, and an event is guaranteed if about 24 days pass without one, so there is at least one most months. Trash-room messes and a shared-WiFi request are in the event pool too. WiFi comes up only in buildings that don't have it yet.

**Talking to tenants.** Tap an apartment to open its card, or hold it for half a second to open a round quick menu around the tenant's portrait: Chat, Gift, Remind, Discount and Card. An action that is cooling down looks faded, and tapping it says how many days are left. Action buttons show no "ready" label.

**Live reactions.** A round white bubble with a happy, neutral or angry face pops up over a tenant and floats away. It shows after your choices and actions, and when something happens to them, such as a noise complaint, a problem, a finished repair, a party next door, late rent or moving in. It never shows while you are still choosing. A bubble also pops up any time a tenant's happiness moves by 2 points or more. Calm mode tones it down.

**Clock.** The time bubble shows the day and date in bold, with the year and time underneath (for example "2027 · 09:00").

**Every good choice has a catch.** Nice options carry a hidden risk that can come back weeks later, or make a neighbour jealous. For example, paid soundproofing may be botched, a 22:00 party can run late, stairwell plants wilt unless a green-thumb tenant lives there, a stairwell cleaner doesn't stop whoever leaves the trash, pest control fails if the tenant is messy, and shared WiFi can crash. A jealous tenant (more likely a neighbour, a penny-pincher, a complainer or a gossip) loses mood and may ask for the same deal: lower rent, a paint job, or paying late. Discounts and gifts from the quick menu can cause jealousy too. Choices with a catch show the risk icon.

**Happiness at a glance.** The tenant list shows each tenant's face and happiness number, so you don't need to open their card.

**Mood trend.** A small green up arrow or red down arrow next to the happiness number shows whether a tenant's mood rose or fell by 2 or more over the last week.

**Month-end card.** On rent day a card shows profit, money in and out, every tenant's face, the happiest and unhappiest tenant, how many events happened that month, reputation with an up or down arrow, and who paid late.

**Sounds.** Soft built-in sound effects for taps, new mail, events, rent day (coins, or a low tone on a loss) and reaction bubbles. They can be turned off under Display in Settings.

**Replying to applicants.** You can ask each applicant one question (free time, daily routine, pets and smoking, or what kind of neighbour they are). The answer arrives by mail the next day and may hint at a hidden trait. When turning someone down, a polite no keeps them from feeling offended if they apply again.

**Daily routines.** Tenants leave for work or school and come home based on their job: tradespeople leave early, nurses work nights, chefs work evenings, DJs play gigs late on some nights, and remote workers, retirees and the unemployed stay home. In apartment buildings they walk through the stairwell.

## Jobs

The job is visible on the application. Jobs depend on age. Wages are monthly, in USD, and are first values to balance during testing.

| Job | Age group | Wage (USD/month) | Fixed trait | Job effect |
| --- | --- | --- | --- | --- |
| Student | 18–25 | 1,500 (incl. student aid) | Night owl | Rent often late |
| Café worker | 18–25 | 2,600 | Social butterfly | Home in the evenings |
| Apprentice carpenter | 18–25 | 2,500 | Handy | — |
| Carpenter | 22–65 | 4,500 | Handy | Cheaper wood and furniture repairs |
| Plumber | 22–65 | 4,800 | Handy | Water leaks fixed instantly |
| Electrician | 22–65 | 5,000 | Handy | Lights and power rarely break |
| Nurse | 22–65 | 5,200 | Night shift | — |
| Police officer | 22–65 | 5,000 | Watchful | — |
| Chef | 22–65 | 3,500 | Good cook | — |
| DJ / musician | 22–65 | 2,000–8,000 (unstable) | Loud music | — |
| Remote IT worker | 22–65 | 7,000 | Homebody | Needs quiet during the day |
| Lawyer | 22–65 | 9,000 | Knows their rights | Tolerates high rent |
| Influencer | 22–65 | 500–12,000 (very unstable) | Online presence | — |
| Unemployed | 22–65 | 1,500 (benefits) | Homebody | Risky rent |
| Retiree | 65+ | 2,400 (pension) | Quiet type | Very reliable rent |
| Retired handyman | 65+ | 2,600 (pension) | Handy | — |

## Traits

Each tenant has 3 traits: the job's fixed trait plus 2 rolled traits. Any character can roll any trait, so a student can be Handy too. Traits are hidden until discovered; the fixed trait is the exception, because the job on the application gives it away. The puzzle comes from combinations: a nurse looks perfect on paper but clashes with a night owl next door.

| Trait | Base chance | Effect | Gets along with | Clashes with |
| --- | --- | --- | --- | --- |
| Handy | 10% | Fixes small things in their own apartment for free | Everyone | — |
| Night shift | 2% | Sleeps in the daytime, hates daytime noise | Quiet types | Party animals, loud music |
| Watchful | 3% | Fewer break-ins and less vandalism | Retirees, quiet types | Party animals |
| Good cook | 8% | Big boost to party mood | Social butterflies | — |
| Loud music | 5% | Music noise at night | Night owls, party animals | Quiet types, nurses |
| Homebody | 10% | Home all day, notices everything, needs quiet | Quiet types | Noisy neighbours |
| Knows their rights | 3% | Sues if you break the contract | — | Complainers |
| Online presence | 3% | Their mood boosts or wrecks your reputation | Social butterflies | — |
| Night owl | 12% | Loud late at night | Night owls | Early birds, nurses |
| Early bird | 10% | Up at 5am | Quiet types | Night owls, party animals |
| Party animal | 8% | Throws parties, wears out the apartment | Social butterflies | Quiet types |
| Quiet type | 12% | Never causes trouble, complains about noise | Quiet types, retirees | Noisy neighbours |
| Social butterfly | 10% | Raises the mood of everyone next door | Party animals | — |
| Gossip | 8% | Reveals neighbours' traits, spreads mood-lowering rumours | Social butterflies | Quiet types |
| Neat freak | 8% | Apartment stays in great condition | Neat freaks | Messy tenants, dog owners |
| Messy | 8% | Apartment wears faster, attracts pests | Messy tenants | Neat freaks |
| Dog owner | 10% | Barking, wear on floors | Pet owners | Neat freaks, allergic tenants |
| Cat owner | 10% | Quiet, but scratches | Pet owners | Allergic tenants |
| Allergic | 6% | Unhappy next to pets and smoke | — | Pet owners, smokers |
| Smoker | 8% | Smell spreads, apartment loses value | Smokers | Allergic tenants, neat freaks |
| Green thumb | 6% | Plants raise building value | Green thumbs | — |
| Complainer | 6% | Complains over small things, leaves bad reviews fast | — | Almost everyone |
| Easygoing | 10% | Rarely unhappy, calms neighbours | Everyone | — |
| Forgetful | 6% | Pays rent late, never on purpose | — | — |
| Penny-pincher | 6% | Haggles over rent, never misses a payment | — | — |

### Trait odds by job and age

The 2 rolled traits start from the base chance, then job and age multiply it. Opposites can never appear together (Night owl + Early bird, Neat freak + Messy, Party animal + Quiet type). All numbers are first values to balance in testing.

| Modifier | More likely (×2–3) | Less likely (×0.5) |
| --- | --- | --- |
| Age 18–25 | Party animal, Night owl, Messy | Early bird, Green thumb |
| Age 26–64 | Dog owner, Neat freak, Early bird | Party animal |
| Age 65+ | Early bird, Quiet type, Green thumb, Complainer, Gossip | Party animal, Night owl, Loud music |
| Student | Forgetful, Party animal | Penny-pincher |
| Carpenter, plumber, electrician | Early bird, Messy | — |
| Nurse | Neat freak, Easygoing | Party animal |
| Police officer | Early bird, Dog owner | Smoker |
| Chef | Social butterfly, Smoker | — |
| DJ / musician | Night owl, Party animal, Smoker | Early bird |
| Remote IT worker | Cat owner, Quiet type | Social butterfly |
| Lawyer | Neat freak, Complainer | Forgetful |
| Influencer | Social butterfly, Party animal | Quiet type |
| Unemployed | Gossip, Forgetful | Penny-pincher |
| Retiree | Gossip, Cat owner, Penny-pincher | — |

## Maintenance, upgrades, contracts and events

**Maintenance.** Things wear out and break over time; some traits cause extra wear (pets, parties, messiness). When something breaks you can:

- **Call a repair company:** cheap and slow, or expensive and fast.
- **Fix it yourself:** only if a landlord trait covers it; free but slower than a company.
- **Ask a handy tenant:** cheap, but only works if they like you.
- **Ignore it:** free now, but mood drops and the damage can grow.

**Repair contracts.** You can sign a contract with a repair company: a monthly fee in exchange for cheaper repairs each time something breaks.

**Upgrades:**

- **Per apartment:** new kitchen, bathroom, balcony and similar. Raises rent and tenant mood.
- **Building-wide:** elevator, laundry room, gym, rooftop terrace.

**Contracts** let you set:

- Rent amount (more money, less happy tenants)
- Lease length (long leases are harder to end)
- House rules (no pets, no smoking, quiet hours)
- Deposit (covers damage when a tenant leaves)

**Events:**

- **Building party:** everyone mingles and relationships improve, but noise-haters may dislike it.
- **Cleaning / work day:** tenants fix up the building together, making repairs cheaper.

## Progression and perks

The landlord earns XP and levels up, builds a reputation, and spends points in a skill tree.

- **XP and levels:** each level gives a skill point.
- **Reputation:** shown as 1–5 stars overall and per building, with short readable tenant reviews (for example "Fixed my sink in 2 days. 4/5"). Good reviews bring better applicants and better bank offers; bad reviews do the opposite.
- **Skill tree:** branches such as People, Money and Handyman. Example perks: application letters reveal one trait, cheaper repairs, better loan rates.

## Character creator

Opened from the main menu. Lets the player design special characters who can appear in the game.

- **What you set:** name, age, avatar, job and wage, traits and lifestyle, likes and dislikes.
- **How they appear:** you tick which saved characters to include when starting a new game, and they join that game's tenant pool.
- **Hidden traits:** custom characters follow the same discovery rules as everyone else.
- **Saving:** one character library shared by every playthrough.
- **Sharing:** export a character as a code, import a friend's code.

**Avatars** are detailed pixel art: face shapes, eyes, hair and hair colour, beards, glasses, hats and many outfits. The same avatar editor is used for the landlord.

## Countries

The country is a style choice, made when starting a new game and locked for that save. It changes how the game looks and feels, not the rules. V1 has two countries: USA and Sweden. All text is in English.

The country sets:

- **Names** of tenants (American or Swedish)
- **Building style** (for example American brownstones and duplexes, Swedish brick and wooden houses)
- **Currency**

All prices are stored in USD and converted with a fixed exchange rate, so the numbers balance the same in both countries. Rates are rechecked on the day the game is built.

| Country | Currency | Units per 1 USD |
| --- | --- | --- |
| USA | USD | 1.00 |
| Sweden | SEK | 9.46 |

More countries (for example UK, Germany, Japan) can be added later the same way.

## Building pool (V3)

V3 widens the property market from 4 building types to the pool below; the market still shows 4–6 listings at a time. It arrives together with owning several buildings at once (moved from V2 to V3 on 12 Dec 2026). Apartment buildings always have a stairwell; houses do not. Prices are for the suburbs and are first values to balance.

| Building | Units | Apartment mix | Price (USD) | What makes it different |
| --- | --- | --- | --- | --- |
| Small house | 2 | 2 × 2-bedroom | 280,000 | Safe starter (V1) |
| Duplex | 2 | 1-bedroom + 2-bedroom side by side | 300,000 | One shared wall, so the two tenants' match decides everything |
| Garden villa with granny flat | 2 | 3-bedroom house + studio | 450,000 | You can live in the main house and rent out the studio |
| Old fixer-upper | 6 | 4 studios, 2 × 1-bedroom | 290,000 | Cheap, constant breakdowns, pricier repairs, lower rents (V1; price now 290,000) |
| Haunted mansion | 5 | Mixed, odd layout | 250,000 | Rare listing; strange night events that reveal traits; some tenants refuse it |
| Student house | 6 rooms | 6 corridor rooms + shared kitchen | 330,000 | New "room" unit; mostly students apply; parties and quick turnover |
| Corner shop building | 3 + shop | 2 studios, 1-bedroom, ground-floor shop | 420,000 | The shop pays steady rent; a bakery smells nice, a bar is loud |
| Townhouse | 4 | 2 × 1-bedroom, 2 × 2-bedroom | 560,000 | Balanced (V1) |
| Victorian conversion | 5 | Mixed, high ceilings | 520,000 | Charming, high rent, old pipes |
| Seniors' residence | 6 | 6 × 1-bedroom, elevator | 600,000 | Mostly retirees apply; quiet, long leases; the elevator needs upkeep |
| Apartment block | 8 | 2 studios, 4 × 1-bedroom, 2 × 2-bedroom | 850,000 | Most income and most drama (V1) |
| Loft warehouse | 4 | 4 large lofts | 900,000 | New "loft" unit; draws DJs, influencers and creatives |
| Brick walk-up | 10 | 4 studios, 4 × 1-bedroom, 2 × 2-bedroom, no elevator | 950,000 | Top-floor tenants get unhappy without an elevator |
| Courtyard building | 12 | Mixed around a shared courtyard | 1,400,000 | Parties and cleaning days reach everyone at once |
| Tower block | 16 | Mixed, elevator, entry phone | 2,000,000 | Late game: huge income, security and elevator problems |

## Achievements and challenges

Goals work as achievements, and timed challenges pop up during play with a bonus for completing them.

- **Money:** pay off your first loan; reach a net worth of $1,000,000.
- **Buildings:** fill every apartment; own 3 buildings.
- **Tenants:** keep a tenant for 2 years; have 5 friendships in one building.
- **Landlord:** reach a 5-star reputation; go a full year with no late rent.
- **Challenges (examples):** "Fill the empty studio within 30 days" for a cash bonus; "No complaints this month" for a reputation boost; "Fix the boiler before winter" for happier tenants.

## V2 design (neighbours)

Design first, then build. Answers from the V2 question rounds on 12 Dec 2026.

*Build status: step 1 (friendships, feuds, gossip, tenant-to-tenant events, Relations tab) built 12 Dec 2026. Relationship values run from −40 to 40: friends at 15, best friends at 30, feud at −15. They drift daily from trait compatibility, fastest between next-door neighbours. Moving in together after dating waits for households (Later ideas). Feuding tenants show a shaking lightning bolt between their apartments instead of glaring in the stairwell.*

### Friendships and feuds

- **Seeing relationships:** small hearts and lightning bolts between apartments in the building view; friends and enemies listed in each tenant card; a Relations tab inside the Tenants sheet; live moments in the art, such as friends visiting each other and feuding tenants glaring in the stairwell.
- **Handling a feud:** mediate (talk to both, which can work or backfire), move one of them to another apartment, or throw a building party to improve relations for everyone. Feuds are not left to play out on their own as a choice.
- **What relationships change:** friends nearby raise happiness and enemies lower it; friends stay longer; friends help each other (cover rent, pet-sit, fix things); if one friend moves out, the other may follow.
- **Gossip:** gossipy tenants reveal hidden traits of their neighbours, and gossip about someone can start a feud.
- **Tenant-to-tenant events:** romance (two tenants start dating and may later move in together); borrowing (tools or sugar, sometimes never returned); shared projects (garden club, book club, bike repairs); arguments about parking, laundry slots or noise that turn into choice events for you.

### Upgrades and building

- **Per apartment:** kitchen, bathroom, floors, dishwasher, balcony.
- **Building-wide:** elevator, laundry, bike room, solar panels, security door.
- **Extra floors:** build new stories on top with new apartments.
- **Outdoor:** garden, BBQ area, playground, parking.
- **Effects of building work:** noise and dust make neighbours unhappy during the work; big renovations need the apartment empty; market rent goes up afterwards.
- **Paying:** from savings only, no renovation loans, instalments or grants.
- **Build time:** work inside an apartment is short (days to a couple of weeks); big building work takes realistic time, for example an elevator about 2 months and an extra floor about 6 months.
- **Built (step 3, 12 Dec 2026), first values to balance.** Apartment upgrades (cost for a studio; 1.3× for a 1-bedroom, 1.6× for a 2-bedroom): kitchen $4,500, 10 days, empty, +10% rent; bathroom $5,500, 12 days, empty, +10% and half the plumbing breakdowns; floors $2,500, 5 days, empty, +5% and 25% slower wear; dishwasher $600, 1 day, tenant can stay, +3%; balcony $8,000, 21 days, outer apartments only, tenant can stay, +8%, noisy for the whole floor. Building-wide: elevator $45,000, 60 days, 3+ floors, +7% rent on upper floors, $60/month upkeep; laundry room $8,000, 14 days, +3%; bike room $3,000, 7 days, +1%; solar panels $25,000, 30 days, power bill −40%; security door $4,000, 5 days, +3%. Building-wide costs scale with building size, except the elevator and solar. During work, tenants in the apartment lose 6 mood, neighbours 4 (sensitive tenants 8), and everyone 3 during building work. Upgrades add 70% of their cost to the building value and show in the art: parquet, tiles, dishwasher, balcony, elevator shaft, solar panels, bike rack, keypad door, scaffolding and workers.
- **Built (step 5, 13 Dec 2026).** **Extra floors:** up to 2 per building, paid from savings, about 6 months each. A new floor copies the original top floor's apartments, and its cost is half the per-apartment purchase price per new apartment (a townhouse floor is about $140,000). When you start, you choose for the current top floor: offer 20% off the rent to stay, give notice, or let them stay and be very unhappy. The art shows a rising frame and a crane. **Outdoor areas** use spots on the lot (small house 1, fixer-upper 2, townhouse 2, block 3): garden ($4,000, +2% rent), BBQ area ($2,500, +1%), playground ($5,000, +2%) and parking ($6,000, +4%, no more parking arguments). Each is drawn beside the building.
- **Loans (13 Dec 2026):** the bank always says yes on fixed terms: quick loan $25,000 at 7% over 5 years, renovation loan $75,000 at 6.5% over 10 years, big loan $150,000 at 6% over 20 years, property loan $300,000 at 5.8% over 30 years. You can hold several loans at once, pay extra on any of them (the payment is recalculated) or pay one off completely. Missed payments on any loan count towards the three strikes.
- **Services at setup:** a new game has a Services step after choosing where to live. Electricity, water, cleaning, insurance and the repair company are each signed separately, with their own company and contract length.

### Contracts and providers

- **Contract settings:** house rules (pets, smoking, parties, quiet hours, each with pros and cons) and notice period (1 or 3 months, tied to lease length). Deposits and written-in rent increases are not part of V2.
- **Providers (insurance, power, repairs):** several invented companies per country, each sitting in a cheap, standard or premium tier with its own reliability and quirks.
- **How house rules play out:** tenants sometimes break rules, which leads to choice events. You can change the rules at any time, but current tenants may get upset when a rule changes under them.
- **Built (step 2, 12 Dec 2026):** a Contracts screen under Building. House rules: pets (allowed or no), smoking (allowed, outside only, or not on the property), parties (ask me first, allowed, or no) and quiet hours (none or after 22:00). Each rule shows its upside and downside: stricter rules remove the matching events (smoke complaints, lost cats, party requests, about 40% of noise complaints), but tenants whose traits clash may break them. A rule break is a choice: warn (may happen again), fine 75 (a tenant who knows their rights may win it back) or let it go (others start bending rules too). Tenants whose traits clash with a stricter rule lose 8 mood when it changes; fans of the old setting lose a little when you loosen it. Notice period: 1 or 3 months for new 12- and 24-month leases (6-month leases always 1 month). Three months gives tenants +3 security and fewer impulsive move-outs, but your own notice also takes 3 months.
- **Providers built:** three invented companies per type and country (USA and Sweden). Insurance: cheap pays nothing towards repairs, standard pays 25%, premium 50%; the premium costs 0.6×, 1× or 1.7×. Power: cheap 0.8× with frequent outages, standard 1×, premium green 1.25× with no outages and +3 for green-thumb tenants. Repair company: cheap 0.8× with slower work and 18% of fixes failing again, standard 1×, premium 1.35×, a day faster and tenants are impressed.

### Seasons and holidays

- **Seasons change:** the look (snow, autumn leaves, summer sun, spring flowers), costs (winter heating, summer cooling), breakdowns (frozen pipes in winter, roof leaks in autumn rain) and tenant moods (winter blues, summer happiness, holiday spirit).
- **Holidays:** tenants decorate by trait (Christmas lights, Halloween pumpkins and more); holiday events such as a Midsummer party request, trick-or-treaters or a New Year fireworks complaint; landlord gestures such as holiday gifts or decorating the stairwell for a mood boost.
- **Built (step 4, 13 Dec 2026).** Seasons follow the calendar: snow on the roof and ground, falling snow and chimney smoke in winter; blossom in spring; orange trees and falling leaves in autumn. Winter gives −2 mood (homebodies don't mind) and summer +2. **Heating** runs November to March at 18°C (cheap, −5 mood, older tenants −8), 20°C or 22°C (+3), at 15, 30 or 50 per apartment per month. You choose it each November or any time under Building → Season. Winter brings more heating and pipe breakdowns.
- **Casual seasonal events** (up to two per season): snow on the steps, a snowman, flowers for the entrance, a barbecue request, a heatwave with fans for the top floor, an ice cream van, leaves to rake, and a storm-cracked window.
- **Holidays** per country. USA: New Year, Valentine's, Easter, Fourth of July, Halloween, Thanksgiving, Christmas. Sweden: Nyår, Påsk, Valborg, Midsommar, Kräftskiva, Halloween, Lucia, Jul. Some tenants decorate their windows by trait, and holiday spirit adds mood in the last week. **Your gestures:** decorate the stairwell in a style you pick, which shows in the building (lights, tree, wreath, pumpkins, maypole, flags, candles and more); gifts for everyone; a holiday party; free cards.
- **Music:** calm generated lo-fi loops whose chords change with the season. Off by default; switch on in Settings → Display.

### Building days, achievements and extras

- **Building parties and cleaning days:** you can host one (costs money, improves relations), and social or neat tenants sometimes suggest arranging one.
- **Achievements and challenges:** every achievement earns a badge on a trophy shelf; depending on the goal it also gives a cash bonus, a reputation boost or a cosmetic unlock (new paint colours, plants, stairwell decor).
- **Music:** calm background music that changes with the season.
- **Full character creator:** traits, likes and dislikes, export and import.
- **Not in V2:** the wider building pool moves to V3, together with owning several buildings.

### Changes after play-testing (13 Dec 2026)

- **House rules are lease clauses.** They are chosen per tenant when signing, together with lease length and notice period; there is no building-wide rules screen. The signing screen warns when an applicant's known traits clash with a rule.
- **Providers live in Money → Providers.** Electricity, water, stairwell cleaning, insurance and the repair company each have a contract of 1, 2 or 3 years (2 years −5%, 3 years −10%). A new building comes with the previous owner's contracts, which end within the first year. When a contract ends you compare three offers (prices change monthly) and haggle in a chat: ask for 5% or 10% off, and they may walk away if you push. Ignoring the end puts you on a flexible rate (+30%). Leaving early costs about two months' fees.
- **Relationship meter:** one bar with levels Enemies, Disliked, Acquaintances, Friends, Good friends and Best friends; dating is shown separately.
- **Households:** a couple who have dated for two months asks to move in together. You approve, approve with 10% higher rent, or say no; couples fit in any apartment. Friends can apply together as roommates for 2-bedroom apartments. Rent is split; if one can't pay, the other often covers. Break-ups or falling out lead to a choice: offer one of them an empty apartment, or decide who moves out.
- **Tutorial:** a spotlight tour of the screen in the first game, and a short spotlight tour the first time each panel opens (Building, Tenants, Relations, Money, Providers, Upgrades, apartment cards and lease signing). Restart from Settings.
- **Other:** handled events now have cool-downs so they don't come straight back; redecorating also moves the furniture around.

* **Story events (13 Dec 2026).** Over 25 new events, about 40 counting follow-ups, at the same overall rate as before. Quirky: trumpet lessons → a concert, pigeons nesting → mess, mixed-up mail, a mystery gnome → more gnomes, karaoke night. Jobs: a nurse's daytime sleep, a chef's building dinner, an influencer filming → going viral (+reputation, more applicants), student exams → results, a lawyer reviewing your leases (fines can't be disputed for a year), a tradesperson's fix-it day, a DJ set, a neighbourhood watch, a retiree tending the entrance. Building life: a parcel thief → again, a mystery smell, a blackout candle evening, lost keys, a stuck elevator, a stray dog → vet bill. Personal: a new job → lease extension, a lost job → an update, visiting parents, a puppy → a chewed door → puppy school, birthdays, heartbreak, graduation. Recently seen kinds of event are much less likely to repeat, and each story has a long cool-down.
* **Fairer reactions.** Letting one tenant paint or redecorate no longer makes others jealous. The risk is a poor DIY job you pay to fix later. Jealousy now only follows money favours: rent cuts, discounts and letting rent slide. What you choose in an event decides how soon it can return; after “sort it out yourself”, a locked-out tenant never calls again.
* **Adverts:** picking an advert size only selects it. A “Post advert” button sends it, showing the cost and rent.
* **Fixes (13 Dec 2026, beta):**
  - Condition is one % in four bands: Excellent (80+), Good (60+), Worn (35+) and Run down. Building → Condition lists apartments worst first. Tapping one (or the condition on an apartment card) opens an info screen first: what condition affects (home happiness, breakdowns, move-out clean-up cost, inspection), why it wears (building age, tenant habits, unfixed problems, cleaning), and the two fixes with before → after, cost, days and the tenant's reaction.
    - Quick fix: +15% at once; the tenant is mildly annoyed.
    - Full refurbish: to 95%. It takes 7 days, or 4 days and 30% less when the apartment is empty. With a tenant you can give 20% off the rent during the work so they aren't annoyed.
  - The building can be renamed again: the pencil next to its name on the Building sheet.
  - Power cuts show: during a building-wide outage every apartment and window goes dark, and an apartment with a "Power out" problem stays dim until it is fixed.
  - Pest control is a provider contract (none, cheap, standard or premium). With a contract, pests are rarer and treated for free, and better tiers make them less likely to come back. Without one you pay for every treatment.
  - Permanent fixes stay fixed: soundproofing ends noise complaints between those apartments (unless the job is botched), and a parcel box, door camera, new intercom panel or sound mat stops their events coming back.
  - With a cleaning company, trash in the stairwell is rarer and an extra visit is cheaper.
  - Inspection issues round percentages and name the limit and the worst apartments.
  - Small social news (favours, gossip, dinners, pet-sitting, the snowman and the ice cream van) goes to the log or mail with no pop-up.
  - Up to three building dogs and three cats can be adopted, and all of them show in the yard and on the roof.
  - **Giant Cat Week:** every leap year (2028, 2032, …), from 24 to 30 February, every cat is enormous: building cats (4×), a visiting stray and tenants' cats indoors (3×). A letter announces it if you have any cats.
  - XP and money pop-ups are white pills, and upgrade buttons show the price even when you can't afford it.

## V3 design (portfolio)

Planned 13 Dec 2026 from three question rounds. Design first, then build.

### Moving to a new lot (one building at a time)

- **One building at a time.** Decided 13 Dec 2026: owning several buildings at once moved to Later ideas, because it is mostly menu juggling and one building keeps every tenant personal.
- **Moving to a new lot:** sell your building and buy a new one from the market, like a new chapter. Your money, level, skills, achievements and reputation come with you.
- **Selling:** list the building and buyer offers come in over a few weeks, or sell instantly at a discount. The price follows condition, upgrades and extra floors (which raise the price), tenant happiness and reputation.
- **Tenants:** invite your favourites to follow you; happy tenants often say yes, and couples and best friends move together. Everyone else stays with the buyer, so selling with tenants gives a lower price.
- **Buying:** the market shows 4–6 listings that change over time; bigger and special types unlock as you level up. Rare live-timer auctions: bids tick up over about a minute of real time against 2–3 rivals.

### Building pool

The 16-type pool from the Building pool section, unlocked by level. Early unlocks: duplex and garden villa; student house and seniors' residence; corner shop and Victorian conversion. Later: loft warehouse, brick walk-up, courtyard building, tower block. The haunted mansion is a rare listing.

### Ground-floor businesses (moved to V5)

- **Converting:** a ground-floor apartment can be converted into a business space.
- **Kinds:**
  - Café or bakery: a nice smell and social tenants love it, but early deliveries.
  - Bar or pub: high rent, loud evenings.
  - Shop or kiosk: handy for tenants, steady rent.
  - Salon, gym or office: quiet and reliable, smaller rent.
- **Owners:** each business owner is a character with traits and moods, like a tenant.
- **Risk:** a business can fail because of its location or a bad patch, then close and leave.
- **Events:** a delivery truck blocking the entrance, a queue outside, a tasting night, a noise complaint about the bar.

### XP, levels and skill tree

- **XP sources:** rent days (more when tenants are happy), achievements and challenges (big chunks), good event choices and fast repairs, buying and upgrading.
- **Levels** unlock building types in the market.
- **Skill tree with three simple branches**, with general bonuses only:
  - **Money:** cheaper loans and repairs.
  - **People:** happier tenants and better mediation.
  - **Builder:** faster and cheaper upgrades.

### Suggested build order

1. XP, levels and the skill tree
2. **Built (13 Dec 2026):** the building pool. Nine new types join the four starters, each unlocking at a level, and now and then a rare listing shows up a few levels early: duplex (L3, shared wall doubles neighbour effects), garden villa (L4, garden built in), student house (L6, six rooms, draws students, short leases), Victorian conversion (L8, +15% rent, old pipes), seniors' residence (L10, elevator built in, draws retirees, modest rents, quiet), loft warehouse (L13, four lofts, draws creatives), brick walk-up (L16, top floors grumpy without an elevator), courtyard building (L20, parties bring everyone closer) and tower block (L25, elevator and entry phone built in). New unit sizes: room and loft. The corner shop waits for V5; the haunted mansion is out.
3. **Built (13 Dec 2026):** moving to a new lot, under Building → Move. Pick your next building from the market, then sell: list it and take an offer (offers arrive over a few weeks and last 10 days) or sell instantly for 85%. Condition, upgrades, happy tenants and reputation raise the price. Invite tenants along (each shows how likely they are to come; whole households move together and best friends or partners may follow); everyone else stays with the buyer at −2% per person. Money, loans, level, skills, trophies, reputation and service contracts carry over. Moving gives 200 XP, and level-ups announce newly unlocked buildings.
4. **Built (13 Dec 2026):** auctions, Monopoly style. Tap a building in the market and choose: buy at the asking price, or take it to auction. Bidding opens at 70% of the price (55% for bank foreclosures, which are auction-only, rundown and hide extra problems). Everyone takes turns raising or folding, with no timer, until one bidder is left. Rivals are recurring named characters with their own styles (Greta Grip, Big Bob Banks, Vera Voss, Penny Pincher, Oakline Property). They rarely pay over value, only about 1 in 25 auctions. You can bid up to your cash plus a quick sale of your building. A win reserves the building: sell yours within 30 days or lose a 5% deposit. Losing removes the building from the market, and the game remembers who beat you.

**V3 polish (13 Dec 2026):**

- **Faster levels:** XP per level is now 26·n^1.3. Simulated players reach about level 10 after year 1 and 20–23 after 8 years in small buildings; bigger buildings level faster, so the tower (L25) lands around year 8. Several level-ups at once show as one pop-up.
- **Market skill branch (4th tab):** Curb appeal, Scout, Poker face, Quick closer, Loyal following, Grace period, Deal maker, Bank insider.
- **Building personalities and tower events:** stuck elevator, stranger in the stairwell, intercom chaos and fire drills (tower and other big buildings); house parties, exam week and chore wars (student house); courtyard gossip and flea market; hidden fireplace and heritage plaque (Victorian); bingo night and the loud TV (seniors); magazine photoshoot (lofts); grocery stairs (walk-up); hedge fights and garden parties (duplex and villa).
- **Former tenants:** people you left behind send greetings, write reviews, and apply more often when you advertise.
- **Rival cameos:** rivals make offers on your building in their own style, and local news reports who bought your old building. Its former tenants sometimes complain and ask to rent from you again.
- **Six V3 trophies:** New horizons, Going going gone, Outbid them all, Bank job, Follow the leader, Skyline.

**Step 1 built (13 Dec 2026): XP, levels and the skill tree.**

- **Levels:** quick at first, then slower; level 50 is the maximum. Going from level n to n+1 needs 50 × n^1.7 XP, which is about 4–5 levels in the first year and around level 9 after four years.
- **XP sources:** rent day (20 + 3 per tenant + a bonus for happy tenants + 10 if nobody paid late), good event choices (4–14), repairs (2–5), new tenants (10), interactions (3), mediation (15), parties (10), holiday gestures (5), upgrades (20–40; outdoor 30; extra floor 150), achievements (150) and challenges (80). Floating “+XP” numbers show near the level badge.
- **Where you see it:** a level badge with a progress ring next to the cash (a dot means unspent points), a level-up pop-up, and a profile screen with stats and the tree.
- **Skill tree:** 3 branches with 8 skills each and 1–3 ranks per skill, in 4 tiers that need 0, 3, 7 and 12 points spent in the branch. It is drawn as a classic tree that scrolls sideways, with lines between tiers. Resetting costs 500 × your level, and more each time.
  - **Money:** Thrifty, Ad savvy, Haggler, Utility deals, Rent sense, Bank friend, Tax wizard, Investor.
  - **People:** Warm welcome, Good listener, Peacemaker, Party planner, Trustworthy, Popular, Mood lifter, Matchmaker.
  - **Builder:** Bulk buyer, Maintenance, Fast builders, Quick fixes, Quiet crew, Quick turnover, Renovator, Architect (a third extra floor).

**Interface changes (13 Dec 2026):** the mailbox now holds only letters that need an answer (applications and requests). Everything else goes under a new notifications bell under the mailbox, which is read-only and keeps the activity log. The Relations tab is now one expandable row per tenant, showing a relationship web (lines coloured by level) and each relation's level bar.

## Roadmap

The game is built in layers, and each version is playable on its own. **Where we are (14 Dec 2026):** V1–V5 are done, tested and live. V5 (businesses) launched on 14 Dec 2026. Weather and disasters come next, and everything else is in Later ideas.

**V1 – one building** · *done 12 Dec 2026*

- Landlord and character creation, saves, country choice (USA or Sweden), the bank and buying a building
- Pixel-art building with moving tenants, day and night, moods and problems
- Tenant pool, adverts, applications, traits and discovery; happiness, rent, leases and late rent
- Repairs, events with choices, reviews and reputation, settings, the month-end card, sounds

**V2 – neighbours and growth** · *done 13 Dec 2026*

Built:

- Friendships, feuds, dating, gossip, events between tenants, Relations tab, Sims-style relationship levels
- Households: couples moving in together, roommates, break-ups, split rent
- Lease signing with house-rule clauses and notice period; rule breaks
- Providers (electricity, water, cleaning, insurance, repairs) chosen at setup, each with its own contract, offers and haggling
- Apartment and building upgrades, outdoor areas, up to two extra floors
- Seasons, heating, holidays per country with your own decorations, seasonal events, calm music
- About 40 story events (quirky, jobs, building life, personal) with short chains
- First-year tutorial with spotlight tours
- *From V3, built early:* take new loans any time on fixed terms, several at once, pay extra or pay off
- Full character creator: job, age, up to 4 traits (the job's trait included), likes and dislikes, share and import as a text code
- Achievements (18, with progress bars and rewards: cash, reputation or facade colours) on a trophy shelf, pop-ups when earned, and challenges offered when the situation fits

**V3 – moving up** · *done 13 Dec 2026*

- Moving to a new lot (Building → Move): list your building for offers, sell instantly, or hold a private viewing; buy the next one; money, loans, level, skills, trophies, reputation and contracts come with you, and the buyer pays for unfinished building work
- Invite tenants along (each shows how likely they are to come); households, partners and best friends move together; the rest stay with the buyer, and former tenants later send greetings, reviews or ask to move back
- Building pool: 13 types (4 starters plus 9 unlocked by level, with rare early finds), new room and loft sizes, tenant magnets and quirks, and their own events (tower lifts and intercoms, student parties, Victorian fireplaces, bingo nights and more)
- XP and levels (the tower at about year 8) and one big skill tree: Money, People, Builder and Market branches, 37 skills on real parent → child paths, some unlocking new actions (open house, bridge loan, DIY repairs, private viewing)
- Monopoly-style auctions: buy at the asking price or bid in turns against five named rivals who rarely go over value; rundown bank foreclosures with hidden problems
- Building looks: every type has its own colours, material, roof, details and name sign; an outside view; snow, ivy, flower boxes and holiday decorations follow the seasons; floors always full; a proper outdoor stair tower
- Rival cameos: rivals bid on your building when you sell, and the local news reports who bought your old one
- Six new trophies and a cleaner interface: player card with level, skills button, clock with speed controls at the bottom left, relationship-coloured walls, tidier lists, read news cleared and old news expiring after 90 days

**V4 – community and city** · *done 13 Dec 2026*

- Families and kids: families apply with kids, couples living together can have a baby, and kids grow up (one kid-year every 120 days) from baby in a crib to kid to teen with headphones, then move out at 18. Kids play at home and in the yard after school, cramped homes ask for a bigger apartment, crying babies bother light sleepers, and kid events include school concerts, footballs through windows, birthday parties, a teen drummer and a summer job
- Tenant dreams: nine life goals (promotion, band, wedding, garden, novel, marathon, café, graduation, travel) that unfold as three story events months apart; your choices move a progress bar shown on the tenant card, and a fulfilled dream brings confetti, a 5-star review, XP and a tenant who stays
- The yearly building meeting (mid-March): tenants vote for improvements based on who they are (kids want a playground, seniors an elevator); you fund one of the top three or say not this year
- City inspections: announced three weeks ahead (or two after a tenant complains about ignored problems), with a checklist under Building; a warning and follow-up for small issues, fines (appeal possible) for more, and a golden Model Building plaque for a spotless building

- *Polish after V4 (13 Dec 2026):* two new jobs (Media manager: social butterfly, steady pay; Film worker: night owl, uneven pay), tap a dream to see its reward and your past choices, tours for dreams, kids, the meeting, inspections, skills, moving and trophies (each shown the first time it comes up), no more page zoom on iPhone, holding an apartment works on iPhone, kids now follow a single parent who moves in with a partner

- *Optional services (13 Dec 2026):* electricity and water are required; stairwell cleaning, insurance and the repair company can be set to None at setup or when a contract ends (sign up again any time). No cleaning: the stairwell gets dirtier day by day (mood drops, neat tenants mind most, faster wear, mice), or clean it yourself for free but tired. No insurance: every repair bill in full (the cheap insurer now pays 10%). No repair company: a handyman per job, pricier, slower and more often botched

- *Pets and sound (13 Dec 2026):* the stray cat sits on the roof while its event is open, and the adopted cat roams the yard by day like the dog and sleeps on the roof at night. Louder sound through one mixer with a limiter, a Sound section in Settings (volume, effects volume, music volume, on/off switches), music on by default, and sound plays on iPhone even with the silent switch on

- *Worn facades (14 Dec 2026):* every building shows its shape on the outside, following the average apartment condition: grime and cracks below 78%, streaks, peeling plaster and finally boarded patches. Flats below 50% get dirty windows, below 38% cracked glass, and empty flats below 28% are boarded up. A repaint (also in the same colour while worn) clears the walls; the wear returns over about 18 months if the condition stays low. The fixer-upper no longer looks worn for good.
- *Loans tab (14 Dec 2026):* one compact row per loan (amount left, progress bar, rate and monthly payment); tap a row to pay back any amount with a slider or 10/25/50%/All chips, with a live preview of what's left and the lower monthly payment. "New loan" opens a card with three offers (quick, renovation, big) that change every 6 months. Amounts follow the building's worth; rates follow bank trust, how much you already owe compared with the building's worth, and some luck; about one time in four, one offer is a special deal (1.1 points cheaper, gold border). Each offer can be taken once. The Bridge loan perk stays available as a fourth card.
  - Bank trust: 0–100, shown as 1–5 stars (starts at 3). +2 for each month with payments made on time, +6 for each loan paid off, −20 for a missed payment. Each 50 points of trust moves rates by about 1.2 points.
- *Market and moving (14 Dec 2026):* the market is a compact list (thumbnail, name, area, homes, condition, price) with steps Pick → Sell → Move and your budget (cash plus the instant sale value) in the header; prices you can't afford are greyed. Tapping a listing opens a detail card (big picture, price, homes, rent if full, condition, and what you'd have left). Buy first, then sell: *Buy* sells your building instantly (about 85% of value) and goes straight to choosing who comes; *Reserve 30 days* holds the listing while you list your building and wait for better offers (reminder 7 days before; after that it's sold to someone else; cancel any time with ×); *Auction* is still there for every listing (from 70%), and bank sales are auction only. A reserved or won building stays in the market when the listings refresh. Locked building types show greyed with their level and a bubble.
- *Layout cleanup (14 Dec 2026):* the bottom bar has five tabs: Building, Tenants, Money, Businesses, Menu (Market was a tab at first; it moved back into Building as a *Move* button at the bottom, the same day). The Building tab is a strip (rent, value, where you live), up to four tiles (condition, upgrades, season, inspection) and the apartment list. The Menu is short (Save and quit, Settings, Trophies, How to play, What's new), and Settings has its own page.
- *V6 proposal (14 Dec 2026):* weather and disasters: daily weather that moods, outdoor areas and businesses feel; rare fires, floods, burst pipes, storms and grid failures; insurance claims that depend on the insurer tier; prevention upgrades (smoke alarms, sprinklers, sump pump, storm shutters, pipe insulation); emergency choices; tenant stories; weather drawn on the building. Ideas pool: viewings, haggling the asking price, loan offers inside the buy flow, rival buyers, several buildings, more countries.
- *Businesses tab (14 Dec 2026):* the fourth bottom-bar tab. Greyed out below level 10; tapping it then shows a bubble with the level. Without businesses it opens with a short card on what they are; then come your businesses (icon, name, type, unit, health bar; tap for the business page), *New business space* buttons for empty ground-floor apartments (cost and days), and a grid of all 16 types (locked ones greyed with their level; tap for opening hours and traits).
- *Everything built is visible (14 Dec 2026):* the laundry room and the bike room are small buildings in the yard (a laundry with two spinning washers behind a big window, an open bike shed with three bikes), in every building type and in both views; they take yard slots like the outdoor areas (up to six slots). The elevator has a cabin that rides up and down and a machine room on the roof; the security door has a blinking camera above the keypad, and houses with outside stairs get a keypad at each ground-floor door. The spare rooms at the ends of a floor only show washers or a bike once the laundry or bike room is built.
- *Basements (14 Dec 2026):* the fixer-upper, apartment block, Victorian, seniors' house, loft, walk-up, courtyard and tower come with a basement; in Sweden the townhouse, student house, villa and small house do too. Any other building can dig one under Upgrades → Basement (about $48,000–57,000 and 90 days; an excavator digs a growing hole). A basement holds 2–6 shared rooms by the building's width; one basement job at a time, and it doesn't block other building work. Rooms:
  - Laundry room and bike room (same price and effects as before; with a basement they are built down there instead of in the yard, and ones already built move down when there is room).
  - Storage units (förråd): $6,000, rent +3%, everyone +1, messy tenants and homebodies +3.
  - Sauna: $9,000, rent +2%, $40 a month in power; everyone +1 (+2 in Sweden), quiet tenants, early birds and homebodies +2 more.
  - Gym: $7,000, rent +2%, $15 a month; under 40 +3, others +1.
  - Party room: $6,000, rent +1%; party, social and loud-music tenants +3, quiet ones +1 (parties move downstairs).
  - Workshop: $5,000, rent +1%; handy tenants +4, neat ones +1.
  - Costs scale with the building like other building upgrades; mood from the basement is capped at +8. Rooms add 70% of their cost to the building's value, a dug basement 60%.
  - Drawn as a cutaway under the street in the inside view (soil instead of the road): each room with its own look (washers spinning, a bike rack, storage cages, a wood-panelled sauna with steam, treadmill and weights, string lights and a disco ball, a pegboard and workbench), an empty room has old boxes and a cobweb, a room being built has scaffolding, and the stairwell goes down. The outside view shows a concrete plinth with small cellar windows, lit for each room in use. Tap the basement to open it in Upgrades.
- *House numbers (14 Dec 2026):* the name sign on the building is replaced by a house number by the main door (beside it, or above it on classic buildings: townhouse, walk-up, Victorian, courtyard), styled per building type (blue enamel, brass on wood, gold on dark plates, big painted digits on modern blocks…). Tapping it shows the building's name in a bubble in the same style. The number is set together with the name. The outside view keeps the street; a basement shows only as cellar windows at the foot of the wall.
- *Basement layout (14 Dec 2026):* the basement is a strip of spaces split by the stairwell (Upgrades → Basement, or tap the basement in the inside view). Tap an empty space, pick the room and how wide it is (1–3 spaces, as far as the free spaces next to it allow; a room can't cross the stairwell). Each extra space costs about 90% of the first and adds 50% more effect (rent bump, mood, upkeep); a wide laundry or bike room adds +1% rent and a little mood per extra space. Mood from the basement is capped at +12. Wide rooms are drawn with their furniture repeated for each space.
- *House sign redesign (14 Dec 2026):* in Upgrades → House sign, or from the rename window: pick any of 15 plate styles (the building types' own plus Neon, which glows at night), plate and digit colours, where it sits (beside the door left or right, above it, or the type's default), and an optional name sign (over the door, on the roof, or a lit roof sign). A flat fee each time: $800, +$700 for gold, brass, crest or neon plates, +$600 for a lit sign. Tenants like the fresh look a little. The house number shows only in the outside view.
- *Unpaid rent on cards (15 Dec 2026):* a tenant who owes rent shows a red chip with the amount under their mood face, in the Tenants list and on their apartment in the Building tab (summed for shared homes).
- *Rent meter (15 Dec 2026):* the rent hint under the price stepper is a slim meter (heart on the left, bolt on the right) with a dot showing how the rent feels to tenants; no numbers. Tapping it explains the level in a bubble.
- *Basement room levels (15 Dec 2026):* tapping a built basement room (in Upgrades or in the cutaway) opens its screen: three levels, Basic, Good and Deluxe, with a before/after picture. Each level multiplies the room's effect (×1, ×1.5, ×2 on top of its width) for rent bump and mood (mood cap raised to 16); the laundry and bike room get +1% rent per level. Upkeep grows by half per level. A level costs 70% (to Good) or 110% (to Deluxe) of the room's build price and takes 80% of its build time; it uses the basement builders, so one basement job at a time. Looks: Basic is bare concrete with one bulb; Good is painted with tiled floor and two bulbs; Deluxe is panelled with a wood floor, gold trim and warm pendant lights. The slot strip shows the stars.
- *Basement perks and events (15 Dec 2026):* every room has its own perk, scaled by level (shown as a tile on the room screen and in the build picker):
  - Laundry, *Less mess*: trash, smell, pest and chore-fight events are dropped 45/65/85% of the time.
  - Bike room, *Commuters stay*: commuters (anyone with a job outside the home) build up unhappy days more slowly and are easier to renew (+3 mood per level in the renewal chat).
  - Storage, *Tenants stay*: the same for every tenant.
  - Sauna, *Neighbours bond*: each week two tenants gain relation equal to the level.
  - Gym, *Fit and happy*: active tenants (under 45) gain 1 fitness a month, up to 2 per level, which counts as mood.
  - Party room, *Quieter homes*: noise complaints ×0.8/0.6/0.4 (about half as many at Deluxe).
  - Workshop, *Free fixes*: a handy tenant with mood 50+ fixes a new broken door, appliance or balcony for free (45/65/85% chance), with a thank-you mail.
  Each room has a good event, a bad event and a Deluxe-only event (21 in total, `tools/sim/basev.js` counts them). Bad events show 80/45/20% of the times they could, good ones 35/60/90%; Deluxe events only at level 3.
- *Peek at the apartment (15 Dec 2026):* the lease renewal chat has an apartment chip by the tenant's name, and the apartment chip on other events is tappable too. Tapping it hides the card, fits the building to the screen and marks the home with a bouncing pointer; any tap brings the card back.
- *Rent reminders (15 Dec 2026):* while a tenant owes rent, the Remind action escalates (a step counts if the last reminder was within 60 days): 1 Friendly reminder (mood −3, −6 for rights-aware; 60% pay the debt), 2 Formal notice + late fee (mood −8/−12; 85% pay plus $50, else the fee is added to the debt; next step after 7 days), 3 Final warning (mood −12/−16; 70% pay, else eviction for unpaid rent is allowed whatever the amount, with no reputation hit). Paying clears the steps. Any reminder halves the chance of paying late for 35 days. The tenant's own screen shows an envelope chip with step pips while a reminder is in force (on the debt line, or on the Remind button once paid; red after an ignored final warning); the list cards show only the debt; the button shows its cooldown in days.
- *Skill tree access (15 Dec 2026):* the separate skill-tree button is gone; the player card (level badge) carries a skill-tree icon: tapping the icon opens the tree, tapping the rest of the card opens the profile; the icon fills purple with a glowing red count badge when there are unspent points. Tapping a skill opens a bubble at the node (name, rank pips, what the next rank does, Learn button) that follows the node while panning and zooming; tapping empty space closes it. The tree fills the sheet. The profile is in the Menu.
- *What's new (14 Dec 2026):* tap the version text (title screen or settings) for the latest fixes and additions, from `game/changes.js`.
- *Lease negotiation and rent curve (14 Dec 2026):* see Rent and affordability and Leases.
- *Combine and split apartments (14 Dec 2026):* two new sizes, 3-bedroom ($2,200 base, fits 5) and 4-bedroom ($2,700, fits 6). On an empty apartment's page, Layout offers *+ Apt N* for each empty neighbour on the same floor with no stairwell in between, and *Split in two*. Rooms (living room included) add up: studio 1, 1-bedroom 2, 2-bedroom 3, 3-bedroom 4, 4-bedroom 5, loft 2, room 1; a combine up to 5 rooms works (1-bed + 1-bed = 3-bedroom, 1-bed + 2-bed = 4-bedroom). A split lets you pick the result (a 4-bedroom becomes studio + 3-bedroom or 1-bed + 2-bed). Combine about $9,000 and 21 days, split about $14,000 and 28 days, more for bigger homes; the apartments must be empty with no advert, and neighbours hear the work. The new homes keep the upgrades, start at 85% condition or better, and keep the building's rent level; a balcony stays on the outer half. Business spaces can't be rebuilt. Apartment numbers after the rebuilt one shift up or down. Families with kids prefer the bigger sizes, and roommates also apply for them.

**V5 – businesses** · *done 14 Dec 2026, live*

V5 was built on a work branch and play-tested through a private Claude preview, then merged to main on 14 Dec 2026. Returning players (anyone with a save from before) see a one-time "Businesses are here!" window on the title screen; new players are marked as having seen it when they start their first game. Weather and disasters moved to their own expansion after V5 (13 Dec 2026).

- *Rented businesses (built 13 Dec 2026):*
  - Unlocks at level 10, and the 16 types spread up to level 20 (moved up from level 5 on 14 Dec 2026, because level 5 came within the first weeks): café and corner shop 10, barber and laundromat 11, bakery and pizzeria 12, florist and bookshop 13, pub 14, ice-cream parlour and pet shop 15, gym 16, sushi bar 17, tattoo parlour 18, wine bar 19, arcade 20. Renting out and running it yourself unlock at the same level; businesses that already exist in a save stay. An empty ground-floor apartment can be converted: about $9,600–15,600 and 14 days, depending on size. A closed business can be refitted as another type (half price, 7 days) or turned back into a home ($6,000, 10 days).
  - Four types, each with looks: café or bakery (7–17), bar or pub (17–01), corner shop or kiosk (8–21), salon, gym or office (9–18).
  - Converting makes an empty business space. Advertise it and 3–4 business plans arrive by mail, much like tenant applications. Each plan has a letter (the idea, a name, hints about the owner), a fixed rent offer and a share of sales (5–10%). You can ask one question (experience, noise, why here), counter once (+10% or +20% rent, or +2% share; they may walk away), accept or say no. Plans expire after 25 days. Owners are characters with traits, moods, chat and gifts; their hidden skill shifts both the offer and the business's health.
  - Rent is a fixed part (0.8–1.1 of the apartment's rent) plus 8% of sales. Over a few years, in the sims a business earns about 1.2× (studio) to 1.9× (bar) what the same apartment would.
  - Health bar: set by the area (centre is best for cafés and bars), season, owner mood, your reputation, upgrades and random bad patches. Below 35 the owner asks for help: cut the rent for 3 months, pay for marketing, or let them close. Below 15 for 20 days it closes on its own.
  - Tenants react by type and trait, and the apartments right above feel it most: cafés please social tenants but early deliveries bother night workers; bars please night owls and party people and upset quiet tenants, early birds and families; shops please everyone a little, older tenants most; gyms please young tenants.
  - Upgrades (built 13 Dec 2026): each business has 3 fitting upgrades (e.g. pizzeria: wood-fired oven, outdoor seating, delivery scooter; pub: beer garden, big TV, soundproofing). Each card shows icon, name and one effect. Every upgrade is drawn in the building: inside (fridges, ovens, fish tank, neon, second chair, extra machines...) and on the pavement (tables, beer garden with string lights, scooter, giant cone, flower buckets, loading bay, barber pole, blade sign).
  - Events: daily life (delivery truck, queue, tasting night, bar noise, fresh bread), owner stories (baking competition, live band, chain store, booming business, one-year party) and tenants with businesses (a job, banned from the bar, a regular, a neighbour discount). Plus the help request.
  - Shopfront with awning, window and name in the outside view; inside, the owner behind the counter and customers, closed signs out of hours. Customers walk in from the street.
  - Tours: when a business can first be opened, and on the first business card.
- *Business list and traits (built 13 Dec 2026):* no more types with variants. There is one list of 16 businesses, unlocked by level: café, corner shop, barber and laundromat (5); bakery, pizzeria, florist and bookshop (6); pub, ice-cream parlour and pet shop (7); gym and sushi bar (8); tattoo parlour and wine bar (9); arcade (10). Each has its own hours, rent, sales, best area and interior, and 2–3 traits shown on its card, in pitches and on its sheet (tap a trait to see what it does). Tenant traits: Loud, Strong smells, Lovely smells, Early deliveries, Late nights, Busy, Handy, Kid magnet, Animals, Flowers, Young crowd, Calm. Money and season traits: Steady, Ups and downs, Pricey stock, High margins, Costly equipment, Summer business. Leased businesses show all their traits up front. Old saves are converted automatically.
- *Your own business (built 13 Dec 2026):* the empty space offers "Rent it out" or "Run it yourself". Pick a business from the list, name it, and design a logo (icon, shape, two colours) that shows on the sign and awning. You stand behind the counter yourself (free, but you get tired) or hire staff (candidates with a skill rating, traits and a wage). Set prices, hours and stock; run specials (ad campaign, loyalty cards, an event); add upgrades; see each month's takings, stock, wages, running costs and profit; sell it (the buyer rents the space) or close it. Leased businesses ask before upgrading (Yes / Yes if the rent goes up 5% / No), lease renewals and late rent come as events.
- *Playing your own business (built 14 Dec 2026):*
  - Menu: each business has 6 items (own colour and icon), 3 on the menu. Items differ in sales, stock cost and fans; some are seasonal (better in season, worse out of it); one item trends each week (+sales, sparkle). Better items unlock with fame.
  - Fame: New → Local spot → Popular → Hotspot → Famous (150/500/1200/2500 points). Points come every day (health × stars) and from rush hours. Each level adds a little to sales and unlocks a menu item; Popular unlocks a second member of staff (shown in the shop). Famous gives the "Famous" trophy. Fame also raises the sale price.
  - Stars and reviews: customers leave short reviews (face, stars, one line) about the menu, prices, stock, service and rush hour. The average of the last 12 is the rating, which nudges health. Tap the fame row for the reviews and the fame ladder.
  - Staff grow: experience every day (faster when happy, double with a Mentor). Each level (up to 5) adds skill and asks you to pick one of two perks: Fast hands, Charmer, Thrifty, Craftsman, Steady, Mentor.
  - Rush hour: once a day at the business's busy hour a ringing bell appears on the shop. Tap it for a 20-second serving game: customers queue with an order bubble and a patience bar; tap the matching menu item; three in a row earn tips. Missing it costs nothing. Results: sales, fame and a review. A second staff member serves some customers by themselves and buys patience.
  - Balance (ownsim): a player who plays rush hour about every other day earns about 1.6× the old profit after three years and reaches Famous in about 1.5 game years; without rush hours about 1.35× and Famous rarely.
- *Your own business (original design):* instead of renting the space out, you run it yourself.
  - Staff: you work there yourself (free, but you get tired and have less time for tenants) or hire staff for a wage. Staff are characters with traits.
  - Your decisions: price level (cheap, normal, premium), opening hours (short, normal, long), specials and campaigns (happy hour, lunch deal, loyalty card), and stock or menu (what you sell).
  - Money: takings come in every day, costs (staff, stock, running costs) at month end, and the rent-day statement shows the month's profit or loss. A bad month costs you.
  - Your landlord traits matter (for example charming sells more, handy fixes the shop cheaper).
  - Tenants are customers: happy tenants spend more, and tenant discounts are a new way to make them happy.
  - You can sell your business, either to a new owner who then rents the space, or as a going concern.
- Locked preview (14 Dec 2026): below the unlock level, ground-floor apartments show a greyed "Make it a business space" button with a lock and the level; tapping it shows a bubble explaining why. Businesses not yet unlocked in the "Run it yourself" list are greyed with a lock and an "Unlocks at level X" bubble.
- Play-testing: during development the preview had a "Test save: businesses" button fed by `game/v5test.json` (written by `tools/sim/v5save.js`). The button and the file were removed at launch.

**Later ideas**

- More countries, with new styles, names, holidays and currencies
- Owning several buildings at once, with a building switcher (moved from V3 on 13 Dec 2026)

**Dropped (13 Dec 2026):** changing economy (drifting rents, inflation, booms and crashes), credit score and changing bank terms (loans stay fixed), live exchange rates, rival landlords.
