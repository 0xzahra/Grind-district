"""Chapter-specific teaching boards. Seconds follow the released English performance."""
# A row is: seconds, heading, three diagram nodes (symbol:label), single teaching takeaway.
BOARDS={}
def scene(key,*rows): BOARDS[key]=rows
scene('mentor-intro',
 (0,'What connects us?','phone:Your phone|network:Internet|server:Server','Your phone is one computer in a much bigger network.'),
 (6.25,'Who answers a request?','phone:Ask|network:Carry|server:Respond','A server stays available to answer requests.'))
scene('mentor-pilot',
 (0,'Follow the timetable','phone:Request|network:Packets|page:Timetable','The browser puts the pieces back together.'),
 (12,'One site fails. Now what?','page:Timetable|page:Library|phone:Second device','Try another connection before blaming the entire network.'),
 (27,'Can I trust a saved copy?','file:Saved copy|calendar:Yesterday|check:Verify date','An offline page can be readable and still be out of date.'))
scene('mentor-recap',
 (0,'One network, many uses','chat:Talk|page:Learn|bag:Buy & sell','Different networks communicate using shared protocols.'),
 (13.15,'Budget your data','file:Application|play:Video|calendar:Next month','Reserve data for an essential task before an optional one.'))
scene('money-exchange',(0,'Trading without barter','coin:Money|exchange:Exchange|bag:Goods','A seller can accept money instead of swapping goods.'))
scene('money-price-and-savings',
 (0,'Compare prices','tag:Price tag|coin:Naira|bag:Basket','A shared unit makes prices comparable.'),
 (2.55,'Keep buying power','coin:Save now|calendar:Later|bag:Buy later','A store of value can be used at a later date.'))
scene('money-budget',
 (0,'What form does money take?','coin:Cash|phone:Bank app|network:Crypto','The form can change without changing the job.'),
 (11.97,'Does it do the job?','exchange:Exchange|tag:Price|safe:Store value','Test the three jobs before trusting something with savings.'),
 (17.15,'Follow a design fee','coin:₦20,000 fee|bag:₦5,000 costs|safe:₦15,000 left','Income is not the same thing as wealth.'),
 (25.05,'What do you own or owe?','safe:Assets|file:Liabilities|ledger:Net worth','Net worth = assets minus liabilities.'),
 (32.23,'Did savings keep up?','coin:+10% savings|tag:+15% prices|down:−4.3% real','Real change ≈ 1.10 ÷ 1.15 − 1.'),
 (45.35,'Split a one-off payment','bag:Essentials|safe:Reserve|coin:Flexible','Next month’s work is not guaranteed.'))
scene('web-eras-read',(0,'What could a visitor do?','file:Publish|network:Visit|book:Read','Web 1 felt like a library of static pages.'))
scene('web-eras-participate',(0,'What changed with Web 2?','book:Read|pen:Write|chat:Share','A platform can host your posts and still set the rules.'))
scene('web-eras-own',
 (0,'Control and responsibility','book:Read|pen:Write|key:Own','Control of a wallet also means protecting its keys.'),
 (13,'One app, three actions','page:Read notice|chat:Post reply|pen:Sign vote','These web eras overlap in real products.'),
 (20,'What survives the app?','coin:Token|image:Image|chat:Followers','Owning a token does not guarantee a portable profile.'))
scene('earn-ways-choose',(0,'Choose a starting point','coin:Capital|pen:Skills|clock:Time','A skill or time contribution need not risk savings.'))
scene('earn-ways-first-task',
 (0,'Build a useful sample','phone:Start small|file:Rewrite|chat:Test it','Turn confusing instructions into something a classmate can use.'),
 (23,'Learn from the replies','clock:Hours|chat:Replies|pen:Adjust','Change one thing after a series of tailored pitches.'))
scene('p2p-basics',
 (0,'Recognise everyday money','coin:Naira|coin:Cedis|coin:Shillings','Fiat is money issued by a government.'),
 (11,'What protects the trade?','safe:Escrow|bank:Verify funds|check:Release','Check your bank account before releasing escrow.'))
scene('p2p-protections',
 (0,'Know the venue','chat:Dealer|tag:Quoted price|check:Agreement','An OTC quote is negotiated with a dealer or desk.'),
 (12,'Keep the protections','safe:Escrow|file:Order record|chat:Dispute','Moving off-platform can remove the protections you need.'))
scene('p2p-verify',(0,'A receipt is not a deposit','image:Screenshot|bank:Bank record|safe:Hold escrow','Use the official dispute route if the funds are missing.'),
 (9,'Whose payment is it?','file:Order terms|person:Payer name|check:Verify','Do not refund to a different account on a stranger’s say-so.'))
scene('red-flags-dismiss',(0,'Look past the costume','person:Fake support|link:Look-alike|pen:Approval','A familiar logo cannot verify who sent a request.'))
scene('red-flags-pause',(0,'Recognise the pressure','clock:Urgency|coin:Guaranteed?|key:Secret keys','Someone demanding speed or recovery words is a reason to stop.'))
scene('red-flags-verify',
 (0,'Create space to verify','clock:Pause|link:Official site|key:Keep private','Open the official source yourself.'),
 (8,'A voice sounds familiar','chat:Voice note|phone:Known number|check:Confirm','A second message in the same chat is not independent evidence.'))
scene('scams-approval',(0,'Read the token allowance','coin:Which token?|person:Which spender?|ledger:What limit?','An unlimited allowance is not a harmless free mint.'))
scene('scams-giveaway',(0,'Check the invitation','person:Sender|link:Domain|pen:Request','A giveaway can be a pretext to collect a signature.'))
scene('scams-inbox',(0,'Sort the incoming messages','person:Who asked?|key:Permission?|check:Verify how?','Keep safe messages and flag requests that fail independent checks.'))
scene('scams-permission',(0,'Disconnected ≠ revoked','network:Network|person:Spender|ledger:Limit','Check the allowance itself. Revocation cannot reverse past transfers.'))
scene('scams-pressure',(0,'A countdown is not proof','clock:Ten minutes|coin:High returns|chat:DM me','Slow down and check a second independent source.'))
scene('scams-rug',(0,'Inspect who has control','key:Owner rights|person:Supply holders|safe:Liquidity','A good risk score is not a guarantee.'))
scene('wallet-safety-control',
 (0,'What does the wallet hold?','key:Keys|pen:Sign|network:On-chain record','The wallet authorises actions. The assets are recorded on-chain.'),
 (12,'Guard the recovery words','key:Recovery|file:Offline copy|safe:Private','Never enter recovery words into a support chat or website.'))
scene('wallet-safety-protect',
 (0,'Support cannot need this','chat:Message|key:Recovery words|stop:Stop','No real support request needs your recovery words.'),
 (9,'Separate the purposes','phone:Test wallet|safe:Savings|check:Check address','Use a small experimental wallet. Verify the destination before sending.'))
scene('wallet-safety-verify',(0,'What may you share?','link:Address|pen:Signing key|key:Recovery','An address receives. Keys and recovery words stay private.'),
 (9,'Check your recovery plan','phone:Wallet type|book:Maker’s guide|safe:Backup','Different wallets can have different recovery methods.'))
scene('layers-ledger',(0,'Follow a payment ledger','pen:Record|ledger:Order|check:Check','Think of recording, ordering, checking and settling a payment.'),
 (8,'What can people verify?','network:Consensus|file:Published data|check:Verify','Availability at publication is not a promise to store data forever.'))
scene('layers-design',(0,'Where does a result settle?','file:Result|check:Verification|ledger:Settlement','Follow the rules for a proof or challenge.'),
 (8,'One layer or several?','network:Execution|file:Data|ledger:Settlement','A modular design can distribute jobs across more than one network.'),
 (25,'A rollup example','pen:L2 ordering|file:Batch data|ledger:Ethereum','Check which system carries out each individual job.'))
scene('layers-verify',(0,'Included is not settled','pen:L2 included|file:L1 record|check:Settlement','Look for the actual settlement condition, not just an inclusion message.'),
 (13,'Compare dependencies','file:Data source|person:Verifier|network:Sequencer','A bridge introduces an additional dependency.'))
scene('web2-skill-notice',(0,'Carry an existing skill','pen:Writing|chat:Support|file:Research','Translate the skill you already have into one useful deliverable.'))
scene('web2-skill-samples',(0,'Show one piece of work','image:Design|network:Build|chat:Community','A small finished sample says more than a job title.'))
scene('web2-skill-brief',(0,'Make the brief measurable','file:Deliverable|calendar:Deadline|pen:Revisions','Agree the scope and document the result.'),
 (15,'Check before publishing','check:Consent|ledger:Usage rights|coin:Milestone','Capture scope, price and permissions in writing.'))
